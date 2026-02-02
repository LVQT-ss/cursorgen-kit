import { apiClient } from './client';
import type { ApiResponse } from '@/types';

export type AdminAction = 'CREATE' | 'UPDATE' | 'DELETE' | 'READ' | 'EXPORT' | 'BULK_UPDATE';
export type ResourceType = 'USER' | 'PRODUCT' | 'ORDER' | 'PAYMENT' | 'CATEGORY' | 'BLOG_POST' | 'SETTING' | 'WITHDRAW_REQUEST' | 'REFUND_REPORT' | 'TOPUP_REQUEST' | 'SKIN_TRADE_REQUEST';

export interface ActivityLog {
    id: string;
    adminId: string;
    admin: {
        id: string;
        fullName: string;
        email: string;
        avatar?: string;
    };
    action: AdminAction;
    resourceType: ResourceType;
    resourceId: string;
    oldValues?: Record<string, any>;
    newValues?: Record<string, any>;
    ipAddress: string;
    userAgent?: string;
    details?: Record<string, any>;
    timestamp: string;
    createdAt: string;
}

export interface ActivityLogsResponse {
    data: ActivityLog[];
    meta: {
        page: number;
        limit: number;
        total: number;
        totalPages: number;
    };
}

export const activityLogsApi = {
    async getLogs(params?: {
        page?: number;
        limit?: number;
        adminId?: string;
        action?: AdminAction;
        resourceType?: ResourceType;
        startDate?: string;
        endDate?: string;
    }) {
        const searchParams = new URLSearchParams();
        if (params?.page) searchParams.set('page', params.page.toString());
        if (params?.limit) searchParams.set('limit', params.limit.toString());
        if (params?.adminId) searchParams.set('adminId', params.adminId);
        if (params?.action) searchParams.set('action', params.action);
        if (params?.resourceType) searchParams.set('resourceType', params.resourceType);
        if (params?.startDate) searchParams.set('startDate', params.startDate);
        if (params?.endDate) searchParams.set('endDate', params.endDate);

        const query = searchParams.toString();
        return apiClient.get<any, ApiResponse<ActivityLogsResponse>>(
            `/admin/activity-logs${query ? `?${query}` : ''}`
        );
    },

    async getLogById(id: string) {
        return apiClient.get<any, ApiResponse<ActivityLog>>(`/admin/activity-logs/${id}`);
    }
};
