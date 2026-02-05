'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { OrderList } from '@/components/features/user/OrderList';
import { ordersApi } from '@/lib/api/orders.api';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue
} from '@/components/ui/select';
import { useLocale } from 'next-intl';

const STATUS_OPTIONS = [
    { value: 'all', labelVi: 'Tất cả', labelEn: 'All' },
    { value: 'PENDING', labelVi: 'Chờ xử lý', labelEn: 'Pending' },
    { value: 'PAID', labelVi: 'Đã thanh toán', labelEn: 'Paid' },
    { value: 'COMPLETED', labelVi: 'Hoàn thành', labelEn: 'Completed' },
    { value: 'CANCELLED', labelVi: 'Đã hủy', labelEn: 'Cancelled' },
];

export default function OrdersPage() {
    const locale = useLocale();
    const [statusFilter, setStatusFilter] = useState('all');
    const [page, setPage] = useState(1);

    const { data, isLoading, isFetching } = useQuery({
        queryKey: ['user-orders', { status: statusFilter, page }],
        queryFn: () => ordersApi.getUserOrders({
            status: statusFilter === 'all' ? undefined : statusFilter,
            page,
            limit: 10
        }),
    });

    // Handle response structure
    const response = (data as any)?.data || data;
    const orders = Array.isArray(response?.data)
        ? response.data
        : Array.isArray(response)
            ? response
            : [];
    const meta = response?.meta;
    const totalPages = meta?.totalPages || 1;

    if (isLoading) {
        return (
            <div className="space-y-6">
                <div>
                    <h3 className="text-lg font-medium">
                        {locale === 'vi' ? 'Lịch sử đơn hàng' : 'Order History'}
                    </h3>
                    <p className="text-sm text-muted-foreground">
                        {locale === 'vi'
                            ? 'Xem các đơn hàng và trạng thái'
                            : 'View your past purchases and their status'}
                    </p>
                </div>
                <div className="space-y-4">
                    {[...Array(5)].map((_, i) => (
                        <Skeleton key={i} className="h-16 w-full" />
                    ))}
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h3 className="text-lg font-medium">
                        {locale === 'vi' ? 'Lịch sử đơn hàng' : 'Order History'}
                    </h3>
                    <p className="text-sm text-muted-foreground">
                        {locale === 'vi'
                            ? 'Xem các đơn hàng và trạng thái'
                            : 'View your past purchases and their status'}
                    </p>
                </div>
                <Select value={statusFilter} onValueChange={(val) => { setStatusFilter(val); setPage(1); }}>
                    <SelectTrigger className="w-[180px]">
                        <SelectValue placeholder={locale === 'vi' ? 'Lọc trạng thái' : 'Filter status'} />
                    </SelectTrigger>
                    <SelectContent>
                        {STATUS_OPTIONS.map((option) => (
                            <SelectItem key={option.value} value={option.value}>
                                {locale === 'vi' ? option.labelVi : option.labelEn}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>

            <div className={isFetching ? 'opacity-50' : ''}>
                <OrderList orders={orders} />
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
                <div className="flex items-center justify-center gap-2">
                    <Button
                        variant="outline"
                        size="sm"
                        disabled={page <= 1}
                        onClick={() => setPage(p => p - 1)}
                    >
                        {locale === 'vi' ? 'Trước' : 'Previous'}
                    </Button>
                    <span className="text-sm text-muted-foreground">
                        {locale === 'vi' ? 'Trang' : 'Page'} {page} / {totalPages}
                    </span>
                    <Button
                        variant="outline"
                        size="sm"
                        disabled={page >= totalPages}
                        onClick={() => setPage(p => p + 1)}
                    >
                        {locale === 'vi' ? 'Tiếp' : 'Next'}
                    </Button>
                </div>
            )}
        </div>
    );
}
