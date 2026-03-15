'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { io, Socket } from 'socket.io-client';
import { useAuthStore } from '@/stores/auth.store';
import { toast } from 'sonner';
import { notificationsApi } from '@/lib/api/notifications.api';
import type { Notification } from '@/types';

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

// Re-export Notification type for external use
export type { Notification };

interface UseNotificationsReturn {
    isConnected: boolean;
    notifications: Notification[];
    unreadCount: number;
    markAsRead: (id: string) => void;
    markAllAsRead: () => void;
}

// Helper to get current locale from URL path
const getCurrentLocale = (): 'vi' | 'en' => {
    if (typeof window !== 'undefined') {
        const path = window.location.pathname;
        if (path.startsWith('/vi')) return 'vi';
    }
    return 'en';
};

export function useNotifications(): UseNotificationsReturn {
    const socketRef = useRef<Socket | null>(null);
    const { user, tokens, refreshUser } = useAuthStore();
    const accessToken = tokens?.accessToken;
    const hasFetched = useRef(false);

    const [isConnected, setIsConnected] = useState(false);
    const [notifications, setNotifications] = useState<Notification[]>([]);

    // Fetch existing notifications from API on mount
    useEffect(() => {
        if (!accessToken || !user || hasFetched.current) return;
        hasFetched.current = true;

        notificationsApi.getAll({ page: 1, limit: 20 })
            .then((res: any) => {
                const data = res?.data || res || [];
                const items = Array.isArray(data) ? data : (data?.data || []);
                if (items.length > 0) {
                    setNotifications(prev => {
                        const merged = [...items];
                        prev.forEach(n => {
                            if (!merged.find((m: any) => m.id === n.id)) {
                                merged.push(n);
                            }
                        });
                        return merged.sort((a: any, b: any) =>
                            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
                        );
                    });
                }
            })
            .catch(err => console.error('[Notifications] Failed to fetch:', err));
    }, [accessToken, user]);

    // Initialize socket connection
    useEffect(() => {
        if (!accessToken || !user) return;

        const socket = io(SOCKET_URL, {
            transports: ['websocket', 'polling'],
            auth: { token: accessToken },
        });

        socket.on('connect', () => {
            console.log('[Notifications] Socket connected');
            setIsConnected(true);
            socket.emit('joinRoom', user.id);
        });

        socket.on('disconnect', () => {
            console.log('[Notifications] Socket disconnected');
            setIsConnected(false);
        });

        const handleNotification = (payload: { notification: Notification; unreadCount: number }) => {
            console.log('[Notifications] New notification:', payload);

            setNotifications(prev => {
                if (prev.find(n => n.id === payload.notification.id)) return prev;
                return [payload.notification, ...prev];
            });

            const locale = getCurrentLocale();
            const title = locale === 'vi'
                ? (payload.notification.titleVi || payload.notification.titleEn)
                : (payload.notification.titleEn || payload.notification.titleVi);
            const message = locale === 'vi'
                ? (payload.notification.messageVi || payload.notification.messageEn)
                : (payload.notification.messageEn || payload.notification.messageVi);

            switch (payload.notification.type) {
                case 'ADMIN_NEW_ORDER':
                    toast.info(title, { description: message, duration: 5000 });
                    break;
                case 'CHAT_NEW_MESSAGE':
                    toast(title, { description: message, duration: 4000 });
                    break;
                case 'ORDER_CREATED':
                case 'PAYMENT_SUCCESS':
                case 'ORDER_COMPLETED':
                    toast.success(title, { description: message, duration: 5000 });
                    refreshUser();
                    break;
                case 'ORDER_CANCELLED':
                    toast.warning(title, { description: message, duration: 5000 });
                    refreshUser();
                    break;
                default:
                    toast(title, { description: message });
            }
        };

        socket.on('notification', handleNotification);
        socket.on('notification:new', handleNotification);

        socket.on('connect_error', (error) => {
            console.error('[Notifications] Connection error:', error);
        });

        socketRef.current = socket;

        return () => {
            socket.disconnect();
            socketRef.current = null;
        };
    }, [accessToken, user]);

    const unreadCount = notifications.filter(n => !n.isRead).length;

    const markAsRead = useCallback((id: string) => {
        setNotifications(prev => prev.map(n =>
            n.id === id ? { ...n, isRead: true } : n
        ));
        notificationsApi.markAsRead(id).catch(console.error);
    }, []);

    const markAllAsRead = useCallback(() => {
        setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
        notificationsApi.markAllAsRead().catch(console.error);
    }, []);

    return {
        isConnected,
        notifications,
        unreadCount,
        markAsRead,
        markAllAsRead,
    };
}
