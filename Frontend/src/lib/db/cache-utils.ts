import { db, CACHE_TTL } from './index';

export function isCacheStale(cachedAt: number): boolean {
    return Date.now() - cachedAt > CACHE_TTL;
}

/**
 * Higher-order function to fetch data with Stale-While-Revalidate strategy
 * @param tableName Dexie table name
 * @param fetchFn API fetch function
 * @param forceRefresh Ignore cache if true
 */
export async function getCachedOrFetch<T>(
    tableName: keyof typeof db,
    fetchFn: () => Promise<T[]>,
    options?: { forceRefresh?: boolean }
): Promise<T[]> {
    const table = db[tableName] as any;

    // 1. Try to get from Cache
    try {
        const cachedData = await table.toArray();
        const hasData = cachedData.length > 0;

        // Check staleness of the first item (assuming batch update)
        const isStale = hasData && isCacheStale(cachedData[0].cachedAt);

        // 2. Return Cache if valid
        if (hasData && !isStale && !options?.forceRefresh) {
            console.log(`[Cache] Serving ${String(tableName)} from Dexie`);
            return cachedData;
        }

        console.log(`[Cache] Cache miss or stale for ${String(tableName)}. Fetching API...`);
    } catch (err) {
        console.warn('[Cache] Dexie read failed, falling back to network', err);
    }

    // 3. Fetch from Network
    try {
        const freshData = await fetchFn();

        // 4. Update Cache (Background)
        // We modify data to include cachedAt before saving
        const timestampedData = freshData.map((item: any) => ({
            ...item,
            cachedAt: Date.now()
        }));

        await table.clear(); // Simple strategy: Replace all
        await table.bulkPut(timestampedData);

        return freshData;
    } catch (error) {
        // 5. Offline Fallback: Return stale cache if network fails
        const cachedData = await table.toArray();
        if (cachedData.length > 0) {
            console.warn(`[Cache] Network failed. Serving STALE data for ${String(tableName)}`);
            return cachedData;
        }
        throw error;
    }
}
