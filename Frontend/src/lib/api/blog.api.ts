import { getCachedQuery } from '../db/query-cache';
import { apiClient } from './client';
import type { BlogPost, BlogCategory, ApiResponse } from '@/types';

export const blogApi = {
    async getPosts(params?: { page?: number; limit?: number; categorySlug?: string }) {
        const cacheKey = `blog-${JSON.stringify(params)}`;
        return getCachedQuery(cacheKey, async () => {
            return apiClient.get<any, ApiResponse<{ data: BlogPost[]; meta: any }>>('/blog/posts', { params });
        });
    },

    async getPostBySlug(slug: string) {
        return getCachedQuery(`blog-post-${slug}`, async () => {
            return apiClient.get<any, ApiResponse<BlogPost>>(`/blog/posts/${slug}`);
        });
    },

    async getCategories() {
        return getCachedQuery('blog-categories', async () => {
            return apiClient.get<any, ApiResponse<BlogCategory[]>>('/blog/categories');
        });
    }
};
