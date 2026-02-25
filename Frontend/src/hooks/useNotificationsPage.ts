'use client';

import { useState, useCallback } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { notificationsApi, NotificationsResponse } from '@/lib/api/notifications.api';
import { getCachedQuery } from '@/lib/db/query-cache';
import { toast } from 'sonner';

const NOTIFICATIONS_CACHE_TTL = 5 * 60 * 1000; // 5 minutes

export function useNotificationsPage(initialPage = 1) {
    const [page, setPage] = useState(initialPage);
    const queryClient = useQueryClient();

    const { data, isLoading, isFetching, refetch } = useQuery({
        queryKey: ['user-notifications', page],
        queryFn: () =>
            getCachedQuery<NotificationsResponse>(
                `notifications-page-${page}`,
                () => notificationsApi.getAll({ page, limit: 20 }),
                { ttl: NOTIFICATIONS_CACHE_TTL }
            ),
        staleTime: NOTIFICATIONS_CACHE_TTL,
    });

    const { data: unreadData } = useQuery({
        queryKey: ['notifications-unread-count'],
        queryFn: () => notificationsApi.getUnreadCount(),
        staleTime: 60 * 1000, // 1 min
    });

    const markAsReadMutation = useMutation({
        mutationFn: (id: string) => notificationsApi.markAsRead(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['user-notifications'] });
            queryClient.invalidateQueries({ queryKey: ['notifications-unread-count'] });
        },
    });

    const markAllAsReadMutation = useMutation({
        mutationFn: () => notificationsApi.markAllAsRead(),
        onSuccess: () => {
            toast.success('Đã đánh dấu tất cả là đã đọc');
            queryClient.invalidateQueries({ queryKey: ['user-notifications'] });
            queryClient.invalidateQueries({ queryKey: ['notifications-unread-count'] });
        },
    });

    // Handle multiple levels of response wrapping (same pattern as orders page)
    const response = (data as any)?.data || data;
    const notifications = Array.isArray(response?.data)
        ? response.data
        : Array.isArray(response)
            ? response
            : [];
    const meta = response?.meta || (data as any)?.meta;
    const totalPages = meta?.totalPages || 1;
    const unreadCount = (unreadData as any)?.count ?? (unreadData as any)?.data?.count ?? 0;

    return {
        notifications,
        meta,
        totalPages,
        unreadCount,
        page,
        setPage,
        isLoading,
        isFetching,
        refetch,
        markAsRead: markAsReadMutation.mutate,
        markAllAsRead: markAllAsReadMutation.mutate,
        isMarkingRead: markAsReadMutation.isPending,
        isMarkingAllRead: markAllAsReadMutation.isPending,
    };
}
