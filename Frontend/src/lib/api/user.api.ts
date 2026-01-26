import { apiClient } from './client';
import type { Order, Transaction, User, ApiResponse } from '@/types';

// Mock Data


export const userApi = {
    // Note: Use authApi.getMe() for profile to match /auth/me endpoint
    async getProfile() {
        return apiClient.get<any, ApiResponse<User>>('/auth/me');
    },

    async updateProfile(data: Partial<User>) {
        return apiClient.patch<any, ApiResponse<User>>('/users/profile', data);
    },

    // --- Admin ---
    async getAllUsers(params?: { page?: number; limit?: number; search?: string; role?: string }) {
        return apiClient.get('/users/admin/list', { params });
    },

    async updateUserStatus(userId: string, status: 'ACTIVE' | 'BANNED' | 'INACTIVE') {
        return apiClient.patch(`/users/admin/${userId}/status`, { status });
    }
};
