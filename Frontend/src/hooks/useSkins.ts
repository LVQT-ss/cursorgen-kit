'use client';

import { useQuery, useInfiniteQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useEffect, useState, useMemo, useCallback } from 'react';
import { skinsApi, type GroupedSkin, type SkinVariant, type SkinSearchResult, type PaginatedResponse, type SkinFilters, type OrderPricingResponse, type CreateSkinOrderData } from '@/lib/api/skins.api';
import { getCachedVersion, setCachedData, getCachedGroups, hasCachedData, clearSkinsCache } from '@/lib/db/skinsCache';

// ─── Types ───

interface CachedSkinsResult {
    skins: GroupedSkin[];
    totalCount: number;
    isLoading: boolean;
    isFetching: boolean;
    isFromCache: boolean;
    error: Error | null;
}

// ─── Main Hook: Cached Grouped Skins ───

/**
 * Version-based Dexie cache for grouped skins.
 * Flow:
 *   1. Check server version (1 lightweight API call)
 *   2. Compare with Dexie cached version
 *   3. Match → read from Dexie (0 API calls!)
 *   4. Mismatch → GET /skins/grouped/all → save to Dexie
 *   5. Filter/search client-side on Dexie data
 */
export function useCachedGroupedSkins(params?: {
    weapon?: string;
    rarity?: string;
    search?: string;
}): CachedSkinsResult {
    const [allSkins, setAllSkins] = useState<GroupedSkin[]>([]);
    const [isFromCache, setIsFromCache] = useState(false);
    const [isInitializing, setIsInitializing] = useState(true);

    // 1. Fetch server version (lightweight, stale 5 min)
    const { data: serverVersion, isLoading: versionLoading, error: versionError } = useQuery({
        queryKey: ['skins-version'],
        queryFn: () => skinsApi.getVersion(),
        staleTime: 5 * 60 * 1000,
        retry: 2,
    });

    // 2. Check cache + fetch if needed
    useEffect(() => {
        if (!serverVersion) return;

        let cancelled = false;

        const syncCache = async () => {
            setIsInitializing(true);
            try {
                const cachedVersion = await getCachedVersion();
                const hasData = await hasCachedData();

                if (hasData && cachedVersion === serverVersion.version) {
                    // Cache hit! Read from Dexie
                    const cached = await getCachedGroups();
                    if (!cancelled) {
                        setAllSkins(cached);
                        setIsFromCache(true);
                    }
                } else {
                    // Cache miss or stale — fetch from API
                    const freshData = await skinsApi.getAllGrouped();
                    if (!cancelled) {
                        setAllSkins(freshData);
                        setIsFromCache(false);

                        // Save to Dexie in background
                        await setCachedData(serverVersion.version, freshData);
                    }
                }
            } catch (err) {
                // Fallback: try reading from cache anyway
                try {
                    const cached = await getCachedGroups();
                    if (!cancelled && cached.length > 0) {
                        setAllSkins(cached);
                        setIsFromCache(true);
                    }
                } catch {
                    // Nothing we can do
                }
            } finally {
                if (!cancelled) {
                    setIsInitializing(false);
                }
            }
        };

        syncCache();
        return () => { cancelled = true; };
    }, [serverVersion]);

    // 3. Client-side filtering (zero API calls!)
    const filteredSkins = useMemo(() => {
        let result = allSkins;

        if (params?.weapon) {
            result = result.filter(s => s.weapon === params.weapon);
        }
        if (params?.rarity) {
            result = result.filter(s => s.rarity === params.rarity);
        }
        if (params?.search) {
            const q = params.search.toLowerCase();
            result = result.filter(
                s => s.weapon.toLowerCase().includes(q) ||
                    s.skinType.toLowerCase().includes(q)
            );
        }

        return result;
    }, [allSkins, params?.weapon, params?.rarity, params?.search]);

    return {
        skins: filteredSkins,
        totalCount: filteredSkins.length,
        isLoading: versionLoading || isInitializing,
        isFetching: versionLoading,
        isFromCache,
        error: versionError as Error | null,
    };
}

// ─── Infinite Scroll over Cached Data ───

/**
 * Client-side pagination from cached data.
 * Page size defaults to 24. "Loads more" by incrementing visible count.
 */
export function useCachedInfiniteScroll(
    skins: GroupedSkin[],
    pageSize = 24,
) {
    const [visibleCount, setVisibleCount] = useState(pageSize);

    // Reset visible count when data changes (e.g., filter applied)
    useEffect(() => {
        setVisibleCount(pageSize);
    }, [skins.length, pageSize]);

    const visibleSkins = useMemo(
        () => skins.slice(0, visibleCount),
        [skins, visibleCount],
    );

    const hasMore = visibleCount < skins.length;

    const loadMore = useCallback(() => {
        setVisibleCount(prev => Math.min(prev + pageSize, skins.length));
    }, [skins.length, pageSize]);

    return { visibleSkins, hasMore, loadMore };
}

// ─── Other Hooks (unchanged, still API-based) ───

/**
 * Hook for infinite scroll browsing of grouped skins (LEGACY — kept for compatibility)
 */
export function useInfiniteGroupedSkins(params?: {
    weapon?: string;
    rarity?: string;
    search?: string;
    limit?: number;
}) {
    const limit = params?.limit || 24;
    return useInfiniteQuery<PaginatedResponse<GroupedSkin>>({
        queryKey: ['skins-grouped-infinite', params],
        queryFn: ({ pageParam }) =>
            skinsApi.getGrouped({ ...params, page: pageParam as number, limit }),
        initialPageParam: 1,
        getNextPageParam: (lastPage) => {
            if (lastPage.meta.page < lastPage.meta.totalPages) {
                return lastPage.meta.page + 1;
            }
            return undefined;
        },
        staleTime: 5 * 60 * 1000,
    });
}

/**
 * Hook for browsing grouped skins (SERVER-SIDE paginated)
 */
export function useGroupedSkins(params?: {
    weapon?: string;
    rarity?: string;
    search?: string;
    page?: number;
    limit?: number;
}) {
    return useQuery<PaginatedResponse<GroupedSkin>>({
        queryKey: ['skins-grouped', params],
        queryFn: () => skinsApi.getGrouped(params),
        staleTime: 5 * 60 * 1000,
        placeholderData: (prev) => prev,
    });
}

/**
 * Hook for viewing all variants of a specific skin pattern
 * Always API-based (realtime pricing data)
 */
export function useSkinVariants(
    weapon: string,
    skinType: string,
    options?: {
        exterior?: string;
        statTrak?: boolean;
        page?: number;
        limit?: number;
    },
) {
    return useQuery<PaginatedResponse<SkinVariant>>({
        queryKey: ['skin-variants', weapon, skinType, options],
        queryFn: () => skinsApi.getVariants({ weapon, skinType, ...options }),
        enabled: !!weapon && !!skinType,
        staleTime: 10 * 60 * 1000,
    });
}

/**
 * Hook for searching skins
 */
export function useSearchSkins(params?: {
    q?: string;
    weapon?: string;
    rarity?: string;
    exterior?: string;
    statTrak?: boolean;
    minPrice?: number;
    maxPrice?: number;
    page?: number;
    limit?: number;
}) {
    return useQuery<PaginatedResponse<SkinSearchResult>>({
        queryKey: ['skins-search', params],
        queryFn: () => skinsApi.search(params),
        staleTime: 2 * 60 * 1000,
        placeholderData: (prev) => prev,
    });
}

/**
 * Hook for filter options (cached heavily)
 */
export function useSkinFilters() {
    return useQuery<SkinFilters>({
        queryKey: ['skin-filters'],
        queryFn: () => skinsApi.getFilters(),
        staleTime: 30 * 60 * 1000,
    });
}

/**
 * Hook for fetching order pricing (exterior × statTrak grid)
 */
export function useOrderPricing(weapon: string, skinType: string) {
    return useQuery<OrderPricingResponse>({
        queryKey: ['order-pricing', weapon, skinType],
        queryFn: () => skinsApi.getOrderPricing(weapon, skinType),
        enabled: !!weapon && !!skinType,
        staleTime: 1 * 60 * 1000, // 1 minute (prices can change)
    });
}

/**
 * Hook for creating a skin order (combo-based)
 */
export function useCreateSkinOrder() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (data: CreateSkinOrderData) => skinsApi.createSkinOrder(data),
        onSuccess: () => {
            // Invalidate pricing data so stock counts update
            queryClient.invalidateQueries({ queryKey: ['order-pricing'] });
            queryClient.invalidateQueries({ queryKey: ['skins-version'] });
        },
    });
}
