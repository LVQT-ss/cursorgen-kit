import { apiClient } from '../client';
import type { SkinTradeRequest, ApiResponse } from '@/types';

export interface CreateSkinDto {
    name: string;
    slug: string;
    image: string;
    weaponType: string;
    rarity: string;
    exterior?: string;
    price: number;
    steamUrl?: string;
    isAvailable?: boolean;
    categoryId?: string;
}

export interface UpdateSkinDto extends Partial<CreateSkinDto> { }

export const adminSkinsApi = {
    // Get all skins inventory (including unavailable)
    async getAllSkins() {
        const res = await apiClient.get<any>('/skins');
        return res.data || res;
    },

    // Create new skin
    create: (data: CreateSkinDto) => apiClient.post('/skins/inventory', data),

    // Update skin
    update: (id: string, data: UpdateSkinDto) => apiClient.patch(`/skins/inventory/${id}`, data),

    // Toggle availability
    updateAvailability: (id: string, isAvailable: boolean) =>
        apiClient.patch(`/skins/inventory/${id}/availability`, { isAvailable }),

    // Delete skin
    delete: (id: string) => apiClient.delete(`/skins/inventory/${id}`),

    // Get list of pending trade requests
    async getTradeRequests() {
        const res = await apiClient.get<any, ApiResponse<SkinTradeRequest[]>>('/skins/admin/requests');
        return res.data || res;
    },

    // Update trade status
    updateTradeStatus: (id: string, status: 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'CANCELLED') =>
        apiClient.patch(`/skins/admin/requests/${id}`, { status }),

    // Confirm trade offer sent/completed
    async completeTrade(requestId: string) {
        return apiClient.patch(`/skins/admin/requests/${requestId}`, { status: 'COMPLETED' });
    }
};
