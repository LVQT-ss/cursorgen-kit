import { Injectable, Inject, forwardRef } from '@nestjs/common';
import { ModuleRef } from '@nestjs/core';
import { PrismaService } from '../../database/prisma.service';
import { CreateMessageDto } from './dto/create-message.dto';
import { ChatGateway } from './chat.gateway';
import { Prisma } from '@prisma/client';
import { NotificationService } from '../notification/notification.service';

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
                        // We need the ID for this code. Ideally we cache this map.
                        // For now, we'll let the query handle it via relation or fetch IDs first.
                        // Since domainTypeId is UUID, we can't filter by CODE directly without join.
                        domainFilters.push(domainCode);
                    }
                });

                // Construct complex OR query
                const orConditions: Prisma.ChatConversationWhereInput[] = [];

                if (typeFilters.length > 0) {
                    orConditions.push({ type: { in: typeFilters } });
                }

                // If filtering by domain, we need to look up domain IDs. 
                // Optimization: Fetch domain definitions once or assume frontend passes IDs. 
                // For robustness, let's fetch domain IDs matching the codes.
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
                    // No chat permissions? See nothing? Or maybe see nothing.
                    // If explicit permissions required, and none match, show empty.
                    // If array is empty, return empty
                    return [];
                }
            }
            // Super Admin sees everything (empty where, or just status filters if needed)
        }

        return this.prisma.chatConversation.findMany({
            where,
            include: {
                user: { select: { id: true, email: true, fullName: true, avatar: true } },
                domainType: { select: { code: true, nameVi: true, nameEn: true } }, // Include context info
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
        // Ownership check: customers can only view their own conversations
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
            // Logic change: Don't just find ANY open conversation. 
            // If context is provided (e.g. Order #123), find one matching that context first?
            // For simplicity: If context is provided, we prefer creating a NEW contextual thread 
            // OR finding one specifically for that context. 
            // Current "Simple" Chat: 1 open conversation per user.

            // New Logic: 
            // - If General: reuse open unique general thread.
            // - If Order/Product: reuse open thread for THAT order/product.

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
                contentType: 'TEXT', // Basic support
            }
        });

        // 2b. Broadcast to room
        const chatGateway = this.moduleRef.get(ChatGateway, { strict: false });
        chatGateway.sendMessageToRoom(conversationId, message);

        // 3. Auto-reply Check
        this.checkAutoReply(conversationId, dto.content);

        // 4. Update conversation
        await this.prisma.chatConversation.update({
            where: { id: conversationId },
            data: {
                lastMessageAt: new Date(),
                unreadCount: { increment: 1 } // Increment for admin? Need logic separateness
            }
        });

        // 5. Send notification to admins about new chat message
        this.notifyAdminsNewChat(userId, conversationId, dto.content).catch(console.error);

        return message;
    }



    private async checkAutoReply(conversationId: string, content: string) {
        // Find matching script
        const scripts = await this.prisma.chatScript.findMany({
            where: { isActive: true },
            orderBy: { priority: 'desc' }
        });

        const lowerContent = content.toLowerCase();
        let matchedScript = scripts.find(script =>
            script.keywords.some(k => lowerContent.includes(k.toLowerCase()))
        );

        if (matchedScript) {
            // Send reply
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
