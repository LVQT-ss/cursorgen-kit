import { apiClient } from '../client';
import { ApiResponse, WithdrawRequest } from '@/types';

export interface WithdrawFilterDto {
    status?: string;
    page?: number;
    limit?: number;
}

export const adminWithdrawApi = {
    // Get all requests (Admin)
    async getAllRequests(filters?: WithdrawFilterDto) {
        return apiClient.get<any, ApiResponse<WithdrawRequest[]>>('/withdraw/admin/all', { params: filters });
    },

    // Approve: Marks as APPROVED (ready for manual transfer)
    async approve(id: string, adminNote?: string) {
        return apiClient.post<any, ApiResponse<WithdrawRequest>>(`/withdraw/admin/${id}/approve`, { adminNote });
    },

    // Reject: Returns money to wallet
    async reject(id: string, adminNote: string) {
        return apiClient.post<any, ApiResponse<WithdrawRequest>>(`/withdraw/admin/${id}/reject`, { adminNote });
    },

    // Complete: Marks as COMPLETED (money sent)
    async complete(id: string) {
        return apiClient.post<any, ApiResponse<WithdrawRequest>>(`/withdraw/admin/${id}/complete`);
    }
};
