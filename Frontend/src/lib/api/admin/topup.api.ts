import { apiClient } from '../client';
import type { TopupRequest, TopupCredentials, ApiResponse } from '@/types';

export const adminTopupApi = {
    // Get list of pending topup requests
    async getPendingRequests() {
        return apiClient.get<any, ApiResponse<TopupRequest[]>>('/topup/admin/pending');
    },

    // Get decrypted credentials for specific request
    async getCredentials(requestId: string) {
        return apiClient.get<any, ApiResponse<TopupCredentials>>(`/topup/admin/${requestId}/credentials`);
    },

    // Mark request as completed
    async completeRequest(requestId: string) {
        return apiClient.patch(`/topup/${requestId}/status`, { status: 'COMPLETED' });
    },

    // Mark request as failed/cancelled
    async failRequest(requestId: string, adminNote: string) {
        return apiClient.patch(`/topup/${requestId}/status`, {
            status: 'FAILED',
            adminNote
        });
    }
};
