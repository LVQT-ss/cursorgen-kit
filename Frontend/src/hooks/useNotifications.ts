'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { io, Socket } from 'socket.io-client';
import { useAuthStore } from '@/stores/auth.store';
import { toast } from 'sonner';
import type { Notification } from '@/types';

const SOCKET_URL = process.env.NEXT_PUBLIC_API_URL?.replace('/api/v1', '') || 'http://localhost:3001';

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
    return 'en'; // Default to English
};

export function useNotifications(): UseNotificationsReturn {
    const socketRef = useRef<Socket | null>(null);
    const { user, tokens, notifications: storeNotifications, refreshUser } = useAuthStore();
    const accessToken = tokens?.accessToken;

    const [isConnected, setIsConnected] = useState(false);
    const [notifications, setNotifications] = useState<Notification[]>([]);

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
            // Join user's personal room for notifications
            socket.emit('joinRoom', user.id);
        });

        socket.on('disconnect', () => {
            console.log('[Notifications] Socket disconnected');
            setIsConnected(false);
        });

        // Listen for new notifications (support both event names)
        const handleNotification = (payload: { notification: Notification; unreadCount: number }) => {
            console.log('[Notifications] New notification:', payload);

            // Add to state (prevent duplicates)
            setNotifications(prev => {
                if (prev.find(n => n.id === payload.notification.id)) return prev;
                return [payload.notification, ...prev];
            });

            // Get title/message based on current locale
            const locale = getCurrentLocale();
            const title = locale === 'vi'
                ? (payload.notification.titleVi || payload.notification.titleEn)
                : (payload.notification.titleEn || payload.notification.titleVi);
            const message = locale === 'vi'
                ? (payload.notification.messageVi || payload.notification.messageEn)
                : (payload.notification.messageEn || payload.notification.messageVi);

            // Different toast styles based on type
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
                    // Refresh user data to update wallet balance
                    refreshUser();
                    break;
                case 'ORDER_CANCELLED':
                    toast.warning(title, { description: message, duration: 5000 });
                    // Refund may have been issued, refresh wallet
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

    // Sync with store notifications
    useEffect(() => {
        if (storeNotifications && storeNotifications.length > 0) {
            setNotifications(prev => {
                // Merge, avoiding duplicates
                const merged = [...storeNotifications];
                prev.forEach(n => {
                    if (!merged.find(m => m.id === n.id)) {
                        merged.push(n);
                    }
                });
                return merged.sort((a, b) =>
                    new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
                );
            });
        }
    }, [storeNotifications]);

    const unreadCount = notifications.filter(n => !n.isRead).length;

    const markAsRead = useCallback((id: string) => {
        setNotifications(prev => prev.map(n =>
            n.id === id ? { ...n, isRead: true } : n
        ));
        // TODO: API call to mark as read
    }, []);

    const markAllAsRead = useCallback(() => {
        setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
        // TODO: API call to mark all as read
    }, []);

    return {
        isConnected,
        notifications,
        unreadCount,
        markAsRead,
        markAllAsRead,
    };
}
