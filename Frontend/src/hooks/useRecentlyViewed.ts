'use client';

import { useEffect, useCallback } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/lib/db';

const RECENTLY_VIEWED_KEY = 'dailyacc247_recently_viewed';
const MAX_ITEMS = 20;

interface RecentlyViewedItem {
    id: string;
    viewedAt: number;
}

/**
 * Hook to track and retrieve recently viewed products.
 * Uses localStorage for the view history (lightweight, no IndexedDB schema change needed)
 * and joins with IndexedDB products table for full product data.
 *
 * @param limit - Max items to return (default 10)
 * @param excludeId - Product ID to exclude (current product being viewed)
 */
export function useRecentlyViewed(limit: number = 10, excludeId?: string) {
    // Track a product view
    const trackView = useCallback((productId: string) => {
        if (typeof window === 'undefined') return;
        try {
            const stored = localStorage.getItem(RECENTLY_VIEWED_KEY);
            let items: RecentlyViewedItem[] = stored ? JSON.parse(stored) : [];

            // Remove if already exists (will re-add at front)
            items = items.filter(item => item.id !== productId);

            // Add to front
            items.unshift({ id: productId, viewedAt: Date.now() });

            // Limit
            items = items.slice(0, MAX_ITEMS);

            localStorage.setItem(RECENTLY_VIEWED_KEY, JSON.stringify(items));
        } catch {
            // Silently fail on storage errors
        }
    }, []);

    // Get recently viewed product IDs from localStorage
    const getViewedIds = useCallback((): string[] => {
        if (typeof window === 'undefined') return [];
        try {
            const stored = localStorage.getItem(RECENTLY_VIEWED_KEY);
            if (!stored) return [];
            const items: RecentlyViewedItem[] = JSON.parse(stored);
            return items
                .filter(item => item.id !== excludeId)
                .slice(0, limit)
                .map(item => item.id);
        } catch {
            return [];
        }
    }, [excludeId, limit]);

    // Join with IndexedDB products for full data
    const products = useLiveQuery(async () => {
        if (!db) return [];
        const ids = getViewedIds();
        if (ids.length === 0) return [];

        const allProducts = await db.products.toArray();
        const productMap = new Map(allProducts.map(p => [p.id, p]));

        // Maintain order from recently viewed list
        return ids
            .map(id => productMap.get(id))
            .filter(Boolean)
            .map(p => ({
                ...p!,
                name: p!.nameVi || p!.nameEn || p!.name,
                slug: p!.slugVi || p!.slugEn || p!.slug,
                thumbnail: p!.thumbnail || '/images/product-placeholder.png',
            }));
    }, [excludeId, limit]);

    return {
        data: products || [],
        isLoading: !products,
        trackView,
    };
}
