import { apiClient } from '@/lib/api/client';

export const adminImportApi = {
    // Import popular Steam games → Products (ACCOUNT)
    importPopularSteamGames: async () => {
        const res = await apiClient.post<any>('/import/steam-games/popular');
        return res.data || res;
    },

    // Import full Steam games → Products (ACCOUNT) with limit/offset
    importSteamGames: async (limit?: number, offset?: number) => {
        const res = await apiClient.post<any>('/import/steam-games', { limit, offset });
        return res.data || res;
    },

    // Import gacha games + top-up packages → GameTopupService (SERVICE)
    importGachaGames: async () => {
        const res = await apiClient.post<any>('/import/gacha-games');
        return res.data || res;
    },

    // Import everything at once
    importAll: async () => {
        const res = await apiClient.post<any>('/import/all');
        return res.data || res;
    },

    // Sync Steam prices (fetch latest from Steam API)
    syncSteamPrices: async () => {
        const res = await apiClient.post<any>('/import/sync-steam-prices');
        return res.data || res;
    },

    // Get import stats
    getStats: async () => {
        const res = await apiClient.get<any>('/import/stats');
        return res.data || res;
    },

    // Generate default plans (Standard/Deluxe) for existing Steam games
    generateDefaultPlans: async () => {
        const res = await apiClient.post<any>('/import/generate-default-plans');
        return res.data || res;
    },

    // Refresh ALL game info from Steam (re-fetch TIER 2+3 data: aboutGame, categories, system requirements, etc.)
    refreshGameInfo: async () => {
        const res = await apiClient.post<any>('/import/refresh-game-info');
        return res.data || res;
    },

    // Import game reroll accounts từ REROLL_ACCOUNTS (parent products only, no plans)
    importRerollAccounts: async () => {
        const res = await apiClient.post<any>('/import/reroll-accounts');
        return res.data || res;
    },
};
