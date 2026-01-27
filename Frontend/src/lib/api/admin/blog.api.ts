import { apiClient } from '../client';
import { ApiResponse, BlogPost, BlogCategory } from '@/types';

export interface CreateBlogPostDto {
    slugVi: string;
    slugEn: string;
    categoryId: string;
    titleVi: string;
    titleEn: string;
    excerptVi?: string;
    excerptEn?: string;
    contentVi: string;
    contentEn: string;
    thumbnail?: string;
    metaTitleVi?: string;
    metaTitleEn?: string;
    metaDescVi?: string;
    metaDescEn?: string;
    status: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';
}

export const adminBlogApi = {
    async getPosts(page = 1, limit = 20) {
        return apiClient.get<any, ApiResponse<BlogPost[]>>('/blog/admin/posts', { params: { page, limit } });
    },

    async getPost(slugOrId: string) {
        // Reuse public endpoint for fetching content, 
        // OR add specific admin endpoint if needed. Public one works for now.
        return apiClient.get<any, ApiResponse<BlogPost>>(`/blog/posts/${slugOrId}`);
    },

    async createPost(data: CreateBlogPostDto) {
        return apiClient.post<any, ApiResponse<BlogPost>>('/blog/admin/posts', data);
    },

    async updatePost(id: string, data: Partial<CreateBlogPostDto>) {
        return apiClient.put<any, ApiResponse<BlogPost>>(`/blog/admin/posts/${id}`, data);
    },

    async deletePost(id: string) {
        return apiClient.delete<any, ApiResponse<void>>(`/blog/admin/posts/${id}`);
    },

    // Helper to get categories for dropdown
    async getCategories() {
        return apiClient.get<any, ApiResponse<BlogCategory[]>>('/blog/categories');
    }
};
