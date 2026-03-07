import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { GeminiProvider, GeminiMessage } from './providers/gemini.provider';
import { buildSystemPrompt, buildProductCatalog, DEFAULT_FAQ } from './prompts/system-prompt';

export interface AIReplyResult {
      message: string;
      action: {
            type: 'NONE' | 'SUGGEST_PRODUCT' | 'CREATE_ORDER' | 'ESCALATE';
            productId?: string;
            productName?: string;
            quantity?: number;
            reason?: string;
      };
      confidence: number;
}

const AI_RATE_LIMIT_MAP = new Map<string, { count: number; resetAt: number }>();
const AI_RATE_LIMIT_MAX = 5; // max 10 AI calls per minute per user
const AI_RATE_LIMIT_WINDOW = 60_000; // 1 minute

@Injectable()
export class AIService {
      private readonly logger = new Logger(AIService.name);
      private productCatalogCache: string | null = null;
      private catalogCacheExpiry = 0;
      private readonly CATALOG_CACHE_TTL = 5 * 60 * 1000; // 5 minutes

      constructor(
            private readonly prisma: PrismaService,
            private readonly gemini: GeminiProvider,
      ) { }

      /**
       * Check if AI is available (API key configured)
       */
      get isAvailable(): boolean {
            return this.gemini.isAvailable;
      }

      /**
       * Generate an AI reply for a user message in a conversation.
       */
      async generateReply(
            conversationId: string,
            userId: string,
            userMessage: string,
      ): Promise<AIReplyResult | null> {
            // 1. Check if AI is available
            if (!this.isAvailable) {
                  return null;
            }

            // 2. Rate limiting
            if (this.isRateLimited(userId)) {
                  this.logger.warn(`AI rate limit hit for user ${userId}`);
                  return null;
            }

            try {
                  // 3. Build system prompt with product catalog
                  const systemPrompt = await this.buildContextualPrompt(userMessage);

                  // 4. Get conversation history (last 6 messages)
                  const history = await this.getConversationHistory(conversationId);

                  // 5. Call Gemini
                  const rawResponse = await this.gemini.generateReply(systemPrompt, history, userMessage);

                  if (!rawResponse) {
                        return null;
                  }

                  // 6. Parse structured response
                  const parsed = this.parseAIResponse(rawResponse);

                  // 7. Validate confidence → escalate if too low
                  if (parsed.confidence < 0.4) {
                        parsed.action = { type: 'ESCALATE', reason: 'Low confidence' };
                  }

                  this.logger.log(
                        `AI reply for conv ${conversationId}: action=${parsed.action.type}, confidence=${parsed.confidence}`,
                  );

                  return parsed;
            } catch (error: any) {
                  this.logger.error(`AI generateReply failed: ${error.message}`);
                  return null;
            }
      }

      /**
       * Build system prompt with real-time product data.
       */
      private async buildContextualPrompt(userMessage: string): Promise<string> {
            // Get product catalog (cached 5 min)
            const catalog = await this.getProductCatalog(userMessage);

            return buildSystemPrompt({
                  storeName: 'KeyHay',
                  storeDescription:
                        'KeyHay là cửa hàng bán tài khoản game, nạp tiền game, skin CS2, và dịch vụ web/app. Thanh toán qua PayOS (VNĐ), PayPal (USD), hoặc ví trên website.',
                  productCatalog: catalog,
                  faq: DEFAULT_FAQ,
            });
      }

      /**
       * Get product catalog, with search-relevant products first.
       */
      private async getProductCatalog(userMessage: string): Promise<string> {
            // Try to find relevant products based on user message
            const keywords = userMessage
                  .toLowerCase()
                  .replace(/[^\w\sàáạảãăắằặẳẵâấầậẩẫđèéẹẻẽêếềệểễìíịỉĩòóọỏõôốồộổỗơớờợởỡùúụủũưứừựửữỳýỵỷỹ]/g, '')
                  .split(/\s+/)
                  .filter((w) => w.length > 1);

            // Search for relevant products
            let relevantProducts: any[] = [];
            if (keywords.length > 0) {
                  const searchQuery = keywords.join(' ');
                  relevantProducts = await this.prisma.product.findMany({
                        where: {
                              status: 'ACTIVE',
                              parentProductId: null, // Only parent products
                              OR: [
                                    { nameVi: { contains: searchQuery, mode: 'insensitive' } },
                                    { nameEn: { contains: searchQuery, mode: 'insensitive' } },
                                    ...keywords.map((k) => ({
                                          nameVi: { contains: k, mode: 'insensitive' as const },
                                    })),
                              ],
                        },
                        select: {
                              id: true,
                              nameVi: true,
                              price: true,
                              stockCount: true,
                              category: { select: { nameVi: true } },
                        },
                        take: 10,
                        orderBy: { soldCount: 'desc' },
                  });
            }

            // Also get top 20 products as general catalog (cached)
            if (Date.now() > this.catalogCacheExpiry || !this.productCatalogCache) {
                  const topProducts = await this.prisma.product.findMany({
                        where: {
                              status: 'ACTIVE',
                              parentProductId: null,
                        },
                        select: {
                              id: true,
                              nameVi: true,
                              price: true,
                              stockCount: true,
                              category: { select: { nameVi: true } },
                        },
                        take: 30,
                        orderBy: { soldCount: 'desc' },
                  });

                  this.productCatalogCache = buildProductCatalog(
                        topProducts.map((p) => ({
                              id: p.id,
                              nameVi: p.nameVi,
                              price: Number(p.price),
                              stockCount: p.stockCount,
                              categoryName: p.category?.nameVi,
                        })),
                  );
                  this.catalogCacheExpiry = Date.now() + this.CATALOG_CACHE_TTL;
            }

            // Merge: relevant first, then general catalog
            if (relevantProducts.length > 0) {
                  const relevantCatalog = buildProductCatalog(
                        relevantProducts.map((p) => ({
                              id: p.id,
                              nameVi: p.nameVi,
                              price: Number(p.price),
                              stockCount: p.stockCount,
                              categoryName: p.category?.nameVi,
                        })),
                  );
                  return `### Sản phẩm liên quan đến câu hỏi:\n${relevantCatalog}\n\n### Sản phẩm bán chạy:\n${this.productCatalogCache}`;
            }

            return this.productCatalogCache;
      }

      /**
       * Get recent conversation history formatted for Gemini.
       */
      private async getConversationHistory(conversationId: string): Promise<GeminiMessage[]> {
            const messages = await this.prisma.chatMessage.findMany({
                  where: { conversationId },
                  orderBy: { createdAt: 'desc' },
                  take: 6,
                  select: {
                        senderType: true,
                        content: true,
                  },
            });

            // Reverse to chronological order and map to Gemini format
            return messages.reverse().map((msg) => ({
                  role: msg.senderType === 'USER' ? ('user' as const) : ('model' as const),
                  parts: [{ text: msg.content }],
            }));
      }

      /**
       * Parse raw AI response JSON into structured format.
       */
      private parseAIResponse(raw: string): AIReplyResult {
            try {
                  // Try to extract JSON from response (may have markdown code blocks)
                  let jsonStr = raw;
                  const jsonMatch = raw.match(/```json?\s*([\s\S]*?)```/);
                  if (jsonMatch) {
                        jsonStr = jsonMatch[1];
                  }

                  const parsed = JSON.parse(jsonStr.trim());

                  return {
                        message: parsed.message || 'Xin lỗi, em không hiểu câu hỏi. Để em chuyển cho nhân viên hỗ trợ.',
                        action: {
                              type: parsed.action?.type || 'NONE',
                              productId: parsed.action?.productId,
                              productName: parsed.action?.productName,
                              quantity: parsed.action?.quantity || 1,
                              reason: parsed.action?.reason,
                        },
                        confidence: typeof parsed.confidence === 'number' ? parsed.confidence : 0.5,
                  };
            } catch (error) {
                  this.logger.warn(`Failed to parse AI response as JSON: ${raw.substring(0, 200)}`);
                  // Treat raw text as a plain message
                  return {
                        message: raw.length > 0 ? raw : 'Xin lỗi, em không hiểu câu hỏi.',
                        action: { type: 'NONE' },
                        confidence: 0.3,
                  };
            }
      }

      /**
       * Simple in-memory rate limiter for AI calls.
       */
      private isRateLimited(userId: string): boolean {
            const now = Date.now();
            const entry = AI_RATE_LIMIT_MAP.get(userId);

            if (!entry || now > entry.resetAt) {
                  AI_RATE_LIMIT_MAP.set(userId, { count: 1, resetAt: now + AI_RATE_LIMIT_WINDOW });
                  return false;
            }

            entry.count++;
            return entry.count > AI_RATE_LIMIT_MAX;
      }
}
