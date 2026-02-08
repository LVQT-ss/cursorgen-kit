import { apiClient } from './client';

// ==================== TYPES ====================
export interface ChatConversation {
    id: string;
    userId: string;
    status: 'OPEN' | 'CLOSED' | 'PENDING' | 'RESOLVED';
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
    // Context Info
    type?: string;
    domainTypeId?: string;
    categoryId?: string;
    productId?: string;
    orderId?: string;

    domainType?: { code: string; nameVi: string; nameEn: string };
    product?: { nameVi: string };
    order?: { orderNumber: string };
    contextData?: any;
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
    type?: string;
    domainTypeId?: string;
    categoryId?: string;
    productId?: string;
    orderId?: string;
    contextData?: any;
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
    createConversation: async (data?: any): Promise<ChatConversation> => {
        const response = await apiClient.post('/chat/conversations', data);
        return extractData<ChatConversation>(response.data);
    },

    // Customer: Get my conversations
    getMyConversations: async (): Promise<ChatConversation[]> => {
        const response = await apiClient.get('/chat/conversations');
        return extractData<ChatConversation[]>(response.data) || [];
    },

    // Admin: Get all conversations
    getAllConversations: async (): Promise<ChatConversation[]> => {
        const response = await apiClient.get('/chat/admin/conversations');
        return extractData<ChatConversation[]>(response.data) || [];
    },

    // Get messages in a conversation
    getMessages: async (conversationId: string): Promise<ChatMessage[]> => {
        const response = await apiClient.get(`/chat/conversations/${conversationId}/messages`);
        return extractData<ChatMessage[]>(response.data) || [];
    },

    // Send a message
    sendMessage: async (dto: CreateMessageDto): Promise<ChatMessage> => {
        const response = await apiClient.post('/chat/messages', dto);
        return extractData<ChatMessage>(response.data);
    },

    // Admin: Reply to conversation
    adminReply: async (dto: AdminReplyDto): Promise<ChatMessage> => {
        const response = await apiClient.post('/chat/admin/reply', dto);
        return extractData<ChatMessage>(response.data);
    },

    // Close conversation
    closeConversation: async (conversationId: string): Promise<ChatConversation> => {
        const response = await apiClient.patch(`/chat/conversations/${conversationId}/close`);
        return extractData<ChatConversation>(response.data);
    },

    // Mark as read
    markAsRead: async (conversationId: string): Promise<void> => {
        await apiClient.patch(`/chat/conversations/${conversationId}/read`);
    },

    // ============================================
    // ADMIN MANAGEMENT FUNCTIONS
    // ============================================

    // Assign conversation to staff
    assignConversation: async (conversationId: string, staffId: string): Promise<ChatConversation> => {
        const response = await apiClient.patch(`/chat/admin/conversations/${conversationId}/assign`, { staffId });
        return extractData<ChatConversation>(response.data);
    },

    // Resolve conversation
    resolveConversation: async (conversationId: string): Promise<ChatConversation> => {
        const response = await apiClient.patch(`/chat/admin/conversations/${conversationId}/resolve`);
        return extractData<ChatConversation>(response.data);
    },

    // Reopen conversation
    reopenConversation: async (conversationId: string): Promise<ChatConversation> => {
        const response = await apiClient.patch(`/chat/admin/conversations/${conversationId}/reopen`);
        return extractData<ChatConversation>(response.data);
    },

    // Get quick reply templates
    getQuickReplies: async (): Promise<QuickReplyTemplate[]> => {
        const response = await apiClient.get('/chat/admin/quick-replies');
        return extractData<QuickReplyTemplate[]>(response.data) || [];
    },

    // Create quick reply template
    createQuickReply: async (data: { title: string; content: string; category?: string }): Promise<QuickReplyTemplate> => {
        const response = await apiClient.post('/chat/admin/quick-replies', data);
        return extractData<QuickReplyTemplate>(response.data);
    },

    // Get staff list for assignment
    getStaffList: async (): Promise<StaffMember[]> => {
        const response = await apiClient.get('/chat/admin/staff');
        return extractData<StaffMember[]>(response.data) || [];
    },
};

// Additional types
export interface QuickReplyTemplate {
    id: string;
    title: string;
    content: string;
    category: string;
    shortcut?: string;
    isActive: boolean;
}

export interface StaffMember {
    id: string;
    email: string;
    fullName: string | null;
    role: string;
    avatar?: string | null;
}
