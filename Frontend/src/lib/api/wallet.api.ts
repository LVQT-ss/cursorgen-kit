import { apiClient } from './client';
import { ApiResponse, Transaction, Wallet, PaginationMeta } from '@/types';

export const walletApi = {
    async getWallet() {
        return apiClient.get<any, ApiResponse<Wallet>>('/wallet');
    },

    async getTransactions(params?: { page?: number; limit?: number; type?: string; startDate?: string; endDate?: string }) {
        return apiClient.get<any, ApiResponse<Transaction[]>>('/wallet/transactions', { params });
    },

    async getStats() {
        return apiClient.get<any, ApiResponse<any>>('/wallet/stats');
    }
};
