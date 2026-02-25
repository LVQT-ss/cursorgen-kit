import { apiClient } from './client';
import { ApiResponse, Notification, PaginationMeta } from '@/types';

export interface NotificationsResponse {
    data: Notification[];
    meta: PaginationMeta;
}

export const notificationsApi = {
    // Get user's notifications with pagination
    async getAll(params?: { page?: number; limit?: number }) {
        return apiClient.get<any, NotificationsResponse>('/notifications', { params });
    },

    // Get unread count
    async getUnreadCount() {
        return apiClient.get<any, { count: number }>('/notifications/unread-count');
    },

    // Mark single notification as read
    async markAsRead(id: string) {
        return apiClient.patch<any, any>(`/notifications/${id}/read`);
    },

    // Mark all notifications as read
    async markAllAsRead() {
        return apiClient.patch<any, any>('/notifications/read-all');
    },
};
