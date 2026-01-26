import { apiClient } from './client';

export const withdrawApi = {
    // --- User ---
    async createRequest(data: {
        amount: number;
        bankName: string;
        bankAccount: string;
        bankOwner: string;
        note?: string;
    }) {
        return apiClient.post('/withdraw', data);
    },

    async getUserRequests(params?: any) {
        return apiClient.get('/withdraw', { params });
    },

    // --- Admin ---
    async getAllRequests(params?: any) {
        return apiClient.get('/withdraw/admin/all', { params });
    },

    async approveRequest(id: string, adminNote?: string) {
        return apiClient.post(`/withdraw/admin/${id}/approve`, { adminNote });
    },

    async rejectRequest(id: string, adminNote: string) {
        return apiClient.post(`/withdraw/admin/${id}/reject`, { adminNote });
    },

    async completeRequest(id: string) {
        return apiClient.post(`/withdraw/admin/${id}/complete`);
    },

    async getStats() {
        return apiClient.get('/withdraw/admin/stats');
    }
};
