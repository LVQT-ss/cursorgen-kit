import { apiClient } from './client';
import type { ApiResponse } from '@/types';

export interface DashboardStats {
    totalUsers: number;
    totalRevenue: number;
    totalOrders: number;
    pendingOrders: number;
    totalProducts: number;
    pendingTopups: number;
    pendingSkinTrades: number;
    pendingWithdrawals: number;
}

export interface RevenueChartData {
    date: string;
    revenue: number;
}

export interface RevenueAnalytics {
    period: string;
    startDate: string;
    endDate: string;
    totalRevenue: number;
    topupRevenue: number;
    skinRevenue: number;
    productRevenue: number;
    chartData: RevenueChartData[];
}

export interface ProductAnalytics {
    id: string;
    nameVi: string;
    nameEn: string;
    price: number;
    soldCount: number;
    stockCount: number;
    thumbnail?: string;
    estimatedRevenue?: number;
    category?: { nameVi: string; nameEn: string };
}

export interface ProductsAnalyticsResponse {
    topSelling: ProductAnalytics[];
    topRevenue: ProductAnalytics[];
    lowStock: { id: string; nameVi: string; stockCount: number; thumbnail?: string }[];
    categoryStats: { id: string; nameVi: string; nameEn: string; productCount: number }[];
}

export interface TopSpender {
    id: string;
    fullName: string;
    email: string;
    avatar?: string;
    createdAt: string;
    totalSpent: number;
    orderCount: number;
}

export interface CustomersAnalyticsResponse {
    topSpenders: TopSpender[];
    newCustomers: number;
    totalCustomers: number;
    returningRate: number;
    registrationTrend: { date: string; count: number }[];
}

export const dashboardApi = {
    async getStats() {
        return apiClient.get<any, ApiResponse<DashboardStats>>('/stats/dashboard');
    },

    async getRevenueAnalytics(period: 'day' | 'week' | 'month' | 'year' = 'month') {
        return apiClient.get<any, ApiResponse<RevenueAnalytics>>(`/stats/analytics/revenue?period=${period}`);
    },

    async getProductsAnalytics(limit: number = 10) {
        return apiClient.get<any, ApiResponse<ProductsAnalyticsResponse>>(`/stats/analytics/products?limit=${limit}`);
    },

    async getCustomersAnalytics(limit: number = 10) {
        return apiClient.get<any, ApiResponse<CustomersAnalyticsResponse>>(`/stats/analytics/customers?limit=${limit}`);
    }
};
