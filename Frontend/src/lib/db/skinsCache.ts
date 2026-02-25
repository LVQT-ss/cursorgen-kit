'use client';

import Dexie, { type Table } from 'dexie';
import type { GroupedSkin } from '@/lib/api/skins.api';

// --- Dexie Database ---

export interface CachedGroupedSkin extends GroupedSkin {
    _id: string; // weapon::skinType composite key
}

interface CacheMetadata {
    key: string;
    value: string;
}

class SkinsDatabase extends Dexie {
    groupedSkins!: Table<CachedGroupedSkin, string>;
    metadata!: Table<CacheMetadata, string>;

    constructor() {
        super('skinsCache');
        this.version(2).stores({
            groupedSkins: '_id, weapon, rarity',
            metadata: 'key',
        });
    }
}

// Singleton instance
let db: SkinsDatabase | null = null;

function getDb(): SkinsDatabase {
    if (!db) {
        db = new SkinsDatabase();
    }
    return db;
}

// --- Helper Functions ---

/**
 * Get cached version string, or null if no cache
 */
export async function getCachedVersion(): Promise<string | null> {
    try {
        const meta = await getDb().metadata.get('version');
        return meta?.value || null;
    } catch {
        return null;
    }
}

/**
 * Save all grouped skins to cache with version
 */
export async function setCachedData(version: string, groups: GroupedSkin[]): Promise<void> {
    const dexie = getDb();
    const items: CachedGroupedSkin[] = groups.map((g) => ({
        ...g,
        _id: `${g.weapon}::${g.skinType}`,
    }));

    await dexie.transaction('rw', dexie.groupedSkins, dexie.metadata, async () => {
        // Clear old data
        await dexie.groupedSkins.clear();
        // Bulk insert new data
        await dexie.groupedSkins.bulkPut(items);
        // Update version
        await dexie.metadata.put({ key: 'version', value: version });
        await dexie.metadata.put({ key: 'cachedAt', value: new Date().toISOString() });
    });
}

/**
 * Get cached grouped skins with optional filters
 * All filtering happens client-side — zero API calls!
 */
export async function getCachedGroups(filters?: {
    weapon?: string;
    rarity?: string;
    search?: string;
}): Promise<CachedGroupedSkin[]> {
    const dexie = getDb();
    let collection = dexie.groupedSkins.toCollection();

    // Use indexed query for weapon filter (fast)
    if (filters?.weapon) {
        collection = dexie.groupedSkins.where('weapon').equals(filters.weapon);
    }

    let results = await collection.toArray();

    // Post-filter for rarity and search (still fast — ~500 items max)
    if (filters?.rarity) {
        results = results.filter((s) => s.rarity === filters.rarity);
    }
    if (filters?.search) {
        const q = filters.search.toLowerCase();
        results = results.filter(
            (s) =>
                s.weapon.toLowerCase().includes(q) ||
                s.skinType.toLowerCase().includes(q),
        );
    }

    return results;
}

/**
 * Check if cache is populated
 */
export async function hasCachedData(): Promise<boolean> {
    try {
        const count = await getDb().groupedSkins.count();
        return count > 0;
    } catch {
        return false;
    }
}

/**
 * Clear all cached data
 */
export async function clearSkinsCache(): Promise<void> {
    try {
        const dexie = getDb();
        await dexie.groupedSkins.clear();
        await dexie.metadata.clear();
    } catch {
        // Ignore errors on clear
    }
}
