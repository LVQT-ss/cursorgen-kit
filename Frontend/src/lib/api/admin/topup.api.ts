import { apiClient } from '../client';
import { ApiResponse, TopupRequest, TopupCredentials } from '@/types';

export interface UpdateTopupStatusDto {
    status: 'COMPLETED' | 'FAILED'; // 'COMPLETED' = Approve, 'FAILED' = Reject
    adminNote?: string;
}

export const adminTopupApi = {
    // Get pending requests
    async getPendingRequests() {
        return apiClient.get<any, ApiResponse<TopupRequest[]>>('/topup/admin/pending');
    },

    // Get specific request details including decrypted credentials
    async getCredentials(id: string) {
        return apiClient.get<any, ApiResponse<TopupCredentials>>(`/topup/admin/${id}/credentials`);
    },

    // Approve (Complete) or Reject (Fail) a request
    async updateStatus(id: string, data: UpdateTopupStatusDto) {
        return apiClient.patch<any, ApiResponse<TopupRequest>>(`/topup/${id}/status`, data);
    },

    // Helpers matching documentation
    async completeRequest(requestId: string) {
        return this.updateStatus(requestId, { status: 'COMPLETED' });
    },

    async failRequest(requestId: string, adminNote: string) {
        return this.updateStatus(requestId, { status: 'FAILED', adminNote });
    }
};
