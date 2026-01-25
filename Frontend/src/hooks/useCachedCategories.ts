import { useQuery } from '@tanstack/react-query';
import { productsApi } from '@/lib/api/products.api';
import { getCachedOrFetch } from '@/lib/db/cache-utils';

export function useCachedCategories() {
    return useQuery({
        queryKey: ['categories'],
        queryFn: async () => {
            return getCachedOrFetch('categories', async () => {
                const res = await productsApi.getCategories();
                return res.data;
            });
        },
        staleTime: 1000 * 60 * 60, // 1 hour memory cache
    });
}
