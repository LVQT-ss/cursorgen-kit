import { useQuery } from '@tanstack/react-query';
import { productsApi } from '@/lib/api/products.api';
import { getCachedQuery } from '@/lib/db/query-cache';
import type { ProductFilters } from '@/types';

export function useCachedProducts(filters: ProductFilters) {
    return useQuery({
        queryKey: ['products', filters],
        queryFn: async () => {
            // Logic: 
            // We use a unique cache key for EVERY filter combination.
            // This prevents "Page 1" data from bleeding into "Page 2" requests.
            const cacheKey = `products-${JSON.stringify(filters)}`;

            return getCachedQuery(cacheKey, async () => {
                const res = await productsApi.getProducts(filters);
                return res.data;
            });
        },
        staleTime: 1000 * 60 * 5, // 5 minutes memory cache (TanStack)
    });
}
