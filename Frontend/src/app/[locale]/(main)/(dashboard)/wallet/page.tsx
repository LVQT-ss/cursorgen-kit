'use client';

import { useState, useEffect, useRef } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { WalletOverview } from '@/components/features/user/WalletOverview';
import { walletApi } from '@/lib/api/wallet.api';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { useLocale } from 'next-intl';
import { toast } from 'sonner';
import { useAuthStore } from '@/stores/auth.store';

const POLL_INTERVAL = 10_000; // 10 seconds

export default function WalletPage() {
    const locale = useLocale();
    const queryClient = useQueryClient();
    const [cancellingId, setCancellingId] = useState<string | null>(null);
    const refreshUser = useAuthStore((s) => s.refreshUser);

    // Fetch wallet balance
    const { data: walletData, isLoading: isWalletLoading } = useQuery({
        queryKey: ['wallet'],
        queryFn: () => walletApi.getWallet(),
    });

    // Fetch transactions
    const { data: transactionsData, isLoading: isTxLoading } = useQuery({
        queryKey: ['wallet-transactions'],
        queryFn: () => walletApi.getTransactions({ limit: 20 }),
    });

    // Fetch pending deposits
    const { data: pendingData, isLoading: isPendingLoading } = useQuery({
        queryKey: ['wallet-pending-deposits'],
        queryFn: () => walletApi.getPendingDeposits(),
    });

    // Parse pending deposits
    const pendingResponse = (pendingData as any)?.data || pendingData;
    const pendingDeposits = Array.isArray(pendingResponse)
        ? pendingResponse
        : Array.isArray(pendingResponse?.data)
            ? pendingResponse.data
            : [];

    // =============================================
    // SMART POLLING: only poll when there are pending deposits
    // Auto-refresh wallet + transactions when a deposit completes
    // Calls confirmDeposits to verify against PayOS API as fallback for webhook
    // =============================================
    const prevPendingCount = useRef(pendingDeposits.length);
    const hasTriggeredInitialConfirm = useRef(false);

    useEffect(() => {
        // No pending deposits → stop polling
        if (pendingDeposits.length === 0) {
            prevPendingCount.current = 0;
            hasTriggeredInitialConfirm.current = false;
            return;
        }

        // Immediately confirm on first load with pending deposits
        if (!hasTriggeredInitialConfirm.current) {
            hasTriggeredInitialConfirm.current = true;
            walletApi.confirmDeposits().then(() => {
                queryClient.invalidateQueries({ queryKey: ['wallet-pending-deposits'] });
                refreshUser(); // Sync header balance
            }).catch(() => { /* retry on next poll */ });
        }

        const interval = setInterval(async () => {
            try {
                // Step 1: Call backend to verify pending deposits against PayOS API
                const result = await walletApi.confirmDeposits();
                // If any deposit was confirmed, refresh auth store for header balance
                const anyConfirmed = (result as any)?.data?.results?.some((r: any) => r.confirmed);
                if (anyConfirmed) {
                    refreshUser();
                }
            } catch (e) {
                // Silently fail - will retry on next poll
            }
            // Step 2: Re-fetch pending deposits (will reflect any confirmed ones)
            queryClient.invalidateQueries({ queryKey: ['wallet-pending-deposits'] });
        }, POLL_INTERVAL);

        return () => clearInterval(interval);
    }, [pendingDeposits.length, queryClient]);

    // Detect when a pending deposit completes (count decreases) → refresh wallet data
    useEffect(() => {
        if (prevPendingCount.current > 0 && pendingDeposits.length < prevPendingCount.current) {
            // A deposit was confirmed! Refresh wallet-specific queries
            queryClient.invalidateQueries({ queryKey: ['wallet'] });
            queryClient.invalidateQueries({ queryKey: ['wallet-transactions'] });
            queryClient.invalidateQueries({ queryKey: ['wallet-stats'] });
            refreshUser(); // Also sync header balance from here
        }
        prevPendingCount.current = pendingDeposits.length;
    }, [pendingDeposits.length, queryClient, refreshUser]);

    // Cancel deposit handler
    const handleCancelDeposit = async (paymentId: string) => {
        try {
            setCancellingId(paymentId);
            await walletApi.cancelDeposit(paymentId);
            // Refresh pending deposits list
            queryClient.invalidateQueries({ queryKey: ['wallet-pending-deposits'] });
            toast.success(
                locale === 'vi'
                    ? 'Đã hủy đơn nạp tiền'
                    : 'Deposit cancelled'
            );
        } catch (error) {
            toast.error(
                locale === 'vi'
                    ? 'Không thể hủy đơn nạp tiền'
                    : 'Failed to cancel deposit'
            );
        } finally {
            setCancellingId(null);
        }
    };

    if (isWalletLoading || isTxLoading || isPendingLoading) {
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
                pendingDeposits={pendingDeposits}
                onCancelDeposit={handleCancelDeposit}
                isCancelling={cancellingId}
            />
        </div>
    );
}
