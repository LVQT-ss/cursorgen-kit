import { apiClient } from './client';
import type { Conversation, Message, Notification, ApiResponse } from '@/types';

export const supportApi = {
    // Chat
    async getConversations() {
        return apiClient.get<any, ApiResponse<Conversation[]>>('/chat/conversations');
    },

    async createConversation() {
        return apiClient.post('/chat/conversations');
    },

    async getMessages(conversationId: string) {
        return apiClient.get<any, ApiResponse<Message[]>>(`/chat/conversations/${conversationId}/messages`);
    },

    async sendMessage(conversationId: string, content: string) {
        return apiClient.post('/chat/messages', { conversationId, content });
    },

    // Notifications
    async getNotifications(page = 1) {
        return apiClient.get<any, ApiResponse<Notification[]>>('/notifications', { params: { page } });
    },

    async getUnreadCount() {
        return apiClient.get<any, { unreadCount: number }>('/notifications/unread-count');
    },

    async markAllRead() {
        return apiClient.patch('/notifications/read-all');
    },
};
