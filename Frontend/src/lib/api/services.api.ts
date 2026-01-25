import { apiClient } from './client';
import type { TopupService, Skin, ApiResponse } from '@/types';

export const servicesApi = {
    // --- Topup Services ---

    async getTopupServices() {
        return apiClient.get<any, ApiResponse<TopupService[]>>('/topup/services');
    },

    async getTopupServiceBySlug(slug: string) {
        // Since backend doesn't have search by slug yet, we fetch all and find.
        // Optimization: Add backend endpoint later.
        const response = await this.getTopupServices();
        const service = response.data.find((s: any) => s.slugVi === slug || s.slugEn === slug);
        return {
            success: !!service,
            data: service || null,
            message: service ? 'Success' : 'Not Found'
        };
    },

    async createTopup(data: {
        serviceId: string;
        gameUsername: string;
        gamePassword: string;
        gameServer?: string;
        topupAmount: number;
        price: number;
    }) {
        return apiClient.post('/topup', data);
    },

    // --- Skins ---

    async getSkins() {
        return apiClient.get<any, ApiResponse<Skin[]>>('/skins');
    },

    async createTrade(data: {
        skinId: string;
        steamTradeLink: string;
    }) {
        return apiClient.post('/skins', data);
    },

    // --- User Requests ---

    async getMyTopupRequests() {
        return apiClient.get('/topup');
    },

    async getMySkinRequests() {
        return apiClient.get('/skins/requests');
    }
};
