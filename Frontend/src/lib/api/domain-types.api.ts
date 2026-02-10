import { apiClient } from './client';
import type { ApiResponse } from '@/types';

export interface DomainType {
    id: string;
    code: string;
    slugVi: string;
    slugEn: string;
    nameVi: string;
    nameEn: string;
    description?: string;
    icon?: string;
    sortOrder: number;
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
    categories?: any[];
    _count?: { categories: number };
}

export const domainTypesApi = {
    // Get all domain types
    async getAll(includeInactive = false) {
        const params = includeInactive ? { includeInactive: 'true' } : {};
        return apiClient.get<any, ApiResponse<DomainType[]>>('/domain-types', { params });
    },

    // Get by ID
    async getById(id: string) {
        return apiClient.get<any, ApiResponse<DomainType>>(`/domain-types/${id}`);
    },

    // Get by code (e.g., 'ACCOUNT', 'SERVICE', 'SKIN')
    async getByCode(code: string) {
        return apiClient.get<any, ApiResponse<DomainType>>(`/domain-types/code/${code}`);
    },

    // Get by slug (e.g., 'tai-khoan', 'accounts', 'dich-vu', 'services')
    async getBySlug(slug: string) {
        return apiClient.get<any, ApiResponse<DomainType>>(`/domain-types/slug/${slug}`);
    },

    // Create new domain type (Admin)
    async create(data: Partial<DomainType>) {
        return apiClient.post<any, ApiResponse<DomainType>>('/domain-types', data);
    },

    // Update domain type (Admin)
    async update(id: string, data: Partial<DomainType>) {
        return apiClient.patch<any, ApiResponse<DomainType>>(`/domain-types/${id}`, data);
    },

    // Delete domain type (Admin)
    async delete(id: string) {
        return apiClient.delete<any, ApiResponse<void>>(`/domain-types/${id}`);
    }
};
