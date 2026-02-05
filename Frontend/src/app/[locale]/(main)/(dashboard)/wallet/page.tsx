'use client';

import { useQuery } from '@tanstack/react-query';
import { WalletOverview } from '@/components/features/user/WalletOverview';
import { walletApi } from '@/lib/api/wallet.api';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { useLocale } from 'next-intl';

export default function WalletPage() {
    const locale = useLocale();

    const { data: walletData, isLoading: isWalletLoading } = useQuery({
        queryKey: ['wallet'],
        queryFn: () => walletApi.getWallet(),
    });

    const { data: transactionsData, isLoading: isTxLoading } = useQuery({
        queryKey: ['wallet-transactions'],
        queryFn: () => walletApi.getTransactions({ limit: 20 }),
    });

    if (isWalletLoading || isTxLoading) {
        return (
            <div className="space-y-6">
                <div>
                    <h3 className="text-lg font-medium">
                        {locale === 'vi' ? 'Ví tiền' : 'My Wallet'}
                    </h3>
                    <p className="text-sm text-muted-foreground">
                        {locale === 'vi'
                            ? 'Quản lý số dư và xem lịch sử giao dịch'
                            : 'Manage your balance and view transaction history'}
                    </p>
                </div>
                <div className="grid gap-4 md:grid-cols-2">
                    <Card>
                        <CardHeader className="pb-2">
                            <Skeleton className="h-4 w-24" />
                        </CardHeader>
                        <CardContent>
                            <Skeleton className="h-10 w-40" />
                            <Skeleton className="h-3 w-32 mt-2" />
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="pb-2">
                            <Skeleton className="h-4 w-24" />
                        </CardHeader>
                        <CardContent>
                            <Skeleton className="h-10 w-40" />
                            <Skeleton className="h-3 w-32 mt-2" />
                        </CardContent>
                    </Card>
                </div>
            </div>
        );
    }

    // Handle response structure
    const walletResponse = (walletData as any)?.data || walletData;
    const balance = walletResponse?.balance || 0;
    const withdrawableAmount = walletResponse?.withdrawableAmount;

    const txResponse = (transactionsData as any)?.data || transactionsData;
    const transactions = Array.isArray(txResponse?.data)
        ? txResponse.data
        : Array.isArray(txResponse)
            ? txResponse
            : [];

    return (
        <div className="space-y-6">
            <div>
                <h3 className="text-lg font-medium">
                    {locale === 'vi' ? 'Ví tiền' : 'My Wallet'}
                </h3>
                <p className="text-sm text-muted-foreground">
                    {locale === 'vi'
                        ? 'Quản lý số dư và xem lịch sử giao dịch'
                        : 'Manage your balance and view transaction history'}
                </p>
            </div>
            <WalletOverview
                balance={balance}
                withdrawableAmount={withdrawableAmount}
                transactions={transactions}
            />
        </div>
    );
}
