import { db, CACHE_TTL } from './index';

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
    const table = db.response_cache;
    const ttl = options?.ttl || CACHE_TTL;

    // 1. Try to get from Cache
    try {
        const cachedItem = await table.get(key);

        const isStale = cachedItem && (Date.now() - cachedItem.cachedAt > ttl);

        // 2. Return Cache if valid
        if (cachedItem && !isStale && !options?.forceRefresh) {
            // console.log(`[Cache] Serving ${key} from Dexie`);
            return cachedItem.data as T;
        }

        // console.log(`[Cache] Cache miss or stale for ${key}. Fetching API...`);
    } catch (err) {
        console.warn('[Cache] Dexie read failed, falling back to network', err);
    }

    // 3. Fetch from Network
    try {
        const freshData = await fetchFn();

        // 4. Update Cache (Background)
        // We catch errors here so we don't block the UI if DB write fails
        table.put({
            key,
            data: freshData,
            cachedAt: Date.now()
        }).catch(err => console.error('[Cache] Failed to update cache', err));

        return freshData;
    } catch (error) {
        // 5. Offline Fallback: Return stale cache if network fails
        try {
            const cachedItem = await table.get(key);
            if (cachedItem) {
                console.warn(`[Cache] Network failed. Serving STALE data for ${key}`);
                return cachedItem.data as T;
            }
        } catch (e) { /* ignore */ }

        throw error;
    }
}
