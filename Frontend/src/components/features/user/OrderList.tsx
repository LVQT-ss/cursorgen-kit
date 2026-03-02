'use client';

import { useState } from 'react';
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
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Separator } from '@/components/ui/separator';
import { Eye, Copy, Package, Clock, CheckCircle, XCircle, Loader2, RotateCcw } from 'lucide-react';
import type { Order } from '@/types';
import { toast } from 'sonner';
import { useFormatPrice } from '@/hooks/useFormatPrice';
import { useLocale } from 'next-intl';
import { RefundRequestDialog } from './RefundRequestDialog';

interface OrderListProps {
    orders: Order[];
}

const STATUS_CONFIG: Record<string, { label: string; color: string; icon: React.ReactNode }> = {
    PENDING: { label: 'Pending', color: 'bg-yellow-500', icon: <Clock className="w-3 h-3" /> },
    PAID: { label: 'Paid', color: 'bg-blue-500', icon: <CheckCircle className="w-3 h-3" /> },
    PROCESSING: { label: 'Processing', color: 'bg-purple-500', icon: <Loader2 className="w-3 h-3 animate-spin" /> },
    COMPLETED: { label: 'Completed', color: 'bg-green-500', icon: <CheckCircle className="w-3 h-3" /> },
    CANCELLED: { label: 'Cancelled', color: 'bg-red-500', icon: <XCircle className="w-3 h-3" /> },
    REFUNDED: { label: 'Refunded', color: 'bg-gray-500', icon: <XCircle className="w-3 h-3" /> },
};

export function OrderList({ orders }: OrderListProps) {
    const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
    const [refundOrder, setRefundOrder] = useState<Order | null>(null);
    const { formatPrice: formatCurrency } = useFormatPrice();
    const locale = useLocale();

    const canRequestRefund = (order: Order) => {
        if (order.status !== 'COMPLETED') return false;
        if (order.refundReports?.some((r) => r.status === 'PENDING')) return false;
        if (order.refundReports?.some((r) => r.status === 'COMPLETED')) return false;
        const successPayment = order.payments?.find((p) => p.status === 'SUCCESS');
        return !!successPayment;
    };

    const copyToClipboard = (text: string) => {
        navigator.clipboard.writeText(text);
        toast.success('Copied to clipboard!');
    };

    const getStatusConfig = (status: string) => STATUS_CONFIG[status] || STATUS_CONFIG.PENDING;

    if (orders.length === 0) {
        return (
            <div className="text-center py-12 border rounded-lg">
                <Package className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-medium mb-2">No orders yet</h3>
                <p className="text-muted-foreground">Your order history will appear here.</p>
            </div>
        );
    }

    return (
        <div className="rounded-md border">
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Order Code</TableHead>
                        <TableHead>Date</TableHead>
                        <TableHead>Product</TableHead>
                        <TableHead>Total</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="text-right">Action</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {orders.map((order) => {
                        const statusConfig = getStatusConfig(order.status);
                        return (
                            <TableRow key={order.id}>
                                <TableCell className="font-medium">{order.orderNumber}</TableCell>
                                <TableCell>{new Date(order.createdAt).toLocaleDateString('vi-VN')}</TableCell>
                                <TableCell>
                                    {order.items[0]?.productName}
                                    {order.items.length > 1 && ` +${order.items.length - 1}`}
                                </TableCell>
                                <TableCell>{formatCurrency(Number(order.total))}</TableCell>
                                <TableCell>
                                    <Badge className={`${statusConfig.color} hover:${statusConfig.color}`}>
                                        <span className="flex items-center gap-1">
                                            {statusConfig.icon}
                                            {statusConfig.label}
                                        </span>
                                    </Badge>
                                </TableCell>
                                <TableCell className="text-right">
                                    <Dialog>
                                        <DialogTrigger asChild>
                                            <Button variant="ghost" size="icon" onClick={() => setSelectedOrder(order)}>
                                                <Eye className="h-4 w-4" />
                                            </Button>
                                        </DialogTrigger>
                                        <DialogContent className="max-w-lg max-h-[80vh] overflow-y-auto">
                                            <DialogHeader>
                                                <DialogTitle className="flex items-center gap-2">
                                                    <Package className="w-5 h-5" />
                                                    Order #{order.orderNumber}
                                                </DialogTitle>
                                            </DialogHeader>

                                            <div className="space-y-4">
                                                {/* Status & Info */}
                                                <div className="grid grid-cols-2 gap-4 text-sm">
                                                    <div>
                                                        <span className="text-muted-foreground">Status</span>
                                                        <div className="mt-1">
                                                            <Badge className={statusConfig.color}>
                                                                {statusConfig.label}
                                                            </Badge>
                                                        </div>
                                                    </div>
                                                    <div>
                                                        <span className="text-muted-foreground">Date</span>
                                                        <p className="font-medium">
                                                            {new Date(order.createdAt).toLocaleDateString('vi-VN')}
                                                        </p>
                                                    </div>
                                                    <div>
                                                        <span className="text-muted-foreground">Payment</span>
                                                        <p className="font-medium">
                                                            {order.payments?.[0]?.method || 'Wallet'}
                                                        </p>
                                                    </div>
                                                    <div>
                                                        <span className="text-muted-foreground">Total</span>
                                                        <p className="font-bold text-primary">
                                                            {formatCurrency(Number(order.total))}
                                                        </p>
                                                    </div>
                                                </div>

                                                <Separator />

                                                {/* Items */}
                                                <div className="space-y-3">
                                                    <h4 className="font-semibold">Items</h4>
                                                    {order.items?.map((item) => (
                                                        <div key={item.id} className="flex justify-between items-center p-3 bg-muted/50 rounded-lg">
                                                            <div>
                                                                <p className="font-medium">{item.productName}</p>
                                                                <p className="text-xs text-muted-foreground">
                                                                    SKU: {item.productSku || 'N/A'}
                                                                </p>
                                                            </div>
                                                            <p className="font-semibold">
                                                                {formatCurrency(Number(item.totalPrice || item.price))}
                                                            </p>
                                                        </div>
                                                    ))}
                                                </div>

                                                {/* Account Credentials - using deliveredData from backend */}
                                                {order.status === 'COMPLETED' && order.items?.some(item => item.deliveredData && (item.deliveredData as any[]).length > 0) && (
                                                    <>
                                                        <Separator />
                                                        <div className="space-y-3">
                                                            <h4 className="font-semibold text-green-600">
                                                                🔐 Account Credentials
                                                            </h4>
                                                            {order.items?.map((item) => {
                                                                const accounts = item.deliveredData as any[] || [];
                                                                if (accounts.length === 0) return null;
                                                                return (
                                                                    <div key={item.id} className="space-y-2">
                                                                        <p className="text-sm font-medium text-muted-foreground">
                                                                            {item.productName} ({accounts.length} account{accounts.length > 1 ? 's' : ''})
                                                                        </p>
                                                                        {accounts.map((acc, idx) => (
                                                                            <Card key={idx} className="bg-green-50 border-green-200 dark:bg-green-950/20 dark:border-green-800">
                                                                                <CardContent className="pt-4 space-y-2">
                                                                                    <div className="flex justify-between items-center">
                                                                                        <span className="text-sm text-muted-foreground">Username</span>
                                                                                        <div className="flex items-center gap-2">
                                                                                            <code className="bg-white dark:bg-gray-800 px-2 py-1 rounded text-sm">
                                                                                                {acc.username}
                                                                                            </code>
                                                                                            <Button
                                                                                                size="icon"
                                                                                                variant="ghost"
                                                                                                className="h-6 w-6"
                                                                                                onClick={() => copyToClipboard(acc.username)}
                                                                                            >
                                                                                                <Copy className="w-3 h-3" />
                                                                                            </Button>
                                                                                        </div>
                                                                                    </div>
                                                                                    <div className="flex justify-between items-center">
                                                                                        <span className="text-sm text-muted-foreground">Password</span>
                                                                                        <div className="flex items-center gap-2">
                                                                                            <code className="bg-white dark:bg-gray-800 px-2 py-1 rounded text-sm">
                                                                                                {acc.password}
                                                                                            </code>
                                                                                            <Button
                                                                                                size="icon"
                                                                                                variant="ghost"
                                                                                                className="h-6 w-6"
                                                                                                onClick={() => copyToClipboard(acc.password)}
                                                                                            >
                                                                                                <Copy className="w-3 h-3" />
                                                                                            </Button>
                                                                                        </div>
                                                                                    </div>
                                                                                    {acc.extraInfo && (
                                                                                        <div className="pt-2 border-t">
                                                                                            <span className="text-sm text-muted-foreground">Extra Info</span>
                                                                                            <p className="text-sm">{acc.extraInfo}</p>
                                                                                        </div>
                                                                                    )}
                                                                                </CardContent>
                                                                            </Card>
                                                                        ))}
                                                                    </div>
                                                                );
                                                            })}
                                                        </div>
                                                    </>
                                                )}

                                                {order.status === 'PAID' && (
                                                    <div className="p-4 bg-amber-50 border border-amber-200 rounded-lg">
                                                        <p className="text-amber-700 text-sm">
                                                            ⏳ Your order is being processed. Account credentials will be available once delivery is complete.
                                                        </p>
                                                    </div>
                                                )}

                                                {/* Refund button - only for COMPLETED orders without pending refund */}
                                                {canRequestRefund(order) && (
                                                    <>
                                                        <Separator />
                                                        <div className="flex justify-end">
                                                            <Button
                                                                variant="outline"
                                                                size="sm"
                                                                onClick={() => {
                                                                    setRefundOrder(order);
                                                                }}
                                                            >
                                                                <RotateCcw className="w-4 h-4 mr-2" />
                                                                {locale === 'vi' ? 'Yêu cầu hoàn tiền' : 'Request Refund'}
                                                            </Button>
                                                        </div>
                                                    </>
                                                )}
                                            </div>
                                        </DialogContent>
                                    </Dialog>
                                </TableCell>
                            </TableRow>
                        );
                    })}
                </TableBody>
            </Table>

            {refundOrder && (
                <RefundRequestDialog
                    order={refundOrder}
                    open={!!refundOrder}
                    onOpenChange={(open) => !open && setRefundOrder(null)}
                />
            )}
        </div>
    );
}
