import { useLiveQuery } from 'dexie-react-hooks';
import { useQuery } from '@tanstack/react-query';
import { db } from '@/lib/db';
import type { ProductFilters } from '@/types';

export function useCachedProducts(filters: ProductFilters) {
    const { data, isLoading } = useQuery({
        // Keep React Query just for loading state or server fallback if needed, 
        // BUT for now we use useLiveQuery for the primary data source.
        // Actually, we can just return the result of useLiveQuery.
        // However, useLiveQuery doesn't provide 'isLoading' in the same way.
        // We will combine them or just use simple live query.
        queryKey: ['products-offline-check'],
        queryFn: async () => true // dummy
    });

    // Live Query to Dexie
    const products = useLiveQuery(async () => {
        if (!db) return []; // SSR

        let collection = db.products.toCollection();

        // 1. Category Filter
        if (filters.categoryId) {
            collection = db.products.where('categoryId').equals(filters.categoryId);
        }

        // Apply other filters in memory (Dexie filtering is limited to simple keys usually)
        let results = await collection.toArray();

        // 2. Price Filter
        if (filters.minPrice !== undefined) {
            results = results.filter(p => p.price >= filters.minPrice!);
        }
        if (filters.maxPrice !== undefined) {
            results = results.filter(p => p.price <= filters.maxPrice!);
        }

        // 3. Search Filter (Client Side Search)
        if (filters.search) {
            const lowerSearch = filters.search.toLowerCase();
            results = results.filter(p =>
                p.name.toLowerCase().includes(lowerSearch) ||
                p.sku.toLowerCase().includes(lowerSearch)
            );
        }

        // 4. Sort (Default Newest)
        results.reverse();

        // 5. Map Raw DB fields to Frontend Interface
        return results.map(p => ({
            ...p,
            name: p.nameVi || p.nameEn || p.name,
            slug: p.slugVi || p.slugEn || p.slug,
            thumbnail: p.thumbnail || '/images/product-placeholder.png'
        }));
    }, [filters.categoryId, filters.minPrice, filters.maxPrice, filters.search]);

    return {
        data: products || [],
        isLoading: !products
    };
}
