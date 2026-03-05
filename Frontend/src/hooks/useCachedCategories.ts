import { useQuery } from '@tanstack/react-query';
import { categoriesApi } from '@/lib/api/categories.api';

interface UseCachedCategoriesOptions {
    domainTypeId?: string;
    domainCode?: string; // e.g., 'ACCOUNT', 'SERVICE', 'SKIN'
}

export function useCachedCategories(options?: UseCachedCategoriesOptions) {
    const { domainTypeId, domainCode } = options || {};

    return useQuery({
        queryKey: ['categories', { domainTypeId, domainCode }],
        queryFn: async () => {
            const params: any = {};
            if (domainTypeId) {
                params.domainTypeId = domainTypeId;
            }
            const res = await categoriesApi.getAll(params);
            const data = (res as any).data || res;
            return Array.isArray(data) ? data : (data?.data || []);
        },
        staleTime: 1000 * 60 * 60, // 1 hour memory cache
    });
}

// Hook for domain types
export function useDomainTypes() {
    return useQuery({
        queryKey: ['domain-types'],
        queryFn: async () => {
            const { domainTypesApi } = await import('@/lib/api/domain-types.api');
            const res = await domainTypesApi.getAll();
            const data = (res as any).data || res;
            return Array.isArray(data) ? data : (data?.data || []);
        },
        staleTime: 1000 * 60 * 60, // 1 hour memory cache
    });
}

// Helper to get categories by domain code
export function useCategoriesByDomain(domainCode: 'ACCOUNT' | 'SERVICE' | 'SOCIAL_SERVICE' | 'SKIN') {
    return useQuery({
        queryKey: ['categories', 'by-domain', domainCode],
        queryFn: async () => {
            const { domainTypesApi } = await import('@/lib/api/domain-types.api');
            const domainRes = await domainTypesApi.getByCode(domainCode);
            const domain = (domainRes as any).data || domainRes;

            if (!domain?.id) return [];

            const res = await categoriesApi.getAll({ domainTypeId: domain.id });
            const data = (res as any).data || res;
            return Array.isArray(data) ? data : (data?.data || []);
        },
        staleTime: 1000 * 60 * 60,
    });
}
