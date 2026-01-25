'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';
import type { Transaction } from '@/types';

interface WalletOverviewProps {
    balance: number;
    transactions: Transaction[];
}

export function WalletOverview({ balance, transactions }: WalletOverviewProps) {
    const formatPrice = (price: number) =>
        new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);

    return (
        <div className="space-y-6">
            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Current Balance</CardTitle>
                    <Button size="sm" className="h-8">
                        <Plus className="mr-2 h-4 w-4" /> Top Up
                    </Button>
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">{formatPrice(balance)}</div>
                </CardContent>
            </Card>

            <div>
                <h3 className="text-lg font-medium mb-4">Transaction History</h3>
                <div className="space-y-4">
                    {transactions.map((tx) => (
                        <div key={tx.id} className="flex items-center justify-between p-4 border rounded-lg bg-card">
                            <div>
                                <div className="font-medium">{tx.description}</div>
                                <div className="text-sm text-muted-foreground">{new Date(tx.createdAt).toLocaleDateString('vi-VN')}</div>
                            </div>
                            <div className={`font-bold ${tx.amount > 0 ? 'text-green-600' : 'text-red-600'}`}>
                                {tx.amount > 0 ? '+' : ''}{formatPrice(tx.amount)}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
