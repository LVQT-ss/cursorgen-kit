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

export const productsApi = {
    async getProducts(filters: ProductFilters) {
        const response: any = await apiClient.get<any, ApiResponse<Product[]>>('/products', { params: filters });

        // Helper to map product fields
        const mapProduct = (p: any) => ({
            ...p,
            name: p.nameVi || p.nameEn || p.name,
            slug: p.slugVi || p.slugEn || p.slug,
        });

        // Handle various response structures
        if (response.data && Array.isArray(response.data)) {
            response.data = response.data.map(mapProduct);
        } else if (response.data?.data && Array.isArray(response.data.data)) {
            response.data.data = response.data.data.map(mapProduct);
        } else if (Array.isArray(response)) {
            // Response is the array directly
            return response.map(mapProduct);
        }

        return response;
    },

    async getAdminProducts(filters: ProductFilters) {
        return apiClient.get<any, ApiResponse<Product[]>>('/products', { params: filters });
    },

    async getProductById(id: string) {
        return await apiClient.get<any, ApiResponse<Product>>(`/products/${id}`);
    },

    async getProductBySlug(slug: string) {
        const response: any = await apiClient.get<any, ApiResponse<Product>>(`/products/slug/${slug}`);

        const mapProduct = (p: any) => ({
            ...p,
            name: p.nameVi || p.nameEn || p.name,
            slug: p.slugVi || p.slugEn || p.slug,
        });

        if (response && (response.slugVi || response.slugEn || response.id)) {
            // It's the product object directly (unwrapped)
            return mapProduct(response);
        } else if (response?.data) {
            // It's wrapped in a data property
            const p = response.data;
            response.data = mapProduct(p);
            return response;
        }
        return response;
    },

    async getCategories() {
        return await apiClient.get<any, ApiResponse<Category[]>>('/categories');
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
