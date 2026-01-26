"use client";

import { useEffect, useState } from 'react';
import { withdrawApi } from '@/lib/api/withdraw.api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { formatCurrency } from '@/lib/utils';
import { CheckCircle, XCircle, ChevronRight, Loader2, Banknote } from 'lucide-react';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { toast } from 'sonner';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function WithdrawAdminPage() {
    const [requests, setRequests] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedRequest, setSelectedRequest] = useState<any>(null);
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [actionType, setActionType] = useState<'APPROVE' | 'REJECT' | 'COMPLETE' | null>(null);
    const [actionLoading, setActionLoading] = useState(false);
    const [adminNote, setAdminNote] = useState('');
    const [statusFilter, setStatusFilter] = useState('PENDING');

    const fetchRequests = async () => {
        setLoading(true);
        try {
            const res = await withdrawApi.getAllRequests({ status: statusFilter !== 'ALL' ? statusFilter : undefined });
            const data = (res as any).data;
            setRequests(Array.isArray(data) ? data : (data?.data || []));
        } catch (error) {
            console.error(error);
            toast.error('Failed to load withdrawal requests');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchRequests();
    }, [statusFilter]);

    const openActionDialog = (req: any, type: 'APPROVE' | 'REJECT' | 'COMPLETE') => {
        setSelectedRequest(req);
        setActionType(type);
        setAdminNote('');
        setIsDialogOpen(true);
    };

    const handleAction = async () => {
        if (!selectedRequest || !actionType) return;
        setActionLoading(true);

        try {
            if (actionType === 'APPROVE') {
                await withdrawApi.approveRequest(selectedRequest.id, adminNote);
                toast.success('Request Approved (Processing)');
            } else if (actionType === 'REJECT') {
                if (!adminNote) {
                    toast.error('Reason is required for rejection');
                    setActionLoading(false);
                    return;
                }
                await withdrawApi.rejectRequest(selectedRequest.id, adminNote);
                toast.error('Request Rejected');
            } else if (actionType === 'COMPLETE') {
                await withdrawApi.completeRequest(selectedRequest.id);
                toast.success('Request Completed (Money Sent)');
            }
            setIsDialogOpen(false);
            fetchRequests();
        } catch (error) {
            toast.error('Action failed');
        } finally {
            setActionLoading(false);
        }
    };

    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'PENDING': return <Badge variant="outline" className="bg-yellow-100 text-yellow-800 border-yellow-200">PENDING</Badge>;
            case 'APPROVED': return <Badge variant="outline" className="bg-blue-100 text-blue-800 border-blue-200">PROCESSING</Badge>;
            case 'COMPLETED': return <Badge variant="outline" className="bg-emerald-100 text-emerald-800 border-emerald-200">COMPLETED</Badge>;
            case 'REJECTED': return <Badge variant="destructive">REJECTED</Badge>;
            default: return <Badge variant="outline">{status}</Badge>;
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h2 className="text-3xl font-bold tracking-tight">Withdrawal Requests</h2>
            </div>

            <Tabs defaultValue="PENDING" onValueChange={setStatusFilter} className="w-full">
                <TabsList>
                    <TabsTrigger value="PENDING">Pending</TabsTrigger>
                    <TabsTrigger value="APPROVED">Processing</TabsTrigger>
                    <TabsTrigger value="COMPLETED">Completed</TabsTrigger>
                    <TabsTrigger value="REJECTED">Rejected</TabsTrigger>
                    <TabsTrigger value="ALL">All</TabsTrigger>
                </TabsList>
            </Tabs>

            <Card>
                <CardHeader>
                    <CardTitle>Request Queue</CardTitle>
                </CardHeader>
                <CardContent>
                    {loading ? (
                        <div className="flex justify-center p-4">
                            <Loader2 className="h-6 w-6 animate-spin" />
                        </div>
                    ) : requests.length === 0 ? (
                        <div className="text-center p-4 text-muted-foreground">No requests found</div>
                    ) : (
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Date</TableHead>
                                    <TableHead>User</TableHead>
                                    <TableHead>Amount</TableHead>
                                    <TableHead>Bank Info</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead className="text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {requests.map((req: any) => (
                                    <TableRow key={req.id}>
                                        <TableCell>{new Date(req.createdAt).toLocaleString('vi-VN')}</TableCell>
                                        <TableCell>
                                            <div className="flex flex-col">
                                                <span>{req.user?.fullName || 'User'}</span>
                                                <span className="text-xs text-muted-foreground">{req.user?.email}</span>
                                            </div>
                                        </TableCell>
                                        <TableCell className="font-bold text-red-600">
                                            {formatCurrency(req.amount)}
                                        </TableCell>
                                        <TableCell>
                                            <div className="text-sm">
                                                <p className="font-medium">{req.bankName}</p>
                                                <p>{req.bankAccount} - {req.bankOwner}</p>
                                            </div>
                                        </TableCell>
                                        <TableCell>{getStatusBadge(req.status)}</TableCell>
                                        <TableCell className="text-right space-x-2">
                                            {req.status === 'PENDING' && (
                                                <>
                                                    <Button size="sm" variant="default" onClick={() => openActionDialog(req, 'APPROVE')}>
                                                        <CheckCircle className="mr-2 h-4 w-4" /> Approve
                                                    </Button>
                                                    <Button size="sm" variant="destructive" onClick={() => openActionDialog(req, 'REJECT')}>
                                                        <XCircle className="h-4 w-4" />
                                                    </Button>
                                                </>
                                            )}
                                            {req.status === 'APPROVED' && (
                                                <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700" onClick={() => openActionDialog(req, 'COMPLETE')}>
                                                    <Banknote className="mr-2 h-4 w-4" /> Mark Transferred
                                                </Button>
                                            )}
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    )}
                </CardContent>
            </Card>

            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>
                            {actionType === 'APPROVE' && 'Approve Request'}
                            {actionType === 'REJECT' && 'Reject Request'}
                            {actionType === 'COMPLETE' && 'Complete Transfer'}
                        </DialogTitle>
                        <DialogDescription>
                            {actionType === 'APPROVE' && "Move this request to 'Processing'. Balance is already deducted."}
                            {actionType === 'REJECT' && "Refund balance to user and mark as Rejected."}
                            {actionType === 'COMPLETE' && "Confirm that you have manually transferred the money to the user."}
                        </DialogDescription>
                    </DialogHeader>

                    {selectedRequest && (
                        <div className="space-y-4 py-4">
                            <div className="space-y-3 bg-slate-50 p-4 rounded-md border">
                                <div className="grid grid-cols-3 items-center gap-4">
                                    <Label className="text-right">Bank</Label>
                                    <div className="col-span-2 font-medium">{selectedRequest.bankName}</div>
                                </div>
                                <div className="grid grid-cols-3 items-center gap-4">
                                    <Label className="text-right">Account</Label>
                                    <div className="col-span-2 font-mono text-lg">{selectedRequest.bankAccount}</div>
                                </div>
                                <div className="grid grid-cols-3 items-center gap-4">
                                    <Label className="text-right">Owner</Label>
                                    <div className="col-span-2 font-medium">{selectedRequest.bankOwner}</div>
                                </div>
                                <div className="grid grid-cols-3 items-center gap-4">
                                    <Label className="text-right">Amount</Label>
                                    <div className="col-span-2 font-bold text-red-600">{formatCurrency(selectedRequest.amount)}</div>
                                </div>
                            </div>

                            <div className="grid w-full gap-1.5">
                                <Label htmlFor="note">Admin Note {actionType === 'REJECT' && '*'}</Label>
                                <Input
                                    id="note"
                                    placeholder={actionType === 'REJECT' ? "Reason for rejection (Required)" : "Optional note..."}
                                    value={adminNote}
                                    onChange={(e) => setAdminNote(e.target.value)}
                                />
                            </div>
                        </div>
                    )}

                    <DialogFooter>
                        <Button variant="ghost" onClick={() => setIsDialogOpen(false)}>Cancel</Button>
                        <Button
                            variant={actionType === 'REJECT' ? 'destructive' : 'default'}
                            onClick={handleAction}
                            disabled={actionLoading}
                            className={actionType === 'COMPLETE' ? 'bg-emerald-600 hover:bg-emerald-700' : ''}
                        >
                            {actionLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            Confirm Action
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
