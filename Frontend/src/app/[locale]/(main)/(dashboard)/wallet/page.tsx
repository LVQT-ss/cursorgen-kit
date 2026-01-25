'use client';

import { useQuery } from '@tanstack/react-query';
import { WalletOverview } from '@/components/features/user/WalletOverview';
import { walletApi } from '@/lib/api/wallet.api';

export default function WalletPage() {
    const { data: walletData, isLoading: isWalletLoading } = useQuery({
        queryKey: ['wallet'],
        queryFn: () => walletApi.getWallet(),
    });

    const { data: transactionsData, isLoading: isTxLoading } = useQuery({
        queryKey: ['wallet-transactions'],
        queryFn: () => walletApi.getTransactions(),
    });

    if (isWalletLoading || isTxLoading) return <div>Loading wallet...</div>;

    return (
        <div className="space-y-6">
            <div>
                <h3 className="text-lg font-medium">My Wallet</h3>
                <p className="text-sm text-muted-foreground">
                    Manage your balance and view transaction history.
                </p>
            </div>
            <WalletOverview
                balance={(walletData as any)?.data?.balance || 0}
                transactions={Array.isArray((transactionsData as any)?.data) ? (transactionsData as any).data : ((transactionsData as any)?.data?.data || [])}
            />
        </div>
    );
}
