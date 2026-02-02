'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
    DollarSign, Users, ShoppingBag, Activity, Package,
    Plus, ArrowRight, Layers, FolderTree, Gamepad2,
    Clock, TrendingUp, AlertCircle, Crown, Shield
} from 'lucide-react';
import {
    dashboardApi,
    type DashboardStats,
    type RevenueAnalytics,
    type ProductsAnalyticsResponse,
    type CustomersAnalyticsResponse
} from '@/lib/api/dashboard.api';
import { formatCurrency } from '@/lib/utils';
import { toast } from 'sonner';
import { RevenueChart } from '@/components/admin/charts/RevenueChart';

type Period = 'day' | 'week' | 'month' | 'year';

export default function AdminDashboardPage() {
    const [stats, setStats] = useState<DashboardStats | null>(null);
    const [revenueData, setRevenueData] = useState<RevenueAnalytics | null>(null);
    const [productsData, setProductsData] = useState<ProductsAnalyticsResponse | null>(null);
    const [customersData, setCustomersData] = useState<CustomersAnalyticsResponse | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [period, setPeriod] = useState<Period>('month');

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const res = await dashboardApi.getStats();
                const data = (res as any).data || res;
                setStats(data);
            } catch (error) {
                console.error("Failed to fetch dashboard stats", error);
            }
        };
        fetchStats();
    }, []);

    useEffect(() => {
        const fetchAnalytics = async () => {
            try {
                setIsLoading(true);
                const [revenueRes, productsRes, customersRes] = await Promise.all([
                    dashboardApi.getRevenueAnalytics(period),
                    dashboardApi.getProductsAnalytics(5),
                    dashboardApi.getCustomersAnalytics(5)
                ]);
                setRevenueData((revenueRes as any).data || revenueRes);
                setProductsData((productsRes as any).data || productsRes);
                setCustomersData((customersRes as any).data || customersRes);
            } catch (error) {
                console.error("Failed to fetch analytics", error);
                toast.error("Failed to load analytics data");
            } finally {
                setIsLoading(false);
            }
        };
        fetchAnalytics();
    }, [period]);

    const statItems = [
        {
            title: 'Total Revenue',
            value: stats ? formatCurrency(stats.totalRevenue) : '0 ₫',
            icon: DollarSign,
            color: 'text-green-600',
            bgColor: 'bg-green-50 dark:bg-green-900/10'
        },
        {
            title: 'Total Users',
            value: stats?.totalUsers.toString() || '0',
            icon: Users,
            color: 'text-blue-600',
            bgColor: 'bg-blue-50 dark:bg-blue-900/10'
        },
        {
            title: 'Total Orders',
            value: stats?.totalOrders.toString() || '0',
            icon: ShoppingBag,
            color: 'text-purple-600',
            bgColor: 'bg-purple-50 dark:bg-purple-900/10'
        },
        {
            title: 'Pending Orders',
            value: stats?.pendingOrders.toString() || '0',
            icon: Activity,
            color: 'text-amber-600',
            bgColor: 'bg-amber-50 dark:bg-amber-900/10',
            alert: (stats?.pendingOrders || 0) > 0
        },
        {
            title: 'Active Products',
            value: stats?.totalProducts.toString() || '0',
            icon: Package,
            color: 'text-indigo-600',
            bgColor: 'bg-indigo-50 dark:bg-indigo-900/10'
        },
    ];

    const quickActions = [
        { title: 'Add Product', description: 'Tạo sản phẩm mới', icon: Plus, href: '/admin/products', color: 'bg-emerald-500 hover:bg-emerald-600' },
        { title: 'Manage Services', description: 'Quản lý dịch vụ', icon: Gamepad2, href: '/admin/services', color: 'bg-blue-500 hover:bg-blue-600' },
        { title: 'Domain Types', description: 'Cấu hình domain', icon: Layers, href: '/admin/domain-types', color: 'bg-purple-500 hover:bg-purple-600' },
        { title: 'Categories', description: 'Tổ chức danh mục', icon: FolderTree, href: '/admin/categories', color: 'bg-orange-500 hover:bg-orange-600' },
    ];

    const pendingItems = [
        { title: 'Topup Orders', count: stats?.pendingTopups || 0, href: '/admin/topup', icon: Clock, color: 'text-amber-500' },
        { title: 'Skin Trades', count: stats?.pendingSkinTrades || 0, href: '/admin/skins', icon: Shield, color: 'text-purple-500' },
        { title: 'Withdrawals', count: stats?.pendingWithdrawals || 0, href: '/admin/withdrawals', icon: DollarSign, color: 'text-green-500' },
    ];

    const totalPending = (stats?.pendingTopups || 0) + (stats?.pendingSkinTrades || 0) + (stats?.pendingWithdrawals || 0);

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col gap-1">
                <h2 className="text-2xl font-bold tracking-tight">Dashboard Overview</h2>
                <p className="text-muted-foreground">Real-time system statistics and analytics</p>
            </div>

            {/* Alert if pending items */}
            {totalPending > 0 && (
                <div className="flex items-center gap-3 p-4 rounded-lg bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800">
                    <AlertCircle className="h-5 w-5 text-amber-600" />
                    <div className="flex-1">
                        <p className="font-medium text-amber-800 dark:text-amber-200">
                            Bạn có {totalPending} yêu cầu đang chờ xử lý
                        </p>
                    </div>
                    <Link href="/admin/topup">
                        <Button size="sm" variant="outline" className="border-amber-300">
                            Xem ngay <ArrowRight className="ml-2 h-4 w-4" />
                        </Button>
                    </Link>
                </div>
            )}

            {/* Stats Grid */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
                {statItems.map((stat) => (
                    <Card key={stat.title} className={stat.alert ? "border-amber-500" : ""}>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
                            <div className={`p-2 rounded-full ${stat.bgColor}`}>
                                <stat.icon className={`h-4 w-4 ${stat.color}`} />
                            </div>
                        </CardHeader>
                        <CardContent>
                            <div className={`text-2xl font-bold ${stat.alert ? "text-amber-600" : ""}`}>{stat.value}</div>
                        </CardContent>
                    </Card>
                ))}
            </div>

            {/* Revenue Chart */}
            <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                    <div>
                        <CardTitle className="flex items-center gap-2">
                            <TrendingUp className="h-5 w-5" />
                            Doanh thu
                        </CardTitle>
                        <CardDescription>
                            Tổng: {revenueData ? formatCurrency(revenueData.totalRevenue) : '0 ₫'}
                        </CardDescription>
                    </div>
                    <Tabs value={period} onValueChange={(v) => setPeriod(v as Period)}>
                        <TabsList>
                            <TabsTrigger value="day">7 ngày</TabsTrigger>
                            <TabsTrigger value="week">30 ngày</TabsTrigger>
                            <TabsTrigger value="month">90 ngày</TabsTrigger>
                            <TabsTrigger value="year">Năm</TabsTrigger>
                        </TabsList>
                    </Tabs>
                </CardHeader>
                <CardContent>
                    {isLoading ? (
                        <div className="h-[300px] flex items-center justify-center">
                            <div className="animate-spin h-8 w-8 border-4 border-primary border-r-transparent rounded-full" />
                        </div>
                    ) : (
                        <RevenueChart data={revenueData?.chartData || []} height={300} />
                    )}
                </CardContent>
            </Card>

            {/* Bottom Grid */}
            <div className="grid gap-6 lg:grid-cols-3">
                {/* Top Products */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Package className="h-5 w-5" />
                            Top Sản phẩm
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                        {productsData?.topSelling?.slice(0, 5).map((product, i) => (
                            <div key={product.id} className="flex items-center gap-3">
                                <span className={`flex items-center justify-center w-6 h-6 rounded-full text-xs font-bold ${i < 3 ? 'bg-amber-100 text-amber-700' : 'bg-muted text-muted-foreground'}`}>
                                    {i + 1}
                                </span>
                                <div className="flex-1 min-w-0">
                                    <p className="font-medium truncate">{product.nameVi}</p>
                                    <p className="text-xs text-muted-foreground">{product.soldCount} sold • {formatCurrency(product.price)}</p>
                                </div>
                            </div>
                        )) || (
                                <p className="text-muted-foreground text-sm">Không có dữ liệu</p>
                            )}
                    </CardContent>
                </Card>

                {/* Top Customers */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Crown className="h-5 w-5 text-amber-500" />
                            Top Khách hàng
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                        {customersData?.topSpenders?.slice(0, 5).map((customer, i) => (
                            <div key={customer.id} className="flex items-center gap-3">
                                <span className={`flex items-center justify-center w-6 h-6 rounded-full text-xs font-bold ${i < 3 ? 'bg-amber-100 text-amber-700' : 'bg-muted text-muted-foreground'}`}>
                                    {i + 1}
                                </span>
                                <div className="flex-1 min-w-0">
                                    <p className="font-medium truncate">{customer.fullName || customer.email}</p>
                                    <p className="text-xs text-muted-foreground">{formatCurrency(customer.totalSpent)} • {customer.orderCount} orders</p>
                                </div>
                            </div>
                        )) || (
                                <p className="text-muted-foreground text-sm">Không có dữ liệu</p>
                            )}
                    </CardContent>
                </Card>

                {/* Pending Items */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Clock className="h-5 w-5" />
                            Đang chờ xử lý
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                        {pendingItems.map((item) => (
                            <Link key={item.title} href={item.href}>
                                <div className="flex items-center justify-between p-3 rounded-lg border hover:bg-accent transition-colors cursor-pointer">
                                    <div className="flex items-center gap-3">
                                        <item.icon className={`h-5 w-5 ${item.color}`} />
                                        <span className="font-medium">{item.title}</span>
                                    </div>
                                    <div className={`px-2.5 py-0.5 rounded-full text-sm font-medium ${item.count > 0 ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400' : 'bg-muted text-muted-foreground'}`}>
                                        {item.count}
                                    </div>
                                </div>
                            </Link>
                        ))}
                    </CardContent>
                </Card>
            </div>

            {/* Quick Actions */}
            <Card>
                <CardHeader>
                    <CardTitle>Quick Actions</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                        {quickActions.map((action) => (
                            <Link key={action.title} href={action.href}>
                                <div className="flex items-center gap-4 p-4 rounded-lg border hover:bg-accent transition-colors cursor-pointer">
                                    <div className={`p-2 rounded-lg ${action.color} text-white`}>
                                        <action.icon className="h-5 w-5" />
                                    </div>
                                    <div>
                                        <p className="font-medium">{action.title}</p>
                                        <p className="text-sm text-muted-foreground">{action.description}</p>
                                    </div>
                                </div>
                            </Link>
                        ))}
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
