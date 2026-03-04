import { apiClient } from './client';
import type { Category, ApiResponse } from '@/types';

export const categoriesApi = {
    // Get all categories (flat list)
    async getAll(params?: any) {
        return apiClient.get<any, ApiResponse<Category[]>>('/categories', { params });
    },

    // Get category tree (nested)
    async getTree(params?: any) {
        return apiClient.get<any, ApiResponse<Category[]>>('/categories/tree', { params });
    },

    // Get by ID
    async getById(id: string) {
        return apiClient.get<any, ApiResponse<Category>>(`/categories/${id}`);
    },

    // Get by slug (e.g., 'tai-khoan-game', 'game-accounts')
    async getBySlug(slug: string) {
        return apiClient.get<any, ApiResponse<Category>>(`/categories/slug/${slug}`);
    },

    // Create new category (Admin)
    async create(data: any) {
        return apiClient.post<any, ApiResponse<Category>>('/categories', data);
    },

    // Update category (Admin)
    async update(id: string, data: any) {
        return apiClient.patch<any, ApiResponse<Category>>(`/categories/${id}`, data);
    },

    // Delete category (Admin)
    async delete(id: string) {
        return apiClient.delete<any, ApiResponse<void>>(`/categories/${id}`);
    },

    // Reorder categories (Admin) - bulk update sortOrder
    async reorder(items: { id: string; sortOrder: number }[]) {
        return apiClient.patch<any, ApiResponse<any>>('/categories/reorder', items);
    },
};
