'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { refundReportsApi, REFUND_REASONS, type RefundReport } from '@/lib/api/refund-reports.api';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { RefundApproveDialog } from './RefundApproveDialog';
import { RefundRejectDialog } from './RefundRejectDialog';
import { Check, X, ExternalLink } from 'lucide-react';
import { useFormatPrice } from '@/hooks/useFormatPrice';
import { formatDistanceToNow } from 'date-fns';
import Link from 'next/link';
import { useLocale } from 'next-intl';

interface StaffReport extends RefundReport {
    order?: { orderNumber?: string; total?: number; customerEmail?: string };
    user?: { id: string; email?: string; fullName?: string };
    deadline?: string;
}

export function RefundReportsAdminTable() {
    const locale = useLocale();
    const [statusFilter, setStatusFilter] = useState<string>('PENDING');
    const [page, setPage] = useState(1);
    const [selectedApprove, setSelectedApprove] = useState<StaffReport | null>(null);
    const [selectedReject, setSelectedReject] = useState<StaffReport | null>(null);
    const { formatPrice } = useFormatPrice();

    const { data, isLoading } = useQuery({
        queryKey: ['staff-refund-reports', { status: statusFilter, page }],
        queryFn: () =>
            refundReportsApi.getStaffReports({
                status: statusFilter,
                page,
                limit: 20,
            }),
    });

    const response = (data as any)?.data || data;
    const reports: StaffReport[] = Array.isArray(response?.data) ? response.data : [];
    const meta = response?.meta || { totalPages: 1, total: 0 };

    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'PENDING':
                return <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-200">Chờ xử lý</Badge>;
            case 'APPROVED':
                return <Badge variant="outline" className="bg-blue-50 text-blue-600">Đã duyệt</Badge>;
            case 'REJECTED':
                return <Badge variant="destructive">Từ chối</Badge>;
            case 'COMPLETED':
                return <Badge variant="outline" className="bg-green-50 text-green-600 border-green-200">Đã hoàn tiền</Badge>;
            default:
                return <Badge>{status}</Badge>;
        }
    };

    return (
        <div className="space-y-4">
            <div className="flex items-center gap-4">
                <Select value={statusFilter} onValueChange={(v) => { setStatusFilter(v); setPage(1); }}>
                    <SelectTrigger className="w-[180px]">
                        <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="PENDING">Chờ xử lý</SelectItem>
                        <SelectItem value="APPROVED">Đã duyệt</SelectItem>
                        <SelectItem value="REJECTED">Từ chối</SelectItem>
                        <SelectItem value="COMPLETED">Đã hoàn tiền</SelectItem>
                    </SelectContent>
                </Select>
            </div>

            <div className="rounded-md border">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Mã</TableHead>
                            <TableHead>Đơn hàng</TableHead>
                            <TableHead>Khách hàng</TableHead>
                            <TableHead>Lý do</TableHead>
                            <TableHead>Mô tả</TableHead>
                            <TableHead>Trạng thái</TableHead>
                            <TableHead>Thời gian</TableHead>
                            {statusFilter === 'PENDING' && <TableHead className="text-right">Thao tác</TableHead>}
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {isLoading ? (
                            <TableRow>
                                <TableCell colSpan={8} className="text-center h-24">
                                    Đang tải...
                                </TableCell>
                            </TableRow>
                        ) : reports.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={8} className="text-center h-24 text-muted-foreground">
                                    Không có yêu cầu nào.
                                </TableCell>
                            </TableRow>
                        ) : (
                            reports.map((r) => {
                                const reasonLabel = REFUND_REASONS.find((x) => x.value === r.reason);
                                return (
                                    <TableRow key={r.id}>
                                        <TableCell className="font-mono text-xs">{r.reportNumber}</TableCell>
                                        <TableCell>
                                            <span className="font-medium">{r.orderNumber || r.order?.orderNumber}</span>
                                            <br />
                                            <span className="text-xs text-muted-foreground">
                                                {formatPrice(Number(r.order?.total || 0))}
                                            </span>
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex flex-col">
                                                <span className="text-sm">{r.user?.fullName || '-'}</span>
                                                <span className="text-xs text-muted-foreground">{r.user?.email || r.order?.customerEmail}</span>
                                            </div>
                                        </TableCell>
                                        <TableCell className="text-xs">
                                            {reasonLabel ? reasonLabel.labelVi : r.reason}
                                        </TableCell>
                                        <TableCell className="max-w-[200px] truncate text-xs" title={r.description}>
                                            {r.description}
                                        </TableCell>
                                        <TableCell>{getStatusBadge(r.status)}</TableCell>
                                        <TableCell className="text-xs text-muted-foreground">
                                            {formatDistanceToNow(new Date(r.createdAt), { addSuffix: true })}
                                        </TableCell>
                                        {statusFilter === 'PENDING' && (
                                            <TableCell className="text-right space-x-2">
                                                <Button
                                                    size="sm"
                                                    variant="outline"
                                                    onClick={() => setSelectedApprove(r)}
                                                    title="Duyệt"
                                                    className="text-green-600 border-green-200 hover:bg-green-50"
                                                >
                                                    <Check className="h-4 w-4" />
                                                </Button>
                                                <Button
                                                    size="sm"
                                                    variant="outline"
                                                    onClick={() => setSelectedReject(r)}
                                                    title="Từ chối"
                                                    className="text-red-600 border-red-200 hover:bg-red-50"
                                                >
                                                    <X className="h-4 w-4" />
                                                </Button>
                                            </TableCell>
                                        )}
                                    </TableRow>
                                );
                            })
                        )}
                    </TableBody>
                </Table>
            </div>

            {meta.totalPages > 1 && (
                <div className="flex items-center justify-center gap-2">
                    <Button
                        variant="outline"
                        size="sm"
                        disabled={page <= 1}
                        onClick={() => setPage((p) => p - 1)}
                    >
                        Trước
                    </Button>
                    <span className="text-sm text-muted-foreground">
                        Trang {page} / {meta.totalPages}
                    </span>
                    <Button
                        variant="outline"
                        size="sm"
                        disabled={page >= meta.totalPages}
                        onClick={() => setPage((p) => p + 1)}
                    >
                        Tiếp
                    </Button>
                </div>
            )}

            {selectedApprove && (
                <RefundApproveDialog
                    report={selectedApprove}
                    open={!!selectedApprove}
                    onOpenChange={(open) => !open && setSelectedApprove(null)}
                />
            )}
            {selectedReject && (
                <RefundRejectDialog
                    report={selectedReject}
                    open={!!selectedReject}
                    onOpenChange={(open) => !open && setSelectedReject(null)}
                />
            )}
        </div>
    );
}
