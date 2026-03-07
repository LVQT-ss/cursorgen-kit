import { Injectable, Inject, forwardRef } from '@nestjs/common';
import { ModuleRef } from '@nestjs/core';
import { PrismaService } from '../../database/prisma.service';
import { CreateMessageDto } from './dto/create-message.dto';
import { ChatGateway } from './chat.gateway';
import { Prisma } from '@prisma/client';
import { NotificationService } from '../notification/notification.service';
import { AIService } from '../ai/ai.service';
import { OrdersService } from '../orders/orders.service';

// Keywords that indicate user confirmation
const CONFIRM_KEYWORDS = ['có', 'xác nhận', 'đồng ý', 'ok', 'mua', 'đặt', 'chốt', 'yes', 'confirm', 'đặt đi', 'mua đi', 'lấy', 'được'];
const CANCEL_KEYWORDS = ['không', 'hủy', 'thôi', 'cancel', 'no', 'bỏ', 'đừng'];

export interface CreateConversationParams {
    userId: string;
    type?: string;
    domainTypeId?: string;
    categoryId?: string;
    productId?: string;
    orderId?: string;
    contextData?: any;
}

@Injectable()
export class ChatService {
    constructor(
        private readonly prisma: PrismaService,
        private moduleRef: ModuleRef,
        @Inject(forwardRef(() => NotificationService))
        private notificationService: NotificationService,
        private readonly aiService: AIService,
    ) { }


    async createConversation(params: CreateConversationParams) {
        return this.prisma.chatConversation.create({
            data: {
                userId: params.userId,
                status: 'OPEN',
                type: params.type || 'GENERAL',
                domainTypeId: params.domainTypeId,
                categoryId: params.categoryId,
                productId: params.productId,
                orderId: params.orderId,
                contextData: params.contextData
            },
            include: { messages: true }
        });
    }

    async getConversations(userId: string, role: string, permissions: string[] = []) {
        // Base where clause
        let where: Prisma.ChatConversationWhereInput = {};

        if (role === 'CUSTOMER') {
            // Customers see only their own
            where.userId = userId;
        } else {
            // Admins: Apply Permission Filters
            if (role !== 'SUPER_ADMIN') {
                const typeFilters: string[] = [];
                const domainFilters: string[] = [];

                // 1. Check Chat Types
                if (permissions.includes('chat:general')) typeFilters.push('GENERAL');
                if (permissions.includes('chat:order')) typeFilters.push('ORDER', 'PRODUCT'); // Merge product into order support often

                // 2. Check Service Type permissions - map to domainType codes
                // game_topup -> STEAM, VALORANT, MOBILE_LEGENDS, etc.
                // social_media -> ACCOUNTS (Netflix, Spotify, etc.)
                // boosting -> CS2_SKINS, etc.
                const serviceTypeToDomains: Record<string, string[]> = {
                    'chat:service:game_topup': ['GAME_TOPUP', 'STEAM', 'VALORANT'],
                    'chat:service:social_media': ['ACCOUNTS', 'NETFLIX', 'SPOTIFY', 'YOUTUBE'],
                    'chat:service:boosting': ['BOOSTING', 'CS2_SKINS', 'CS2SKINS'],
                };

                permissions.forEach(p => {
                    if (serviceTypeToDomains[p]) {
                        domainFilters.push(...serviceTypeToDomains[p]);
                    }
                });

                // 3. Check Domain Specifics
                permissions.forEach(p => {
                    if (p.startsWith('chat:domain:')) {
                        const domainCode = p.split(':')[2];
                        domainFilters.push(domainCode);
                    }
                });

                // Construct complex OR query
                const orConditions: Prisma.ChatConversationWhereInput[] = [];

                if (typeFilters.length > 0) {
                    orConditions.push({ type: { in: typeFilters } });
                }

                if (domainFilters.length > 0) {
                    const domains = await this.prisma.domainType.findMany({
                        where: { code: { in: domainFilters } },
                        select: { id: true }
                    });
                    const domainIds = domains.map(d => d.id);
                    if (domainIds.length > 0) {
                        orConditions.push({ domainTypeId: { in: domainIds } });
                    }
                }

                if (orConditions.length > 0) {
                    where.OR = orConditions;
                } else {
                    return [];
                }
            }
        }

        return this.prisma.chatConversation.findMany({
            where,
            include: {
                user: { select: { id: true, email: true, fullName: true, avatar: true } },
                domainType: { select: { code: true, nameVi: true, nameEn: true } },
                product: { select: { nameVi: true } },
                order: { select: { orderNumber: true } },
                messages: {
                    orderBy: { createdAt: 'desc' },
                    take: 1
                }
            },
            orderBy: { lastMessageAt: 'desc' }
        });
    }

    async getMessages(conversationId: string, userId?: string, role?: string) {
        if (userId && role && !['ADMIN', 'STAFF', 'SUPER_ADMIN'].includes(role)) {
            const conversation = await this.prisma.chatConversation.findFirst({
                where: { id: conversationId, userId },
            });
            if (!conversation) {
                throw new Error('Conversation not found or access denied');
            }
        }
        return this.prisma.chatMessage.findMany({
            where: { conversationId },
            orderBy: { createdAt: 'asc' }
        });
    }

    async sendMessage(userId: string, dto: CreateMessageDto) {
        // 1. Find or create conversation
        let conversationId = dto.conversationId;

        if (!conversationId) {
            const where: Prisma.ChatConversationWhereInput = {
                userId,
                status: 'OPEN',
                type: dto.type || 'GENERAL'
            };

            if (dto.orderId) where.orderId = dto.orderId;
            if (dto.productId) where.productId = dto.productId;

            const conv = await this.prisma.chatConversation.findFirst({ where });

            if (conv) {
                conversationId = conv.id;
            } else {
                conversationId = (await this.createConversation({
                    userId,
                    type: dto.type,
                    domainTypeId: dto.domainTypeId,
                    categoryId: dto.categoryId,
                    productId: dto.productId,
                    orderId: dto.orderId,
                    contextData: dto.contextData
                })).id;
            }
        }

        // 2. Create message
        const message = await this.prisma.chatMessage.create({
            data: {
                conversationId,
                senderId: userId,
                senderType: 'USER',
                content: dto.content,
                contentType: 'TEXT',
            }
        });

        // 2b. Broadcast to room
        const chatGateway = this.moduleRef.get(ChatGateway, { strict: false });
        chatGateway.sendMessageToRoom(conversationId, message);

        // 3. Auto-reply: keyword first → AI fallback
        this.handleAutoReply(conversationId, userId, dto.content);

        // 4. Update conversation
        await this.prisma.chatConversation.update({
            where: { id: conversationId },
            data: {
                lastMessageAt: new Date(),
                unreadCount: { increment: 1 }
            }
        });

        // 5. Send notification to admins about new chat message
        this.notifyAdminsNewChat(userId, conversationId, dto.content).catch(console.error);

        return message;
    }



    /**
     * Smart auto-reply: AI first (when available), keyword scripts as fallback.
     * Includes 2-step confirmation flow for orders.
     */
    private async handleAutoReply(conversationId: string, userId: string, content: string) {
        const lowerContent = content.toLowerCase().trim();

        // Step 0: Check if user is confirming/cancelling a pending order
        const pendingHandled = await this.handlePendingOrderConfirmation(conversationId, userId, lowerContent);
        if (pendingHandled) return;

        // Step 1: Try AI first (smarter, understands context)
        if (this.aiService.isAvailable) {
            try {
                console.log(`[AI] Processing message for conv ${conversationId}: "${content.substring(0, 50)}..."`);
                const aiResult = await this.aiService.generateReply(conversationId, userId, content);

                if (aiResult) {
                    console.log(`[AI] Got reply: action=${aiResult.action.type}, confidence=${aiResult.confidence}`);

                    let replyContent = aiResult.message;

                    if (aiResult.action.type === 'SUGGEST_PRODUCT' && aiResult.action.productId) {
                        const product = await this.prisma.product.findUnique({
                            where: { id: aiResult.action.productId },
                            select: { nameVi: true, price: true, slugVi: true, category: { select: { slugVi: true, domainType: { select: { code: true } } } } }
                        });
                        if (product) {
                            const price = new Intl.NumberFormat('vi-VN').format(Number(product.price));
                            replyContent += `\n\n🎮 **${product.nameVi}** — ${price}đ`;
                        }
                    }

                    if (aiResult.action.type === 'CREATE_ORDER' && aiResult.action.productId) {
                        // Save pending order → ask for confirmation
                        const product = await this.prisma.product.findUnique({
                            where: { id: aiResult.action.productId },
                            select: { id: true, nameVi: true, price: true },
                        });

                        if (product) {
                            const qty = aiResult.action.quantity || 1;
                            const total = Number(product.price) * qty;
                            const priceStr = new Intl.NumberFormat('vi-VN').format(total);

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

                            console.log(`[AI] Pending order saved: ${product.nameVi} x${qty} = ${total}`);
                            replyContent += `\n\n🛒 **Xác nhận đơn hàng:**\n📦 ${product.nameVi} x${qty}\n💰 Tổng: ${priceStr}đ\n💳 Thanh toán: Trừ ví tự động\n\n👉 Trả lời **"có"** hoặc **"xác nhận"** để đặt hàng.\n👉 Trả lời **"không"** hoặc **"hủy"** để hủy.`;
                        } else {
                            replyContent += '\n\n⚠️ Không tìm thấy sản phẩm này.';
                        }
                    }

                    if (aiResult.action.type === 'ESCALATE') {
                        replyContent += '\n\n🔄 Em đang chuyển cuộc hội thoại cho nhân viên hỗ trợ. Vui lòng chờ trong giây lát...';
                    }

                    // Send AI reply
                    const aiMessage = await this.prisma.chatMessage.create({
                        data: {
                            conversationId,
                            senderId: 'AI',
                            senderType: 'SYSTEM',
                            content: replyContent,
                            contentType: 'TEXT',
                        }
                    });

                    const chatGateway = this.moduleRef.get(ChatGateway, { strict: false });
                    chatGateway.sendMessageToRoom(conversationId, aiMessage);
                    return;
                }

                console.log('[AI] No response from AI, falling back to keyword scripts');
            } catch (error) {
                console.error('[AI] AI auto-reply failed, falling back to keyword scripts:', error);
            }
        }

        // Step 2: Fallback — keyword matching
        const scripts = await this.prisma.chatScript.findMany({
            where: { isActive: true },
            orderBy: { priority: 'desc' }
        });

        const matchedScript = scripts.find(script =>
            script.keywords.some(k => lowerContent.includes(k.toLowerCase()))
        );

        if (matchedScript) {
            console.log(`[SCRIPT] Keyword match: "${matchedScript.keywords.join(', ')}"`);
            const messageReply = await this.prisma.chatMessage.create({
                data: {
                    conversationId,
                    senderId: 'SYSTEM',
                    senderType: 'SYSTEM',
                    content: matchedScript.responseVi,
                    contentType: 'TEXT',
                    scriptId: matchedScript.id
                }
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
            if (elapsed > 5 * 60 * 1000) {
                await this.clearPendingOrder(conversationId, contextData);
                return false;
            }
        }

        const isConfirm = CONFIRM_KEYWORDS.some(k => lowerContent.includes(k));
        const isCancel = CANCEL_KEYWORDS.some(k => lowerContent.includes(k));

        if (!isConfirm && !isCancel) return false;

        const chatGateway = this.moduleRef.get(ChatGateway, { strict: false });

        if (isCancel) {
            // Cancel pending order
            await this.clearPendingOrder(conversationId, contextData);
            const cancelMsg = await this.prisma.chatMessage.create({
                data: {
                    conversationId,
                    senderId: 'AI',
                    senderType: 'SYSTEM',
                    content: '❌ Đã hủy đơn hàng. Nếu cần gì thêm, hãy chat cho em nhé!',
                    contentType: 'TEXT',
                }
            });
            chatGateway.sendMessageToRoom(conversationId, cancelMsg);
            return true;
        }

        // isConfirm → create the order
        console.log(`[AI] User confirmed order: ${pendingOrder.productName} x${pendingOrder.quantity}`);

        try {
            const orderResult = await this.createOrderFromChat(userId, pendingOrder);

            let replyContent: string;
            if (orderResult.success) {
                const priceStr = new Intl.NumberFormat('vi-VN').format(orderResult.total!);
                replyContent = `✅ Đã tạo đơn hàng thành công!\n📦 Mã đơn: **${orderResult.orderNumber}**\n💰 Tổng: ${priceStr}đ\n💳 Thanh toán: Ví (đã trừ tự động)\n\nCảm ơn anh/chị đã mua hàng! 🎉`;
            } else {
                replyContent = `⚠️ ${orderResult.error}`;
            }

            // Clear pending order
            await this.clearPendingOrder(conversationId, contextData);

            const confirmMsg = await this.prisma.chatMessage.create({
                data: {
                    conversationId,
                    senderId: 'AI',
                    senderType: 'SYSTEM',
                    content: replyContent,
                    contentType: 'TEXT',
                }
            });
            chatGateway.sendMessageToRoom(conversationId, confirmMsg);
            return true;
        } catch (error: any) {
            console.error('[AI] Order execution failed:', error.message);
            await this.clearPendingOrder(conversationId, contextData);

            const errorMsg = await this.prisma.chatMessage.create({
                data: {
                    conversationId,
                    senderId: 'AI',
                    senderType: 'SYSTEM',
                    content: '⚠️ Không thể tạo đơn hàng. Vui lòng thử lại sau hoặc đặt hàng qua trang sản phẩm.',
                    contentType: 'TEXT',
                }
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
            data: { contextData: Object.keys(newContext).length > 0 ? newContext : Prisma.DbNull },
        });
    }

    /**
     * Create order from confirmed pending order — wallet payment only.
     */
    private async createOrderFromChat(
        userId: string,
        pendingOrder: { productId: string; productName: string; quantity: number; unitPrice: number; total: number },
    ): Promise<{ success: boolean; orderNumber?: string; total?: number; error?: string }> {
        // 1. Re-validate product exists
        const product = await this.prisma.product.findUnique({
            where: { id: pendingOrder.productId },
            select: { id: true, nameVi: true, sku: true, price: true },
        });

        if (!product) {
            return { success: false, error: `Sản phẩm "${pendingOrder.productName}" không tồn tại.` };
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
            const priceStr = new Intl.NumberFormat('vi-VN').format(total);
            return {
                success: false,
                error: `Số dư ví không đủ (cần ${priceStr}đ). Vui lòng nạp thêm tiền vào ví rồi thử lại.`,
            };
        }

        // 4. Create order via OrdersService (lazy load to avoid circular dep)
        try {
            const ordersService = this.moduleRef.get(OrdersService, { strict: false });
            const orderResult = await ordersService.createOrder(userId, {
                items: [{
                    productId: product.id,
                    productName: product.nameVi,
                    productSku: product.sku || product.id,
                    quantity: pendingOrder.quantity,
                    unitPrice,
                    totalPrice: total,
                }],
                paymentMethod: 'WALLET',
                subtotal: total,
                discount: 0,
                total,
            });

            console.log(`[AI] Auto-order created: ${orderResult.order?.orderNumber || 'unknown'}`);
            return { success: true, orderNumber: orderResult.order?.orderNumber, total };
        } catch (error: any) {
            console.error('[AI] Order creation failed:', error.message);
            return { success: false, error: error.message || 'Lỗi tạo đơn hàng.' };
        }
    }

    // Admin methods
    async adminReply(adminId: string, conversationId: string, content: string) {
        // Create admin message
        const message = await this.prisma.chatMessage.create({
            data: {
                conversationId,
                senderId: adminId,
                senderType: 'ADMIN',
                content,
                contentType: 'TEXT',
            }
        });

        // Broadcast to room
        const chatGateway = this.moduleRef.get(ChatGateway, { strict: false });
        chatGateway.sendMessageToRoom(conversationId, message);

        // Update conversation
        await this.prisma.chatConversation.update({
            where: { id: conversationId },
            data: {
                lastMessageAt: new Date(),
            }
        });

        return message;
    }

    async closeConversation(conversationId: string) {
        return this.prisma.chatConversation.update({
            where: { id: conversationId },
            data: { status: 'CLOSED' }
        });
    }

    async markAsRead(conversationId: string, userId?: string, role?: string) {
        // Ownership check: customers can only mark their own conversations
        if (userId && role && !['ADMIN', 'STAFF', 'SUPER_ADMIN'].includes(role)) {
            const conversation = await this.prisma.chatConversation.findFirst({
                where: { id: conversationId, userId },
            });
            if (!conversation) {
                throw new Error('Conversation not found or access denied');
            }
        }
        // Mark all messages as read
        await this.prisma.chatMessage.updateMany({
            where: { conversationId, isRead: false },
            data: { isRead: true }
        });

        // Reset unread count
        return this.prisma.chatConversation.update({
            where: { id: conversationId },
            data: { unreadCount: 0 }
        });
    }

    // Assign conversation to staff member
    async assignConversation(conversationId: string, staffId: string) {
        // Verify staff exists and has correct role
        const staff = await this.prisma.user.findFirst({
            where: {
                id: staffId,
                role: { in: ['ADMIN', 'STAFF', 'SUPER_ADMIN'] }
            }
        });

        if (!staff) {
            throw new Error('Staff member not found');
        }

        const conversation = await this.prisma.chatConversation.update({
            where: { id: conversationId },
            data: {
                assignedToId: staffId,
                status: 'OPEN' // Ensure it's open when assigned
            },
            include: {
                user: { select: { id: true, email: true, fullName: true } },
                assignedTo: { select: { id: true, email: true, fullName: true } }
            }
        });

        // Send system message about assignment
        const systemMessage = await this.prisma.chatMessage.create({
            data: {
                conversationId,
                senderId: 'SYSTEM',
                senderType: 'SYSTEM',
                content: `Cuộc hội thoại đã được giao cho ${staff.fullName || staff.email}`,
                contentType: 'TEXT'
            }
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
                status: 'RESOLVED',
                resolvedAt: new Date(),
                resolvedById: adminId
            },
            include: {
                user: { select: { id: true, email: true, fullName: true } }
            }
        });

        // Send system message
        const systemMessage = await this.prisma.chatMessage.create({
            data: {
                conversationId,
                senderId: 'SYSTEM',
                senderType: 'SYSTEM',
                content: '✅ Cuộc hội thoại đã được đánh dấu là đã giải quyết. Cảm ơn bạn đã liên hệ!',
                contentType: 'TEXT'
            }
        });

        const chatGateway = this.moduleRef.get(ChatGateway, { strict: false });
        chatGateway.sendMessageToRoom(conversationId, systemMessage);

        return conversation;
    }

    // Reopen a closed/resolved conversation
    async reopenConversation(conversationId: string) {
        return this.prisma.chatConversation.update({
            where: { id: conversationId },
            data: {
                status: 'OPEN',
                resolvedAt: null,
                resolvedById: null
            }
        });
    }

    // Get quick reply templates
    async getQuickReplies() {
        return this.prisma.chatQuickReply.findMany({
            where: { isActive: true },
            orderBy: [
                { category: 'asc' },
                { title: 'asc' }
            ]
        });
    }

    // Create quick reply template
    async createQuickReply(data: { title: string; content: string; category?: string }) {
        return this.prisma.chatQuickReply.create({
            data: {
                title: data.title,
                content: data.content,
                category: data.category || 'GENERAL',
                isActive: true
            }
        });
    }

    // Get staff list for assignment
    async getStaffList() {
        return this.prisma.user.findMany({
            where: {
                role: { in: ['ADMIN', 'STAFF', 'SUPER_ADMIN'] },
                status: 'ACTIVE'
            },
            select: {
                id: true,
                email: true,
                fullName: true,
                role: true,
                avatar: true
            },
            orderBy: { fullName: 'asc' }
        });
    }

    // =============================================
    // NOTIFICATION HELPERS
    // =============================================

    private async notifyAdminsNewChat(userId: string, conversationId: string, messagePreview: string) {
        // Get user info
        const user = await this.prisma.user.findUnique({
            where: { id: userId },
            select: { fullName: true, email: true }
        });

        const userName = user?.fullName || user?.email || 'Khách';
        const preview = messagePreview.length > 50 ? messagePreview.substring(0, 50) + '...' : messagePreview;

        // Get all admin/staff users
        const admins = await this.prisma.user.findMany({
            where: {
                role: { in: ['ADMIN', 'STAFF', 'SUPER_ADMIN'] },
                status: 'ACTIVE',
            },
            select: { id: true },
        });

        // Send notification to each admin/staff
        for (const admin of admins) {
            await this.notificationService.create(admin.id, {
                titleVi: '💬 Tin nhắn mới',
                titleEn: '💬 New Message',
                messageVi: `${userName}: ${preview}`,
                messageEn: `${userName}: ${preview}`,
                type: 'CHAT_NEW_MESSAGE',
                data: { conversationId, userId, userName },
            });
        }
    }
}
