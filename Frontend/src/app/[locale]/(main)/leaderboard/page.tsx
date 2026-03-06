"use client";

import { useLeaderboard } from '@/hooks/useLeaderboard';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Trophy, Coins, ShoppingBag, CreditCard } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useFormatPrice } from '@/hooks/useFormatPrice';
import { Skeleton } from '@/components/ui/skeleton';

function LeaderboardTable({ data, type, loading }: { data: any[], type: 'wallet' | 'spending' | 'purchase', loading: boolean }) {
    const { formatPrice: formatCurrency } = useFormatPrice();
    if (loading) {
        return (
            <div className="space-y-3">
                {[1, 2, 3, 4, 5].map((i) => (
                    <div key={i} className="flex items-center gap-3 p-3 border rounded-lg">
                        <Skeleton className="h-7 w-7 rounded-full" />
                        <div className="space-y-1.5 flex-1">
                            <Skeleton className="h-3.5 w-1/3" />
                            <Skeleton className="h-3 w-1/4" />
                        </div>
                    </div>
                ))}
            </div>
        );
    }

    if (data.length === 0) return <div className="text-center p-8 text-muted-foreground">No data yet</div>;

    return (
        <div className="space-y-3">
            {data.map((entry, index) => {
                const rank = index + 1;
                let rankColor = "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300";
                if (rank === 1) rankColor = "bg-yellow-100 text-yellow-700 border-yellow-200 dark:bg-yellow-900/40 dark:text-yellow-400";
                if (rank === 2) rankColor = "bg-slate-200 text-slate-800 border-slate-400 dark:bg-slate-700 dark:text-slate-200";
                if (rank === 3) rankColor = "bg-orange-100 text-orange-800 border-orange-200 dark:bg-orange-900/40 dark:text-orange-400";

                return (
                    <div key={entry.userId} className="flex items-center gap-3 p-3 rounded-xl border bg-card hover:shadow-md transition-shadow">
                        <div className={`flex items-center justify-center w-7 h-7 rounded-full text-sm font-bold border ${rankColor}`}>
                            {rank}
                        </div>
                        <Avatar className="h-9 w-9 border">
                            <AvatarImage src={entry.user.avatar} />
                            <AvatarFallback>{entry.user.fullName[0]}</AvatarFallback>
                        </Avatar>
                        <div className="flex-1 min-w-0">
                            <div className="font-semibold text-sm truncate">{entry.user.fullName}</div>
                            <div className="text-xs text-muted-foreground">...{(entry.userId || entry.id || '????').slice(-4)}</div>
                        </div>
                        <div className="text-right font-mono text-sm font-medium shrink-0">
                            {type === 'wallet' && formatCurrency(entry.walletBalance)}
                            {type === 'spending' && formatCurrency(entry.totalSpent)}
                            {type === 'purchase' && `${entry.totalOrders} Orders`}
                        </div>
                    </div>
                )
            })}
        </div>
    );
}

export default function LeaderboardPage() {
    const { wallet, spending, purchase } = useLeaderboard();

    return (
        <div className="container py-10 max-w-7xl">
            <div className="text-center mb-10 space-y-4">
                <h1 className="text-4xl font-extrabold tracking-tight lg:text-5xl flex items-center justify-center gap-3">
                    <Trophy className="h-10 w-10 text-yellow-500" />
                    Wall of Fame
                </h1>
                <p className="text-lg text-muted-foreground">
                    Honoring our most active and dedicated members.
                </p>
            </div>

            {/* 3-column grid on desktop, single column on mobile */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card>
                    <CardHeader className="pb-4">
                        <CardTitle className="flex items-center gap-2 text-lg">
                            <ShoppingBag className="h-5 w-5 text-primary" />
                            Top Spenders
                        </CardTitle>
                        <p className="text-xs text-muted-foreground">All Time</p>
                    </CardHeader>
                    <CardContent>
                        <LeaderboardTable data={spending.data} type="spending" loading={spending.loading} />
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="pb-4">
                        <CardTitle className="flex items-center gap-2 text-lg">
                            <Coins className="h-5 w-5 text-yellow-500" />
                            Richest
                        </CardTitle>
                        <p className="text-xs text-muted-foreground">Highest Wallet Balance</p>
                    </CardHeader>
                    <CardContent>
                        <LeaderboardTable data={wallet.data} type="wallet" loading={wallet.loading} />
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="pb-4">
                        <CardTitle className="flex items-center gap-2 text-lg">
                            <CreditCard className="h-5 w-5 text-emerald-500" />
                            Most Orders
                        </CardTitle>
                        <p className="text-xs text-muted-foreground">Orders Completed</p>
                    </CardHeader>
                    <CardContent>
                        <LeaderboardTable data={purchase.data} type="purchase" loading={purchase.loading} />
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
