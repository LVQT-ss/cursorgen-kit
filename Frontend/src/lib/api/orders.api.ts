import { apiClient } from './client';
import { ApiResponse, Order, PaginationMeta } from '@/types';

export interface CreateOrderItemDto {
    productId: string;
    productName: string;
    productSku: string;
    quantity: number;
    unitPrice: number;
    totalPrice: number;
}

export interface CreateOrderDto {
    items: CreateOrderItemDto[];
    paymentMethod: string;
    note?: string;
    subtotal: number;
    discount?: number;
    total: number;
    returnUrl?: string; // For Payment Gateway callbacks
    cancelUrl?: string;
}

export interface CreateOrderResponse {
    order: Order;
    payment: {
        checkoutUrl?: string | null;
        [key: string]: any;
    } | null;
    orderNumber: string;
    amount: number;
}

export const ordersApi = {
    // Create a new order
    async createOrder(data: CreateOrderDto) {
        return apiClient.post<any, ApiResponse<CreateOrderResponse>>('/orders', data);
    },

    // Get user's order history
    async getUserOrders(params?: { page?: number; limit?: number; status?: string }) {
        return apiClient.get<any, ApiResponse<Order[]>>('/orders', { params });
    },

    // Get single order details
    async getOrder(orderNumber: string) {
        return apiClient.get<any, ApiResponse<Order>>(`/orders/${orderNumber}`);
    },

    // Admin: Get all orders
    async getAdminOrders(params?: { page?: number; limit?: number; status?: string }) {
        return apiClient.get<any, ApiResponse<Order[]>>('/orders/admin/all', { params });
    },

    // Admin: Manual Update Status
    async updateStatus(id: string, status: string, adminNote?: string) {
        return apiClient.patch<any, ApiResponse<Order>>(`/orders/admin/${id}/status`, { status, adminNote });
    }
};
