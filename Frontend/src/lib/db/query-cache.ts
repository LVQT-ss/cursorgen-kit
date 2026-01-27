import { db, CACHE_TTL } from './index';
import { syncApi } from '@/lib/api/sync.api';

export function isCacheStale(cachedAt: number): boolean {
    return Date.now() - cachedAt > CACHE_TTL;
}

/**
 * Higher-order function to fetch data with Response Caching strategy (Key-Value)
 * @param key Unique cache key (e.g. "products-page1-cat5")
 * @param fetchFn API fetch function
 * @param options configuration options
 */
export async function getCachedQuery<T>(
    key: string,
    fetchFn: () => Promise<T>,
    options?: { forceRefresh?: boolean; ttl?: number }
): Promise<T> {
    const ttl = options?.ttl || CACHE_TTL;

    // 0. Server-Side Safety Check
    if (!db) {
        return fetchFn();
    }

    const table = db.response_cache;

    // 1. Try to get from Cache
    let cachedItem = await table.get(key);
    let shouldFetch = false;

    // 2. Check Expiry
    if (!cachedItem) {
        shouldFetch = true;
    } else if (options?.forceRefresh) {
        shouldFetch = true;
    } else {
        const isExpired = Date.now() - cachedItem.cachedAt > ttl;

        if (isExpired) {
            try {
                // 3. Version Check (Sync Logic)
                const versions = await syncApi.getVersions();

                // Determine entity type from key
                let remoteVersion = 0;
                if (key.startsWith('products') || key.startsWith('product-')) {
                    remoteVersion = versions.products;
                } else if (key.startsWith('blog')) {
                    remoteVersion = versions.blog;
                } else if (key.startsWith('categories')) {
                    remoteVersion = versions.categories;
                }

                // If remote version > local cached time, we MUST fetch
                // Otherwise, data is still fresh despite TTL expiring
                if (remoteVersion > cachedItem.cachedAt) {
                    console.log(`[Cache] Version mismatch for ${key}. Server: ${remoteVersion}, Local: ${cachedItem.cachedAt}`);
                    shouldFetch = true;
                } else {
                    console.log(`[Cache] Version MATCH for ${key}. Renewing TTL.`);
                    // Renew cache timestamp
                    await table.update(key, { cachedAt: Date.now() });
                    cachedItem.cachedAt = Date.now();
                }
            } catch (syncError) {
                console.warn('[Cache] Sync check failed, falling back to network', syncError);
                shouldFetch = true;
            }
        }
    }

    if (!shouldFetch && cachedItem) {
        return cachedItem.data as T;
    }

    // 3. Fetch from Network
    try {
        const freshData = await fetchFn();

        // 4. Update Cache (Background)
        table.put({
            key,
            data: freshData,
            cachedAt: Date.now()
        }).catch(err => console.error('[Cache] Failed to update cache', err));

        return freshData;
    } catch (error) {
        // 5. Offline Fallback
        if (cachedItem) {
            console.warn(`[Cache] Network failed. Serving STALE data for ${key}`);
            return cachedItem.data as T;
        }
        throw error;
    }
}
