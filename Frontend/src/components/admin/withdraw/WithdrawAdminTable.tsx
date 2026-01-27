'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { adminWithdrawApi } from '@/lib/api/admin/withdraw.api';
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
import { WithdrawActionDialog } from './WithdrawActionDialog';
import { WithdrawRequest } from '@/types';
import { Check, X, Send } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

export function WithdrawAdminTable() {
    const [selectedRequest, setSelectedRequest] = useState<WithdrawRequest | null>(null);
    const [actionType, setActionType] = useState<'APPROVE' | 'REJECT' | 'COMPLETE' | null>(null);

    const { data, isLoading } = useQuery({
        queryKey: ['admin-withdraw-all'],
        queryFn: () => adminWithdrawApi.getAllRequests({ limit: 50 }),
    });

    const requests = Array.isArray(data?.data) ? data.data : [];

    const formatCurrency = (amount: number) =>
        new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount);

    const handleAction = (req: WithdrawRequest, type: typeof actionType) => {
        setSelectedRequest(req);
        setActionType(type);
    };

    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'PENDING': return <Badge variant="outline" className="bg-yellow-50 text-yellow-600 border-yellow-200">Pending</Badge>;
            case 'APPROVED': return <Badge variant="outline" className="bg-blue-50 text-blue-600 border-blue-200">Approved (Unpaid)</Badge>;
            case 'COMPLETED': return <Badge variant="outline" className="bg-green-50 text-green-600 border-green-200">Completed</Badge>;
            case 'REJECTED': return <Badge variant="destructive">Rejected</Badge>;
            default: return <Badge>{status}</Badge>;
        }
    };

    return (
        <div className="rounded-md border">
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Request #</TableHead>
                        <TableHead>User</TableHead>
                        <TableHead>Amount</TableHead>
                        <TableHead>Bank Info</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Time</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {isLoading ? (
                        <TableRow>
                            <TableCell colSpan={7} className="text-center h-24">Loading...</TableCell>
                        </TableRow>
                    ) : requests.length === 0 ? (
                        <TableRow>
                            <TableCell colSpan={7} className="text-center h-24 text-muted-foreground">No requests found.</TableCell>
                        </TableRow>
                    ) : (
                        requests.map((req: WithdrawRequest) => (
                            <TableRow key={req.id}>
                                <TableCell className="font-mono text-xs">{req.requestNumber}</TableCell>
                                <TableCell>
                                    <div className="flex flex-col">
                                        <span className="font-medium">{req.user?.fullName || 'Unknown'}</span>
                                        <span className="text-xs text-muted-foreground">{req.user?.email}</span>
                                    </div>
                                </TableCell>
                                <TableCell className="font-bold">{formatCurrency(req.amount)}</TableCell>
                                <TableCell className="text-sm">
                                    <div className="flex flex-col">
                                        <span className="font-medium">{req.bankName}</span>
                                        <span className="text-muted-foreground">{req.bankAccount}</span>
                                        <span className="text-xs">{req.bankHolder}</span>
                                    </div>
                                </TableCell>
                                <TableCell>{getStatusBadge(req.status)}</TableCell>
                                <TableCell className="text-xs text-muted-foreground">
                                    {formatDistanceToNow(new Date(req.createdAt), { addSuffix: true })}
                                </TableCell>
                                <TableCell className="text-right space-x-2">
                                    {req.status === 'PENDING' && (
                                        <>
                                            <Button size="sm" variant="outline" onClick={() => handleAction(req, 'APPROVE')} title="Approve">
                                                <Check className="h-4 w-4 text-blue-600" />
                                            </Button>
                                            <Button size="sm" variant="outline" onClick={() => handleAction(req, 'REJECT')} title="Reject">
                                                <X className="h-4 w-4 text-red-600" />
                                            </Button>
                                        </>
                                    )}
                                    {req.status === 'APPROVED' && (
                                        <Button size="sm" variant="default" onClick={() => handleAction(req, 'COMPLETE')} className="bg-green-600 hover:bg-green-700">
                                            <Send className="h-4 w-4 mr-1" /> Paid
                                        </Button>
                                    )}
                                </TableCell>
                            </TableRow>
                        ))
                    )}
                </TableBody>
            </Table>

            {selectedRequest && actionType && (
                <WithdrawActionDialog
                    open={!!selectedRequest}
                    onOpenChange={(open) => !open && setSelectedRequest(null)}
                    request={selectedRequest}
                    action={actionType}
                />
            )}
        </div>
    );
}
