"use client";

import { useLeaderboard } from '@/hooks/useLeaderboard';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Trophy, Coins, ShoppingBag, CreditCard } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useFormatPrice } from '@/hooks/useFormatPrice';
import { Skeleton } from '@/components/ui/skeleton';

function LeaderboardTable({ data, type, loading }: { data: any[], type: 'wallet' | 'spending' | 'purchase', loading: boolean }) {
    const { formatPrice: formatCurrency } = useFormatPrice();
    if (loading) {
        return (
            <div className="space-y-4">
                {[1, 2, 3, 4, 5].map((i) => (
                    <div key={i} className="flex items-center gap-4 p-4 border rounded-lg">
                        <Skeleton className="h-8 w-8 rounded-full" />
                        <div className="space-y-2 flex-1">
                            <Skeleton className="h-4 w-1/3" />
                            <Skeleton className="h-3 w-1/4" />
                        </div>
                    </div>
                ))}
            </div>
        );
    }

    if (data.length === 0) return <div className="text-center p-8 text-muted-foreground">No data yet</div>;

    return (
        <div className="space-y-4">
            {data.map((entry, index) => {
                const rank = index + 1;
                let rankColor = "bg-slate-100 text-slate-600";
                if (rank === 1) rankColor = "bg-yellow-100 text-yellow-700 border-yellow-200";
                if (rank === 2) rankColor = "bg-slate-300 text-slate-800 border-slate-400";
                if (rank === 3) rankColor = "bg-orange-100 text-orange-800 border-orange-200";

                return (
                    <div key={entry.userId} className="flex items-center gap-4 p-4 rounded-xl border bg-card hover:shadow-md transition-shadow">
                        <div className={`flex items-center justify-center w-8 h-8 rounded-full font-bold border ${rankColor}`}>
                            {rank}
                        </div>
                        <Avatar className="h-10 w-10 border">
                            <AvatarImage src={entry.user.avatar} />
                            <AvatarFallback>{entry.user.fullName[0]}</AvatarFallback>
                        </Avatar>
                        <div className="flex-1">
                            <div className="font-semibold">{entry.user.fullName}</div>
                            <div className="text-xs text-muted-foreground">User ID: ...{(entry.userId || entry.id || '????').slice(-4)}</div>
                        </div>
                        <div className="text-right font-mono font-medium">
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
        <div className="container py-10 max-w-4xl">
            <div className="text-center mb-10 space-y-4">
                <h1 className="text-4xl font-extrabold tracking-tight lg:text-5xl flex items-center justify-center gap-3">
                    <Trophy className="h-10 w-10 text-yellow-500" />
                    Wall of Fame
                </h1>
                <p className="text-lg text-muted-foreground">
                    Honoring our most active and dedicated members.
                </p>
            </div>

            <Tabs defaultValue="spending" className="w-full">
                <TabsList className="grid w-full grid-cols-3 mb-8">
                    <TabsTrigger value="spending" className="gap-2">
                        <ShoppingBag className="h-4 w-4" />
                        Top Spender
                    </TabsTrigger>
                    <TabsTrigger value="wallet" className="gap-2">
                        <Coins className="h-4 w-4" />
                        Richest
                    </TabsTrigger>
                    <TabsTrigger value="purchase" className="gap-2">
                        <CreditCard className="h-4 w-4" />
                        Most Types
                    </TabsTrigger>
                </TabsList>

                <TabsContent value="spending">
                    <Card>
                        <CardHeader>
                            <CardTitle>Top Spenders (All Time)</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <LeaderboardTable data={spending.data} type="spending" loading={spending.loading} />
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="wallet">
                    <Card>
                        <CardHeader>
                            <CardTitle>Highest Wallet Balance</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <LeaderboardTable data={wallet.data} type="wallet" loading={wallet.loading} />
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="purchase">
                    <Card>
                        <CardHeader>
                            <CardTitle>Most Orders Completed</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <LeaderboardTable data={purchase.data} type="purchase" loading={purchase.loading} />
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>
        </div>
    );
}
