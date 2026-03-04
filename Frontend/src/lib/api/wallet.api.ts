import { apiClient } from './client';
import { ApiResponse, Transaction, Wallet, PaginationMeta } from '@/types';

export interface PendingDeposit {
    id: string;
    amount: number;
    method: string;
    status: string;
    payosOrderCode: string | null;
    payosCheckoutUrl: string | null;
    createdAt: string;
}

export const walletApi = {
    async getWallet() {
        return apiClient.get<any, ApiResponse<Wallet>>('/wallet');
    },

    async getTransactions(params?: { page?: number; limit?: number; type?: string; startDate?: string; endDate?: string }) {
        return apiClient.get<any, ApiResponse<Transaction[]>>('/wallet/transactions', { params });
    },

    async getStats() {
        return apiClient.get<any, ApiResponse<any>>('/wallet/stats');
    },

    async getPendingDeposits() {
        return apiClient.get<any, ApiResponse<PendingDeposit[]>>('/wallet/pending-deposits');
    },

    async cancelDeposit(paymentId: string) {
        return apiClient.post<any, ApiResponse<any>>(`/wallet/deposit/${paymentId}/cancel`);
    },

    async confirmDeposits() {
        return apiClient.post<any, ApiResponse<any>>('/wallet/deposit/confirm-all');
    },

    async createDeposit(data: {
        amount: number;
        paymentMethod: 'PAYOS' | 'PAYPAL';
        returnUrl?: string;
        cancelUrl?: string;
    }) {
        return apiClient.post<any, ApiResponse<any>>('/wallet/deposit', data);
    }
};
