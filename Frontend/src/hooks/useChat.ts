'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { io, Socket } from 'socket.io-client';
import { chatApi, ChatMessage, ChatConversation } from '@/lib/api/chat.api';
import { useAuthStore } from '@/stores/auth.store';

const SOCKET_URL = process.env.NEXT_PUBLIC_API_URL?.replace('/api/v1', '') || 'http://localhost:3001';

interface UseChatOptions {
    autoConnect?: boolean;
}

interface UseChatReturn {
    isConnected: boolean;
    isLoading: boolean;
    messages: ChatMessage[];
    conversation: ChatConversation | null;
    hasMoreMessages: boolean;
    sendMessage: (content: string) => Promise<void>;
    initChat: () => Promise<ChatConversation | null>;
    loadMoreMessages: () => Promise<void>;
    resetChat: () => void;
}

export function useChat(options: UseChatOptions = {}): UseChatReturn {
    const { autoConnect = true } = options;
    const socketRef = useRef<Socket | null>(null);
    const { user, tokens } = useAuthStore();
    const accessToken = tokens?.accessToken;

    const [isConnected, setIsConnected] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [conversation, setConversation] = useState<ChatConversation | null>(null);
    const [hasMoreMessages, setHasMoreMessages] = useState(false);
    const nextCursorRef = useRef<string | null>(null);

    // Stable user ID to detect account switches
    const currentUserId = user?.id;
    const prevUserIdRef = useRef<string | undefined>(currentUserId);

    // Reset all chat state when user changes
    useEffect(() => {
        if (prevUserIdRef.current !== currentUserId) {
            setConversation(null);
            setMessages([]);
            setIsConnected(false);
            setIsLoading(false);
            setHasMoreMessages(false);
            nextCursorRef.current = null;
            prevUserIdRef.current = currentUserId;
        }
    }, [currentUserId]);

    // Manual reset
    const resetChat = useCallback(() => {
        setConversation(null);
        setMessages([]);
        setHasMoreMessages(false);
        nextCursorRef.current = null;
        setIsLoading(false);
    }, []);

    // Socket connection
    useEffect(() => {
        if (!autoConnect || !accessToken) return;

        const socket = io(SOCKET_URL, {
            transports: ['websocket', 'polling'],
            auth: { token: accessToken },
        });

        socket.on('connect', () => {
            setIsConnected(true);
        });

        socket.on('disconnect', () => {
            setIsConnected(false);
        });

        socket.on('chat:message', (message: ChatMessage) => {
            setMessages(prev => {
                if (prev.find(m => m.id === message.id)) return prev;
                return [...prev, message];
            });
        });

        socket.on('connect_error', (error) => {
            console.error('[Chat] Connection error:', error);
        });

        socketRef.current = socket;

        return () => {
            socket.disconnect();
            socketRef.current = null;
        };
    }, [autoConnect, accessToken]);

    // Join room when conversation changes
    useEffect(() => {
        if (socketRef.current && conversation?.id) {
            socketRef.current.emit('joinRoom', conversation.id);
        }
    }, [conversation?.id]);

    // Load messages for a conversation
    const loadMessages = useCallback(async (conversationId: string) => {
        try {
            setIsLoading(true);
            const result = await chatApi.getMessages(conversationId);
            setMessages(result.messages || []);
            setHasMoreMessages(result.hasMore || false);
            nextCursorRef.current = result.nextCursor || null;
        } catch (error) {
            console.error('[Chat] Failed to load messages:', error);
            setMessages([]);
            setHasMoreMessages(false);
            nextCursorRef.current = null;
        } finally {
            setIsLoading(false);
        }
    }, []);

    // Init chat: get or create single conversation + load messages
    const initChat = useCallback(async (): Promise<ChatConversation | null> => {
        if (!user) return null;
        try {
            setIsLoading(true);
            const conv = await chatApi.getMyConversation();
            setConversation(conv);
            await loadMessages(conv.id);
            return conv;
        } catch (error) {
            console.error('[Chat] Failed to init:', error);
            return null;
        } finally {
            setIsLoading(false);
        }
    }, [user, loadMessages]);

    // Load older messages (scroll up)
    const loadMoreMessages = useCallback(async () => {
        if (!conversation?.id || !hasMoreMessages || !nextCursorRef.current || isLoading) return;
        try {
            setIsLoading(true);
            const result = await chatApi.getMessages(conversation.id, { cursor: nextCursorRef.current });
            setMessages(prev => [...(result.messages || []), ...prev]);
            setHasMoreMessages(result.hasMore || false);
            nextCursorRef.current = result.nextCursor || null;
        } catch (error) {
            console.error('[Chat] Failed to load more messages:', error);
        } finally {
            setIsLoading(false);
        }
    }, [conversation?.id, hasMoreMessages, isLoading]);

    // Send a message
    const sendMessage = useCallback(async (content: string) => {
        if (!content.trim()) return;
        try {
            await chatApi.sendMessage({
                conversationId: conversation?.id,
                content,
            });
        } catch (error) {
            console.error('[Chat] Failed to send message:', error);
            throw error;
        }
    }, [conversation?.id]);

    return {
        isConnected,
        isLoading,
        messages,
        conversation,
        hasMoreMessages,
        sendMessage,
        initChat,
        loadMoreMessages,
        resetChat,
    };
}

// ==================== ADMIN CHAT HOOK ====================

interface UseAdminChatReturn {
    isConnected: boolean;
    conversations: ChatConversation[];
    loadConversations: () => Promise<void>;
    activeConversation: ChatConversation | null;
    setActiveConversation: (conv: ChatConversation | null) => void;
    messages: ChatMessage[];
    loadMessages: (conversationId: string) => Promise<void>;
    sendReply: (conversationId: string, content: string) => Promise<void>;
    escalations: Array<{ conversationId: string; userId: string; reason: string }>;
    clearEscalations: () => void;
}

export function useAdminChat(): UseAdminChatReturn {
    const socketRef = useRef<Socket | null>(null);
    const { tokens } = useAuthStore();
    const accessToken = tokens?.accessToken;

    const [isConnected, setIsConnected] = useState(false);
    const [conversations, setConversations] = useState<ChatConversation[]>([]);
    const [activeConversation, setActiveConversation] = useState<ChatConversation | null>(null);
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [escalations, setEscalations] = useState<Array<{ conversationId: string; userId: string; reason: string }>>([]);

    // Socket
    useEffect(() => {
        if (!accessToken) return;

        const socket = io(SOCKET_URL, {
            transports: ['websocket', 'polling'],
            auth: { token: accessToken },
        });

        socket.on('connect', () => {
            setIsConnected(true);
            socket.emit('joinRoom', 'admin');
        });

        socket.on('disconnect', () => {
            setIsConnected(false);
        });

        socket.on('chat:message', (message: ChatMessage) => {
            setMessages(prev => {
                if (prev.find(m => m.id === message.id)) return prev;
                return [...prev, message];
            });
        });

        socket.on('chat:escalation', (data: { conversationId: string; userId: string; reason: string }) => {
            setEscalations(prev => [...prev, data]);
        });

        socketRef.current = socket;

        return () => {
            socket.disconnect();
            socketRef.current = null;
        };
    }, [accessToken]);

    // Load conversations
    const loadConversations = useCallback(async () => {
        try {
            const result = await chatApi.getAllConversations();
            setConversations(Array.isArray(result) ? result : []);
        } catch (error) {
            console.error('[AdminChat] Failed to load conversations:', error);
        }
    }, []);

    // Load messages
    const loadMessages = useCallback(async (conversationId: string) => {
        try {
            const result = await chatApi.getMessages(conversationId);
            setMessages(result.messages || []);

            if (socketRef.current) {
                socketRef.current.emit('joinRoom', conversationId);
            }
        } catch (error) {
            console.error('[AdminChat] Failed to load messages:', error);
        }
    }, []);

    // Send reply
    const sendReply = useCallback(async (conversationId: string, content: string) => {
        try {
            await chatApi.adminReply({ conversationId, content });
        } catch (error) {
            console.error('[AdminChat] Failed to send reply:', error);
            throw error;
        }
    }, []);

    const clearEscalations = useCallback(() => {
        setEscalations([]);
    }, []);

    return {
        isConnected,
        conversations,
        loadConversations,
        activeConversation,
        setActiveConversation,
        messages,
        loadMessages,
        sendReply,
        escalations,
        clearEscalations,
    };
}
