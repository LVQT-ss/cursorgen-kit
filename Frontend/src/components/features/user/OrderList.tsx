'use client';

import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Separator } from '@/components/ui/separator';
import { Copy, Package, Clock, CheckCircle, XCircle, Loader2, RotateCcw, ChevronRight } from 'lucide-react';
import type { Order } from '@/types';
import { toast } from 'sonner';
import { useFormatPrice } from '@/hooks/useFormatPrice';
import { useLocale } from 'next-intl';
import { RefundRequestDialog } from './RefundRequestDialog';

interface OrderListProps {
    orders: Order[];
}

const STATUS_CONFIG: Record<string, { label: string; labelVi: string; color: string; bgClass: string; icon: React.ReactNode }> = {
    PENDING: { label: 'Pending', labelVi: 'Chờ xử lý', color: 'bg-yellow-500', bgClass: 'bg-yellow-50 text-yellow-700 border-yellow-200 dark:bg-yellow-950/30 dark:text-yellow-400 dark:border-yellow-800', icon: <Clock className="w-3 h-3" /> },
    PAID: { label: 'Paid', labelVi: 'Đã thanh toán', color: 'bg-blue-500', bgClass: 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/30 dark:text-blue-400 dark:border-blue-800', icon: <CheckCircle className="w-3 h-3" /> },
    PROCESSING: { label: 'Processing', labelVi: 'Đang xử lý', color: 'bg-purple-500', bgClass: 'bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-950/30 dark:text-purple-400 dark:border-purple-800', icon: <Loader2 className="w-3 h-3 animate-spin" /> },
    COMPLETED: { label: 'Completed', labelVi: 'Hoàn thành', color: 'bg-green-500', bgClass: 'bg-green-50 text-green-700 border-green-200 dark:bg-green-950/30 dark:text-green-400 dark:border-green-800', icon: <CheckCircle className="w-3 h-3" /> },
    CANCELLED: { label: 'Cancelled', labelVi: 'Đã hủy', color: 'bg-red-500', bgClass: 'bg-red-50 text-red-700 border-red-200 dark:bg-red-950/30 dark:text-red-400 dark:border-red-800', icon: <XCircle className="w-3 h-3" /> },
    REFUNDED: { label: 'Refunded', labelVi: 'Đã hoàn', color: 'bg-gray-500', bgClass: 'bg-gray-50 text-gray-700 border-gray-200 dark:bg-gray-950/30 dark:text-gray-400 dark:border-gray-800', icon: <XCircle className="w-3 h-3" /> },
};

export function OrderList({ orders }: OrderListProps) {
    const [refundOrder, setRefundOrder] = useState<Order | null>(null);
    const { formatPrice: formatCurrency } = useFormatPrice();
    const locale = useLocale();
    const isVi = locale === 'vi';

    const canRequestRefund = (order: Order) => {
        if (order.status !== 'COMPLETED') return false;
        if (order.refundReports?.some((r) => r.status === 'PENDING')) return false;
        if (order.refundReports?.some((r) => r.status === 'COMPLETED')) return false;
        return !!order.payments?.find((p) => p.status === 'SUCCESS');
    };

    const copyToClipboard = (text: string) => {
        navigator.clipboard.writeText(text);
        toast.success(isVi ? 'Đã sao chép!' : 'Copied!');
    };

    const getStatus = (status: string) => STATUS_CONFIG[status] || STATUS_CONFIG.PENDING;

    const fmtDate = (d: string) => new Date(d).toLocaleDateString(isVi ? 'vi-VN' : 'en-US', { day: '2-digit', month: '2-digit', year: 'numeric' });
    const fmtDateShort = (d: string) => new Date(d).toLocaleDateString(isVi ? 'vi-VN' : 'en-US', { day: '2-digit', month: '2-digit' });

    if (orders.length === 0) {
        return (
            <div className="text-center py-12 border rounded-lg">
                <Package className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-medium mb-2">{isVi ? 'Chưa có đơn hàng' : 'No orders yet'}</h3>
                <p className="text-muted-foreground">{isVi ? 'Lịch sử đơn hàng sẽ hiển thị ở đây.' : 'Your order history will appear here.'}</p>
            </div>
        );
    }

    return (
        <>
            <div className="space-y-3">
                {orders.map((order) => {
                    const sc = getStatus(order.status);
                    const hasCredentials = order.status === 'COMPLETED' && order.items?.some(item => item.deliveredData && (item.deliveredData as any[]).length > 0);

                    return (
                        <Dialog key={order.id}>
                            <DialogTrigger asChild>
                                <button className="w-full text-left group">
                                    <div className="border rounded-xl p-4 hover:border-primary/40 hover:shadow-sm transition-all active:bg-muted/50 cursor-pointer">
                                        {/* Row 1: Product name + Status badge */}
                                        <div className="flex items-start justify-between gap-3 mb-2">
                                            <p className="font-medium text-sm truncate flex-1">
                                                {order.items[0]?.productName || (isVi ? 'Đơn hàng' : 'Order')}
                                                {order.items.length > 1 && (
                                                    <span className="text-muted-foreground font-normal"> +{order.items.length - 1}</span>
                                                )}
                                            </p>
                                            <Badge variant="outline" className={`text-[10px] px-1.5 py-0 h-5 shrink-0 border ${sc.bgClass}`}>
                                                <span className="flex items-center gap-1">
                                                    {sc.icon}
                                                    {isVi ? sc.labelVi : sc.label}
                                                </span>
                                            </Badge>
                                        </div>

                                        {/* Row 2: Order # + Date + Price + Arrow */}
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                                <span className="font-mono">#{order.orderNumber}</span>
                                                <span>·</span>
                                                <span className="hidden sm:inline">{fmtDate(order.createdAt)}</span>
                                                <span className="sm:hidden">{fmtDateShort(order.createdAt)}</span>
                                            </div>
                                            <div className="flex items-center gap-1">
                                                <span className="font-semibold text-sm text-primary">
                                                    {formatCurrency(Number(order.total))}
                                                </span>
                                                <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
                                            </div>
                                        </div>

                                        {/* Row 3: Credential hint */}
                                        {hasCredentials && (
                                            <div className="mt-2 pt-2 border-t">
                                                <p className="text-[10px] font-medium text-green-600 dark:text-green-400">
                                                    🔐 {isVi ? 'Bấm để xem thông tin tài khoản' : 'Tap to view credentials'}
                                                </p>
                                            </div>
                                        )}
                                    </div>
                                </button>
                            </DialogTrigger>

                            {/* ===== Detail Dialog ===== */}
                            <DialogContent className="sm:max-w-md max-h-[90vh] overflow-y-auto">
                                <DialogHeader>
                                    <DialogTitle className="flex items-center gap-2 text-base">
                                        <Package className="w-4 h-4 shrink-0" />
                                        <span className="truncate">{isVi ? 'Đơn hàng' : 'Order'} #{order.orderNumber}</span>
                                    </DialogTitle>
                                </DialogHeader>

                                <div className="space-y-4">
                                    {/* Info grid */}
                                    <div className="grid grid-cols-2 gap-3 text-sm">
                                        <div>
                                            <span className="text-muted-foreground text-xs">{isVi ? 'Trạng thái' : 'Status'}</span>
                                            <div className="mt-1">
                                                <Badge className={sc.color}>
                                                    <span className="flex items-center gap-1">{sc.icon} {isVi ? sc.labelVi : sc.label}</span>
                                                </Badge>
                                            </div>
                                        </div>
                                        <div>
                                            <span className="text-muted-foreground text-xs">{isVi ? 'Ngày đặt' : 'Date'}</span>
                                            <p className="font-medium">{fmtDate(order.createdAt)}</p>
                                        </div>
                                        <div>
                                            <span className="text-muted-foreground text-xs">{isVi ? 'Thanh toán' : 'Payment'}</span>
                                            <p className="font-medium">{order.payments?.[0]?.method || 'Wallet'}</p>
                                        </div>
                                        <div>
                                            <span className="text-muted-foreground text-xs">{isVi ? 'Tổng tiền' : 'Total'}</span>
                                            <p className="font-bold text-primary">{formatCurrency(Number(order.total))}</p>
                                        </div>
                                    </div>

                                    <Separator />

                                    {/* Items */}
                                    <div className="space-y-2">
                                        <h4 className="font-semibold text-sm">{isVi ? 'Sản phẩm' : 'Items'}</h4>
                                        {order.items?.map((item) => (
                                            <div key={item.id} className="flex justify-between items-center p-3 bg-muted/50 rounded-lg gap-3">
                                                <p className="font-medium text-sm truncate flex-1">{item.productName}</p>
                                                <p className="font-semibold text-sm shrink-0">{formatCurrency(Number(item.totalPrice || item.price))}</p>
                                            </div>
                                        ))}
                                    </div>

                                    {/* Credentials */}
                                    {hasCredentials && (
                                        <>
                                            <Separator />
                                            <div className="space-y-3">
                                                <h4 className="font-semibold text-green-600 text-sm">🔐 {isVi ? 'Thông tin tài khoản' : 'Account Credentials'}</h4>
                                                {order.items?.map((item) => {
                                                    const accounts = item.deliveredData as any[] || [];
                                                    if (accounts.length === 0) return null;
                                                    return (
                                                        <div key={item.id} className="space-y-2">
                                                            <p className="text-xs font-medium text-muted-foreground">
                                                                {item.productName} ({accounts.length})
                                                            </p>
                                                            {accounts.map((acc, idx) => (
                                                                <Card key={idx} className="bg-green-50 border-green-200 dark:bg-green-950/20 dark:border-green-800">
                                                                    <CardContent className="pt-4 space-y-2">
                                                                        {[
                                                                            { label: 'Username', value: acc.username },
                                                                            { label: 'Password', value: acc.password },
                                                                        ].map((field) => (
                                                                            <div key={field.label} className="flex justify-between items-center gap-2">
                                                                                <span className="text-xs text-muted-foreground shrink-0">{field.label}</span>
                                                                                <div className="flex items-center gap-1 min-w-0">
                                                                                    <code className="bg-white dark:bg-gray-800 px-2 py-0.5 rounded text-xs truncate max-w-[160px]">{field.value}</code>
                                                                                    <Button size="icon" variant="ghost" className="h-6 w-6 shrink-0" onClick={() => copyToClipboard(field.value)}>
                                                                                        <Copy className="w-3 h-3" />
                                                                                    </Button>
                                                                                </div>
                                                                            </div>
                                                                        ))}
                                                                        {acc.extraInfo && (
                                                                            <div className="pt-2 border-t">
                                                                                <span className="text-xs text-muted-foreground">Extra</span>
                                                                                <p className="text-xs">{acc.extraInfo}</p>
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

                                    {/* Processing notice */}
                                    {order.status === 'PAID' && (
                                        <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg dark:bg-amber-950/20 dark:border-amber-800">
                                            <p className="text-amber-700 dark:text-amber-400 text-xs">
                                                ⏳ {isVi
                                                    ? 'Đơn hàng đang được xử lý. Thông tin sẽ có sau khi giao hàng.'
                                                    : 'Order is being processed. Credentials available after delivery.'}
                                            </p>
                                        </div>
                                    )}

                                    {/* Refund */}
                                    {canRequestRefund(order) && (
                                        <>
                                            <Separator />
                                            <div className="flex justify-end">
                                                <Button variant="outline" size="sm" onClick={() => setRefundOrder(order)}>
                                                    <RotateCcw className="w-4 h-4 mr-2" />
                                                    {isVi ? 'Yêu cầu hoàn tiền' : 'Request Refund'}
                                                </Button>
                                            </div>
                                        </>
                                    )}
                                </div>
                            </DialogContent>
                        </Dialog>
                    );
                })}
            </div>

            {refundOrder && (
                <RefundRequestDialog
                    order={refundOrder}
                    open={!!refundOrder}
                    onOpenChange={(open) => !open && setRefundOrder(null)}
                />
            )}
        </>
    );
}
