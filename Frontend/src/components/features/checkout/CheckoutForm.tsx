'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { useLocale } from 'next-intl';
import { getImageAlt } from '@/lib/utils';
import { useCartStore } from '@/stores/cart.store';
import { useAuthStore } from '@/stores/auth.store';
import { usePendingDepositStore } from '@/stores/pending-deposit.store';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
// import { Checkbox } from '@/components/ui/checkbox';
import { PaymentMethodSelector } from './PaymentMethodSelector';
import { toast } from 'sonner';
import { ordersApi, CreateOrderDto } from '@/lib/api/orders.api';
import { useFormatPrice } from '@/hooks/useFormatPrice';

const texts = {
    vi: {
        title: 'Thanh toán',
        emptyTitle: 'Giỏ hàng trống',
        browseProducts: 'Xem sản phẩm',
        orderSummary: 'Tóm tắt đơn hàng',
        paymentMethod: 'Phương thức thanh toán',
        total: 'Tổng cộng',
        pay: 'Thanh toán',
        processing: 'Đang xử lý...',
        loginRequired: 'Vui lòng đăng nhập để thanh toán',
        insufficientBalance: 'Số dư ví không đủ. Vui lòng nạp thêm.',
        orderSuccess: 'Đặt hàng thành công!',
        clearCart: 'Xóa giỏ hàng',
        failedPlaceOrder: 'Đặt hàng thất bại',
    },
    en: {
        title: 'Checkout',
        emptyTitle: 'Your cart is empty',
        browseProducts: 'Browse Products',
        orderSummary: 'Order Summary',
        paymentMethod: 'Payment Method',
        total: 'Total',
        pay: 'Pay',
        processing: 'Processing...',
        loginRequired: 'Please login to checkout',
        insufficientBalance: 'Insufficient wallet balance. Please deposit more.',
        orderSuccess: 'Order placed successfully!',
        clearCart: 'Clear Cart',
        failedPlaceOrder: 'Failed to place order',
    },
};

export function CheckoutForm() {
    const router = useRouter();
    const locale = useLocale() as 'vi' | 'en';
    const { items, totalPrice, clearCart } = useCartStore();
    const { isAuthenticated, user } = useAuthStore();
    const openDepositDialog = usePendingDepositStore((s) => s.openDialog);

    const [paymentMethod, setPaymentMethod] = useState('WALLET');
    const [isProcessing, setIsProcessing] = useState(false);

    const total = totalPrice();
    const t = texts[locale] || texts.en;

    const handleCheckout = async () => {
        if (!isAuthenticated) {
            toast.error(t.loginRequired);
            router.push('/login?redirect=/checkout');
            return;
        }

        // Wallet: pre-check balance and open deposit dialog if insufficient
        if (paymentMethod === 'WALLET') {
            const walletBalance = user?.walletBalance ?? 0;
            if (walletBalance < total) {
                toast.error(t.insufficientBalance);
                openDepositDialog();
                return;
            }
        }

        setIsProcessing(true);

        try {
            const orderPoints = Math.floor(total / 1000); // 1 point per 1000 VND

            const orderData: CreateOrderDto = {
                items: items.map(item => {
                    const saneItem = {
                        productId: item.product.id,
                        productName: item.product.name,
                        productSku: item.product.sku || item.product.slug, // Fallback if sku missing
                        quantity: 1, // Store only supports single item per row for now
                        unitPrice: Number(item.product.price),
                        totalPrice: Number(item.product.price) // * quantity
                    };
                    return saneItem;
                }),
                paymentMethod: paymentMethod, // Changed from selectedMethod to paymentMethod
                subtotal: Number(total), // Changed from totalAmount to total
                discount: 0,
                total: Number(total), // Changed from totalAmount to total, and added comment
                note: 'Order via Website', // Changed from `Order via Checkout`
            };

            console.log('Submitting Order Payload:', JSON.stringify(orderData, null, 2));

            const response = await ordersApi.createOrder(orderData);

            if (response.data?.payment?.checkoutUrl) {
                // Redirect to Payment Gateway (PayOS/PayPal)
                window.location.href = response.data.payment.checkoutUrl;
            } else {
                // Wallet Payment (Instant Success)
                toast.success(t.orderSuccess);
                clearCart();
                const orderNum = response.data?.orderNumber || response.data?.order?.orderNumber || '';
                router.push(`/order-success?orderNumber=${orderNum}`);
            }
        } catch (error: any) {
            console.error('Checkout failed:', error);
            // Log full error details for debugging
            if (error.response) {
                console.error('Error Status:', error.response.status);
                console.error('Error Data:', error.response.data);

                // Handle Stale/Missing Products
                if (error.response.status === 404) {
                    toast.error('Một số sản phẩm trong giỏ hàng không còn tồn tại. Giỏ hàng đã được cập nhật.', {
                        description: 'Vui lòng chọn lại sản phẩm.',
                        duration: 5000,
                    });
                    clearCart();
                    setTimeout(() => {
                        window.location.href = '/accounts'; // Force reload/redirect to listings
                    }, 2000);
                    return;
                }

                // Insufficient wallet balance → open deposit dialog
                const msg = (error.response?.data?.message || '').toLowerCase();
                if (msg.includes('insufficient') || msg.includes('balance')) {
                    toast.error(t.insufficientBalance);
                    openDepositDialog();
                    return;
                }
            }
            toast.error(error?.response?.data?.message || t.failedPlaceOrder, {
                action: {
                    label: t.clearCart,
                    onClick: () => clearCart()
                }
            });
        } finally {
            setIsProcessing(false);
        }
    };

    const { formatPrice } = useFormatPrice();

    if (items.length === 0) {
        return (
            <div className="text-center py-10">
                <h2 className="text-xl font-semibold mb-4">{t.emptyTitle}</h2>
                <Button onClick={() => router.push('/accounts')}>{t.browseProducts}</Button>
            </div>
        )
    }

    return (
        <div className="grid gap-8 lg:grid-cols-2">
            <div className="space-y-6">
                <Card>
                    <CardHeader>
                        <CardTitle>{t.orderSummary}</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {items.map((item) => (
                            <div key={item.product.id} className="flex items-center gap-3 text-sm">
                                <div className="relative h-12 w-12 flex-shrink-0 overflow-hidden rounded-lg border border-border/50 bg-muted">
                                    <Image
                                        src={item.product.thumbnail || '/images/product-placeholder.png'}
                                        alt={getImageAlt(item.product, locale)}
                                        fill
                                        className="object-cover"
                                        sizes="48px"
                                    />
                                </div>
                                <span className="flex-1 line-clamp-2">{item.product.name}</span>
                                <span className="font-medium flex-shrink-0">{formatPrice(item.product.price)}</span>
                            </div>
                        ))}
                        <Separator />
                        <div className="flex justify-between font-bold text-lg">
                            <span>{t.total}</span>
                            <span className="text-primary">{formatPrice(total)}</span>
                        </div>
                    </CardContent>
                </Card>
            </div>

            <div className="space-y-6">
                <Card>
                    <CardHeader>
                        <CardTitle>{t.paymentMethod}</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <PaymentMethodSelector value={paymentMethod} onChange={setPaymentMethod} locale={locale} />

                        {/* Confirm Purchase - commented out for now */}
                        {/* <div className="flex items-start gap-3 rounded-lg border p-4 bg-muted/50">
                            <Checkbox
                                id="tos"
                                checked={agreed}
                                onCheckedChange={(c) => setAgreed(c as boolean)}
                            />
                            <div className="grid gap-1.5 leading-none">
                                <label
                                    htmlFor="tos"
                                    className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                                >
                                    Confirm Purchase
                                </label>
                                <p className="text-xs text-muted-foreground">
                                    I agree that these are digital goods and cannot be refunded once received.
                                </p>
                            </div>
                        </div> */}
                    </CardContent>
                    <CardFooter>
                        <Button
                            className="w-full"
                            size="lg"
                            onClick={handleCheckout}
                            disabled={isProcessing}
                        >
                            {isProcessing ? t.processing : `${t.pay} ${formatPrice(total)}`}
                        </Button>
                    </CardFooter>
                </Card>
            </div>
        </div>
    );
}
