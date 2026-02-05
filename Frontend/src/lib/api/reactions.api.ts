import { apiClient } from './client';
import type { ProductLikeInfo, ProductComment, ProductCommentsResponse, ApiResponse } from '@/types';

/**
 * Product Reactions API
 * Handles Like and Comment functionality
 */
export const productReactionsApi = {
    // ============================================
    // LIKES
    // ============================================

    /**
     * Toggle like on a product
     */
    toggleLike: async (productId: string): Promise<{ liked: boolean; likeCount: number }> => {
        const response = await apiClient.post(`/products/${productId}/like`);
        return response.data;
    },

    /**
     * Get like info for a product
     */
    getLikeInfo: async (productId: string): Promise<ProductLikeInfo> => {
        const response = await apiClient.get(`/products/${productId}/likes`);
        return response.data;
    },

    /**
     * Get user's liked products
     */
    getUserLikedProducts: async (page = 1, limit = 20) => {
        const response = await apiClient.get('/users/me/likes', {
            params: { page, limit },
        });
        return response.data;
    },

    // ============================================
    // COMMENTS
    // ============================================

    /**
     * Get comments for a product
     */
    getComments: async (
        productId: string,
        page = 1,
        limit = 10,
        includeReplies = true
    ): Promise<ProductCommentsResponse> => {
        const response = await apiClient.get(`/products/${productId}/comments`, {
            params: { page, limit, includeReplies },
        });
        return response.data;
    },

    /**
     * Create a new comment
     */
    createComment: async (
        productId: string,
        content: string,
        rating?: number,
        parentId?: string
    ): Promise<ProductComment> => {
        const response = await apiClient.post(`/products/${productId}/comments`, {
            content,
            rating,
            parentId,
        });
        return response.data;
    },

    /**
     * Update own comment
     */
    updateComment: async (
        productId: string,
        commentId: string,
        content?: string,
        rating?: number
    ): Promise<ProductComment> => {
        const response = await apiClient.patch(`/products/${productId}/comments/${commentId}`, {
            content,
            rating,
        });
        return response.data;
    },

    /**
     * Delete own comment
     */
    deleteComment: async (productId: string, commentId: string): Promise<{ success: boolean }> => {
        const response = await apiClient.delete(`/products/${productId}/comments/${commentId}`);
        return response.data;
    },
};

// ============================================
// ADMIN COMMENTS API
// ============================================

export const adminCommentsApi = {
    /**
     * Get all comments (admin)
     */
    getComments: async (page = 1, limit = 20, isApproved?: boolean) => {
        const params: Record<string, string | number> = { page, limit };
        if (isApproved !== undefined) {
            params.isApproved = isApproved.toString();
        }
        const response = await apiClient.get('/admin/comments', { params });
        return response.data;
    },

    /**
     * Approve/Unapprove comment
     */
    updateComment: async (commentId: string, isApproved: boolean) => {
        const response = await apiClient.patch(`/admin/comments/${commentId}`, { isApproved });
        return response.data;
    },

    /**
     * Delete any comment (admin)
     */
    deleteComment: async (commentId: string) => {
        const response = await apiClient.delete(`/admin/comments/${commentId}`);
        return response.data;
    },
};

// ============================================
// USER LIKES API
// ============================================

export const userLikesApi = {
    /**
     * Get user's liked products
     */
    getLikedProducts: async (page = 1, limit = 20) => {
        const response = await apiClient.get('/users/me/likes', {
            params: { page, limit },
        });
        return response.data;
    },
};

export default productReactionsApi;
