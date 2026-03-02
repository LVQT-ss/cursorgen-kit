'use client';

import { useEffect, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { CheckCircle, Package, ArrowRight, Home, ShoppingBag, Copy } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { ordersApi } from '@/lib/api/orders.api';
import { useFormatPrice } from '@/hooks/useFormatPrice';
import { toast } from 'sonner';
import type { Order } from '@/types';

export default function OrderSuccessPage() {
    const searchParams = useSearchParams();
    const router = useRouter();
    const orderNumber = searchParams.get('orderNumber') || searchParams.get('order');

    const [order, setOrder] = useState<Order | null>(null);
    const [loading, setLoading] = useState(true);
    const { formatPrice: formatCurrency } = useFormatPrice();

    useEffect(() => {
        if (orderNumber) {
            fetchOrder(orderNumber);
        } else {
            setLoading(false);
        }
    }, [orderNumber]);

    const fetchOrder = async (num: string) => {
        try {
            const response = await ordersApi.getOrder(num);
            const data = (response as any).data || response;
            setOrder(data);
        } catch (error) {
            console.error('Failed to fetch order:', error);
            toast.error('Could not load order details');
        } finally {
            setLoading(false);
        }
    };

    const copyToClipboard = (text: string) => {
        navigator.clipboard.writeText(text);
        toast.success('Copied to clipboard!');
    };

    if (loading) {
        return (
            <div className="container max-w-2xl py-20 text-center">
                <div className="animate-pulse">
                    <div className="h-16 w-16 mx-auto bg-muted rounded-full mb-4" />
                    <div className="h-6 w-48 mx-auto bg-muted rounded mb-2" />
                    <div className="h-4 w-64 mx-auto bg-muted rounded" />
                </div>
            </div>
        );
    }

    return (
        <div className="container max-w-2xl py-10">
            {/* Success Header */}
            <div className="text-center mb-8">
                <div className="mx-auto w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
                    <CheckCircle className="w-10 h-10 text-green-600" />
                </div>
                <h1 className="text-3xl font-bold text-green-600 mb-2">
                    Order Successful!
                </h1>
                <p className="text-muted-foreground">
                    Thank you for your purchase. Your order has been confirmed.
                </p>
            </div>

            {order ? (
                <div className="space-y-6">
                    {/* Order Info Card */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Package className="w-5 h-5" />
                                Order #{order.orderNumber}
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="grid grid-cols-2 gap-4 text-sm">
                                <div>
                                    <span className="text-muted-foreground">Status</span>
                                    <p className="font-semibold text-green-600">{order.status}</p>
                                </div>
                                <div>
                                    <span className="text-muted-foreground">Date</span>
                                    <p className="font-semibold">
                                        {new Date(order.createdAt).toLocaleDateString('vi-VN')}
                                    </p>
                                </div>
                                <div>
                                    <span className="text-muted-foreground">Payment</span>
                                    <p className="font-semibold">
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

                            {/* Order Items */}
                            <div className="space-y-3">
                                <h3 className="font-semibold">Items Purchased</h3>
                                {order.items?.map((item) => (
                                    <div key={item.id} className="flex justify-between items-center p-3 bg-muted/50 rounded-lg">
                                        <div>
                                            <p className="font-medium">{item.productName}</p>
                                            <p className="text-sm text-muted-foreground">SKU: {item.productSku}</p>
                                        </div>
                                        <p className="font-semibold">{formatCurrency(Number(item.totalPrice))}</p>
                                    </div>
                                ))}
                            </div>

                            {/* Account Credentials (if delivered) */}
                            {order.status === 'COMPLETED' && order.items?.some(item => (item as any).account) && (
                                <>
                                    <Separator />
                                    <div className="space-y-3">
                                        <h3 className="font-semibold text-green-600">🔐 Account Credentials</h3>
                                        {order.items?.map((item) => {
                                            const account = (item as any).account;
                                            if (!account) return null;
                                            return (
                                                <Card key={item.id} className="bg-green-50 border-green-200">
                                                    <CardContent className="pt-4 space-y-2">
                                                        <div className="flex justify-between items-center">
                                                            <span className="text-sm text-muted-foreground">Username</span>
                                                            <div className="flex items-center gap-2">
                                                                <code className="bg-white px-2 py-1 rounded text-sm">
                                                                    {account.username}
                                                                </code>
                                                                <Button
                                                                    size="icon"
                                                                    variant="ghost"
                                                                    className="h-6 w-6"
                                                                    onClick={() => copyToClipboard(account.username)}
                                                                >
                                                                    <Copy className="w-3 h-3" />
                                                                </Button>
                                                            </div>
                                                        </div>
                                                        <div className="flex justify-between items-center">
                                                            <span className="text-sm text-muted-foreground">Password</span>
                                                            <div className="flex items-center gap-2">
                                                                <code className="bg-white px-2 py-1 rounded text-sm">
                                                                    {account.password}
                                                                </code>
                                                                <Button
                                                                    size="icon"
                                                                    variant="ghost"
                                                                    className="h-6 w-6"
                                                                    onClick={() => copyToClipboard(account.password)}
                                                                >
                                                                    <Copy className="w-3 h-3" />
                                                                </Button>
                                                            </div>
                                                        </div>
                                                        {account.extraInfo && (
                                                            <div className="pt-2 border-t">
                                                                <span className="text-sm text-muted-foreground">Extra Info</span>
                                                                <p className="text-sm">{account.extraInfo}</p>
                                                            </div>
                                                        )}
                                                    </CardContent>
                                                </Card>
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
                        </CardContent>
                    </Card>

                    {/* Action Buttons */}
                    <div className="flex flex-col sm:flex-row gap-4">
                        <Button asChild className="flex-1">
                            <Link href="/orders">
                                <ShoppingBag className="w-4 h-4 mr-2" />
                                View All Orders
                            </Link>
                        </Button>
                        <Button asChild variant="outline" className="flex-1">
                            <Link href="/accounts">
                                Continue Shopping
                                <ArrowRight className="w-4 h-4 ml-2" />
                            </Link>
                        </Button>
                    </div>
                </div>
            ) : (
                <Card className="text-center py-10">
                    <CardContent>
                        <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-4" />
                        <h2 className="text-xl font-semibold mb-2">Payment Received!</h2>
                        <p className="text-muted-foreground mb-6">
                            Your order has been placed successfully.
                        </p>
                        <div className="flex flex-col sm:flex-row gap-4 justify-center">
                            <Button asChild>
                                <Link href="/orders">View My Orders</Link>
                            </Button>
                            <Button asChild variant="outline">
                                <Link href="/">
                                    <Home className="w-4 h-4 mr-2" />
                                    Back to Home
                                </Link>
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            )}
        </div>
    );
}
