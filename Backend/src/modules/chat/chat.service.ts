import { Injectable, Logger } from "@nestjs/common";
import { EventEmitter2 } from "@nestjs/event-emitter";
import { ModuleRef } from "@nestjs/core";
import { PrismaService } from "../../database/prisma.service";
import { CreateMessageDto } from "./dto/create-message.dto";
import { ChatGateway } from "./chat.gateway";
import { Prisma } from "@prisma/client";
import { AIService } from "../ai/ai.service";
import { OrdersService } from "../orders/orders.service";
import { AppEvents } from "../../events/event-types";
import { Cron, CronExpression } from "@nestjs/schedule";

// Keywords that indicate user confirmation
const CONFIRM_KEYWORDS = [
  "có",
  "xác nhận",
  "đồng ý",
  "ok",
  "mua",
  "đặt",
  "chốt",
  "yes",
  "confirm",
  "đặt đi",
  "mua đi",
  "lấy",
  "được",
];
const CANCEL_KEYWORDS = ["không", "hủy", "thôi", "cancel", "no", "bỏ", "đừng"];

@Injectable()
export class ChatService {
  constructor(
    private readonly prisma: PrismaService,
    private moduleRef: ModuleRef,
    private readonly aiService: AIService,
    private readonly eventEmitter: EventEmitter2,
  ) {}

  /**
   * Single-thread: 1 user = 1 conversation.
   * Finds existing or creates new. Auto-reopens CLOSED/RESOLVED.
   */
  async getOrCreateConversation(userId: string) {
    const include = {
      user: {
        select: { id: true, email: true, fullName: true, avatar: true },
      },
      messages: { orderBy: { createdAt: "desc" as const }, take: 1 },
    };

    const conv = await this.prisma.chatConversation.findFirst({
      where: { userId },
      orderBy: { updatedAt: "desc" },
      include,
    });

    if (!conv) {
      return this.prisma.chatConversation.create({
        data: { userId, status: "OPEN", type: "GENERAL" },
        include,
      });
    }

    // Return as-is — sendMessage() handles reopen + welcome guide
    return conv;
  }

  /**
   * Get conversations — single-thread for customers, full list for admins.
   */
  async getConversations(
    userId: string,
    role: string,
    _permissions: string[] = [],
  ) {
    const include = {
      user: {
        select: { id: true, email: true, fullName: true, avatar: true },
      },
      messages: {
        orderBy: { createdAt: "desc" as const },
        take: 1,
      },
    };

    if (role === "CUSTOMER") {
      // Single thread: return this user's conversation (max 1)
      const conv = await this.prisma.chatConversation.findFirst({
        where: { userId },
        orderBy: { updatedAt: "desc" },
        include,
      });
      return conv ? [conv] : [];
    }

    // Admin/Staff/SuperAdmin: return all conversations
    return this.prisma.chatConversation.findMany({
      where: {},
      include,
      orderBy: { lastMessageAt: "desc" },
    });
  }

  async getMessages(
    conversationId: string,
    userId?: string,
    role?: string,
    options?: { take?: number; cursor?: string },
  ) {
    if (userId && role && !["ADMIN", "STAFF", "SUPER_ADMIN"].includes(role)) {
      const conversation = await this.prisma.chatConversation.findFirst({
        where: { id: conversationId, userId },
      });
      if (!conversation) {
        throw new Error("Conversation not found or access denied");
      }
    }

    const take = Math.min(options?.take || 50, 100); // Cap at 100 max
    const findOptions: Prisma.ChatMessageFindManyArgs = {
      where: { conversationId },
      orderBy: { createdAt: "desc" }, // newest first for cursor pagination
      take: take + 1, // +1 to check if there are more
    };

    if (options?.cursor) {
      findOptions.cursor = { id: options.cursor };
      findOptions.skip = 1; // skip the cursor itself
    }

    const messages = await this.prisma.chatMessage.findMany(findOptions);

    const hasMore = messages.length > take;
    const result = hasMore ? messages.slice(0, take) : messages;

    return {
      messages: result.reverse(), // return in chronological order (oldest first)
      hasMore,
      nextCursor: hasMore ? result[0].id : null, // oldest message in batch = next cursor
    };
  }

  // Per-user message rate limit map (10 messages/min)
  private static MESSAGE_RATE_MAP = new Map<
    string,
    { count: number; resetAt: number }
  >();
  private static readonly MSG_RATE_MAX = 10;
  private static readonly MSG_RATE_WINDOW = 60_000;

  async sendMessage(userId: string, dto: CreateMessageDto) {
    // Rate limit check (10 messages/min per user)
    const now = Date.now();
    const rateEntry = ChatService.MESSAGE_RATE_MAP.get(userId);
    if (rateEntry && now < rateEntry.resetAt) {
      rateEntry.count++;
      if (rateEntry.count > ChatService.MSG_RATE_MAX) {
        throw new Error(
          "Bạn đang gửi tin nhắn quá nhanh. Vui lòng chờ 1 phút.",
        );
      }
    } else {
      ChatService.MESSAGE_RATE_MAP.set(userId, {
        count: 1,
        resetAt: now + ChatService.MSG_RATE_WINDOW,
      });
    }

    // 1. Find or create conversation (single-thread)
    let conversationId = dto.conversationId;
    let isFirstAfterOpen = false;

    if (conversationId) {
      const conv = await this.prisma.chatConversation.findFirst({
        where: { id: conversationId, userId },
      });
      if (!conv) {
        throw new Error("Conversation not found or access denied");
      }
      if (conv.status === "CLOSED" || conv.status === "RESOLVED") {
        await this.prisma.chatConversation.update({
          where: { id: conv.id },
          data: {
            status: "OPEN",
            resolvedAt: null,
            resolvedById: null,
            assignedToId: null,
          },
        });
        isFirstAfterOpen = true;
      }
    } else {
      const conv = await this.getOrCreateConversation(userId);
      conversationId = conv.id;
      if (!conv.messages?.length) {
        isFirstAfterOpen = true;
      }
    }

    // 2. Create message
    const message = await this.prisma.chatMessage.create({
      data: {
        conversationId,
        senderId: userId,
        senderType: "USER",
        content: dto.content,
        contentType: "TEXT",
      },
    });

    // 2b. Broadcast to room
    const chatGateway = this.moduleRef.get(ChatGateway, { strict: false });
    chatGateway.sendMessageToRoom(conversationId, message);

    // 3. Auto-reply (welcome guide for first message, AI/keyword for subsequent)
    this.handleAutoReply(conversationId, userId, dto.content, isFirstAfterOpen);

    // 4. Update conversation
    await this.prisma.chatConversation.update({
      where: { id: conversationId },
      data: {
        lastMessageAt: new Date(),
        unreadCount: { increment: 1 },
      },
    });

    // Emit event for admin notification (handled by listener)
    this.eventEmitter.emit(AppEvents.CHAT_NEW_MESSAGE, {
      userId,
      conversationId,
      content: dto.content,
    });

    // Notify admin room via WebSocket so admin chat page refreshes in real-time
    chatGateway.notifyAdminConversationUpdate({
      conversationId,
      type: "NEW_MESSAGE",
    });

    return message;
  }

  private static readonly LANGUAGE_PICKER_TEXT =
    "🌐 Vui lòng chọn ngôn ngữ / Please select your language:";

  private static readonly WELCOME_GUIDE_VI =
    `Xin chào! 👋 Em là trợ lý AI của KeyHay. Em có thể giúp bạn:\n\n` +
    `🛒 **Mua tài khoản** — Nhắn tên game, ví dụ: "Mua acc Genshin"\n` +
    `🔍 **Tìm sản phẩm** — "Tìm acc Honkai Star Rail"\n` +
    `💰 **Nạp tiền vào ví** — Nhắn "nạp tiền"\n` +
    `❓ **Hỏi đáp / Tư vấn** — Hỏi bất cứ điều gì\n` +
    `👨‍💼 **Gặp nhân viên** — Nhắn "gặp admin"\n\n` +
    `Bạn cần hỗ trợ gì? 😊`;

  private static readonly WELCOME_GUIDE_EN =
    `Hello! 👋 I'm KeyHay's AI assistant. I can help you with:\n\n` +
    `🛒 **Buy accounts** — Type the game name, e.g. "Buy Genshin account"\n` +
    `🔍 **Find products** — "Find Honkai Star Rail account"\n` +
    `💰 **Top up wallet** — Type "top up"\n` +
    `❓ **Q&A / Consultation** — Ask me anything\n` +
    `👨‍💼 **Talk to staff** — Type "talk to staff"\n\n` +
    `How can I help you? 😊`;

  /**
   * Smart auto-reply: AI first (when available), keyword scripts as fallback.
   * Includes 2-step confirmation flow for orders.
   */
  private async handleAutoReply(
    conversationId: string,
    userId: string,
    content: string,
    isFirstAfterOpen = false,
  ) {
    const chatGateway = this.moduleRef.get(ChatGateway, { strict: false });

    // First message in new/reopened conversation → send language picker
    if (isFirstAfterOpen) {
      const pickerMsg = await this.prisma.chatMessage.create({
        data: {
          conversationId,
          senderId: "AI",
          senderType: "SYSTEM",
          content: ChatService.LANGUAGE_PICKER_TEXT,
          contentType: "ACTION_BUTTONS",
          attachments: {
            buttons: [
              {
                label: "🇻🇳 Tiếng Việt",
                action: "SELECT_LANGUAGE",
                variant: "primary",
                data: { locale: "vi" },
              },
              {
                label: "🇬🇧 English",
                action: "SELECT_LANGUAGE",
                variant: "primary",
                data: { locale: "en" },
              },
            ],
            disabled: false,
          },
        },
      });
      chatGateway.sendMessageToRoom(conversationId, pickerMsg);
      return;
    }

    // Skip auto-reply when admin has taken over OR conversation is escalated
    const conv = await this.prisma.chatConversation.findUnique({
      where: { id: conversationId },
      select: { assignedToId: true, status: true, contextData: true },
    });

    if (conv?.assignedToId) {
      console.log(
        `[AI] Skipping auto-reply — conversation ${conversationId} is assigned to admin ${conv.assignedToId}`,
      );
      return;
    }

    if (conv?.status === "PENDING") {
      console.log(
        `[AI] Skipping auto-reply — conversation ${conversationId} is escalated (PENDING)`,
      );
      return;
    }

    const lowerContent = content.toLowerCase().trim();

    // Step 0: Check if user is confirming/cancelling a pending order
    const pendingHandled = await this.handlePendingOrderConfirmation(
      conversationId,
      userId,
      lowerContent,
    );
    if (pendingHandled) return;

    // Step 1: Try AI first (smarter, understands context)
    if (this.aiService.isAvailable) {
      try {
        console.log(
          `[AI] Processing message for conv ${conversationId}: "${content.substring(0, 50)}..."`,
        );
        const aiResult = await this.aiService.generateReply(
          conversationId,
          userId,
          content,
        );

        if (aiResult) {
          console.log(
            `[AI] Got reply: action=${aiResult.action.type}, confidence=${aiResult.confidence}`,
          );

          let replyContent = aiResult.message;
          const chatGateway = this.moduleRef.get(ChatGateway, {
            strict: false,
          });

          if (
            aiResult.action.type === "SUGGEST_PRODUCT" &&
            aiResult.action.productId
          ) {
            const product = await this.prisma.product.findUnique({
              where: { id: aiResult.action.productId },
              select: {
                id: true,
                nameVi: true,
                price: true,
                slugVi: true,
                category: {
                  select: {
                    slugVi: true,
                    domainType: { select: { code: true } },
                  },
                },
              },
            });
            if (product) {
              const price = new Intl.NumberFormat("vi-VN").format(
                Number(product.price),
              );
              replyContent += `\n\n🎮 **${product.nameVi}** — ${price}đ`;

              // Send text reply first, then action buttons
              const textMsg = await this.prisma.chatMessage.create({
                data: {
                  conversationId,
                  senderId: "AI",
                  senderType: "SYSTEM",
                  content: replyContent,
                  contentType: "TEXT",
                },
              });
              chatGateway.sendMessageToRoom(conversationId, textMsg);

              // Send "Buy Now" button
              const btnMsg = await this.prisma.chatMessage.create({
                data: {
                  conversationId,
                  senderId: "AI",
                  senderType: "SYSTEM",
                  content: `Bạn muốn mua ${product.nameVi}?`,
                  contentType: "ACTION_BUTTONS",
                  attachments: {
                    buttons: [
                      {
                        label: "🛒 Mua ngay",
                        action: "CREATE_ORDER",
                        variant: "primary",
                        data: { productId: product.id, quantity: 1 },
                      },
                      {
                        label: "❌ Bỏ qua",
                        action: "DISMISS",
                        variant: "secondary",
                      },
                    ],
                    disabled: false,
                  },
                },
              });
              chatGateway.sendMessageToRoom(conversationId, btnMsg);
              return; // Already sent
            }
          }

          if (
            aiResult.action.type === "CREATE_ORDER" &&
            aiResult.action.productId
          ) {
            const product = await this.prisma.product.findUnique({
              where: { id: aiResult.action.productId },
              select: { id: true, nameVi: true, price: true },
            });

            if (product) {
              const qty = aiResult.action.quantity || 1;
              const total = Number(product.price) * qty;
              const priceStr = new Intl.NumberFormat("vi-VN").format(total);

              // Store pending order in conversation contextData
              await this.prisma.chatConversation.update({
                where: { id: conversationId },
                data: {
                  contextData: {
                    pendingOrder: {
                      productId: product.id,
                      productName: product.nameVi,
                      quantity: qty,
                      unitPrice: Number(product.price),
                      total,
                      createdAt: new Date().toISOString(),
                    },
                  },
                },
              });

              // Send text reply first
              const textMsg = await this.prisma.chatMessage.create({
                data: {
                  conversationId,
                  senderId: "AI",
                  senderType: "SYSTEM",
                  content: `🛒 Xác nhận đơn hàng:\n📦 ${product.nameVi} x${qty}\n💰 Tổng: ${priceStr}đ\n💳 Thanh toán: Trừ ví tự động`,
                  contentType: "TEXT",
                },
              });
              chatGateway.sendMessageToRoom(conversationId, textMsg);

              // Send confirmation buttons
              const btnMsg = await this.prisma.chatMessage.create({
                data: {
                  conversationId,
                  senderId: "AI",
                  senderType: "SYSTEM",
                  content: "Anh/chị xác nhận đặt hàng?",
                  contentType: "ACTION_BUTTONS",
                  attachments: {
                    buttons: [
                      {
                        label: "✅ Xác nhận",
                        action: "CONFIRM_ORDER",
                        variant: "primary",
                      },
                      {
                        label: "❌ Hủy",
                        action: "CANCEL_ORDER",
                        variant: "secondary",
                      },
                    ],
                    disabled: false,
                  },
                },
              });
              chatGateway.sendMessageToRoom(conversationId, btnMsg);
              return; // Already sent
            } else {
              replyContent += "\n\n⚠️ Không tìm thấy sản phẩm này.";
            }
          }

          if (aiResult.action.type === "ESCALATE") {
            replyContent +=
              "\n\n🔄 Em đang chuyển cuộc hội thoại cho nhân viên hỗ trợ. Vui lòng chờ trong giây lát...";

            // Set conversation to PENDING so AI stops replying
            await this.prisma.chatConversation.update({
              where: { id: conversationId },
              data: { status: "PENDING" },
            });

            // Notify admin room via WebSocket
            chatGateway.server.to("admin").emit("chat:escalation", {
              conversationId,
              userId,
              reason:
                aiResult.action.reason || "Khách hàng cần hỗ trợ từ nhân viên",
            });

            console.log(
              `[AI] Escalated conversation ${conversationId} — notified admin room`,
            );
          }

          // Send AI reply
          const aiMessage = await this.prisma.chatMessage.create({
            data: {
              conversationId,
              senderId: "AI",
              senderType: "SYSTEM",
              content: replyContent,
              contentType: "TEXT",
            },
          });

          chatGateway.sendMessageToRoom(conversationId, aiMessage);
          return;
        }

        console.log(
          "[AI] No response from AI, falling back to keyword scripts",
        );
      } catch (error: any) {
        console.error(
          "[AI] AI auto-reply failed, falling back to keyword scripts:",
          error,
        );

        // Send friendly message when AI is down (quota/rate limit)
        const isQuotaError =
          error?.status === 429 ||
          error?.message?.includes("quota") ||
          error?.message?.includes("RESOURCE_EXHAUSTED");
        if (isQuotaError) {
          const sleepMessage = await this.prisma.chatMessage.create({
            data: {
              conversationId,
              senderId: "AI",
              senderType: "SYSTEM",
              content:
                "😴 Em AI xin phép đi ngủ tý nha! Hệ thống đang quá tải. Nhân viên hỗ trợ sẽ trả lời bạn sớm nhất có thể. Cảm ơn bạn đã kiên nhẫn! 💤",
              contentType: "TEXT",
            },
          });

          const chatGateway = this.moduleRef.get(ChatGateway, {
            strict: false,
          });
          chatGateway.sendMessageToRoom(conversationId, sleepMessage);
          return; // Don't fall through to keyword scripts
        }
      }
    }

    // Step 2: Fallback — keyword matching
    const scripts = await this.prisma.chatScript.findMany({
      where: { isActive: true },
      orderBy: { priority: "desc" },
    });

    const matchedScript = scripts.find((script) =>
      script.keywords.some((k) => lowerContent.includes(k.toLowerCase())),
    );

    if (matchedScript) {
      console.log(
        `[SCRIPT] Keyword match: "${matchedScript.keywords.join(", ")}"`,
      );
      const messageReply = await this.prisma.chatMessage.create({
        data: {
          conversationId,
          senderId: "SYSTEM",
          senderType: "SYSTEM",
          content: matchedScript.responseVi,
          contentType: "TEXT",
          scriptId: matchedScript.id,
        },
      });

      const chatGateway = this.moduleRef.get(ChatGateway, { strict: false });
      chatGateway.sendMessageToRoom(conversationId, messageReply);
    }
  }

  /**
   * Check if user is confirming or cancelling a pending order.
   */
  private async handlePendingOrderConfirmation(
    conversationId: string,
    userId: string,
    lowerContent: string,
  ): Promise<boolean> {
    // Get conversation with pending order
    const conv = await this.prisma.chatConversation.findUnique({
      where: { id: conversationId },
      select: { contextData: true },
    });

    const contextData = conv?.contextData as any;
    const pendingOrder = contextData?.pendingOrder;
    if (!pendingOrder) return false;

    // Check if expired (5 min timeout)
    if (pendingOrder.createdAt) {
      const elapsed = Date.now() - new Date(pendingOrder.createdAt).getTime();
      if (elapsed > 15 * 60 * 1000) {
        await this.clearPendingOrder(conversationId, contextData);
        return false;
      }
    }

    const isConfirm = CONFIRM_KEYWORDS.some((k) => lowerContent.includes(k));
    const isCancel = CANCEL_KEYWORDS.some((k) => lowerContent.includes(k));

    if (!isConfirm && !isCancel) return false;

    const chatGateway = this.moduleRef.get(ChatGateway, { strict: false });

    if (isCancel) {
      // Cancel pending order
      await this.clearPendingOrder(conversationId, contextData);
      const cancelMsg = await this.prisma.chatMessage.create({
        data: {
          conversationId,
          senderId: "AI",
          senderType: "SYSTEM",
          content: "❌ Đã hủy đơn hàng. Nếu cần gì thêm, hãy chat cho em nhé!",
          contentType: "TEXT",
        },
      });
      chatGateway.sendMessageToRoom(conversationId, cancelMsg);
      return true;
    }

    // isConfirm → create the order
    console.log(
      `[AI] User confirmed order: ${pendingOrder.productName} x${pendingOrder.quantity}`,
    );

    try {
      const orderResult = await this.createOrderFromChat(userId, pendingOrder);

      if (orderResult.success) {
        const priceStr = new Intl.NumberFormat("vi-VN").format(
          orderResult.total!,
        );
        const replyContent = `✅ Đã tạo đơn hàng thành công!\n📦 Mã đơn: **${orderResult.orderNumber}**\n💰 Tổng: ${priceStr}đ\n💳 Thanh toán: Ví (đã trừ tự động)\n\nCảm ơn anh/chị đã mua hàng! 🎉`;

        await this.clearPendingOrder(conversationId, contextData);

        const confirmMsg = await this.prisma.chatMessage.create({
          data: {
            conversationId,
            senderId: "AI",
            senderType: "SYSTEM",
            content: replyContent,
            contentType: "TEXT",
          },
        });
        chatGateway.sendMessageToRoom(conversationId, confirmMsg);
        return true;
      }

      // Insufficient balance → send deposit action buttons (keep pending order for retry)
      if (orderResult.errorCode === "INSUFFICIENT_BALANCE") {
        const textMsg = await this.prisma.chatMessage.create({
          data: {
            conversationId,
            senderId: "AI",
            senderType: "SYSTEM",
            content: `⚠️ ${orderResult.error}`,
            contentType: "TEXT",
          },
        });
        chatGateway.sendMessageToRoom(conversationId, textMsg);

        const btnMsg = await this.prisma.chatMessage.create({
          data: {
            conversationId,
            senderId: "AI",
            senderType: "SYSTEM",
            content: "Bạn muốn nạp tiền ngay để hoàn tất đơn hàng?",
            contentType: "ACTION_BUTTONS",
            attachments: {
              buttons: [
                {
                  label: "💰 Nạp tiền ngay",
                  action: "OPEN_DEPOSIT",
                  variant: "primary",
                },
                { label: "❌ Để sau", action: "DISMISS", variant: "secondary" },
              ],
              disabled: false,
            },
          },
        });
        chatGateway.sendMessageToRoom(conversationId, btnMsg);
        return true; // Don't clear pending order — user can retry after deposit
      }

      // Other errors
      await this.clearPendingOrder(conversationId, contextData);
      const errorMsg = await this.prisma.chatMessage.create({
        data: {
          conversationId,
          senderId: "AI",
          senderType: "SYSTEM",
          content: `⚠️ ${orderResult.error}`,
          contentType: "TEXT",
        },
      });
      chatGateway.sendMessageToRoom(conversationId, errorMsg);
      return true;
    } catch (error: any) {
      console.error("[AI] Order execution failed:", error.message);
      await this.clearPendingOrder(conversationId, contextData);

      const errorMsg = await this.prisma.chatMessage.create({
        data: {
          conversationId,
          senderId: "AI",
          senderType: "SYSTEM",
          content:
            "⚠️ Không thể tạo đơn hàng. Vui lòng thử lại sau hoặc đặt hàng qua trang sản phẩm.",
          contentType: "TEXT",
        },
      });
      chatGateway.sendMessageToRoom(conversationId, errorMsg);
      return true;
    }
  }

  /**
   * Clear pending order from conversation contextData.
   */
  private async clearPendingOrder(conversationId: string, contextData: any) {
    const newContext = { ...contextData };
    delete newContext.pendingOrder;
    await this.prisma.chatConversation.update({
      where: { id: conversationId },
      data: {
        contextData:
          Object.keys(newContext).length > 0 ? newContext : Prisma.DbNull,
      },
    });
  }

  /**
   * Handle action button clicks from frontend.
   */
  async handleChatAction(
    userId: string,
    conversationId: string,
    action: string,
    data?: any,
    messageId?: string,
  ) {
    // Verify ownership
    const conv = await this.prisma.chatConversation.findFirst({
      where: { id: conversationId, userId },
      select: { id: true, contextData: true },
    });
    if (!conv) throw new Error("Conversation not found or access denied");

    const chatGateway = this.moduleRef.get(ChatGateway, { strict: false });

    // Disable the button message (grey out after click)
    if (messageId) {
      const msg = await this.prisma.chatMessage.findUnique({
        where: { id: messageId },
        select: { attachments: true },
      });
      if (msg?.attachments) {
        await this.prisma.chatMessage.update({
          where: { id: messageId },
          data: {
            attachments: { ...(msg.attachments as any), disabled: true },
          },
        });
      }
    }

    switch (action) {
      case "CONFIRM_ORDER": {
        // Use existing pending order confirmation flow
        const contextData = conv.contextData as any;
        const pendingOrder = contextData?.pendingOrder;
        if (!pendingOrder) {
          const errMsg = await this.prisma.chatMessage.create({
            data: {
              conversationId,
              senderId: "AI",
              senderType: "SYSTEM",
              content: "⚠️ Đơn hàng đã hết hạn. Vui lòng đặt lại.",
              contentType: "TEXT",
            },
          });
          chatGateway.sendMessageToRoom(conversationId, errMsg);
          return errMsg;
        }

        try {
          const orderResult = await this.createOrderFromChat(
            userId,
            pendingOrder,
          );

          if (orderResult.success) {
            const priceStr = new Intl.NumberFormat("vi-VN").format(
              orderResult.total!,
            );
            const replyContent = `✅ Đã tạo đơn hàng thành công!\n📦 Mã đơn: **${orderResult.orderNumber}**\n💰 Tổng: ${priceStr}đ\n💳 Thanh toán: Ví (đã trừ tự động)\n\nCảm ơn anh/chị đã mua hàng! 🎉`;

            await this.clearPendingOrder(conversationId, contextData);

            const confirmMsg = await this.prisma.chatMessage.create({
              data: {
                conversationId,
                senderId: "AI",
                senderType: "SYSTEM",
                content: replyContent,
                contentType: "TEXT",
              },
            });
            chatGateway.sendMessageToRoom(conversationId, confirmMsg);
            return confirmMsg;
          }

          // Insufficient balance → deposit buttons (keep pending order)
          if (orderResult.errorCode === "INSUFFICIENT_BALANCE") {
            const textMsg = await this.prisma.chatMessage.create({
              data: {
                conversationId,
                senderId: "AI",
                senderType: "SYSTEM",
                content: `⚠️ ${orderResult.error}`,
                contentType: "TEXT",
              },
            });
            chatGateway.sendMessageToRoom(conversationId, textMsg);

            const btnMsg = await this.prisma.chatMessage.create({
              data: {
                conversationId,
                senderId: "AI",
                senderType: "SYSTEM",
                content: "Bạn muốn nạp tiền ngay để hoàn tất đơn hàng?",
                contentType: "ACTION_BUTTONS",
                attachments: {
                  buttons: [
                    {
                      label: "💰 Nạp tiền ngay",
                      action: "OPEN_DEPOSIT",
                      variant: "primary",
                    },
                    {
                      label: "❌ Để sau",
                      action: "DISMISS",
                      variant: "secondary",
                    },
                  ],
                  disabled: false,
                },
              },
            });
            chatGateway.sendMessageToRoom(conversationId, btnMsg);
            return btnMsg;
          }

          // Other errors
          await this.clearPendingOrder(conversationId, contextData);
          const errorReply = await this.prisma.chatMessage.create({
            data: {
              conversationId,
              senderId: "AI",
              senderType: "SYSTEM",
              content: `⚠️ ${orderResult.error}`,
              contentType: "TEXT",
            },
          });
          chatGateway.sendMessageToRoom(conversationId, errorReply);
          return errorReply;
        } catch (error: any) {
          await this.clearPendingOrder(conversationId, conv.contextData as any);
          const errorMsg = await this.prisma.chatMessage.create({
            data: {
              conversationId,
              senderId: "AI",
              senderType: "SYSTEM",
              content: "⚠️ Không thể tạo đơn hàng. Vui lòng thử lại sau.",
              contentType: "TEXT",
            },
          });
          chatGateway.sendMessageToRoom(conversationId, errorMsg);
          return errorMsg;
        }
      }

      case "CANCEL_ORDER": {
        const contextData = conv.contextData as any;
        if (contextData?.pendingOrder) {
          await this.clearPendingOrder(conversationId, contextData);
        }
        const cancelMsg = await this.prisma.chatMessage.create({
          data: {
            conversationId,
            senderId: "AI",
            senderType: "SYSTEM",
            content: "❌ Đã hủy. Nếu cần gì thêm, chat cho em nhé!",
            contentType: "TEXT",
          },
        });
        chatGateway.sendMessageToRoom(conversationId, cancelMsg);
        return cancelMsg;
      }

      case "OPEN_DEPOSIT": {
        // Handled client-side (opens deposit dialog)
        // Button already disabled above — nothing else to do server-side
        return { success: true, action: "OPEN_DEPOSIT" };
      }

      case "SELECT_LANGUAGE": {
        const locale = data?.locale === "en" ? "en" : "vi";

        // Store locale in contextData
        await this.prisma.chatConversation.update({
          where: { id: conversationId },
          data: {
            contextData: {
              ...((conv.contextData as any) || {}),
              locale,
            },
          },
        });

        // Send welcome guide in selected language
        const guide =
          locale === "en"
            ? ChatService.WELCOME_GUIDE_EN
            : ChatService.WELCOME_GUIDE_VI;

        const welcomeMsg = await this.prisma.chatMessage.create({
          data: {
            conversationId,
            senderId: "AI",
            senderType: "SYSTEM",
            content: guide,
            contentType: "TEXT",
          },
        });
        chatGateway.sendMessageToRoom(conversationId, welcomeMsg);
        return welcomeMsg;
      }

      case "DISMISS": {
        const ctxData = conv.contextData as any;
        if (ctxData?.pendingOrder) {
          await this.clearPendingOrder(conversationId, ctxData);
        }
        return { success: true, action: "DISMISS" };
      }

      case "CREATE_ORDER": {
        // "Buy Now" button → create pending order then ask to confirm
        if (!data?.productId) throw new Error("Missing productId");

        const product = await this.prisma.product.findUnique({
          where: { id: data.productId },
          select: { id: true, nameVi: true, price: true },
        });
        if (!product) throw new Error("Sản phẩm không tồn tại");

        const qty = data.quantity || 1;
        const total = Number(product.price) * qty;
        const priceStr = new Intl.NumberFormat("vi-VN").format(total);

        // Store pending order
        await this.prisma.chatConversation.update({
          where: { id: conversationId },
          data: {
            contextData: {
              ...((conv.contextData as any) || {}),
              pendingOrder: {
                productId: product.id,
                productName: product.nameVi,
                quantity: qty,
                unitPrice: Number(product.price),
                total,
                createdAt: new Date().toISOString(),
              },
            },
          },
        });

        // Send order summary
        const textMsg = await this.prisma.chatMessage.create({
          data: {
            conversationId,
            senderId: "AI",
            senderType: "SYSTEM",
            content: `🛒 Xác nhận đơn hàng:\n📦 ${product.nameVi} x${qty}\n💰 Tổng: ${priceStr}đ\n💳 Thanh toán: Trừ ví tự động`,
            contentType: "TEXT",
          },
        });
        chatGateway.sendMessageToRoom(conversationId, textMsg);

        // Send confirm/cancel buttons
        const btnMsg = await this.prisma.chatMessage.create({
          data: {
            conversationId,
            senderId: "AI",
            senderType: "SYSTEM",
            content: "Anh/chị xác nhận đặt hàng?",
            contentType: "ACTION_BUTTONS",
            attachments: {
              buttons: [
                {
                  label: "✅ Xác nhận",
                  action: "CONFIRM_ORDER",
                  variant: "primary",
                },
                {
                  label: "❌ Hủy",
                  action: "CANCEL_ORDER",
                  variant: "secondary",
                },
              ],
              disabled: false,
            },
          },
        });
        chatGateway.sendMessageToRoom(conversationId, btnMsg);
        return btnMsg;
      }

      default: {
        return { success: true };
      }
    }
  }

  /**
   * Create order from confirmed pending order — wallet payment only.
   */
  private async createOrderFromChat(
    userId: string,
    pendingOrder: {
      productId: string;
      productName: string;
      quantity: number;
      unitPrice: number;
      total: number;
    },
  ): Promise<{
    success: boolean;
    orderNumber?: string;
    total?: number;
    error?: string;
    errorCode?: string;
  }> {
    // 1. Re-validate product exists
    const product = await this.prisma.product.findUnique({
      where: { id: pendingOrder.productId },
      select: { id: true, nameVi: true, sku: true, price: true },
    });

    if (!product) {
      return {
        success: false,
        error: `Sản phẩm "${pendingOrder.productName}" không tồn tại.`,
      };
    }

    // 2. Use real DB price (not cached)
    const unitPrice = Number(product.price);
    const total = unitPrice * pendingOrder.quantity;

    // 3. Check wallet balance
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { walletBalance: true },
    });

    if (!user || Number(user.walletBalance) < total) {
      const priceStr = new Intl.NumberFormat("vi-VN").format(total);
      const balance = user
        ? new Intl.NumberFormat("vi-VN").format(Number(user.walletBalance))
        : "0";
      return {
        success: false,
        errorCode: "INSUFFICIENT_BALANCE",
        error: `Số dư ví không đủ (cần ${priceStr}đ, hiện có ${balance}đ). Vui lòng nạp thêm tiền vào ví.`,
      };
    }

    // 4. Create order via OrdersService (lazy load to avoid circular dep)
    try {
      const ordersService = this.moduleRef.get(OrdersService, {
        strict: false,
      });
      const orderResult = await ordersService.createOrder(userId, {
        items: [
          {
            productId: product.id,
            productName: product.nameVi,
            productSku: product.sku || product.id,
            quantity: pendingOrder.quantity,
            unitPrice,
            totalPrice: total,
          },
        ],
        paymentMethod: "WALLET",
        subtotal: total,
        discount: 0,
        total,
      });

      console.log(
        `[AI] Auto-order created: ${orderResult.order?.orderNumber || "unknown"}`,
      );
      return {
        success: true,
        orderNumber: orderResult.order?.orderNumber,
        total,
      };
    } catch (error: any) {
      console.error("[AI] Order creation failed:", error.message);
      return { success: false, error: error.message || "Lỗi tạo đơn hàng." };
    }
  }

  // Admin methods
  async adminReply(adminId: string, conversationId: string, content: string) {
    // Create admin message
    const message = await this.prisma.chatMessage.create({
      data: {
        conversationId,
        senderId: adminId,
        senderType: "ADMIN",
        content,
        contentType: "TEXT",
      },
    });

    // Broadcast to room
    const chatGateway = this.moduleRef.get(ChatGateway, { strict: false });
    chatGateway.sendMessageToRoom(conversationId, message);

    // Update conversation
    await this.prisma.chatConversation.update({
      where: { id: conversationId },
      data: {
        lastMessageAt: new Date(),
      },
    });

    return message;
  }

  async closeConversation(conversationId: string) {
    return this.prisma.chatConversation.update({
      where: { id: conversationId },
      data: { status: "CLOSED" },
    });
  }

  async markAsRead(conversationId: string, userId?: string, role?: string) {
    // Ownership check: customers can only mark their own conversations
    if (userId && role && !["ADMIN", "STAFF", "SUPER_ADMIN"].includes(role)) {
      const conversation = await this.prisma.chatConversation.findFirst({
        where: { id: conversationId, userId },
      });
      if (!conversation) {
        throw new Error("Conversation not found or access denied");
      }
    }
    // Mark all messages as read
    await this.prisma.chatMessage.updateMany({
      where: { conversationId, isRead: false },
      data: { isRead: true },
    });

    // Reset unread count
    return this.prisma.chatConversation.update({
      where: { id: conversationId },
      data: { unreadCount: 0 },
    });
  }

  // Assign conversation to staff member
  async assignConversation(conversationId: string, staffId: string) {
    // Verify staff exists and has correct role
    const staff = await this.prisma.user.findFirst({
      where: {
        id: staffId,
        role: { in: ["ADMIN", "STAFF", "SUPER_ADMIN"] },
      },
    });

    if (!staff) {
      throw new Error("Staff member not found");
    }

    const conversation = await this.prisma.chatConversation.update({
      where: { id: conversationId },
      data: {
        assignedToId: staffId,
        status: "OPEN", // Ensure it's open when assigned
      },
      include: {
        user: { select: { id: true, email: true, fullName: true } },
        assignedTo: { select: { id: true, email: true, fullName: true } },
      },
    });

    // Send system message about assignment
    const systemMessage = await this.prisma.chatMessage.create({
      data: {
        conversationId,
        senderId: "SYSTEM",
        senderType: "SYSTEM",
        content: `Cuộc hội thoại đã được giao cho ${staff.fullName || staff.email}`,
        contentType: "TEXT",
      },
    });

    const chatGateway = this.moduleRef.get(ChatGateway, { strict: false });
    chatGateway.sendMessageToRoom(conversationId, systemMessage);

    return conversation;
  }

  // Unassign conversation (hand back to AI)
  async unassignConversation(conversationId: string) {
    const conversation = await this.prisma.chatConversation.update({
      where: { id: conversationId },
      data: {
        assignedToId: null,
        status: "OPEN",
      },
    });

    const systemMessage = await this.prisma.chatMessage.create({
      data: {
        conversationId,
        senderId: "SYSTEM",
        senderType: "SYSTEM",
        content:
          "🤖 Cuộc hội thoại đã được chuyển lại cho AI. Bot sẽ tự động trả lời.",
        contentType: "TEXT",
      },
    });

    const chatGateway = this.moduleRef.get(ChatGateway, { strict: false });
    chatGateway.sendMessageToRoom(conversationId, systemMessage);

    return conversation;
  }

  // Resolve conversation (mark as resolved/closed)
  async resolveConversation(conversationId: string, adminId: string) {
    const conversation = await this.prisma.chatConversation.update({
      where: { id: conversationId },
      data: {
        status: "RESOLVED",
        resolvedAt: new Date(),
        resolvedById: adminId,
      },
      include: {
        user: { select: { id: true, email: true, fullName: true } },
      },
    });

    // Send system message
    const systemMessage = await this.prisma.chatMessage.create({
      data: {
        conversationId,
        senderId: "SYSTEM",
        senderType: "SYSTEM",
        content:
          "✅ Cuộc hội thoại đã được đánh dấu là đã giải quyết. Cảm ơn bạn đã liên hệ!",
        contentType: "TEXT",
      },
    });

    const chatGateway = this.moduleRef.get(ChatGateway, { strict: false });
    chatGateway.sendMessageToRoom(conversationId, systemMessage);

    return conversation;
  }

  // Reopen a closed/resolved conversation — clear assignment so AI can resume
  async reopenConversation(conversationId: string) {
    return this.prisma.chatConversation.update({
      where: { id: conversationId },
      data: {
        status: "OPEN",
        resolvedAt: null,
        resolvedById: null,
        assignedToId: null, // Clear staff assignment → AI resumes
      },
    });
  }

  // Get quick reply templates
  async getQuickReplies() {
    return this.prisma.chatQuickReply.findMany({
      where: { isActive: true },
      orderBy: [{ category: "asc" }, { title: "asc" }],
    });
  }

  // Create quick reply template
  async createQuickReply(data: {
    title: string;
    content: string;
    category?: string;
  }) {
    return this.prisma.chatQuickReply.create({
      data: {
        title: data.title,
        content: data.content,
        category: data.category || "GENERAL",
        isActive: true,
      },
    });
  }

  // Get staff list for assignment
  async getStaffList() {
    return this.prisma.user.findMany({
      where: {
        role: { in: ["ADMIN", "STAFF", "SUPER_ADMIN"] },
        status: "ACTIVE",
      },
      select: {
        id: true,
        email: true,
        fullName: true,
        role: true,
        avatar: true,
      },
      orderBy: { fullName: "asc" },
    });
  }

  // ============================================
  // AUTO-CLOSE IDLE CONVERSATIONS (runs every hour)
  // ============================================
  private readonly cronLogger = new Logger("ChatAutoClose");

  @Cron(CronExpression.EVERY_HOUR)
  async autoCloseIdleConversations() {
    const idleThreshold = new Date(Date.now() - 24 * 60 * 60 * 1000); // 24 hours ago

    const idleConversations = await this.prisma.chatConversation.findMany({
      where: {
        status: "OPEN",
        lastMessageAt: { lt: idleThreshold },
      },
      select: { id: true },
    });

    if (idleConversations.length === 0) return;

    this.cronLogger.log(
      `Auto-closing ${idleConversations.length} idle conversations (no messages for 24h)`,
    );

    for (const conv of idleConversations) {
      try {
        // Send system message before closing
        await this.prisma.chatMessage.create({
          data: {
            conversationId: conv.id,
            senderId: "SYSTEM",
            senderType: "SYSTEM",
            content:
              "\u23f0 Cu\u1ed9c h\u1ed9i tho\u1ea1i \u0111\u00e3 \u0111\u01b0\u1ee3c t\u1ef1 \u0111\u1ed9ng \u0111\u00f3ng do kh\u00f4ng c\u00f3 ho\u1ea1t \u0111\u1ed9ng trong 24 gi\u1edd. B\u1ea1n c\u00f3 th\u1ec3 t\u1ea1o cu\u1ed9c h\u1ed9i tho\u1ea1i m\u1edbi n\u1ebfu c\u1ea7n h\u1ed7 tr\u1ee3.",
            contentType: "TEXT",
          },
        });

        await this.prisma.chatConversation.update({
          where: { id: conv.id },
          data: {
            status: "RESOLVED",
            resolvedAt: new Date(),
          },
        });
      } catch (error: any) {
        this.cronLogger.error(
          `Failed to auto-close conversation ${conv.id}: ${error.message}`,
        );
      }
    }

    this.cronLogger.log(
      `Auto-closed ${idleConversations.length} idle conversations`,
    );
  }
}
