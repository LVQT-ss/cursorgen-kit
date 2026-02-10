import { db } from '../db';
import { syncApi } from '@/lib/api/sync.api';

const SYNC_VERSION_KEY = 'dailyacc247_sync_version';

export interface SyncState {
    lastSynced: number;
    isSyncing: boolean;
    error: string | null;
}

class SyncManager {
    private isSyncing = false;

    async init() {
        if (typeof window === 'undefined') return;

        try {
            console.log('[Sync] Checking for updates...');
            // 1. Get remote versions (lightweight)
            const versions = await syncApi.getVersions();
            const serverVersion = Math.max(
                versions.products,
                versions.categories,
                versions.blog,
                versions.skins,
                versions.skins,
                versions.topupServices,
                versions.leaderboard || 0
            );

            // 2. Check local version
            const localVersion = parseInt(localStorage.getItem(SYNC_VERSION_KEY) || '0');

            // 3. Safety Check: If DB is empty, force sync even if version matches
            const productCount = await db.products.count();
            const shouldForceSync = productCount === 0;

            console.log(`[Sync] Server: ${serverVersion}, Local: ${localVersion}, Products: ${productCount}`);

            if (serverVersion > localVersion || shouldForceSync) {
                console.log(`[Sync] Triggering Sync. Reason: ${shouldForceSync ? 'Empty DB' : 'New Version'}`);
                await this.performFullSync(serverVersion);
            } else {
                console.log('[Sync] Data is up to date.');
            }

        } catch (error) {
            console.error('[Sync] Failed to check updates:', error);
        }
    }

    private async performFullSync(newVersion: number) {
        if (this.isSyncing) return;
        this.isSyncing = true;

        try {
            console.time('[Sync] Full Sync Duration');
            console.log('[Sync] Starting full sync...');

            // 1. Fetch Huge Dump from Server
            const dump = await syncApi.getFullDump();
            console.log(`[Sync] Received dump. Categories: ${dump.categories?.length}, Products: ${dump.products?.length}`);

            if (!dump.products || dump.products.length === 0) {
                console.warn('[Sync] WARNING: Received 0 products from server!');
            }

            // 2. Wipe & Replace IndexedDB (Transaction ensuring atomicity)
            await db.transaction('rw', [db.categories, db.products, db.skins, db.topupServices, db.blogPosts, db.leaderboard], async () => {
                console.log('[Sync] Clearing old data...');

                // Clear old data
                await Promise.all([
                    db.categories.clear(),
                    db.products.clear(),
                    db.skins.clear(),
                    db.topupServices.clear(),
                    db.blogPosts.clear(),
                    db.leaderboard.clear()
                ]);

                // Insert new data (Bulk is faster)
                const now = Date.now();

                // Safety check and mapping
                // We add 'name' and 'slug' properties normalized from Vi/En for frontend convenience
                const categories = (dump.categories || []).map((c: any) => ({
                    ...c,
                    name: c.nameVi || c.nameEn,
                    slug: c.slugVi || c.slugEn,
                    cachedAt: now
                }));
                const products = (dump.products || []).map((p: any) => ({
                    ...p,
                    name: p.nameVi || p.nameEn,
                    slug: p.slugVi || p.slugEn,
                    cachedAt: now
                }));
                const skins = (dump.skins || []).map((s: any) => ({ ...s, cachedAt: now }));
                const topupServices = (dump.topupServices || []).map((t: any) => ({ ...t, cachedAt: now }));
                const blogPosts = (dump.blogPosts || []).map((b: any) => ({
                    ...b,
                    slug: b.slug || b.slugVi || b.slugEn,
                    title: b.title || b.titleVi || b.titleEn,
                    cachedAt: now
                }));

                // Leaderboard
                const lbData = dump.leaderboard || {};
                const leaderboardEntries = [
                    { type: 'wallet', data: lbData.wallet || [], cachedAt: now },
                    { type: 'spending', data: lbData.spending || [], cachedAt: now },
                    { type: 'purchase', data: lbData.purchase || [], cachedAt: now }
                ];

                console.log(`[Sync] Inserting ${products.length} products...`);

                await Promise.all([
                    db.categories.bulkAdd(categories),
                    db.products.bulkAdd(products),
                    db.skins.bulkAdd(skins),
                    db.topupServices.bulkAdd(topupServices),
                    db.blogPosts.bulkAdd(blogPosts),
                    db.leaderboard.bulkAdd(leaderboardEntries)
                ]);
            });

            // 3. Update Local Version
            localStorage.setItem(SYNC_VERSION_KEY, newVersion.toString());
            console.log(`[Sync] Successfully synced ${dump.products?.length} products.`);
            console.timeEnd('[Sync] Full Sync Duration');

        } catch (error) {
            console.error('[Sync] Full sync failed CRITICALLY:', error);
            if (error instanceof Error) {
                console.error('[Sync] Error Details:', error.message, error.stack);
            }
        } finally {
            this.isSyncing = false;
        }
    }
}

export const syncManager = new SyncManager();
