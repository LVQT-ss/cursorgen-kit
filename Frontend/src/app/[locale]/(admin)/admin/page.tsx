'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
    DollarSign, Users, ShoppingBag, Activity, Package,
    Plus, ArrowRight, Layers, FolderTree, Gamepad2,
    Shield, Clock, TrendingUp, AlertCircle
} from 'lucide-react';
import { dashboardApi, type DashboardStats } from '@/lib/api/dashboard.api';
import { formatCurrency } from '@/lib/utils';
import { toast } from 'sonner';

export default function AdminDashboardPage() {
    const [stats, setStats] = useState<DashboardStats | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const res = await dashboardApi.getStats();
                const data = (res as any).data || res;
                setStats(data);
            } catch (error) {
                console.error("Failed to fetch dashboard stats", error);
                toast.error("Failed to load dashboard data");
            } finally {
                setIsLoading(false);
            }
        };
        fetchStats();
    }, []);

    if (isLoading) {
        return (
            <div className="p-8 text-center">
                <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-current border-r-transparent" />
                <p className="mt-2 text-muted-foreground">Loading dashboard...</p>
            </div>
        );
    }

    const statItems = [
        {
            title: 'Total Revenue',
            value: stats ? formatCurrency(stats.totalRevenue) : '0 ₫',
            icon: DollarSign,
            description: 'Lifetime revenue (Paid orders)',
            color: 'text-green-600',
            bgColor: 'bg-green-50 dark:bg-green-900/10'
        },
        {
            title: 'Total Users',
            value: stats?.totalUsers.toString() || '0',
            icon: Users,
            description: 'Registered accounts',
            color: 'text-blue-600',
            bgColor: 'bg-blue-50 dark:bg-blue-900/10'
        },
        {
            title: 'Total Orders',
            value: stats?.totalOrders.toString() || '0',
            icon: ShoppingBag,
            description: 'All time orders',
            color: 'text-purple-600',
            bgColor: 'bg-purple-50 dark:bg-purple-900/10'
        },
        {
            title: 'Pending Orders',
            value: stats?.pendingOrders.toString() || '0',
            icon: Activity,
            description: 'Orders needing attention',
            color: 'text-amber-600',
            bgColor: 'bg-amber-50 dark:bg-amber-900/10',
            alert: (stats?.pendingOrders || 0) > 0
        },
        {
            title: 'Active Products',
            value: stats?.totalProducts.toString() || '0',
            icon: Package,
            description: 'Products currently on sale',
            color: 'text-indigo-600',
            bgColor: 'bg-indigo-50 dark:bg-indigo-900/10'
        },
    ];

    const quickActions = [
        {
            title: 'Add Product',
            description: 'Create new game account',
            icon: Plus,
            href: '/admin/products',
            color: 'bg-emerald-500 hover:bg-emerald-600'
        },
        {
            title: 'Manage Services',
            description: 'Edit topup services',
            icon: Gamepad2,
            href: '/admin/services',
            color: 'bg-blue-500 hover:bg-blue-600'
        },
        {
            title: 'Domain Types',
            description: 'Configure domains',
            icon: Layers,
            href: '/admin/domain-types',
            color: 'bg-purple-500 hover:bg-purple-600'
        },
        {
            title: 'Categories',
            description: 'Organize products',
            icon: FolderTree,
            href: '/admin/categories',
            color: 'bg-orange-500 hover:bg-orange-600'
        },
    ];

    const pendingItems = [
        {
            title: 'Topup Orders',
            count: stats?.pendingOrders || 0,
            href: '/admin/topup',
            icon: Clock,
            color: 'text-amber-500'
        },
        {
            title: 'Skin Trades',
            count: 0,
            href: '/admin/skins',
            icon: Shield,
            color: 'text-purple-500'
        },
        {
            title: 'Withdraw Requests',
            count: 0,
            href: '/admin/withdrawals',
            icon: DollarSign,
            color: 'text-green-500'
        },
    ];

    return (
        <div className="space-y-8">
            {/* Header */}
            <div className="flex flex-col gap-2">
                <h2 className="text-2xl font-bold tracking-tight">Dashboard Overview</h2>
                <p className="text-muted-foreground">
                    Welcome back, Administrator. Real-time system statistics.
                </p>
            </div>

            {/* Alert if pending orders */}
            {(stats?.pendingOrders || 0) > 0 && (
                <div className="flex items-center gap-3 p-4 rounded-lg bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800">
                    <AlertCircle className="h-5 w-5 text-amber-600" />
                    <div className="flex-1">
                        <p className="font-medium text-amber-800 dark:text-amber-200">
                            Bạn có {stats?.pendingOrders} đơn hàng đang chờ xử lý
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
                            <CardTitle className="text-sm font-medium">
                                {stat.title}
                            </CardTitle>
                            <div className={`p-2 rounded-full ${stat.bgColor}`}>
                                <stat.icon className={`h-4 w-4 ${stat.color}`} />
                            </div>
                        </CardHeader>
                        <CardContent>
                            <div className={`text-2xl font-bold ${stat.alert ? "text-amber-600" : ""}`}>
                                {stat.value}
                            </div>
                            <p className="text-xs text-muted-foreground mt-1">
                                {stat.description}
                            </p>
                        </CardContent>
                    </Card>
                ))}
            </div>

            {/* Bottom Grid */}
            <div className="grid gap-6 lg:grid-cols-3">
                {/* Quick Actions */}
                <Card className="lg:col-span-2">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <TrendingUp className="h-5 w-5" />
                            Quick Actions
                        </CardTitle>
                        <CardDescription>Common tasks for admin management</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="grid gap-3 sm:grid-cols-2">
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

                {/* Pending Items */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Clock className="h-5 w-5" />
                            Pending Items
                        </CardTitle>
                        <CardDescription>Items requiring your attention</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {pendingItems.map((item) => (
                            <Link key={item.title} href={item.href}>
                                <div className="flex items-center justify-between p-3 rounded-lg border hover:bg-accent transition-colors cursor-pointer">
                                    <div className="flex items-center gap-3">
                                        <item.icon className={`h-5 w-5 ${item.color}`} />
                                        <span className="font-medium">{item.title}</span>
                                    </div>
                                    <div className={`px-2.5 py-0.5 rounded-full text-sm font-medium ${item.count > 0 ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400' : 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400'}`}>
                                        {item.count}
                                    </div>
                                </div>
                            </Link>
                        ))}
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
