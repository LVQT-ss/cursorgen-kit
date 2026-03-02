'use client';

import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogFooter,
    DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { refundReportsApi, type RefundReport } from '@/lib/api/refund-reports.api';
import { toast } from 'sonner';
import { useFormatPrice } from '@/hooks/useFormatPrice';
import { Loader2 } from 'lucide-react';

interface RefundApproveDialogProps {
    report: RefundReport & { order?: { total?: number }; user?: { email?: string; fullName?: string } };
    open: boolean;
    onOpenChange: (open: boolean) => void;
}

export function RefundApproveDialog({ report, open, onOpenChange }: RefundApproveDialogProps) {
    const queryClient = useQueryClient();
    const { formatPrice } = useFormatPrice();
    const orderTotal = report.order?.total != null ? Number(report.order.total) : 0;
    const [refundAmount, setRefundAmount] = useState(orderTotal > 0 ? orderTotal : 0);
    const [adminNote, setAdminNote] = useState('');

    const approveMutation = useMutation({
        mutationFn: () =>
            refundReportsApi.approve(report.id, {
                refundAmount,
                adminNote: adminNote.trim() || undefined,
            }),
        onSuccess: () => {
            toast.success('Đã duyệt yêu cầu hoàn tiền');
            queryClient.invalidateQueries({ queryKey: ['staff-refund-reports'] });
            onOpenChange(false);
        },
        onError: (err: any) => {
            toast.error(err?.response?.data?.message || 'Có lỗi xảy ra');
        },
    });

    const handleSubmit = () => {
        if (refundAmount <= 0) {
            toast.error('Số tiền hoàn phải lớn hơn 0');
            return;
        }
        if (orderTotal > 0 && refundAmount > orderTotal) {
            toast.error(`Số tiền không được vượt quá ${formatPrice(orderTotal)}`);
            return;
        }
        approveMutation.mutate();
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Duyệt yêu cầu hoàn tiền</DialogTitle>
                    <DialogDescription>
                        {report.reportNumber} — Đơn #{report.orderNumber}
                    </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-2">
                    <div>
                        <Label>Số tiền hoàn (VND) *</Label>
                        <Input
                            type="number"
                            min={1}
                            max={orderTotal || undefined}
                            value={refundAmount || ''}
                            onChange={(e) => setRefundAmount(Number(e.target.value) || 0)}
                            className="mt-1"
                        />
                        {orderTotal > 0 && (
                            <p className="text-xs text-muted-foreground mt-1">
                                Tổng đơn: {formatPrice(orderTotal)}
                            </p>
                        )}
                    </div>
                    <div>
                        <Label>Ghi chú (tùy chọn)</Label>
                        <Textarea
                            className="mt-1"
                            placeholder="Ghi chú nội bộ..."
                            value={adminNote}
                            onChange={(e) => setAdminNote(e.target.value)}
                            maxLength={500}
                        />
                    </div>
                </div>
                <DialogFooter>
                    <Button variant="outline" onClick={() => onOpenChange(false)} disabled={approveMutation.isPending}>
                        Hủy
                    </Button>
                    <Button onClick={handleSubmit} disabled={approveMutation.isPending}>
                        {approveMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Duyệt hoàn tiền
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
