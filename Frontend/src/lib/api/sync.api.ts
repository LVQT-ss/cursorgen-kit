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
        return res.data;
    }
};
