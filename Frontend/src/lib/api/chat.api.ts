import { apiClient } from './client';

// ==================== TYPES ====================
export interface ChatConversation {
    id: string;
    userId: string;
    status: 'OPEN' | 'CLOSED' | 'PENDING';
    lastMessageAt: string | null;
    unreadCount: number;
    createdAt: string;
    user?: {
        id: string;
        email: string;
        fullName: string | null;
        avatar: string | null;
    };
    messages?: ChatMessage[];
}

export interface ChatMessage {
    id: string;
    conversationId: string;
    senderId: string;
    senderType: 'USER' | 'ADMIN' | 'SYSTEM';
    content: string;
    contentType: 'TEXT' | 'IMAGE' | 'FILE';
    isRead: boolean;
    scriptId?: string | null;
    createdAt: string;
}

export interface CreateMessageDto {
    conversationId?: string;
    content: string;
}

export interface AdminReplyDto {
    conversationId: string;
    content: string;
}

// API Response wrapper type (matching backend ResponseInterceptor)
interface ApiResponse<T> {
    success: boolean;
    data: T;
    message: string;
    meta?: any;
}

// Helper to extract data from API response
function extractData<T>(response: ApiResponse<T> | T): T {
    if (response && typeof response === 'object' && 'success' in response && 'data' in response) {
        return (response as ApiResponse<T>).data;
    }
    return response as T;
}

// ==================== API FUNCTIONS ====================

export const chatApi = {
    // Customer: Create new conversation
    createConversation: async (): Promise<ChatConversation> => {
        const response = await apiClient.post('/chat/conversations');
        return extractData<ChatConversation>(response);
    },

    // Customer: Get my conversations
    getMyConversations: async (): Promise<ChatConversation[]> => {
        const response = await apiClient.get('/chat/conversations');
        return extractData<ChatConversation[]>(response) || [];
    },

    // Admin: Get all conversations
    getAllConversations: async (): Promise<ChatConversation[]> => {
        const response = await apiClient.get('/chat/admin/conversations');
        return extractData<ChatConversation[]>(response) || [];
    },

    // Get messages in a conversation
    getMessages: async (conversationId: string): Promise<ChatMessage[]> => {
        const response = await apiClient.get(`/chat/conversations/${conversationId}/messages`);
        return extractData<ChatMessage[]>(response) || [];
    },

    // Send a message
    sendMessage: async (dto: CreateMessageDto): Promise<ChatMessage> => {
        const response = await apiClient.post('/chat/messages', dto);
        return extractData<ChatMessage>(response);
    },

    // Admin: Reply to conversation
    adminReply: async (dto: AdminReplyDto): Promise<ChatMessage> => {
        const response = await apiClient.post('/chat/admin/reply', dto);
        return extractData<ChatMessage>(response);
    },

    // Close conversation
    closeConversation: async (conversationId: string): Promise<ChatConversation> => {
        const response = await apiClient.patch(`/chat/conversations/${conversationId}/close`);
        return extractData<ChatConversation>(response);
    },

    // Mark as read
    markAsRead: async (conversationId: string): Promise<void> => {
        await apiClient.patch(`/chat/conversations/${conversationId}/read`);
    },
};
