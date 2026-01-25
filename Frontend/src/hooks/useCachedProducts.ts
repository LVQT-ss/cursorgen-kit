import { useQuery } from '@tanstack/react-query';
import { productsApi } from '@/lib/api/products.api';
import { getCachedOrFetch } from '@/lib/db/cache-utils';
import type { Product, ProductFilters } from '@/types';

export function useCachedProducts(filters: ProductFilters) {
    return useQuery({
        queryKey: ['products', filters],
        queryFn: async () => {
            // Logic: 
            // 1. If filters are simple (no complex search), use Cache
            // 2. If complex filters, bypass cache and hit API directly (Dexie filtering is basic)

            const isSimpleFetch = !filters.search && !filters.minPrice && !filters.maxPrice;

            if (isSimpleFetch) {
                // We fetch ALL cached products and then filter in memory if needed
                // For real large apps, we would use Dexie's where() clause
                return getCachedOrFetch('products', async () => {
                    const res = await productsApi.getProducts(filters);
                    return res.data;
                });
            }

            // Fallback to Network-only for search/filter
            const res = await productsApi.getProducts(filters);
            return res.data;
        },
        staleTime: 1000 * 60 * 5, // 5 minutes memory cache (TanStack)
    });
}
