import { Injectable, Inject, forwardRef } from '@nestjs/common';
import { ModuleRef } from '@nestjs/core';
import { PrismaService } from '../../database/prisma.service';
import { CreateMessageDto } from './dto/create-message.dto';
import { ChatGateway } from './chat.gateway';

@Injectable()
export class ChatService {
    constructor(
        private readonly prisma: PrismaService,
        private moduleRef: ModuleRef,
    ) { }

    async createConversation(userId: string) {
        return this.prisma.chatConversation.create({
            data: {
                userId,
                status: 'OPEN',
            },
            include: { messages: true }
        });
    }

    async getConversations(userId?: string) {
        const where = userId ? { userId } : {};
        return this.prisma.chatConversation.findMany({
            where,
            include: {
                user: { select: { id: true, email: true, fullName: true, avatar: true } },
                messages: {
                    orderBy: { createdAt: 'desc' },
                    take: 1
                }
            },
            orderBy: { lastMessageAt: 'desc' }
        });
    }

    async getMessages(conversationId: string) {
        return this.prisma.chatMessage.findMany({
            where: { conversationId },
            orderBy: { createdAt: 'asc' }
        });
    }

    async sendMessage(userId: string, dto: CreateMessageDto) {
        // 1. Find or create conversation
        let conversationId = dto.conversationId;
        if (!conversationId) {
            const conv = await this.prisma.chatConversation.findFirst({
                where: { userId, status: 'OPEN' }
            });
            conversationId = conv ? conv.id : (await this.createConversation(userId)).id;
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

    async markAsRead(conversationId: string) {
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
}
