'use client';

import { useQuery } from '@tanstack/react-query';
import { useParams, useRouter } from 'next/navigation';
import { refundReportsApi, REFUND_REASONS } from '@/lib/api/refund-reports.api';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { useLocale } from 'next-intl';
import { useFormatPrice } from '@/hooks/useFormatPrice';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';

const STATUS_CONFIG: Record<string, { labelVi: string; labelEn: string; color: string }> = {
    PENDING: { labelVi: 'Chờ xử lý', labelEn: 'Pending', color: 'bg-amber-500' },
    APPROVED: { labelVi: 'Đã duyệt', labelEn: 'Approved', color: 'bg-blue-500' },
    REJECTED: { labelVi: 'Từ chối', labelEn: 'Rejected', color: 'bg-red-500' },
    COMPLETED: { labelVi: 'Đã hoàn tiền', labelEn: 'Refunded', color: 'bg-green-500' },
};

export default function RefundReportDetailPage() {
    const params = useParams();
    const id = params.id as string;
    const locale = useLocale();
    const { formatPrice } = useFormatPrice();

    const { data, isLoading, error } = useQuery({
        queryKey: ['refund-report', id],
        queryFn: () => refundReportsApi.getReportById(id),
    });

    const report = (data as any)?.data || data;
    const isVi = locale === 'vi';

    if (isLoading) {
        return <Skeleton className="h-64 w-full" />;
    }

    if (error || !report) {
        return (
            <div className="text-center py-12">
                <p className="text-muted-foreground">{isVi ? 'Không tìm thấy yêu cầu hoàn tiền.' : 'Refund request not found.'}</p>
                <Button variant="link" asChild>
                    <Link href={`/${locale}/refund-reports`}>
                        <ArrowLeft className="w-4 h-4 mr-2" />
                        {isVi ? 'Quay lại' : 'Go back'}
                    </Link>
                </Button>
            </div>
        );
    }

    const config = STATUS_CONFIG[report.status] || STATUS_CONFIG.PENDING;
    const reasonLabel = REFUND_REASONS.find((x) => x.value === report.reason);

    return (
        <div className="space-y-6">
            <div className="flex items-center gap-4">
                <Button variant="ghost" size="icon" asChild>
                    <Link href={`/${locale}/refund-reports`}>
                        <ArrowLeft className="w-4 h-4" />
                    </Link>
                </Button>
                <div>
                    <h2 className="text-xl font-semibold">{report.reportNumber}</h2>
                    <p className="text-sm text-muted-foreground">
                        {isVi ? 'Đơn' : 'Order'} #{report.orderNumber || report.orderId}
                    </p>
                </div>
            </div>

            <Card>
                <CardHeader>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <Badge className={config.color}>{isVi ? config.labelVi : config.labelEn}</Badge>
                        <span className="text-sm text-muted-foreground">
                            {new Date(report.createdAt).toLocaleString(locale === 'vi' ? 'vi-VN' : 'en-US')}
                        </span>
                    </div>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                            <span className="text-muted-foreground">{isVi ? 'Đơn hàng' : 'Order'}:</span>
                            <p className="font-medium">#{report.orderNumber || report.orderId}</p>
                        </div>
                        <div>
                            <span className="text-muted-foreground">{isVi ? 'Lý do' : 'Reason'}:</span>
                            <p className="font-medium">{reasonLabel ? (isVi ? reasonLabel.labelVi : reasonLabel.labelEn) : report.reason}</p>
                        </div>
                        {report.refundAmount > 0 && (
                            <div>
                                <span className="text-muted-foreground">{isVi ? 'Số tiền hoàn' : 'Refund amount'}:</span>
                                <p className="font-medium text-green-600">{formatPrice(report.refundAmount)}</p>
                            </div>
                        )}
                        {report.reviewedAt && (
                            <div>
                                <span className="text-muted-foreground">{isVi ? 'Xử lý lúc' : 'Processed at'}:</span>
                                <p className="font-medium">{new Date(report.reviewedAt).toLocaleString(locale === 'vi' ? 'vi-VN' : 'en-US')}</p>
                            </div>
                        )}
                    </div>

                    <div>
                        <span className="text-sm text-muted-foreground">{isVi ? 'Mô tả' : 'Description'}:</span>
                        <p className="mt-1 p-3 bg-muted/50 rounded-md">{report.description}</p>
                    </div>

                    {report.evidenceUrls?.length > 0 && (
                        <div>
                            <span className="text-sm text-muted-foreground">{isVi ? 'Bằng chứng' : 'Evidence'}:</span>
                            <ul className="mt-1 space-y-1">
                                {report.evidenceUrls.map((url: string, i: number) => (
                                    <li key={i}>
                                        <a href={url} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline text-sm">
                                            {url}
                                        </a>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}

                    {report.adminNote && (
                        <div>
                            <span className="text-sm text-muted-foreground">{isVi ? 'Ghi chú từ staff' : 'Staff note'}:</span>
                            <p className="mt-1 p-3 bg-muted/50 rounded-md italic">{report.adminNote}</p>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
