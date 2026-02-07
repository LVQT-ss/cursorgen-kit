"use client";

import { useEffect, useState } from 'react';
import { ordersApi } from '@/lib/api/orders.api';
import { apiClient } from '@/lib/api/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { formatCurrency } from '@/lib/utils';
import { Eye, Edit, Loader2, Truck, Package, Copy, CheckCircle2 } from 'lucide-react';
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
import { Separator } from '@/components/ui/separator';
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
    const [deliverLoading, setDeliverLoading] = useState(false);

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

    const handleManualDeliver = async () => {
        if (!selectedOrder) return;
        setDeliverLoading(true);

        try {
            const result: any = await apiClient.post(`/orders/admin/${selectedOrder.id}/deliver`);
            if (result.success) {
                toast.success('Order delivered successfully!');
                setIsDialogOpen(false);
                fetchOrders();
            } else {
                toast.error(result.message || 'Delivery failed');
            }
        } catch (error: any) {
            toast.error(error?.response?.data?.message || 'Delivery failed');
        } finally {
            setDeliverLoading(false);
        }
    };

    const openEditDialog = (order: any) => {
        setSelectedOrder(order);
        setNewStatus(order.status);
        setAdminNote(order.adminNote || '');
        setIsDialogOpen(true);
    };

    const copyToClipboard = (text: string) => {
        navigator.clipboard.writeText(text);
        toast.success('Copied!');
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
                <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                            <Package className="w-5 h-5" />
                            Order {selectedOrder?.orderNumber}
                        </DialogTitle>
                        <DialogDescription>
                            Customer: <b>{selectedOrder?.user?.fullName}</b> ({selectedOrder?.user?.email})
                        </DialogDescription>
                    </DialogHeader>

                    <div className="space-y-6 py-4">
                        {/* Order Items */}
                        <div className="space-y-3">
                            <Label className="text-base font-semibold">Order Items</Label>
                            <div className="border rounded-lg divide-y">
                                {selectedOrder?.items?.map((item: any, idx: number) => (
                                    <div key={idx} className="p-3">
                                        <div className="flex justify-between items-start mb-2">
                                            <div>
                                                <p className="font-medium">{item.productName}</p>
                                                <p className="text-sm text-muted-foreground">SKU: {item.productSku} × {item.quantity}</p>
                                            </div>
                                            <span className="font-semibold">{formatCurrency(item.totalPrice)}</span>
                                        </div>

                                        {/* Delivered Credentials */}
                                        {item.deliveredData && item.deliveredData.length > 0 && (
                                            <div className="mt-3 bg-green-50 dark:bg-green-950 border border-green-200 dark:border-green-800 rounded-lg p-3">
                                                <div className="flex items-center gap-2 mb-2">
                                                    <CheckCircle2 className="w-4 h-4 text-green-600" />
                                                    <span className="text-sm font-medium text-green-700 dark:text-green-400">Delivered Accounts</span>
                                                </div>
                                                <div className="space-y-2">
                                                    {item.deliveredData.map((acc: any, accIdx: number) => (
                                                        <div key={accIdx} className="flex items-center gap-2 text-sm font-mono bg-white dark:bg-gray-900 rounded px-2 py-1">
                                                            <span className="text-gray-600 dark:text-gray-400">{acc.username}</span>
                                                            <span className="text-gray-400">:</span>
                                                            <span>{acc.password}</span>
                                                            {acc.extraInfo && <span className="text-gray-500 text-xs ml-2">({acc.extraInfo})</span>}
                                                            <Button
                                                                size="icon"
                                                                variant="ghost"
                                                                className="h-6 w-6 ml-auto"
                                                                onClick={() => copyToClipboard(`${acc.username}:${acc.password}`)}
                                                            >
                                                                <Copy className="w-3 h-3" />
                                                            </Button>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        )}

                                        {/* Not yet delivered */}
                                        {(!item.deliveredData || item.deliveredData.length === 0) && selectedOrder?.status === 'PAID' && (
                                            <div className="mt-2 text-sm text-yellow-600 dark:text-yellow-400 flex items-center gap-1">
                                                <Truck className="w-4 h-4" /> Pending delivery
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>

                        <Separator />

                        {/* Status Update */}
                        <div className="grid gap-4 md:grid-cols-2">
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
                    </div>

                    <DialogFooter className="gap-2 sm:gap-0">
                        {/* Manual Deliver button - only show for PAID orders */}
                        {selectedOrder?.status === 'PAID' && (
                            <Button
                                variant="secondary"
                                onClick={handleManualDeliver}
                                disabled={deliverLoading}
                                className="mr-auto"
                            >
                                {deliverLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                <Truck className="mr-2 h-4 w-4" />
                                Manual Deliver
                            </Button>
                        )}

                        <Button variant="ghost" onClick={() => setIsDialogOpen(false)}>Cancel</Button>
                        <Button onClick={handleUpdateStatus} disabled={actionLoading}>
                            {actionLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            Update Status
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
