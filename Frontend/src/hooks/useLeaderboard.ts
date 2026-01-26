import { useQuery } from '@tanstack/react-query';
import { leaderboardApi } from '@/lib/api/leaderboard.api';

// Cache for 24 hours as leaderboard doesn't change infinitely fast
const STALE_TIME = 1000 * 60 * 60 * 24;

export function useLeaderboard(limit = 10) {
    const walletRankQuery = useQuery({
        queryKey: ['leaderboard', 'wallet', limit],
        queryFn: async () => {
            const res = await leaderboardApi.getWalletLeaderboard(limit);
            return (res as any).data;
        },
        staleTime: STALE_TIME
    });

    const spendingRankQuery = useQuery({
        queryKey: ['leaderboard', 'spending', limit],
        queryFn: async () => {
            const res = await leaderboardApi.getSpendingLeaderboard(limit);
            return (res as any).data;
        },
        staleTime: STALE_TIME
    });

    const purchaseRankQuery = useQuery({
        queryKey: ['leaderboard', 'purchase', limit],
        queryFn: async () => {
            const res = await leaderboardApi.getPurchaseLeaderboard(limit);
            return (res as any).data;
        },
        staleTime: STALE_TIME
    });

    const myRankQuery = useQuery({
        queryKey: ['leaderboard', 'me'],
        queryFn: async () => {
            const res = await leaderboardApi.getMyRank();
            return (res as any).data;
        },
        enabled: typeof window !== 'undefined' // Only fetch if client
    });

    return {
        wallet: { data: walletRankQuery.data || [], loading: walletRankQuery.isLoading },
        spending: { data: spendingRankQuery.data || [], loading: spendingRankQuery.isLoading },
        purchase: { data: purchaseRankQuery.data || [], loading: purchaseRankQuery.isLoading },
        myRank: myRankQuery.data
    };
}
