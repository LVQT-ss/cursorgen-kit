import { apiClient } from './client';
import type { ApiResponse } from '@/types';

export interface DashboardStats {
    totalUsers: number;
    totalRevenue: number;
    totalOrders: number;
    pendingOrders: number;
    totalProducts: number;
}

export const dashboardApi = {
    async getStats() {
        return apiClient.get<any, ApiResponse<DashboardStats>>('/stats/dashboard');
    }
};
