import { useLiveQuery } from 'dexie-react-hooks';
import { useQuery } from '@tanstack/react-query';
import { db } from '@/lib/db';
import type { ProductFilters } from '@/types';

export function useCachedProducts(filters: ProductFilters) {
    const { data } = useQuery({
        queryKey: ['products-offline-check'],
        queryFn: async () => true // dummy
    });

    // Live Query to Dexie
    const products = useLiveQuery(async () => {
        if (!db) return []; // SSR

        let results: any[];

        // 1. Category Filter - support single categoryId OR multiple categoryIds
        const targetCategoryIds: string[] = [];

        if (filters.categoryIds && filters.categoryIds.length > 0) {
            // Multi-select: use provided categoryIds directly
            // Also include children of each selected category
            for (const catId of filters.categoryIds) {
                targetCategoryIds.push(catId);
                const children = await db.categories
                    .where('parentId')
                    .equals(catId)
                    .toArray();
                children.forEach(c => targetCategoryIds.push(c.id));
            }
        } else if (filters.categoryId) {
            // Single category: include self + children
            targetCategoryIds.push(filters.categoryId);
            const childCategories = await db.categories
                .where('parentId')
                .equals(filters.categoryId)
                .toArray();
            childCategories.forEach(c => targetCategoryIds.push(c.id));
        }

        if (targetCategoryIds.length > 0) {
            // Deduplicate
            const uniqueIds = [...new Set(targetCategoryIds)];
            const productArrays = await Promise.all(
                uniqueIds.map(catId =>
                    db.products.where('categoryId').equals(catId).toArray()
                )
            );
            results = productArrays.flat();
            // Deduplicate products (same product might be in multiple categories)
            const seen = new Set<string>();
            results = results.filter(p => {
                if (seen.has(p.id)) return false;
                seen.add(p.id);
                return true;
            });
        } else {
            results = await db.products.toCollection().toArray();
        }

        // Filter out child products (plans) - only show parent products in listing
        results = results.filter(p => !p.parentProductId);

        // 2. Price Filter
        if (filters.minPrice !== undefined && filters.minPrice > 0) {
            results = results.filter(p => {
                const price = p.price || p.originalPrice || 0;
                return price >= filters.minPrice!;
            });
        }
        if (filters.maxPrice !== undefined && filters.maxPrice < Infinity) {
            results = results.filter(p => {
                const price = p.price || p.originalPrice || 0;
                return price <= filters.maxPrice!;
            });
        }

        // 3. Search Filter (Client Side Search)
        if (filters.search) {
            const lowerSearch = filters.search.toLowerCase();
            results = results.filter(p =>
                p.name?.toLowerCase().includes(lowerSearch) ||
                p.nameVi?.toLowerCase().includes(lowerSearch) ||
                p.nameEn?.toLowerCase().includes(lowerSearch) ||
                p.sku?.toLowerCase().includes(lowerSearch)
            );
        }

        // 4. Sort
        switch (filters.sort) {
            case 'oldest':
                results.sort((a, b) => new Date(a.createdAt || 0).getTime() - new Date(b.createdAt || 0).getTime());
                break;
            case 'price-asc':
                results.sort((a, b) => (a.price || a.originalPrice || 0) - (b.price || b.originalPrice || 0));
                break;
            case 'price-desc':
                results.sort((a, b) => (b.price || b.originalPrice || 0) - (a.price || a.originalPrice || 0));
                break;
            case 'rating':
                results.sort((a, b) => {
                    const aScore = a.gameInfo?.metacriticScore || a.gameInfo?.metacritic || 0;
                    const bScore = b.gameInfo?.metacriticScore || b.gameInfo?.metacritic || 0;
                    return bScore - aScore;
                });
                break;
            case 'newest':
            default:
                results.sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
                break;
        }

        // 5. Map Raw DB fields to Frontend Interface
        return results.map(p => ({
            ...p,
            name: p.nameVi || p.nameEn || p.name,
            slug: p.slugVi || p.slugEn || p.slug,
            thumbnail: p.thumbnail || '/images/product-placeholder.png'
        }));
    }, [filters.categoryId, filters.categoryIds?.join(','), filters.minPrice, filters.maxPrice, filters.search, filters.sort]);

    return {
        data: products || [],
        isLoading: !products
    };
}
