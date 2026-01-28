'use client';

import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { adminTopupApi } from '@/lib/api/admin/topup.api';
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
import { Input } from '@/components/ui/input';
import { TopupRequest } from '@/types';
import { Loader2, Copy } from 'lucide-react';
import { toast } from 'sonner';

interface Props {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    request: TopupRequest;
    action: 'APPROVE' | 'REJECT';
}

export function TopupActionDialog({ open, onOpenChange, request, action }: Props) {
    const queryClient = useQueryClient();
    const [adminNote, setAdminNote] = useState('');

    // Fetch credentials only when dialog is open
    const { data: credentials, isLoading: isLoadingCreds } = useQuery({
        queryKey: ['topup-creds', request.id],
        queryFn: () => adminTopupApi.getCredentials(request.id),
        enabled: open && action === 'APPROVE' && request.service?.inputType === 'CREDENTIALS',
    });

    const mutation = useMutation({
        mutationFn: () => adminTopupApi.updateStatus(request.id, {
            status: action === 'APPROVE' ? 'COMPLETED' : 'FAILED',
            adminNote
        }),
        onSuccess: () => {
            toast.success(`Topup request ${request.requestNumber} has been ${action === 'APPROVE' ? 'approved' : 'rejected'}.`);
            queryClient.invalidateQueries({ queryKey: ['admin-topup-pending'] });
            onOpenChange(false);
        },
        onError: (error: any) => {
            toast.error(error.response?.data?.message || 'Something went wrong');
        }
    });

    const copyToClipboard = (text: string) => {
        navigator.clipboard.writeText(text);
        toast.success('Copied to clipboard');
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[500px]">
                <DialogHeader>
                    <DialogTitle>{action === 'APPROVE' ? 'Process & Approve' : 'Reject Request'}</DialogTitle>
                    <DialogDescription>
                        Request #{request.requestNumber} - {request.service?.nameVi} ({request.topupAmount})
                    </DialogDescription>
                </DialogHeader>

                <div className="grid gap-4 py-4">
                    {action === 'APPROVE' && (
                        <div className="space-y-4 border rounded-lg p-4 bg-muted/50">
                            <h4 className="font-semibold text-sm">Request Details</h4>

                            {/* CREDENTIALS TYPE */}
                            {request.service?.inputType === 'CREDENTIALS' && (
                                <>
                                    {isLoadingCreds ? (
                                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                            <Loader2 className="h-4 w-4 animate-spin" /> Decrypting credentials...
                                        </div>
                                    ) : credentials?.data ? (
                                        <div className="grid gap-3">
                                            <div className="grid gap-1">
                                                <Label className="text-xs">Username/ID</Label>
                                                <div className="flex gap-2">
                                                    <Input readOnly value={credentials.data.username} className="h-8 font-mono bg-background" />
                                                    <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => copyToClipboard(credentials.data.username)}>
                                                        <Copy className="h-3 w-3" />
                                                    </Button>
                                                </div>
                                            </div>
                                            {credentials.data.password && (
                                                <div className="grid gap-1">
                                                    <Label className="text-xs">Password</Label>
                                                    <div className="flex gap-2">
                                                        <Input readOnly value={credentials.data.password} className="h-8 font-mono bg-background" />
                                                        <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => copyToClipboard(credentials.data.password || '')}>
                                                            <Copy className="h-3 w-3" />
                                                        </Button>
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    ) : (
                                        <div className="text-sm text-destructive">Failed to load credentials.</div>
                                    )}
                                </>
                            )}

                            {/* LINK_ONLY TYPE */}
                            {request.service?.inputType === 'LINK_ONLY' && (
                                <div className="grid gap-3">
                                    <div className="grid gap-1">
                                        <Label className="text-xs">Target Link</Label>
                                        <div className="flex gap-2">
                                            <Input readOnly value={request.facebookLink || ''} className="h-8 font-mono bg-background text-blue-600 underline cursor-pointer" onClick={() => window.open(request.facebookLink, '_blank')} />
                                            <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => copyToClipboard(request.facebookLink || '')}>
                                                <Copy className="h-3 w-3" />
                                            </Button>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* UID_ONLY TYPE */}
                            {request.service?.inputType === 'UID_ONLY' && (
                                <div className="grid gap-3">
                                    <div className="grid gap-1">
                                        <Label className="text-xs">Target UID</Label>
                                        <div className="flex gap-2">
                                            <Input readOnly value={request.targetUid || ''} className="h-8 font-mono bg-background" />
                                            <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => copyToClipboard(request.targetUid || '')}>
                                                <Copy className="h-3 w-3" />
                                            </Button>
                                        </div>
                                    </div>
                                    {request.gameServer && (
                                        <div className="grid gap-1">
                                            <Label className="text-xs">Server</Label>
                                            <Input readOnly value={request.gameServer} className="h-8 bg-background" />
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* USER NOTE (Common) */}
                            {request.userNote && (
                                <div className="grid gap-1 mt-2">
                                    <Label className="text-xs text-muted-foreground">User Note</Label>
                                    <div className="text-sm bg-background p-2 rounded border border-dashed">
                                        {request.userNote}
                                    </div>
                                </div>
                            )}
                        </div>
                    )}

                    <div className="grid gap-2">
                        <Label>Admin Note (Optional)</Label>
                        <Textarea
                            placeholder={action === 'APPROVE' ? "Transaction ID, remarks..." : "Reason for rejection..."}
                            value={adminNote}
                            onChange={(e) => setAdminNote(e.target.value)}
                        />
                    </div>
                </div>

                <DialogFooter>
                    <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
                    <Button
                        variant={action === 'APPROVE' ? 'default' : 'destructive'}
                        onClick={() => mutation.mutate()}
                        disabled={mutation.isPending}
                    >
                        {mutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        {action === 'APPROVE' ? 'Confirm Approval' : 'Reject Request'}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
