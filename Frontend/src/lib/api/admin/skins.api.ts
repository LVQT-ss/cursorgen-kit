import { apiClient } from '../client';
import type { SkinTradeRequest, ApiResponse } from '@/types';

export const adminSkinsApi = {
    // Get list of pending trade requests
    async getTradeRequests() {
        return apiClient.get<any, ApiResponse<SkinTradeRequest[]>>('/skins/admin/requests');
    },

    // Confirm trade offer sent/completed
    async completeTrade(requestId: string) {
        return apiClient.patch(`/skins/admin/requests/${requestId}/complete`);
    }
};
