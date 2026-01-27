'use client';

import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { adminWithdrawApi } from '@/lib/api/admin/withdraw.api';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogFooter,
    DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { WithdrawRequest } from '@/types';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';

interface Props {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    request: WithdrawRequest;
    action: 'APPROVE' | 'REJECT' | 'COMPLETE';
}

export function WithdrawActionDialog({ open, onOpenChange, request, action }: Props) {
    const queryClient = useQueryClient();
    const [adminNote, setAdminNote] = useState('');

    const mutation = useMutation({
        mutationFn: async () => {
            if (action === 'APPROVE') {
                return adminWithdrawApi.approve(request.id, adminNote);
            } else if (action === 'REJECT') {
                return adminWithdrawApi.reject(request.id, adminNote);
            } else if (action === 'COMPLETE') {
                return adminWithdrawApi.complete(request.id);
            }
        },
        onSuccess: () => {
            toast.success(`Withdraw request ${request.requestNumber} has been ${action.toLowerCase()}d.`);
            queryClient.invalidateQueries({ queryKey: ['admin-withdraw-all'] });
            onOpenChange(false);
        },
        onError: (error: any) => {
            toast.error(error.response?.data?.message || 'Something went wrong');
        }
    });

    const getTitle = () => {
        if (action === 'APPROVE') return 'Approve Request';
        if (action === 'REJECT') return 'Reject Request';
        return 'Mark as Completed';
    };

    const getDescription = () => {
        if (action === 'APPROVE') return 'Approving will lock the funds but not mark as sent yet.';
        if (action === 'REJECT') return 'Rejecting will refund the amount back to user wallet.';
        return 'Confirm that you have transferred the money to the user bank account.';
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[500px]">
                <DialogHeader>
                    <DialogTitle>{getTitle()}</DialogTitle>
                    <DialogDescription>
                        Request #{request.requestNumber} - {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(request.amount)}
                        <br />
                        {getDescription()}
                    </DialogDescription>
                </DialogHeader>

                <div className="grid gap-4 py-4">
                    <div className="border rounded-lg p-3 bg-muted/30 text-sm">
                        <div className="grid grid-cols-2 gap-2">
                            <span className="text-muted-foreground">Bank:</span>
                            <span className="font-medium text-right">{request.bankName}</span>
                            <span className="text-muted-foreground">Account:</span>
                            <span className="font-mono text-right">{request.bankAccount}</span>
                            <span className="text-muted-foreground">Holder:</span>
                            <span className="font-medium text-right">{request.bankHolder}</span>
                        </div>
                    </div>

                    {action !== 'COMPLETE' && (
                        <div className="grid gap-2">
                            <Label>Admin Note {action === 'REJECT' && '(Required)'}</Label>
                            <Textarea
                                placeholder={action === 'REJECT' ? "Reason for rejection..." : "Notes..."}
                                value={adminNote}
                                onChange={(e) => setAdminNote(e.target.value)}
                            />
                        </div>
                    )}
                </div>

                <DialogFooter>
                    <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
                    <Button
                        variant={action === 'REJECT' ? 'destructive' : 'default'}
                        onClick={() => mutation.mutate()}
                        disabled={mutation.isPending || (action === 'REJECT' && !adminNote)}
                    >
                        {mutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Confirm
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
