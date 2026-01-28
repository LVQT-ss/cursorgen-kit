import { apiClient } from './client';
import { ApiResponse } from '@/types';

export const topupApi = {
    // --- User ---
    async create(data: {
        serviceId: string;
        gameUsername: string;
        gamePassword: string;
        gameServer?: string;
        topupAmount: number;
        price: number;
    }) {
        return apiClient.post('/topup', data);
    },

    async getAll() {
        return apiClient.get('/topup');
    },

    async getServices() {
        return apiClient.get('/topup/services');
    },

    // --- Admin ---
    async getPendingRequests() {
        return apiClient.get('/topup/admin/pending');
    },

    async getCredentials(id: string) {
        return apiClient.get(`/topup/admin/${id}/credentials`);
    },

    async updateStatus(id: string, status: 'COMPLETED' | 'REJECTED', adminNote?: string) {
        return apiClient.patch(`/topup/${id}/status`, {
            status,
            adminNote
        });
    }
};
