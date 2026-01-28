import { apiClient } from './client';
import type { TopupService, Skin, ApiResponse } from '@/types';
import { getCachedOrFetch } from '../db/cache-utils';

export const servicesApi = {
    // --- Topup Services ---

    async getTopupServices() {
        return getCachedOrFetch('topupServices', async () => {
            const res = await apiClient.get<any, ApiResponse<TopupService[]>>('/topup/services');
            return res.data;
        }).then(data => ({ success: true, data, message: 'From Cache' }));
    },

    async getTopupServiceBySlug(slug: string) {
        // Since backend doesn't have search by slug yet, we fetch all and find.
        // Optimization: Add backend endpoint later.
        const response = await this.getTopupServices();
        const service = (response as any).data.find((s: any) => s.slugVi === slug || s.slugEn === slug);
        return {
            success: !!service,
            data: service || null,
            message: service ? 'Success' : 'Not Found'
        };
    },

    async createTopup(data: {
        serviceId: string;
        // Credentials
        gameUsername?: string;
        gamePassword?: string;
        gameServer?: string;
        // New Inputs
        facebookLink?: string;
        userNote?: string;
        targetUid?: string;

        topupAmount: number;
        price: number;
    }) {
        return apiClient.post('/topup', data);
    },

    // --- Skins ---

    async getSkins() {
        return getCachedOrFetch('skins', async () => {
            const res = await apiClient.get<any, ApiResponse<Skin[]>>('/skins');
            return res.data;
        }).then(data => ({ success: true, data, message: 'From Cache' }));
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
