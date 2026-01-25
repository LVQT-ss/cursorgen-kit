'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { DollarSign, Users, ShoppingBag, Activity } from 'lucide-react';

const stats = [
    {
        title: 'Total Revenue',
        value: '45,231,899 ₫',
        icon: DollarSign,
        description: '+20.1% from last month',
    },
    {
        title: 'Active Users',
        value: '+2350',
        icon: Users,
        description: '+180.1% from last month',
    },
    {
        title: 'Pending Orders',
        value: '+12',
        icon: ShoppingBag,
        description: '4 orders require attention',
    },
    {
        title: 'Active Services',
        value: '+573',
        icon: Activity,
        description: '+201 since last hour',
    },
];

export default function AdminDashboardPage() {
    return (
        <div className="space-y-6">
            <div>
                <h3 className="text-lg font-medium">Dashboard Overview</h3>
                <p className="text-sm text-muted-foreground">
                    Welcome back, Administrator. Here's what's happening today.
                </p>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                {stats.map((stat) => (
                    <Card key={stat.title}>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">
                                {stat.title}
                            </CardTitle>
                            <stat.icon className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{stat.value}</div>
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
                            [Chart Placeholder]
                        </div>
                    </CardContent>
                </Card>
                <Card className="col-span-3">
                    <CardHeader>
                        <CardTitle>Recent Activity</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            {[1, 2, 3, 4, 5].map((i) => (
                                <div key={i} className="flex items-center">
                                    <div className="ml-4 space-y-1">
                                        <p className="text-sm font-medium leading-none">
                                            User placed an order
                                        </p>
                                        <p className="text-sm text-muted-foreground">
                                            2 minutes ago
                                        </p>
                                    </div>
                                    <div className="ml-auto font-medium">
                                        +150,000 ₫
                                    </div>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
