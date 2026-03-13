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
    contextData?: any;
}

export interface ChatMessage {
    id: string;
    conversationId: string;
    senderId: string;
    senderType: 'USER' | 'ADMIN' | 'SYSTEM';
    content: string;
    contentType: 'TEXT' | 'IMAGE' | 'FILE' | 'ACTION_BUTTONS';
    attachments?: {
        buttons?: Array<{ label: string; action: string; variant: string; data?: any }>;
        disabled?: boolean;
    } | null;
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

// API Response wrapper type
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
    // Single-thread: get or create the user's conversation
    getMyConversation: async (): Promise<ChatConversation> => {
        const response = await apiClient.get('/chat/my-conversation');
        return extractData<ChatConversation>(response.data);
    },

    // Admin: Get all conversations
    getAllConversations: async (): Promise<ChatConversation[]> => {
        const response = await apiClient.get('/chat/admin/conversations');
        return extractData<ChatConversation[]>(response.data) || [];
    },

    // Get messages in a conversation (paginated)
    getMessages: async (conversationId: string, options?: { cursor?: string; take?: number }): Promise<{ messages: ChatMessage[]; hasMore: boolean; nextCursor: string | null }> => {
        const params = new URLSearchParams();
        if (options?.cursor) params.set('cursor', options.cursor);
        if (options?.take) params.set('take', options.take.toString());
        const query = params.toString() ? `?${params.toString()}` : '';
        const response = await apiClient.get(`/chat/conversations/${conversationId}/messages${query}`);
        const data = extractData<{ messages: ChatMessage[]; hasMore: boolean; nextCursor: string | null }>(response.data);
        if (Array.isArray(data)) {
            return { messages: data, hasMore: false, nextCursor: null };
        }
        return data;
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

    // Unassign conversation (hand back to AI)
    unassignConversation: async (conversationId: string): Promise<ChatConversation> => {
        const response = await apiClient.patch(`/chat/admin/conversations/${conversationId}/unassign`);
        return extractData<ChatConversation>(response.data);
    },


    // Quick reply templates
    getQuickReplies: async (): Promise<QuickReplyTemplate[]> => {
        const response = await apiClient.get('/chat/admin/quick-replies');
        return extractData<QuickReplyTemplate[]>(response.data) || [];
    },

    createQuickReply: async (data: { title: string; content: string; category?: string }): Promise<QuickReplyTemplate> => {
        const response = await apiClient.post('/chat/admin/quick-replies', data);
        return extractData<QuickReplyTemplate>(response.data);
    },

    // Staff list
    getStaffList: async (): Promise<StaffMember[]> => {
        const response = await apiClient.get('/chat/admin/staff');
        return extractData<StaffMember[]>(response.data) || [];
    },

    // Handle action button click
    chatAction: async (conversationId: string, action: string, data?: any, messageId?: string): Promise<any> => {
        const response = await apiClient.post('/chat/action', { conversationId, action, data, messageId });
        return extractData<any>(response.data);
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
