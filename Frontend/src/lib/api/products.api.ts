import { apiClient } from './client';
import type { Product, Category, ProductFilters, ApiResponse, PaginationMeta } from '@/types';

// Mock data for development until backend is ready
const MOCK_PRODUCTS: Product[] = Array.from({ length: 20 }).map((_, i) => ({
    id: `prod-${i + 1}`,
    sku: `MOCK-SKU-${i + 1}`,
    slug: `game-account-${i + 1}`,
    name: `Game Account Level ${i * 10 + 50} - Rare Skins`,
    description: 'Full access, email changeable, instant delivery.',
    price: (i + 1) * 100000,
    originalPrice: (i + 1) * 120000,
    thumbnail: `/images/product-placeholder.png`, // Placeholder
    images: [],
    status: 'ACTIVE',
    categoryId: i % 2 === 0 ? 'cat-1' : 'cat-2',
    createdAt: new Date().toISOString(),
}));

const MOCK_CATEGORIES: Category[] = [
    { id: 'cat-1', name: 'League of Legends', slug: 'lol' },
    { id: 'cat-2', name: 'Valorant', slug: 'valorant' },
    { id: 'cat-3', name: 'Genshin Impact', slug: 'genshin' },
];

import { getCachedOrFetch } from '../db/cache-utils';
import { getCachedQuery } from '../db/query-cache';

export const productsApi = {
    async getProducts(filters: ProductFilters) {
        const cacheKey = `products-${JSON.stringify(filters)}`;
        return getCachedQuery(cacheKey, async () => {
            return await apiClient.get<any, ApiResponse<Product[]>>('/products', { params: filters });
        });
    },

    async getAdminProducts(filters: ProductFilters) {
        return apiClient.get<any, ApiResponse<Product[]>>('/products', { params: filters });
    },

    async getProductById(id: string) {
        return getCachedQuery(`product-${id}`, async () => {
            return await apiClient.get<any, ApiResponse<Product>>(`/products/${id}`);
        });
    },

    async getProductBySlug(slug: string) {
        return getCachedQuery(`product-slug-${slug}`, async () => {
            const response: any = await apiClient.get<any, ApiResponse<Product>>(`/products/slug/${slug}`);
            // ... unwrapping logic same as before ...
            const mapProduct = (p: any) => ({
                ...p,
                name: p.nameVi || p.nameEn || p.name,
                slug: p.slugVi || p.slugEn || p.slug,
            });

            if (response && (response.slugVi || response.slugEn || response.id)) {
                return mapProduct(response);
            } else if (response?.data) {
                const p = response.data;
                response.data = mapProduct(p);
                return response;
            }
            return response;
        });
    },

    async getCategories() {
        return getCachedOrFetch('categories', async () => {
            const res = await apiClient.get<any, ApiResponse<Category[]>>('/categories');
            return res.data;
        }).then(data => ({ success: true, data, message: 'From Cache' }));
    },

    async createProduct(data: any) {
        return apiClient.post<any, ApiResponse<Product>>('/products', data);
    },

    async updateProduct(id: string, data: any) {
        return apiClient.patch<any, ApiResponse<Product>>(`/products/${id}`, data);
    },

    async deleteProduct(id: string) {
        return apiClient.delete<any, ApiResponse<void>>(`/products/${id}`);
    }
};
