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
    sendMessage: (content: string) => Promise<void>;
    loadMessages: (conversationId: string) => Promise<void>;
    createOrGetConversation: (context?: { type?: string; orderId?: string }) => Promise<ChatConversation | null>;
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

    // Initialize socket connection
    useEffect(() => {
        if (!autoConnect || !accessToken) return;

        const socket = io(SOCKET_URL, {
            transports: ['websocket', 'polling'],
            auth: { token: accessToken },
        });

        socket.on('connect', () => {
            console.log('[Chat] Socket connected');
            setIsConnected(true);
        });

        socket.on('disconnect', () => {
            console.log('[Chat] Socket disconnected');
            setIsConnected(false);
        });

        socket.on('chat:message', (message: ChatMessage) => {
            console.log('[Chat] New message:', message);
            // Prevent duplicates - only add if not already in state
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

    // Create or get existing conversation
    const createOrGetConversation = useCallback(async (context?: any): Promise<ChatConversation | null> => {
        if (!user) return null;

        try {
            setIsLoading(true);
            // Try to get existing conversations
            const result = await chatApi.getMyConversations();
            const conversations = Array.isArray(result) ? result : [];

            // Find open conversation matching context
            // Simple logic: If context provided (e.g. orderId), look for it. Else look for General.
            const openConv = conversations.find(c => {
                if (c.status !== 'OPEN') return false;
                if (!context) return c.type === 'GENERAL'; // Default fallback
                if (context.orderId) return c.orderId === context.orderId; // Note backend needs to return orderId or we check relation
                // Ideally we check c.type equals context.type
                return true;
            });

            // For now, simpler: Just find ANY open conversation if no context specific logic enforced in frontend yet.
            // But we want context.
            // If we are passing context, we force create/find specific.

            if (openConv) {
                setConversation(openConv);
                return openConv;
            }

            // Create new if none exists
            const newConv = await chatApi.createConversation(context);
            setConversation(newConv);
            return newConv;
        } catch (error) {
            console.error('[Chat] Failed to get/create conversation:', error);
            return null;
        } finally {
            setIsLoading(false);
        }
    }, [user]);

    // Load messages for a conversation
    const loadMessages = useCallback(async (conversationId: string) => {
        try {
            setIsLoading(true);
            const result = await chatApi.getMessages(conversationId);
            setMessages(Array.isArray(result) ? result : []);
        } catch (error) {
            console.error('[Chat] Failed to load messages:', error);
            setMessages([]);
        } finally {
            setIsLoading(false);
        }
    }, []);

    // Send a message
    const sendMessage = useCallback(async (content: string) => {
        if (!content.trim()) return;

        try {
            await chatApi.sendMessage({
                conversationId: conversation?.id,
                content,
            });
            // Message will be added via socket event - no optimistic add to prevent duplicates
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
        sendMessage,
        loadMessages,
        createOrGetConversation,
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
}

export function useAdminChat(): UseAdminChatReturn {
    const socketRef = useRef<Socket | null>(null);
    const { tokens } = useAuthStore();
    const accessToken = tokens?.accessToken;

    const [isConnected, setIsConnected] = useState(false);
    const [conversations, setConversations] = useState<ChatConversation[]>([]);
    const [activeConversation, setActiveConversation] = useState<ChatConversation | null>(null);
    const [messages, setMessages] = useState<ChatMessage[]>([]);

    // Initialize socket
    useEffect(() => {
        if (!accessToken) return;

        const socket = io(SOCKET_URL, {
            transports: ['websocket', 'polling'],
            auth: { token: accessToken },
        });

        socket.on('connect', () => {
            setIsConnected(true);
            // Join admin room
            socket.emit('joinRoom', 'admin');
        });

        socket.on('disconnect', () => {
            setIsConnected(false);
        });

        socket.on('chat:message', (message: ChatMessage) => {
            const isViewingThisConversation = message.conversationId === activeConversation?.id;

            // Update conversation list - only increment unread for USER messages when NOT viewing
            setConversations(prev => prev.map(conv =>
                conv.id === message.conversationId
                    ? {
                        ...conv,
                        lastMessageAt: message.createdAt,
                        // Only count USER messages as unread, and only if not currently viewing
                        unreadCount: (message.senderType === 'USER' && !isViewingThisConversation)
                            ? (conv.unreadCount || 0) + 1
                            : conv.unreadCount
                    }
                    : conv
            ));

            // Update messages if viewing this conversation
            if (isViewingThisConversation) {
                setMessages(prev => [...prev, message]);
                // Auto mark as read since we're viewing it
                chatApi.markAsRead(message.conversationId).catch(() => { });
            }
        });

        socketRef.current = socket;

        return () => {
            socket.disconnect();
        };
    }, [accessToken, activeConversation?.id]);

    // Join active conversation room
    useEffect(() => {
        if (socketRef.current && activeConversation?.id) {
            socketRef.current.emit('joinRoom', activeConversation.id);
        }
    }, [activeConversation?.id]);

    const loadConversations = useCallback(async () => {
        try {
            const convs = await chatApi.getAllConversations();
            // Ensure we always have an array
            setConversations(Array.isArray(convs) ? convs : []);
        } catch (error) {
            console.error('[AdminChat] Failed to load conversations:', error);
            setConversations([]); // Reset to empty array on error
        }
    }, []);

    const loadMessages = useCallback(async (conversationId: string) => {
        try {
            const msgs = await chatApi.getMessages(conversationId);
            setMessages(Array.isArray(msgs) ? msgs : []);
            // Mark as read
            await chatApi.markAsRead(conversationId).catch(() => { }); // Ignore mark-as-read errors
            // Update local conversations state to reflect read status
            setConversations(prev => prev.map(c =>
                c.id === conversationId ? { ...c, unreadCount: 0 } : c
            ));
        } catch (error) {
            console.error('[AdminChat] Failed to load messages:', error);
            setMessages([]);
        }
    }, []);

    const sendReply = useCallback(async (conversationId: string, content: string) => {
        try {
            await chatApi.adminReply({ conversationId, content });
        } catch (error) {
            console.error('[AdminChat] Failed to send reply:', error);
            throw error;
        }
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
    };
}
