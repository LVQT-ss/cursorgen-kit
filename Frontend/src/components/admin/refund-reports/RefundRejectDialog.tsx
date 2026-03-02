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
import { Textarea } from '@/components/ui/textarea';
import { refundReportsApi, type RefundReport } from '@/lib/api/refund-reports.api';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';

interface RefundRejectDialogProps {
    report: RefundReport;
    open: boolean;
    onOpenChange: (open: boolean) => void;
}

export function RefundRejectDialog({ report, open, onOpenChange }: RefundRejectDialogProps) {
    const queryClient = useQueryClient();
    const [adminNote, setAdminNote] = useState('');

    const rejectMutation = useMutation({
        mutationFn: () => refundReportsApi.reject(report.id, { adminNote: adminNote.trim() || undefined }),
        onSuccess: () => {
            toast.success('Đã từ chối yêu cầu hoàn tiền');
            queryClient.invalidateQueries({ queryKey: ['staff-refund-reports'] });
            onOpenChange(false);
        },
        onError: (err: any) => {
            toast.error(err?.response?.data?.message || 'Có lỗi xảy ra');
        },
    });

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Từ chối yêu cầu hoàn tiền</DialogTitle>
                    <DialogDescription>
                        {report.reportNumber} — Đơn #{report.orderNumber}
                    </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-2">
                    <div>
                        <Label>Lý do từ chối (hiển thị cho khách)</Label>
                        <Textarea
                            className="mt-1"
                            placeholder="Ví dụ: Tài khoản vẫn hoạt động bình thường..."
                            value={adminNote}
                            onChange={(e) => setAdminNote(e.target.value)}
                            maxLength={500}
                        />
                    </div>
                </div>
                <DialogFooter>
                    <Button variant="outline" onClick={() => onOpenChange(false)} disabled={rejectMutation.isPending}>
                        Hủy
                    </Button>
                    <Button variant="destructive" onClick={() => rejectMutation.mutate()} disabled={rejectMutation.isPending}>
                        {rejectMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Từ chối
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
