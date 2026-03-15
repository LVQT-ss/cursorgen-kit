'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { io, Socket } from 'socket.io-client';
import { chatApi, ChatMessage, ChatConversation } from '@/lib/api/chat.api';
import { useAuthStore } from '@/stores/auth.store';

function getSocketUrl(): string {
    if (process.env.NEXT_PUBLIC_API_URL) {
        return process.env.NEXT_PUBLIC_API_URL.replace('/api/v1', '');
    }
    if (typeof window !== 'undefined' && window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1') {
        return `${window.location.protocol}//api.${window.location.hostname.replace('www.', '')}`;
    }
    return 'http://localhost:3001';
}
const SOCKET_URL = getSocketUrl();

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

    // Track conversation ID in a ref so socket handlers always have current value
    const conversationIdRef = useRef<string | null>(null);
    useEffect(() => {
        conversationIdRef.current = conversation?.id || null;
    }, [conversation?.id]);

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
            if (conversationIdRef.current && message.conversationId !== conversationIdRef.current) return;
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

    // Join/re-join room when conversation changes OR socket reconnects
    useEffect(() => {
        if (socketRef.current && conversation?.id && isConnected) {
            socketRef.current.emit('joinRoom', conversation.id);
        }
    }, [conversation?.id, isConnected]);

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

    // Send a message — add to local state from HTTP response immediately
    const sendMessage = useCallback(async (content: string) => {
        if (!content.trim()) return;
        try {
            const newMessage = await chatApi.sendMessage({
                conversationId: conversation?.id,
                content,
            });
            // Add to local state immediately; dedup prevents double if socket also delivers
            setMessages(prev => {
                if (prev.find(m => m.id === newMessage.id)) return prev;
                return [...prev, newMessage];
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

    // Track active conversation ID in a ref so socket handlers have current value
    const activeConvIdRef = useRef<string | null>(null);
    const prevConvIdRef = useRef<string | null>(null);
    useEffect(() => {
        activeConvIdRef.current = activeConversation?.id || null;
    }, [activeConversation?.id]);

    // Debounce helper to prevent flooding API on rapid socket events
    const refreshTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const refreshConversations = useCallback(() => {
        if (refreshTimerRef.current) clearTimeout(refreshTimerRef.current);
        refreshTimerRef.current = setTimeout(() => {
            chatApi.getAllConversations().then(result => {
                setConversations(Array.isArray(result) ? result : []);
            }).catch(console.error);
        }, 500);
    }, []);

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
            // Re-join active conversation room on reconnect
            if (activeConvIdRef.current) {
                socket.emit('joinRoom', activeConvIdRef.current);
            }
        });

        socket.on('disconnect', () => {
            setIsConnected(false);
        });

        // Only add messages that belong to the currently viewed conversation
        socket.on('chat:message', (message: ChatMessage) => {
            if (!activeConvIdRef.current || message.conversationId !== activeConvIdRef.current) return;
            setMessages(prev => {
                if (prev.find(m => m.id === message.id)) return prev;
                return [...prev, message];
            });
        });

        // Real-time conversation list updates (new user messages, new conversations)
        socket.on('chat:conversationUpdate', () => {
            refreshConversations();
        });

        socket.on('chat:escalation', (data: { conversationId: string; userId: string; reason: string }) => {
            setEscalations(prev => [...prev, data]);
            refreshConversations();
        });

        socketRef.current = socket;

        return () => {
            socket.disconnect();
            socketRef.current = null;
            if (refreshTimerRef.current) clearTimeout(refreshTimerRef.current);
        };
    }, [accessToken, refreshConversations]);

    // Load conversations
    const loadConversations = useCallback(async () => {
        try {
            const result = await chatApi.getAllConversations();
            setConversations(Array.isArray(result) ? result : []);
        } catch (error) {
            console.error('[AdminChat] Failed to load conversations:', error);
        }
    }, []);

    // Load messages — leave old room, join new room
    const loadMessages = useCallback(async (conversationId: string) => {
        try {
            // Leave previous conversation room
            if (socketRef.current && prevConvIdRef.current && prevConvIdRef.current !== conversationId) {
                socketRef.current.emit('leaveRoom', prevConvIdRef.current);
            }

            const result = await chatApi.getMessages(conversationId);
            setMessages(result.messages || []);

            // Join new conversation room
            if (socketRef.current) {
                socketRef.current.emit('joinRoom', conversationId);
            }
            prevConvIdRef.current = conversationId;
        } catch (error) {
            console.error('[AdminChat] Failed to load messages:', error);
        }
    }, []);

    // Send reply — add to local state from HTTP response immediately
    const sendReply = useCallback(async (conversationId: string, content: string) => {
        try {
            const newMessage = await chatApi.adminReply({ conversationId, content });
            setMessages(prev => {
                if (prev.find(m => m.id === newMessage.id)) return prev;
                return [...prev, newMessage];
            });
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
