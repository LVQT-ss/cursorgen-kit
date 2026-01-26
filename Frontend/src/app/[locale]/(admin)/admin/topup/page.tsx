"use client";

import { useState } from 'react';
import { useAdminTopup } from '@/hooks/useAdminTopup';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { formatCurrency } from '@/lib/utils';
import { Eye, CheckCircle, XCircle, Loader2 } from 'lucide-react';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export default function TopupAdminPage() {
    const { requests, loading, isProcessing, completeRequest, failRequest, getCredentials } = useAdminTopup();
    const [selectedRequest, setSelectedRequest] = useState<any>(null);
    const [credentials, setCredentials] = useState<any>(null);
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [adminNote, setAdminNote] = useState('');
    const [loadingCreds, setLoadingCreds] = useState(false);

    const handleViewCredentials = async (req: any) => {
        setSelectedRequest(req);
        setCredentials(null);
        setIsDialogOpen(true);
        setLoadingCreds(true);

        try {
            const creds = await getCredentials(req.id);
            setCredentials(creds);
        } catch {
            // Error handled in hook
        } finally {
            setLoadingCreds(false);
        }
    };

    const handleAction = async (status: 'COMPLETED' | 'FAILED') => {
        if (!selectedRequest) return;

        try {
            if (status === 'COMPLETED') {
                await completeRequest(selectedRequest.id);
            } else {
                await failRequest({ id: selectedRequest.id, note: adminNote });
            }
            setIsDialogOpen(false);
            setAdminNote('');
        } catch {
            // Error handled in hook
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h2 className="text-3xl font-bold tracking-tight">Topup Requests</h2>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Pending Queue</CardTitle>
                </CardHeader>
                <CardContent>
                    {loading ? (
                        <div className="flex justify-center p-4">
                            <Loader2 className="h-6 w-6 animate-spin" />
                        </div>
                    ) : requests.length === 0 ? (
                        <div className="text-center p-4 text-muted-foreground">No pending requests</div>
                    ) : (
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Date</TableHead>
                                    <TableHead>User</TableHead>
                                    <TableHead>Service</TableHead>
                                    <TableHead>Amount</TableHead>
                                    <TableHead>Price</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead className="text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {requests.map((req: any) => ( // Use any for now or import type
                                    <TableRow key={req.id}>
                                        <TableCell>{new Date(req.createdAt).toLocaleString('vi-VN')}</TableCell>
                                        <TableCell>
                                            <div className="flex flex-col">
                                                <span>{req.user?.fullName || 'User'}</span>
                                                <span className="text-xs text-muted-foreground">{req.user?.email}</span>
                                            </div>
                                        </TableCell>
                                        <TableCell>{req.service?.nameVi || 'Service'}</TableCell>
                                        <TableCell>{req.topupAmount}</TableCell>
                                        <TableCell className="font-medium text-emerald-600">
                                            {formatCurrency(req.price)}
                                        </TableCell>
                                        <TableCell>
                                            <Badge variant="outline" className="bg-yellow-100 text-yellow-800 border-yellow-200">
                                                {req.status}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <Button size="sm" variant="outline" onClick={() => handleViewCredentials(req)}>
                                                <Eye className="mr-2 h-4 w-4" />
                                                Process
                                            </Button>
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
                        <DialogTitle>Process Topup</DialogTitle>
                        <DialogDescription>
                            Review credentials and process the topup manually.
                        </DialogDescription>
                    </DialogHeader>

                    <div className="space-y-4 py-4">
                        {loadingCreds ? (
                            <div className="flex justify-center py-4">
                                <Loader2 className="h-6 w-6 animate-spin" />
                            </div>
                        ) : credentials ? (
                            <div className="space-y-3 bg-slate-50 p-4 rounded-md border">
                                <div className="grid grid-cols-4 items-center gap-4">
                                    <Label className="text-right">Service</Label>
                                    <div className="col-span-3 font-medium">{selectedRequest?.service?.nameVi}</div>
                                </div>
                                <div className="grid grid-cols-4 items-center gap-4">
                                    <Label className="text-right">Username</Label>
                                    <div className="col-span-3 font-mono bg-white p-1 rounded border overflow-auto">
                                        {credentials.username}
                                    </div>
                                </div>
                                <div className="grid grid-cols-4 items-center gap-4">
                                    <Label className="text-right">Password</Label>
                                    <div className="col-span-3 font-mono bg-white p-1 rounded border overflow-auto">
                                        {credentials.password}
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <div className="text-center text-red-500">Failed to load credentials</div>
                        )}

                        <div className="grid w-full gap-1.5 pt-2">
                            <Label htmlFor="note">Admin Note (Reason for reject)</Label>
                            <Input
                                id="note"
                                placeholder="Optional not for user..."
                                value={adminNote}
                                onChange={(e) => setAdminNote(e.target.value)}
                            />
                        </div>
                    </div>

                    <DialogFooter className="sm:justify-between gap-2">
                        <Button
                            variant="destructive"
                            onClick={() => handleAction('FAILED')}
                            disabled={isProcessing}
                        >
                            <XCircle className="mr-2 h-4 w-4" />
                            Reject
                        </Button>
                        <Button
                            className="bg-emerald-600 hover:bg-emerald-700"
                            onClick={() => handleAction('COMPLETED')}
                            disabled={isProcessing}
                        >
                            <CheckCircle className="mr-2 h-4 w-4" />
                            Approve (Done)
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}

