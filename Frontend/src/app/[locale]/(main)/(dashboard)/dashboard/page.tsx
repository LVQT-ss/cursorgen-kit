'use client';

import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { walletApi } from '@/lib/api/wallet.api';
import { ordersApi } from '@/lib/api/orders.api';
import { servicesApi } from '@/lib/api/services.api';
import {
    Wallet,
    ShoppingBag,
    TrendingUp,
    TrendingDown,
    ArrowUpRight,
    Package,
    CreditCard,
    RefreshCcw,
    Zap,
    Crosshair
} from 'lucide-react';
import Link from 'next/link';
import { useLocale } from 'next-intl';
import { useFormatPrice } from '@/hooks/useFormatPrice';

// Stats Card Component
function StatsCard({
    title,
    value,
    description,
    icon: Icon,
    trend,
    href,
    locale
}: {
    title: string;
    value: string | number;
    description?: string;
    icon: React.ElementType;
    trend?: 'up' | 'down' | 'neutral';
    href?: string;
    locale: string;
}) {
    const Content = (
        <Card className={href ? 'hover:border-primary transition-colors cursor-pointer' : ''}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{title}</CardTitle>
                <Icon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold">{value}</div>
                {description && (
                    <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
                        {trend === 'up' && <TrendingUp className="h-3 w-3 text-green-500" />}
                        {trend === 'down' && <TrendingDown className="h-3 w-3 text-red-500" />}
                        {description}
                    </p>
                )}
                {href && (
                    <div className="text-xs text-primary flex items-center gap-1 mt-2">
                        View details <ArrowUpRight className="h-3 w-3" />
                    </div>
                )}
            </CardContent>
        </Card>
    );

    if (href) {
        return <Link href={`/${locale}${href}`}>{Content}</Link>;
    }

    return Content;
}

// Recent Order Item
function RecentOrderItem({ order, locale }: { order: any; locale: string }) {
    const { formatPrice: formatCurrency } = useFormatPrice();
    const statusColors: Record<string, string> = {
        COMPLETED: 'text-green-600 bg-green-100',
        PAID: 'text-blue-600 bg-blue-100',
        PENDING: 'text-yellow-600 bg-yellow-100',
        CANCELLED: 'text-red-600 bg-red-100',
    };

    return (
        <div className="flex items-center justify-between py-3 border-b last:border-0">
            <div className="flex items-center gap-3">
                <div className="p-2 bg-muted rounded-lg">
                    <Package className="h-4 w-4" />
                </div>
                <div>
                    <p className="font-medium text-sm">{order.orderNumber}</p>
                    <p className="text-xs text-muted-foreground">
                        {order.items?.[0]?.productName || 'Order'}
                    </p>
                </div>
            </div>
            <div className="text-right">
                <p className="font-medium text-sm">{formatCurrency(Number(order.total))}</p>
                <span className={`text-xs px-2 py-0.5 rounded-full ${statusColors[order.status] || ''}`}>
                    {order.status}
                </span>
            </div>
        </div>
    );
}

// Recent Topup Item
function RecentTopupItem({ request, locale }: { request: any; locale: string }) {
    const { formatPrice: formatCurrency } = useFormatPrice();
    const statusColors: Record<string, string> = {
        COMPLETED: 'text-green-600 bg-green-100',
        PROCESSING: 'text-blue-600 bg-blue-100',
        PENDING: 'text-yellow-600 bg-yellow-100',
        FAILED: 'text-red-600 bg-red-100',
    };

    return (
        <div className="flex items-center justify-between py-3 border-b last:border-0">
            <div className="flex items-center gap-3">
                <div className="p-2 bg-purple-100 dark:bg-purple-900/30 rounded-lg">
                    <Zap className="h-4 w-4 text-purple-600" />
                </div>
                <div>
                    <p className="font-medium text-sm">{request.requestNumber}</p>
                    <p className="text-xs text-muted-foreground">
                        {request.service?.nameVi || request.service?.nameEn || 'Topup'}
                    </p>
                </div>
            </div>
            <div className="text-right">
                <p className="font-medium text-sm">{formatCurrency(Number(request.price))}</p>
                <span className={`text-xs px-2 py-0.5 rounded-full ${statusColors[request.status] || ''}`}>
                    {request.status}
                </span>
            </div>
        </div>
    );
}

// Recent Skin Trade Item
function RecentSkinItem({ request, locale }: { request: any; locale: string }) {
    const { formatPrice: formatCurrency } = useFormatPrice();
    const statusColors: Record<string, string> = {
        COMPLETED: 'text-green-600 bg-green-100',
        PAID: 'text-blue-600 bg-blue-100',
        WAITING_TRADE: 'text-yellow-600 bg-yellow-100',
        PENDING: 'text-yellow-600 bg-yellow-100',
        CANCELLED: 'text-red-600 bg-red-100',
    };

    return (
        <div className="flex items-center justify-between py-3 border-b last:border-0">
            <div className="flex items-center gap-3">
                <div className="p-2 bg-orange-100 dark:bg-orange-900/30 rounded-lg">
                    <Crosshair className="h-4 w-4 text-orange-600" />
                </div>
                <div>
                    <p className="font-medium text-sm">{request.requestNumber}</p>
                    <p className="text-xs text-muted-foreground">
                        {request.skin?.name || 'CS2 Skin'}
                    </p>
                </div>
            </div>
            <div className="text-right">
                <p className="font-medium text-sm">{formatCurrency(Number(request.price))}</p>
                <span className={`text-xs px-2 py-0.5 rounded-full ${statusColors[request.status] || ''}`}>
                    {request.status}
                </span>
            </div>
        </div>
    );
}

export default function DashboardPage() {
    const locale = useLocale();
    const { formatPrice: formatCurrency } = useFormatPrice();

    // Fetch wallet stats
    const { data: walletStats, isLoading: isWalletLoading } = useQuery({
        queryKey: ['wallet-stats'],
        queryFn: () => walletApi.getStats(),
    });

    // Fetch wallet balance
    const { data: walletData, isLoading: isBalanceLoading } = useQuery({
        queryKey: ['wallet'],
        queryFn: () => walletApi.getWallet(),
    });

    // Fetch recent orders
    const { data: ordersData, isLoading: isOrdersLoading } = useQuery({
        queryKey: ['user-orders', { limit: 5 }],
        queryFn: () => ordersApi.getUserOrders({ limit: 5 }),
    });

    // Fetch recent topup requests
    const { data: topupData, isLoading: isTopupLoading } = useQuery({
        queryKey: ['my-topup-requests'],
        queryFn: () => servicesApi.getMyTopupRequests(),
    });

    // Fetch recent skin trade requests
    const { data: skinData, isLoading: isSkinLoading } = useQuery({
        queryKey: ['my-skin-requests'],
        queryFn: () => servicesApi.getMySkinRequests(),
    });

    const isLoading = isWalletLoading || isBalanceLoading || isOrdersLoading || isTopupLoading || isSkinLoading;

    // Extract data with safe fallbacks
    const balance = (walletData as any)?.data?.balance || (walletData as any)?.balance || 0;
    const stats = (walletStats as any)?.data || walletStats || {};
    const orders = Array.isArray((ordersData as any)?.data?.data)
        ? (ordersData as any).data.data
        : Array.isArray((ordersData as any)?.data)
            ? (ordersData as any).data
            : [];

    // Extract topup requests
    const topupRequests = Array.isArray((topupData as any)?.data?.data)
        ? (topupData as any).data.data
        : Array.isArray((topupData as any)?.data)
            ? (topupData as any).data
            : [];

    // Extract skin trade requests
    const skinRequests = Array.isArray((skinData as any)?.data?.data)
        ? (skinData as any).data.data
        : Array.isArray((skinData as any)?.data)
            ? (skinData as any).data
            : [];

    // Calculate order stats
    const completedOrders = orders.filter((o: any) => o.status === 'COMPLETED').length;

    if (isLoading) {
        return (
            <div className="space-y-6">
                <div>
                    <h3 className="text-lg font-medium">
                        {locale === 'vi' ? 'Dashboard' : 'Dashboard'}
                    </h3>
                    <p className="text-sm text-muted-foreground">
                        {locale === 'vi'
                            ? 'Tổng quan tài khoản và hoạt động gần đây'
                            : 'Account overview and recent activity'}
                    </p>
                </div>
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                    {[...Array(4)].map((_, i) => (
                        <Card key={i}>
                            <CardHeader className="pb-2">
                                <Skeleton className="h-4 w-24" />
                            </CardHeader>
                            <CardContent>
                                <Skeleton className="h-8 w-32" />
                                <Skeleton className="h-3 w-20 mt-2" />
                            </CardContent>
                        </Card>
                    ))}
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h3 className="text-lg font-medium">
                    {locale === 'vi' ? 'Dashboard' : 'Dashboard'}
                </h3>
                <p className="text-sm text-muted-foreground">
                    {locale === 'vi'
                        ? 'Tổng quan tài khoản và hoạt động gần đây'
                        : 'Account overview and recent activity'}
                </p>
            </div>

            {/* Stats Grid */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <StatsCard
                    title={locale === 'vi' ? 'Số dư ví' : 'Wallet Balance'}
                    value={formatCurrency(balance)}
                    description={locale === 'vi' ? 'Có thể sử dụng ngay' : 'Available to spend'}
                    icon={Wallet}
                    href="/wallet"
                    locale={locale}
                />
                <StatsCard
                    title={locale === 'vi' ? 'Tổng đơn hàng' : 'Total Orders'}
                    value={orders.length}
                    description={`${completedOrders} ${locale === 'vi' ? 'hoàn thành' : 'completed'}`}
                    icon={ShoppingBag}
                    href="/orders"
                    locale={locale}
                />
                <StatsCard
                    title={locale === 'vi' ? 'Tổng nạp' : 'Total Deposits'}
                    value={formatCurrency(stats.totalDeposits || 0)}
                    description={locale === 'vi' ? 'Tổng số tiền đã nạp' : 'All-time deposits'}
                    icon={CreditCard}
                    trend="up"
                    locale={locale}
                />
                <StatsCard
                    title={locale === 'vi' ? 'Tổng chi tiêu' : 'Total Spent'}
                    value={formatCurrency(stats.totalPurchases || 0)}
                    description={`${stats.recentTransactions || 0} ${locale === 'vi' ? 'giao dịch gần đây' : 'recent transactions'}`}
                    icon={TrendingDown}
                    locale={locale}
                />
            </div>

            {/* Quick Stats Row */}
            <div className="grid gap-4 md:grid-cols-2">
                {/* Recent Orders */}
                <Card>
                    <CardHeader>
                        <CardTitle className="text-sm font-medium flex items-center justify-between">
                            {locale === 'vi' ? 'Đơn hàng gần đây' : 'Recent Orders'}
                            <Link
                                href={`/${locale}/orders`}
                                className="text-primary text-xs font-normal hover:underline flex items-center gap-1"
                            >
                                {locale === 'vi' ? 'Xem tất cả' : 'View all'}
                                <ArrowUpRight className="h-3 w-3" />
                            </Link>
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        {orders.length === 0 ? (
                            <div className="text-center py-6 text-muted-foreground">
                                <Package className="h-8 w-8 mx-auto mb-2 opacity-50" />
                                <p className="text-sm">
                                    {locale === 'vi' ? 'Chưa có đơn hàng' : 'No orders yet'}
                                </p>
                            </div>
                        ) : (
                            <div className="divide-y">
                                {orders.slice(0, 5).map((order: any) => (
                                    <RecentOrderItem key={order.id} order={order} locale={locale} />
                                ))}
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* Wallet Summary */}
                <Card>
                    <CardHeader>
                        <CardTitle className="text-sm font-medium flex items-center justify-between">
                            {locale === 'vi' ? 'Thống kê ví' : 'Wallet Summary'}
                            <Link
                                href={`/${locale}/wallet`}
                                className="text-primary text-xs font-normal hover:underline flex items-center gap-1"
                            >
                                {locale === 'vi' ? 'Xem chi tiết' : 'View details'}
                                <ArrowUpRight className="h-3 w-3" />
                            </Link>
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="flex items-center justify-between py-2 border-b">
                            <div className="flex items-center gap-2">
                                <div className="p-2 bg-green-100 rounded-lg">
                                    <TrendingUp className="h-4 w-4 text-green-600" />
                                </div>
                                <span className="text-sm">
                                    {locale === 'vi' ? 'Tổng nạp' : 'Total Deposits'}
                                </span>
                            </div>
                            <span className="font-semibold text-green-600">
                                +{formatCurrency(stats.totalDeposits || 0)}
                            </span>
                        </div>
                        <div className="flex items-center justify-between py-2 border-b">
                            <div className="flex items-center gap-2">
                                <div className="p-2 bg-red-100 rounded-lg">
                                    <ShoppingBag className="h-4 w-4 text-red-600" />
                                </div>
                                <span className="text-sm">
                                    {locale === 'vi' ? 'Tổng chi tiêu' : 'Total Purchases'}
                                </span>
                            </div>
                            <span className="font-semibold text-red-600">
                                -{formatCurrency(stats.totalPurchases || 0)}
                            </span>
                        </div>
                        <div className="flex items-center justify-between py-2 border-b">
                            <div className="flex items-center gap-2">
                                <div className="p-2 bg-blue-100 rounded-lg">
                                    <RefreshCcw className="h-4 w-4 text-blue-600" />
                                </div>
                                <span className="text-sm">
                                    {locale === 'vi' ? 'Hoàn tiền' : 'Total Refunds'}
                                </span>
                            </div>
                            <span className="font-semibold text-blue-600">
                                +{formatCurrency(stats.totalRefunds || 0)}
                            </span>
                        </div>
                        <div className="pt-2">
                            <div className="flex items-center justify-between">
                                <span className="text-sm font-medium">
                                    {locale === 'vi' ? 'Số dư hiện tại' : 'Current Balance'}
                                </span>
                                <span className="text-xl font-bold text-primary">
                                    {formatCurrency(balance)}
                                </span>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Recent Topup & Skin Trades Row */}
            <div className="grid gap-4 md:grid-cols-2">
                {/* Recent Topup Requests */}
                <Card>
                    <CardHeader>
                        <CardTitle className="text-sm font-medium flex items-center justify-between">
                            {locale === 'vi' ? 'Yêu cầu Topup gần đây' : 'Recent Topup Requests'}
                            <Link
                                href={`/${locale}/topup-requests`}
                                className="text-primary text-xs font-normal hover:underline flex items-center gap-1"
                            >
                                {locale === 'vi' ? 'Xem tất cả' : 'View all'}
                                <ArrowUpRight className="h-3 w-3" />
                            </Link>
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        {topupRequests.length === 0 ? (
                            <div className="text-center py-6 text-muted-foreground">
                                <Zap className="h-8 w-8 mx-auto mb-2 opacity-50" />
                                <p className="text-sm">
                                    {locale === 'vi' ? 'Chưa có yêu cầu topup' : 'No topup requests yet'}
                                </p>
                            </div>
                        ) : (
                            <div className="divide-y">
                                {topupRequests.slice(0, 5).map((req: any) => (
                                    <RecentTopupItem key={req.id} request={req} locale={locale} />
                                ))}
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* Recent Skin Trades */}
                <Card>
                    <CardHeader>
                        <CardTitle className="text-sm font-medium flex items-center justify-between">
                            {locale === 'vi' ? 'Giao dịch Skin gần đây' : 'Recent Skin Trades'}
                            <Link
                                href={`/${locale}/skin-trades`}
                                className="text-primary text-xs font-normal hover:underline flex items-center gap-1"
                            >
                                {locale === 'vi' ? 'Xem tất cả' : 'View all'}
                                <ArrowUpRight className="h-3 w-3" />
                            </Link>
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        {skinRequests.length === 0 ? (
                            <div className="text-center py-6 text-muted-foreground">
                                <Crosshair className="h-8 w-8 mx-auto mb-2 opacity-50" />
                                <p className="text-sm">
                                    {locale === 'vi' ? 'Chưa có giao dịch skin' : 'No skin trades yet'}
                                </p>
                            </div>
                        ) : (
                            <div className="divide-y">
                                {skinRequests.slice(0, 5).map((req: any) => (
                                    <RecentSkinItem key={req.id} request={req} locale={locale} />
                                ))}
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
