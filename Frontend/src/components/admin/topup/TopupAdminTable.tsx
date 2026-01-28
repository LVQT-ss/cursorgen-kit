'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { adminTopupApi } from '@/lib/api/admin/topup.api';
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
import { formatDistanceToNow } from 'date-fns';
import { Eye, Check, X } from 'lucide-react';
import { TopupActionDialog } from './TopupActionDialog';
import { TopupRequest } from '@/types';

export function TopupAdminTable() {
    const queryClient = useQueryClient();
    const [selectedRequest, setSelectedRequest] = useState<TopupRequest | null>(null);
    const [actionType, setActionType] = useState<'APPROVE' | 'REJECT' | null>(null);

    const { data, isLoading } = useQuery({
        queryKey: ['admin-topup-pending'],
        queryFn: adminTopupApi.getPendingRequests,
    });

    const requests = Array.isArray(data?.data) ? data.data : [];

    const formatCurrency = (amount: number) =>
        new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount);

    const handleAction = (req: TopupRequest, type: 'APPROVE' | 'REJECT') => {
        setSelectedRequest(req);
        setActionType(type);
    };

    return (
        <div className="rounded-md border">
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Request #</TableHead>
                        <TableHead>User</TableHead>
                        <TableHead>Type</TableHead>
                        <TableHead>Service</TableHead>
                        <TableHead>Details</TableHead>
                        <TableHead>Price</TableHead>
                        <TableHead>Time</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {isLoading ? (
                        <TableRow>
                            <TableCell colSpan={7} className="text-center h-24">
                                Loading pending requests...
                            </TableCell>
                        </TableRow>
                    ) : requests.length === 0 ? (
                        <TableRow>
                            <TableCell colSpan={7} className="text-center h-24 text-muted-foreground">
                                No pending requests found.
                            </TableCell>
                        </TableRow>
                    ) : (
                        requests.map((req: TopupRequest) => (
                            <TableRow key={req.id}>
                                <TableCell className="font-mono text-xs">{req.requestNumber}</TableCell>
                                <TableCell>
                                    <div className="flex flex-col">
                                        <span className="font-medium">{req.user?.fullName || 'Unknown'}</span>
                                        <span className="text-xs text-muted-foreground">{req.user?.email}</span>
                                    </div>
                                </TableCell>
                                <TableCell>
                                    <Badge variant="outline" className="text-[10px] uppercase">
                                        {req.service?.inputType || 'UID'}
                                    </Badge>
                                </TableCell>
                                <TableCell>
                                    <div className="flex flex-col">
                                        <span className="font-medium">{req.service?.nameVi || req.service?.nameEn}</span>
                                        <span className="text-xs text-muted-foreground">{req.topupAmount} (Amount)</span>
                                    </div>
                                </TableCell>
                                <TableCell>
                                    <div className="text-xs max-w-[200px] truncate" title={req.facebookLink || req.targetUid || req.gameUsername}>
                                        {req.facebookLink && <span className="text-blue-500">{req.facebookLink}</span>}
                                        {req.targetUid && <span>UID: {req.targetUid}</span>}
                                        {req.gameUsername && <span>User: {req.gameUsername}</span>}
                                        {!req.facebookLink && !req.targetUid && !req.gameUsername && <span className="text-muted-foreground">-</span>}
                                    </div>
                                </TableCell>
                                <TableCell className="font-medium text-green-600">
                                    {formatCurrency(req.price)}
                                </TableCell>
                                <TableCell className="text-muted-foreground whitespace-nowrap">
                                    {formatDistanceToNow(new Date(req.createdAt), { addSuffix: true })}
                                </TableCell>
                                <TableCell className="text-right">
                                    <div className="flex justify-end gap-2">
                                        <Button
                                            size="sm"
                                            variant="outline"
                                            onClick={() => handleAction(req, 'APPROVE')}
                                            className="h-8 w-8 p-0 border-green-200 hover:bg-green-50 hover:text-green-600 dark:border-green-900 dark:hover:bg-green-900/20"
                                        >
                                            <Check className="h-4 w-4" />
                                            <span className="sr-only">Approve</span>
                                        </Button>
                                        <Button
                                            size="sm"
                                            variant="outline"
                                            onClick={() => handleAction(req, 'REJECT')}
                                            className="h-8 w-8 p-0 border-red-200 hover:bg-red-50 hover:text-red-600 dark:border-red-900 dark:hover:bg-red-900/20 text-destructive"
                                        >
                                            <X className="h-4 w-4" />
                                            <span className="sr-only">Reject</span>
                                        </Button>
                                    </div>
                                </TableCell>
                            </TableRow>
                        ))
                    )}
                </TableBody>
            </Table>

            {selectedRequest && actionType && (
                <TopupActionDialog
                    open={!!selectedRequest}
                    onOpenChange={(open) => !open && setSelectedRequest(null)}
                    request={selectedRequest}
                    action={actionType}
                />
            )}
        </div>
    );
}
