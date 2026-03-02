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
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { refundReportsApi, REFUND_REASONS, type CreateRefundReportDto, type RefundReason } from '@/lib/api/refund-reports.api';
import { toast } from 'sonner';
import { useLocale } from 'next-intl';
import type { Order } from '@/types';
import { Loader2, AlertCircle } from 'lucide-react';

interface RefundRequestDialogProps {
    order: Order;
    open: boolean;
    onOpenChange: (open: boolean) => void;
}

export function RefundRequestDialog({ order, open, onOpenChange }: RefundRequestDialogProps) {
    const locale = useLocale();
    const queryClient = useQueryClient();
    const [reason, setReason] = useState<RefundReason>('ACCOUNT_INVALID');
    const [description, setDescription] = useState('');
    const [evidenceUrls, setEvidenceUrls] = useState<string[]>([]);
    const [evidenceInput, setEvidenceInput] = useState('');

    const successPayment = order.payments?.find((p) => p.status === 'SUCCESS');
    const paymentId = successPayment?.id;

    const createMutation = useMutation({
        mutationFn: (data: CreateRefundReportDto) => refundReportsApi.create(data),
        onSuccess: () => {
            toast.success(locale === 'vi' ? 'Đã gửi yêu cầu hoàn tiền thành công' : 'Refund request submitted successfully');
            queryClient.invalidateQueries({ queryKey: ['user-orders'] });
            queryClient.invalidateQueries({ queryKey: ['refund-reports'] });
            onOpenChange(false);
            setDescription('');
            setEvidenceUrls([]);
            setEvidenceInput('');
        },
        onError: (err: any) => {
            const msg = err?.response?.data?.message || err?.message || 'Có lỗi xảy ra';
            toast.error(msg);
        },
    });

    const handleAddEvidence = () => {
        const url = evidenceInput.trim();
        if (url && evidenceUrls.length < 5) {
            setEvidenceUrls([...evidenceUrls, url]);
            setEvidenceInput('');
        }
    };

    const handleRemoveEvidence = (idx: number) => {
        setEvidenceUrls(evidenceUrls.filter((_, i) => i !== idx));
    };

    const handleSubmit = () => {
        if (!paymentId) {
            toast.error(locale === 'vi' ? 'Không tìm thấy thông tin thanh toán' : 'Payment not found');
            return;
        }
        if (!description.trim()) {
            toast.error(locale === 'vi' ? 'Vui lòng mô tả chi tiết vấn đề' : 'Please describe the issue');
            return;
        }
        createMutation.mutate({
            orderId: order.id,
            paymentId,
            reason,
            description: description.trim(),
            evidenceUrls: evidenceUrls.length > 0 ? evidenceUrls : undefined,
        });
    };

    const isVi = locale === 'vi';

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-md sm:max-w-lg">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                        <AlertCircle className="w-5 h-5 text-amber-500" />
                        {isVi ? 'Yêu cầu hoàn tiền' : 'Request Refund'}
                    </DialogTitle>
                    <DialogDescription>
                        {isVi
                            ? `Đơn hàng #${order.orderNumber} — Chỉ gửi yêu cầu nếu sản phẩm có vấn đề (tài khoản sai, bị khóa, giao sai, v.v.)`
                            : `Order #${order.orderNumber} — Only request if product has issues (wrong account, banned, wrong delivery, etc.)`}
                    </DialogDescription>
                </DialogHeader>

                <div className="space-y-4 py-2">
                    <div>
                        <Label>{isVi ? 'Lý do' : 'Reason'}</Label>
                        <Select value={reason} onValueChange={(v) => setReason(v as RefundReason)}>
                            <SelectTrigger className="mt-1">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                {REFUND_REASONS.map((r) => (
                                    <SelectItem key={r.value} value={r.value}>
                                        {isVi ? r.labelVi : r.labelEn}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    <div>
                        <Label>{isVi ? 'Mô tả chi tiết *' : 'Detailed description *'}</Label>
                        <Textarea
                            className="mt-1 min-h-[100px]"
                            placeholder={
                                isVi
                                    ? 'Mô tả vấn đề bạn gặp phải...'
                                    : 'Describe the issue you encountered...'
                            }
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            maxLength={2000}
                        />
                        <p className="text-xs text-muted-foreground mt-0.5">
                            {description.length}/2000
                        </p>
                    </div>

                    <div>
                        <Label>{isVi ? 'Ảnh bằng chứng (tùy chọn)' : 'Evidence images (optional)'}</Label>
                        <div className="flex gap-2 mt-1">
                            <Input
                                type="url"
                                placeholder="https://..."
                                value={evidenceInput}
                                onChange={(e) => setEvidenceInput(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddEvidence())}
                            />
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={handleAddEvidence}
                                disabled={evidenceUrls.length >= 5 || !evidenceInput.trim()}
                            >
                                {isVi ? 'Thêm' : 'Add'}
                            </Button>
                        </div>
                        {evidenceUrls.length > 0 && (
                            <ul className="mt-2 space-y-1 text-sm">
                                {evidenceUrls.map((url, i) => (
                                    <li key={i} className="flex items-center justify-between gap-2 bg-muted/50 rounded px-2 py-1">
                                        <a href={url} target="_blank" rel="noopener noreferrer" className="truncate text-primary hover:underline">
                                            {url}
                                        </a>
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="sm"
                                            className="h-6 w-6 p-0 shrink-0"
                                            onClick={() => handleRemoveEvidence(i)}
                                        >
                                            ×
                                        </Button>
                                    </li>
                                ))}
                            </ul>
                        )}
                        <p className="text-xs text-muted-foreground mt-1">
                            {isVi ? 'Tối đa 5 ảnh (URL)' : 'Max 5 images (URL)'}
                        </p>
                    </div>
                </div>

                <DialogFooter>
                    <Button variant="outline" onClick={() => onOpenChange(false)} disabled={createMutation.isPending}>
                        {isVi ? 'Hủy' : 'Cancel'}
                    </Button>
                    <Button onClick={handleSubmit} disabled={createMutation.isPending}>
                        {createMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        {isVi ? 'Gửi yêu cầu' : 'Submit Request'}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
