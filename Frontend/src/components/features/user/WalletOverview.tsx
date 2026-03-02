'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
    Plus,
    ArrowUpRight,
    ArrowDownLeft,
    RefreshCcw,
    ShoppingBag,
    Wallet,
    TrendingUp
} from 'lucide-react';
import Link from 'next/link';
import { useLocale } from 'next-intl';
import { useFormatPrice } from '@/hooks/useFormatPrice';

interface Transaction {
    id: string;
    type: string;
    amount: number;
    description?: string;
    note?: string;
    createdAt: string;
    balanceAfter?: number;
}

interface WalletOverviewProps {
    balance: number;
    withdrawableAmount?: number;
    transactions: Transaction[];
}

const TYPE_CONFIG: Record<string, { icon: React.ElementType; color: string; bgColor: string; label: string; labelVi: string }> = {
    DEPOSIT: {
        icon: ArrowDownLeft,
        color: 'text-green-600',
        bgColor: 'bg-green-100',
        label: 'Deposit',
        labelVi: 'Nạp tiền'
    },
    PURCHASE: {
        icon: ShoppingBag,
        color: 'text-red-600',
        bgColor: 'bg-red-100',
        label: 'Purchase',
        labelVi: 'Mua hàng'
    },
    REFUND: {
        icon: RefreshCcw,
        color: 'text-blue-600',
        bgColor: 'bg-blue-100',
        label: 'Refund',
        labelVi: 'Hoàn tiền'
    },
    WITHDRAW: {
        icon: ArrowUpRight,
        color: 'text-orange-600',
        bgColor: 'bg-orange-100',
        label: 'Withdraw',
        labelVi: 'Rút tiền'
    },
};

export function WalletOverview({ balance, withdrawableAmount, transactions }: WalletOverviewProps) {
    const locale = useLocale();
    const { formatPrice: formatCurrency } = useFormatPrice();

    const getTypeConfig = (type: string) => TYPE_CONFIG[type] || TYPE_CONFIG.DEPOSIT;

    return (
        <div className="space-y-6">
            {/* Balance Cards */}
            <div className="grid gap-4 md:grid-cols-2">
                <Card className="bg-gradient-to-br from-primary/10 to-primary/5 border-primary/20">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">
                            {locale === 'vi' ? 'Số dư hiện tại' : 'Current Balance'}
                        </CardTitle>
                        <Wallet className="h-5 w-5 text-primary" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-3xl font-bold text-primary">
                            {formatCurrency(balance)}
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">
                            {locale === 'vi' ? 'Có thể sử dụng để mua hàng' : 'Available for purchases'}
                        </p>
                        <div className="mt-4 flex gap-2">
                            <Link href={`/${locale}/wallet/deposit`}>
                                <Button size="sm">
                                    <Plus className="mr-2 h-4 w-4" />
                                    {locale === 'vi' ? 'Nạp tiền' : 'Top Up'}
                                </Button>
                            </Link>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">
                            {locale === 'vi' ? 'Có thể rút' : 'Withdrawable'}
                        </CardTitle>
                        <TrendingUp className="h-5 w-5 text-green-600" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-3xl font-bold text-green-600">
                            {formatCurrency(withdrawableAmount || Math.floor(balance * 0.5))}
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">
                            {locale === 'vi' ? '50% số dư có thể rút' : '50% of balance can be withdrawn'}
                        </p>
                    </CardContent>
                </Card>
            </div>

            {/* Transaction History */}
            <div>
                <h3 className="text-lg font-medium mb-4">
                    {locale === 'vi' ? 'Lịch sử giao dịch' : 'Transaction History'}
                </h3>

                {transactions.length === 0 ? (
                    <div className="text-center py-12 border rounded-lg bg-muted/20">
                        <Wallet className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                        <p className="text-muted-foreground">
                            {locale === 'vi' ? 'Chưa có giao dịch nào' : 'No transactions yet'}
                        </p>
                    </div>
                ) : (
                    <div className="space-y-3">
                        {transactions.map((tx) => {
                            const config = getTypeConfig(tx.type);
                            const Icon = config.icon;
                            const isPositive = tx.amount > 0;

                            return (
                                <div
                                    key={tx.id}
                                    className="flex items-center justify-between p-4 border rounded-lg bg-card hover:bg-muted/50 transition-colors"
                                >
                                    <div className="flex items-center gap-3">
                                        <div className={`p-2 rounded-lg ${config.bgColor}`}>
                                            <Icon className={`h-4 w-4 ${config.color}`} />
                                        </div>
                                        <div>
                                            <div className="flex items-center gap-2">
                                                <span className="font-medium">
                                                    {locale === 'vi' ? config.labelVi : config.label}
                                                </span>
                                                <Badge variant="secondary" className="text-xs">
                                                    {tx.type}
                                                </Badge>
                                            </div>
                                            <p className="text-sm text-muted-foreground">
                                                {tx.note || tx.description || '-'}
                                            </p>
                                            <p className="text-xs text-muted-foreground mt-1">
                                                {new Date(tx.createdAt).toLocaleString(
                                                    locale === 'vi' ? 'vi-VN' : 'en-US',
                                                    { dateStyle: 'medium', timeStyle: 'short' }
                                                )}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <span className={`font-bold text-lg ${isPositive ? 'text-green-600' : 'text-red-600'}`}>
                                            {isPositive ? '+' : ''}{formatCurrency(tx.amount)}
                                        </span>
                                        {tx.balanceAfter !== undefined && (
                                            <p className="text-xs text-muted-foreground">
                                                {locale === 'vi' ? 'Còn lại' : 'Balance'}: {formatCurrency(tx.balanceAfter)}
                                            </p>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
}
