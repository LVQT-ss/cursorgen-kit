'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { refundReportsApi, REFUND_REASONS, type RefundReport } from '@/lib/api/refund-reports.api';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { useLocale } from 'next-intl';
import { useFormatPrice } from '@/hooks/useFormatPrice';
import { RotateCcw, Clock, CheckCircle, XCircle, ExternalLink } from 'lucide-react';
import Link from 'next/link';

const STATUS_CONFIG: Record<string, { labelVi: string; labelEn: string; color: string }> = {
    PENDING: { labelVi: 'Chờ xử lý', labelEn: 'Pending', color: 'bg-amber-500' },
    APPROVED: { labelVi: 'Đã duyệt', labelEn: 'Approved', color: 'bg-blue-500' },
    REJECTED: { labelVi: 'Từ chối', labelEn: 'Rejected', color: 'bg-red-500' },
    COMPLETED: { labelVi: 'Đã hoàn tiền', labelEn: 'Refunded', color: 'bg-green-500' },
};

export default function RefundReportsPage() {
    const locale = useLocale();
    const [statusFilter, setStatusFilter] = useState<string>('all');
    const [page, setPage] = useState(1);

    const { data, isLoading } = useQuery({
        queryKey: ['refund-reports', { status: statusFilter, page }],
        queryFn: () =>
            refundReportsApi.getUserReports({
                status: statusFilter === 'all' ? undefined : statusFilter,
                page,
                limit: 10,
            }),
    });

    const response = (data as any)?.data || data;
    const reports: RefundReport[] = Array.isArray(response?.data) ? response.data : [];
    const meta = response?.meta || { totalPages: 1, total: 0 };
    const totalPages = meta.totalPages || 1;
    const { formatPrice } = useFormatPrice();
    const isVi = locale === 'vi';

    if (isLoading) {
        return (
            <div className="space-y-6">
                <div>
                    <h3 className="text-lg font-medium">{isVi ? 'Yêu cầu hoàn tiền' : 'Refund Requests'}</h3>
                    <p className="text-sm text-muted-foreground">
                        {isVi ? 'Theo dõi trạng thái các yêu cầu hoàn tiền' : 'Track your refund request status'}
                    </p>
                </div>
                <div className="space-y-4">
                    {[1, 2, 3].map((i) => (
                        <Skeleton key={i} className="h-24 w-full" />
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
                        {isVi ? 'Yêu cầu hoàn tiền' : 'Refund Requests'}
                    </h3>
                    <p className="text-sm text-muted-foreground">
                        {isVi ? 'Theo dõi trạng thái các yêu cầu hoàn tiền của bạn' : 'Track your refund request status'}
                    </p>
                </div>
                <Select value={statusFilter} onValueChange={(v) => { setStatusFilter(v); setPage(1); }}>
                    <SelectTrigger className="w-[180px]">
                        <SelectValue placeholder={isVi ? 'Lọc trạng thái' : 'Filter status'} />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">{isVi ? 'Tất cả' : 'All'}</SelectItem>
                        {Object.entries(STATUS_CONFIG).map(([k, v]) => (
                            <SelectItem key={k} value={k}>{isVi ? v.labelVi : v.labelEn}</SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>

            {reports.length === 0 ? (
                <Card>
                    <CardContent className="flex flex-col items-center justify-center py-12">
                        <RotateCcw className="w-12 h-12 text-muted-foreground mb-4" />
                        <p className="text-muted-foreground text-center">
                            {isVi ? 'Bạn chưa có yêu cầu hoàn tiền nào.' : 'You have no refund requests.'}
                        </p>
                        <p className="text-sm text-muted-foreground mt-1">
                            {isVi ? 'Từ trang Đơn hàng → chi tiết đơn COMPLETED → Yêu cầu hoàn tiền' : 'From Orders → order detail (COMPLETED) → Request Refund'}
                        </p>
                        <Button variant="outline" className="mt-4" asChild>
                            <Link href={`/${locale}/orders`}>{isVi ? 'Xem đơn hàng' : 'View Orders'}</Link>
                        </Button>
                    </CardContent>
                </Card>
            ) : (
                <div className="space-y-4">
                    {reports.map((r) => {
                        const config = STATUS_CONFIG[r.status] || STATUS_CONFIG.PENDING;
                        const reasonLabel = REFUND_REASONS.find((x) => x.value === r.reason);
                        return (
                            <Card key={r.id}>
                                <CardHeader className="pb-2">
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                        <span className="font-medium">{r.reportNumber}</span>
                                        <Badge className={config.color}>{isVi ? config.labelVi : config.labelEn}</Badge>
                                    </div>
                                    <p className="text-sm text-muted-foreground">
                                        {isVi ? 'Đơn' : 'Order'} #{r.orderNumber} • {new Date(r.createdAt).toLocaleDateString(locale === 'vi' ? 'vi-VN' : 'en-US')}
                                    </p>
                                </CardHeader>
                                <CardContent className="space-y-2">
                                    <p className="text-sm">
                                        <span className="text-muted-foreground">{isVi ? 'Lý do' : 'Reason'}:</span>{' '}
                                        {reasonLabel ? (isVi ? reasonLabel.labelVi : reasonLabel.labelEn) : r.reason}
                                    </p>
                                    <p className="text-sm line-clamp-2">{r.description}</p>
                                    {r.refundAmount > 0 && (
                                        <p className="text-sm font-medium text-green-600">
                                            {formatPrice(r.refundAmount)}
                                            {isVi ? ' đã hoàn vào ví' : ' refunded to wallet'}
                                        </p>
                                    )}
                                    {r.adminNote && (
                                        <p className="text-sm text-muted-foreground italic">
                                            {isVi ? 'Ghi chú' : 'Note'}: {r.adminNote}
                                        </p>
                                    )}
                                    <div className="pt-2">
                                        <Link href={`/${locale}/refund-reports/${r.id}`}>
                                            <Button variant="ghost" size="sm">
                                                <ExternalLink className="w-4 h-4 mr-1" />
                                                {isVi ? 'Xem chi tiết' : 'View details'}
                                            </Button>
                                        </Link>
                                    </div>
                                </CardContent>
                            </Card>
                        );
                    })}
                </div>
            )}

            {totalPages > 1 && (
                <div className="flex items-center justify-center gap-2">
                    <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
                        {isVi ? 'Trước' : 'Previous'}
                    </Button>
                    <span className="text-sm text-muted-foreground">
                        {isVi ? 'Trang' : 'Page'} {page} / {totalPages}
                    </span>
                    <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>
                        {isVi ? 'Tiếp' : 'Next'}
                    </Button>
                </div>
            )}
        </div>
    );
}
