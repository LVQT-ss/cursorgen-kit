"use client";

import { useEffect, useState } from 'react';
import { ordersApi } from '@/lib/api/orders.api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { formatCurrency } from '@/lib/utils';
import { Eye, Edit, Loader2 } from 'lucide-react';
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
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function OrdersAdminPage() {
    const [orders, setOrders] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [statusFilter, setStatusFilter] = useState('ALL');
    const [page, setPage] = useState(1);

    const [selectedOrder, setSelectedOrder] = useState<any>(null);
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [newStatus, setNewStatus] = useState('');
    const [adminNote, setAdminNote] = useState('');
    const [actionLoading, setActionLoading] = useState(false);

    const fetchOrders = async () => {
        setLoading(true);
        try {
            const res = await ordersApi.getAdminOrders({
                page,
                limit: 20,
                status: statusFilter !== 'ALL' ? statusFilter : undefined
            });
            const data = (res as any).data;
            setOrders(Array.isArray(data) ? data : (data?.data || []));
        } catch (error) {
            console.error(error);
            toast.error('Failed to load orders');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchOrders();
    }, [page, statusFilter]);

    const handleUpdateStatus = async () => {
        if (!selectedOrder || !newStatus) return;
        setActionLoading(true);

        try {
            await ordersApi.updateStatus(selectedOrder.id, newStatus, adminNote);
            toast.success(`Order updated to ${newStatus}`);
            setIsDialogOpen(false);
            fetchOrders();
        } catch (error) {
            toast.error('Update failed');
        } finally {
            setActionLoading(false);
        }
    };

    const openEditDialog = (order: any) => {
        setSelectedOrder(order);
        setNewStatus(order.status);
        setAdminNote(order.adminNote || '');
        setIsDialogOpen(true);
    };

    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'PAID': return <Badge className="bg-emerald-600">PAID</Badge>;
            case 'COMPLETED': return <Badge className="bg-blue-600">COMPLETED</Badge>;
            case 'PENDING': return <Badge variant="outline" className="bg-yellow-100 text-yellow-800">PENDING</Badge>;
            case 'CANCELLED': return <Badge variant="destructive">CANCELLED</Badge>;
            case 'REFUNDED': return <Badge variant="destructive" className="bg-pink-600">REFUNDED</Badge>;
            default: return <Badge variant="outline">{status}</Badge>;
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h2 className="text-3xl font-bold tracking-tight">Order Management</h2>
            </div>

            <Tabs defaultValue="ALL" onValueChange={setStatusFilter}>
                <TabsList>
                    <TabsTrigger value="ALL">All</TabsTrigger>
                    <TabsTrigger value="PAID">Paid (Processing)</TabsTrigger>
                    <TabsTrigger value="COMPLETED">Completed</TabsTrigger>
                    <TabsTrigger value="PENDING">Pending Payment</TabsTrigger>
                    <TabsTrigger value="REFUNDED">Refunded</TabsTrigger>
                </TabsList>
            </Tabs>

            <Card>
                <CardContent className="p-0">
                    {loading ? (
                        <div className="flex justify-center p-8">
                            <Loader2 className="h-8 w-8 animate-spin" />
                        </div>
                    ) : orders.length === 0 ? (
                        <div className="text-center p-8 text-muted-foreground">No orders found</div>
                    ) : (
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Order #</TableHead>
                                    <TableHead>Customer</TableHead>
                                    <TableHead>Product</TableHead>
                                    <TableHead>Total</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead className="text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {orders.map((order: any) => (
                                    <TableRow key={order.id}>
                                        <TableCell className="font-mono text-sm">{order.orderNumber}</TableCell>
                                        <TableCell>
                                            <div className="text-sm">
                                                <div>{order.user?.fullName}</div>
                                                <div className="text-xs text-muted-foreground">{order.user?.email}</div>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <div className="max-w-[200px] truncate">
                                                {order.items?.[0]?.productName}
                                                {order.items?.length > 1 && ` +${order.items.length - 1} more`}
                                            </div>
                                        </TableCell>
                                        <TableCell>{formatCurrency(order.total)}</TableCell>
                                        <TableCell>{getStatusBadge(order.status)}</TableCell>
                                        <TableCell className="text-right space-x-2">
                                            <Button size="sm" variant="outline" onClick={() => openEditDialog(order)}>
                                                <Edit className="h-4 w-4 mr-1" /> Edit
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
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Update Order Status</DialogTitle>
                        <DialogDescription>
                            Manually change status for order <b>{selectedOrder?.orderNumber}</b>.
                        </DialogDescription>
                    </DialogHeader>

                    <div className="space-y-4 py-4">
                        <div className="space-y-2">
                            <Label>Status</Label>
                            <Select value={newStatus} onValueChange={setNewStatus}>
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="PENDING">PENDING</SelectItem>
                                    <SelectItem value="PAID">PAID</SelectItem>
                                    <SelectItem value="COMPLETED">COMPLETED</SelectItem>
                                    <SelectItem value="CANCELLED">CANCELLED</SelectItem>
                                    <SelectItem value="REFUNDED">REFUNDED</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-2">
                            <Label>Admin Note</Label>
                            <Input
                                value={adminNote}
                                onChange={(e) => setAdminNote(e.target.value)}
                                placeholder="Reason for change..."
                            />
                        </div>
                    </div>

                    <DialogFooter>
                        <Button variant="ghost" onClick={() => setIsDialogOpen(false)}>Cancel</Button>
                        <Button onClick={handleUpdateStatus} disabled={actionLoading}>
                            {actionLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            Update
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
