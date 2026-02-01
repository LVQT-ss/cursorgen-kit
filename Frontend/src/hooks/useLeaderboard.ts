import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/lib/db';
import { leaderboardApi } from '@/lib/api/leaderboard.api';
import { useQuery } from '@tanstack/react-query';

export function useLeaderboard(limit = 10) {
    // Read from IndexedDB (Synced data)
    const walletRank = useLiveQuery(
        () => db.leaderboard.get('wallet'),
        []
    );

    const spendingRank = useLiveQuery(
        () => db.leaderboard.get('spending'),
        []
    );

    const purchaseRank = useLiveQuery(
        () => db.leaderboard.get('purchase'),
        []
    );

    // "My Rank" is dynamic/personalized, so we still fetch it from API
    // but only if user checks "My Rank" specifically or we can skip it for general view
    const myRankQuery = useQuery({
        queryKey: ['leaderboard', 'me'],
        queryFn: async () => {
            const res = await leaderboardApi.getMyRank();
            return (res as any).data;
        },
        enabled: typeof window !== 'undefined',
        staleTime: 1000 * 60 * 60 // 1 hour
    });

    return {
        wallet: {
            data: (walletRank?.data || []).slice(0, limit),
            loading: !walletRank
        },
        spending: {
            data: (spendingRank?.data || []).slice(0, limit),
            loading: !spendingRank
        },
        purchase: {
            data: (purchaseRank?.data || []).slice(0, limit),
            loading: !purchaseRank
        },
        myRank: myRankQuery.data
    };
}

