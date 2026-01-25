'use client';

import { useQuery } from '@tanstack/react-query';
import { OrderList } from '@/components/features/user/OrderList';
import { ordersApi } from '@/lib/api/orders.api';

export default function OrdersPage() {
    const { data, isLoading } = useQuery({
        queryKey: ['orders'],
        queryFn: () => ordersApi.getUserOrders(),
    });

    if (isLoading) return <div>Loading orders...</div>;

    return (
        <div className="space-y-6">
            <div>
                <h3 className="text-lg font-medium">Order History</h3>
                <p className="text-sm text-muted-foreground">
                    View your past purchases and their status.
                </p>
            </div>
            {/* Handle both direct array (if changed later) and nested paginated object */}
            <OrderList orders={Array.isArray((data as any)?.data) ? (data as any).data : ((data as any)?.data?.data || [])} />
        </div>
    );
}
