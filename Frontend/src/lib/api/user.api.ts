import { apiClient } from './client';
import type { Order, Transaction, User, ApiResponse } from '@/types';

// Mock Data
const MOCK_ORDERS: Order[] = [
    {
        id: 'ord-1',
        orderNumber: 'ORD-8823',
        total: 500000,
        status: 'COMPLETED',
        createdAt: new Date().toISOString(),
        items: [{ id: 'item-1', productName: 'Game Account Lv.100', price: 500000 }]
    },
    {
        id: 'ord-2',
        orderNumber: 'ORD-9912',
        total: 120000,
        status: 'PENDING',
        createdAt: new Date(Date.now() - 86400000).toISOString(),
        items: [{ id: 'item-2', productName: 'Random Skin Key', price: 120000 }]
    }
];

const MOCK_TRANSACTIONS: Transaction[] = [
    {
        id: 'tx-1',
        amount: 1000000,
        type: 'DEPOSIT',
        status: 'SUCCESS',
        createdAt: new Date().toISOString(),
        description: 'Deposit via VietQR'
    },
    {
        id: 'tx-2',
        amount: -500000,
        type: 'PURCHASE',
        status: 'SUCCESS',
        createdAt: new Date().toISOString(),
        description: 'Payment for order ORD-8823'
    }
];

export const userApi = {
    // Note: Use authApi.getMe() for profile to match /auth/me endpoint
    async getProfile() {
        return apiClient.get<any, ApiResponse<User>>('/auth/me');
    },

    async updateProfile(data: Partial<User>) {
        return apiClient.patch<any, ApiResponse<User>>('/users/profile', data);
    },

    async getOrders() {
        // return apiClient.get<any, ApiResponse<Order[]>>('/orders');
        return {
            success: true,
            data: MOCK_ORDERS,
            message: 'Success'
        };
    },

    async getWallet() {
        // return apiClient.get<any, ApiResponse<{ balance: number, transactions: Transaction[] }>>('/wallet');
        return {
            success: true,
            data: {
                balance: 1500000,
                transactions: MOCK_TRANSACTIONS
            },
            message: 'Success'
        };
    }
};
