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
        try {
            return await apiClient.get<any, ApiResponse<Product[]>>('/products', { params: filters });
        } catch (error) {
            // Return mock data on error (or if endpoint doesn't exist yet)
            console.warn('Using MOCK data for getProducts', error);

            let filteredProducts = [...MOCK_PRODUCTS];

            // 1. Filter by Category
            if (filters.categoryId) {
                filteredProducts = filteredProducts.filter(p => p.categoryId === filters.categoryId);
            }

            // 2. Filter by Search (Name)
            if (filters.search) {
                const query = filters.search.toLowerCase();
                filteredProducts = filteredProducts.filter(p => p.name.toLowerCase().includes(query));
            }

            // 3. Filter by Price
            if (filters.minPrice !== undefined) {
                filteredProducts = filteredProducts.filter(p => p.price >= filters.minPrice!);
            }
            if (filters.maxPrice !== undefined) {
                filteredProducts = filteredProducts.filter(p => p.price <= filters.maxPrice!);
            }

            // 4. Pagination
            const page = filters.page || 1;
            const limit = filters.limit || 12;
            const start = (page - 1) * limit;
            const end = start + limit;

            return {
                success: true,
                data: filteredProducts.slice(start, end),
                message: 'Success',
                meta: {
                    page,
                    limit,
                    total: filteredProducts.length,
                    totalPages: Math.ceil(filteredProducts.length / limit),
                } as PaginationMeta
            };
        }
    },

    async getAdminProducts(filters: ProductFilters) {
        return apiClient.get<any, ApiResponse<Product[]>>('/products', { params: filters });
    },

    async getProductById(id: string) {
        try {
            return await apiClient.get<any, ApiResponse<Product>>(`/products/${id}`);
        } catch (error) {
            console.warn('Using MOCK data for getProductById', error);
            const product = MOCK_PRODUCTS.find(p => p.id === id) || MOCK_PRODUCTS[0];
            return {
                success: true,
                data: product,
                message: 'Success'
            };
        }
    },

    async getProductBySlug(slug: string) {
        try {
            return await apiClient.get<any, ApiResponse<Product>>(`/products/${slug}`);
        } catch (error) {
            console.warn('Using MOCK data for getProductBySlug', error);
            const product = MOCK_PRODUCTS.find(p => p.slug === slug) || MOCK_PRODUCTS[0];
            return {
                success: true,
                data: product,
                message: 'Success'
            };
        }
    },

    async getCategories() {
        try {
            return await apiClient.get<any, ApiResponse<Category[]>>('/categories');
        } catch (error) {
            console.warn('Using MOCK data for getCategories', error);
            return {
                success: true,
                data: MOCK_CATEGORIES,
                message: 'Success'
            };
        }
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
