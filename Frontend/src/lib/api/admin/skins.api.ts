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
    },

    // --- Catalog (full 15k skins with server-side pagination) ---

    async searchCatalog(params: {
        search?: string;
        weapon?: string;
        rarity?: string;
        exterior?: string;
        isAvailable?: boolean;
        page?: number;
        limit?: number;
    }) {
        const query = new URLSearchParams();
        if (params.search) query.set('search', params.search);
        if (params.weapon) query.set('weapon', params.weapon);
        if (params.rarity) query.set('rarity', params.rarity);
        if (params.exterior) query.set('exterior', params.exterior);
        if (params.isAvailable !== undefined) query.set('isAvailable', String(params.isAvailable));
        if (params.page) query.set('page', String(params.page));
        if (params.limit) query.set('limit', String(params.limit));
        const res = await apiClient.get<any>(`/skins/admin/catalog?${query.toString()}`);
        return res.data || res;
    },

    async getFilterOptions() {
        const res = await apiClient.get<any>('/skins/admin/filters');
        return res.data || res;
    },

    async syncPrices() {
        const res = await apiClient.post<any>('/skins/admin/sync-prices');
        return res.data || res;
    },

    // --- Pricing Settings ---

    async recalculatePrices() {
        const res = await apiClient.post<any>('/skins/admin/recalculate-prices');
        return res.data || res;
    },

    async assignEstimatedPrices() {
        const res = await apiClient.post<any>('/skins/admin/assign-estimated-prices');
        return res.data || res;
    },

    async getSettings() {
        const res = await apiClient.get<any>('/settings', {
            params: { category: 'SKINS' },
        });
        return res.data || res;
    },

    async updateSetting(key: string, value: string | number | boolean) {
        const res = await apiClient.patch<any>(`/settings/${encodeURIComponent(key)}`, { value: String(value) });
        return res.data || res;
    },
};
