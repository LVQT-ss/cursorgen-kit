import { apiClient } from './client';
import { ApiResponse } from '@/types';

export interface DataVersions {
    products: number;
    categories: number;
    blog: number;
    skins: number;
    topupServices: number;
}

export const syncApi = {
    async getVersions() {
        const res = await apiClient.get<any, ApiResponse<DataVersions>>('/sync/versions');
        return (res.data as any).data || res.data;
    },

    async getFullDump() {
        const res = await apiClient.get<any, ApiResponse<any>>('/sync/full-dump');
        // Backend returns: { success: true, data: { ... }, message: '...' }
        // SyncManager expects: { categories: [], products: [], ... }
        return (res.data as any).data || res.data;
    }
};
