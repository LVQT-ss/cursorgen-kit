import { apiClient } from './client';
import type { LeaderboardEntry, UserRank, ApiResponse } from '@/types';

export const leaderboardApi = {
    async getWalletLeaderboard(limit = 10) {
        return apiClient.get<any, ApiResponse<LeaderboardEntry[]>>(`/leaderboard/wallet?limit=${limit}`);
    },

    async getSpendingLeaderboard(limit = 10) {
        return apiClient.get<any, ApiResponse<LeaderboardEntry[]>>(`/leaderboard/spending?limit=${limit}`);
    },

    async getPurchaseLeaderboard(limit = 10) {
        return apiClient.get<any, ApiResponse<LeaderboardEntry[]>>(`/leaderboard/purchase?limit=${limit}`);
    },

    async getMyRank() {
        return apiClient.get<any, ApiResponse<UserRank>>('/leaderboard/me');
    },
};
