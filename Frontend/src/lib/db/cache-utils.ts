import { db, CACHE_TTL } from './index';
import { syncApi } from '@/lib/api/sync.api';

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
    // 0. Server-Side Safety Check
    if (!db) {
        return fetchFn();
    }

    const table = db[tableName] as any;

    // 1. Try to get from Cache
    let cachedData = await table.toArray();
    let shouldFetch = false;

    // 2. Check Expiry
    if (cachedData.length === 0) {
        shouldFetch = true;
    } else if (options?.forceRefresh) {
        shouldFetch = true;
    } else {
        // Check staleness of the first item
        const isExpired = isCacheStale(cachedData[0].cachedAt);

        if (isExpired) {
            try {
                // 3. Version Check (Sync Logic)
                const versions = await syncApi.getVersions();

                // Determine entity type from table name
                let remoteVersion = 0;
                if (tableName === 'categories') {
                    remoteVersion = versions.categories;
                } else if (tableName === 'products') {
                    remoteVersion = versions.products;
                } else if (tableName === 'blogPosts') {
                    remoteVersion = versions.blog;
                } else if (tableName === 'skins') {
                    remoteVersion = versions.skins;
                } else if (tableName === 'topupServices') {
                    remoteVersion = versions.topupServices;
                }

                const localVersion = cachedData[0].cachedAt;

                if (remoteVersion > localVersion) {
                    console.log(`[Cache] Version mismatch for table ${String(tableName)}. Server: ${remoteVersion}, Local: ${localVersion}`);
                    shouldFetch = true;
                } else {
                    console.log(`[Cache] Version MATCH for table ${String(tableName)}. Renewing TTL.`);

                    // Renew cache timestamps (Batch update)
                    // Dexie doesn't have a simple "update all" without query, so we iterate or re-put
                    // Optimization: We can just let it sit or update the first item if that's what we check.
                    // But to be safe, let's update all.
                    const renewedData = cachedData.map((item: any) => ({ ...item, cachedAt: Date.now() }));
                    await table.bulkPut(renewedData);
                    cachedData = renewedData;
                }
            } catch (syncError) {
                console.warn('[Cache] Sync check failed, falling back to network', syncError);
                shouldFetch = true;
            }
        }
    }

    if (!shouldFetch && cachedData.length > 0) {
        console.log(`[Cache] Serving ${String(tableName)} from Dexie`);
        return cachedData;
    }

    // 3. Fetch from Network
    try {
        console.log(`[Cache] Cache miss or stale for ${String(tableName)}. Fetching API...`);
        const freshData = await fetchFn();

        // 4. Update Cache (Background)
        const timestampedData = freshData.map((item: any) => ({
            ...item,
            cachedAt: Date.now()
        }));

        await table.clear();
        await table.bulkPut(timestampedData);

        return freshData;
    } catch (error) {
        // 5. Offline Fallback
        if (cachedData.length > 0) {
            console.warn(`[Cache] Network failed. Serving STALE data for ${String(tableName)}`);
            return cachedData;
        }
        throw error;
    }
}
