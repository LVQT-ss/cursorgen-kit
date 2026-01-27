'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { DollarSign, Users, ShoppingBag, Activity, Package } from 'lucide-react';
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
        return <div className="p-8 text-center text-muted-foreground">Loading dashboard...</div>;
    }

    const statItems = [
        {
            title: 'Total Revenue',
            value: stats ? formatCurrency(stats.totalRevenue) : '0 ₫',
            icon: DollarSign,
            description: 'Lifetime revenue (Paid orders)',
        },
        {
            title: 'Total Users',
            value: stats?.totalUsers.toString() || '0',
            icon: Users,
            description: 'Registered accounts',
        },
        {
            title: 'Total Orders',
            value: stats?.totalOrders.toString() || '0',
            icon: ShoppingBag,
            description: 'All time orders',
        },
        {
            title: 'Pending Orders',
            value: stats?.pendingOrders.toString() || '0',
            icon: Activity,
            description: 'Orders needing attention',
            alert: (stats?.pendingOrders || 0) > 0
        },
        {
            title: 'Active Products',
            value: stats?.totalProducts.toString() || '0',
            icon: Package,
            description: 'Products currently on sale',
        },
    ];

    return (
        <div className="space-y-6">
            <div>
                <h3 className="text-lg font-medium">Dashboard Overview</h3>
                <p className="text-sm text-muted-foreground">
                    Welcome back, Administrator. Real-time system statistics.
                </p>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                {statItems.map((stat) => (
                    <Card key={stat.title} className={stat.alert ? "border-amber-500 bg-amber-50/10" : ""}>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">
                                {stat.title}
                            </CardTitle>
                            <stat.icon className={`h-4 w-4 ${stat.alert ? "text-amber-500" : "text-muted-foreground"}`} />
                        </CardHeader>
                        <CardContent>
                            <div className={`text-2xl font-bold ${stat.alert ? "text-amber-600" : ""}`}>{stat.value}</div>
                            <p className="text-xs text-muted-foreground">
                                {stat.description}
                            </p>
                        </CardContent>
                    </Card>
                ))}
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
                <Card className="col-span-4">
                    <CardHeader>
                        <CardTitle>Recent Revenue</CardTitle>
                    </CardHeader>
                    <CardContent className="pl-2">
                        <div className="h-[200px] flex items-center justify-center text-muted-foreground">
                            [Chart Implementation Needed in Future]
                        </div>
                    </CardContent>
                </Card>
                <Card className="col-span-3">
                    <CardHeader>
                        <CardTitle>Recent Activity</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="flex h-[200px] items-center justify-center text-muted-foreground">
                            [Activity Feed Pending]
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
