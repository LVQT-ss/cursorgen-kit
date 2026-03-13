'use client';

import Link from 'next/link';
import { ShoppingCart, Trash2 } from 'lucide-react';
import { useCartStore } from '@/stores/cart.store';
import { useLocale } from 'next-intl';
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
    SheetDescription,
    SheetFooter
} from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { CartItem } from './CartItem';
import { useFormatPrice } from '@/hooks/useFormatPrice';

const texts = {
    vi: {
        cart: 'Giỏ hàng',
        items: 'sản phẩm',
        empty: 'Giỏ hàng trống',
        emptyDesc: 'Hãy thêm sản phẩm vào giỏ hàng.',
        continueShopping: 'Tiếp tục mua sắm',
        clearAll: 'Xóa tất cả',
        total: 'Tổng cộng',
        checkout: 'Thanh toán',
    },
    en: {
        cart: 'Shopping Cart',
        items: 'items',
        empty: 'Your cart is empty',
        emptyDesc: 'Browse our products and add them to your cart.',
        continueShopping: 'Continue Shopping',
        clearAll: 'Clear all',
        total: 'Total',
        checkout: 'Proceed to Checkout',
    }
};

export function CartDrawer() {
    const { items, totalPrice, isCartOpen, openCart, closeCart, clearCart } = useCartStore();
    const locale = useLocale() as 'vi' | 'en';
    const t = texts[locale] || texts.en;
    const itemCount = items.length;

    const { formatPrice } = useFormatPrice();

    return (
        <Sheet open={isCartOpen} onOpenChange={(open) => open ? openCart() : closeCart()}>
            {/* Cart trigger — always visible (header is now the only cart entry point) */}
            <Button
                variant="ghost"
                size="icon"
                className="relative flex"
                onClick={openCart}
            >
                <ShoppingCart className="h-5 w-5" />
                <span className="sr-only">{t.cart}</span>
                {itemCount > 0 && (
                    <span className="absolute -right-1 -top-1 h-4 w-4 rounded-full bg-primary text-[10px] font-bold text-primary-foreground flex items-center justify-center">
                        {itemCount}
                    </span>
                )}
            </Button>

            <SheetContent className="flex w-full flex-col sm:max-w-md">
                <SheetHeader>
                    <div className="flex items-center justify-between">
                        <div>
                            <SheetTitle>{t.cart} ({itemCount})</SheetTitle>
                            <SheetDescription>{itemCount} {t.items}</SheetDescription>
                        </div>
                        {itemCount > 0 && (
                            <Button
                                variant="ghost"
                                size="sm"
                                className="text-xs text-muted-foreground hover:text-destructive gap-1 h-7 px-2"
                                onClick={clearCart}
                            >
                                <Trash2 className="w-3 h-3" />
                                {t.clearAll}
                            </Button>
                        )}
                    </div>
                </SheetHeader>

                {itemCount === 0 ? (
                    <div className="flex flex-1 flex-col items-center justify-center space-y-4 text-center">
                        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-muted">
                            <ShoppingCart className="h-10 w-10 text-muted-foreground" />
                        </div>
                        <div className="space-y-1">
                            <h3 className="font-semibold">{t.empty}</h3>
                            <p className="text-sm text-muted-foreground">{t.emptyDesc}</p>
                        </div>
                        <Button variant="outline" className="mt-4" onClick={closeCart}>
                            {t.continueShopping}
                        </Button>
                    </div>
                ) : (
                    <>
                        {/* Scrollable Items */}
                        <div className="flex-1 overflow-y-auto -mx-4 px-4">
                            <div className="divide-y">
                                {items.map((item) => (
                                    <CartItem key={item.product.id} item={item} />
                                ))}
                            </div>
                        </div>

                        {/* Footer */}
                        <SheetFooter className="flex-col gap-3">
                            <Separator />
                            <div className="flex items-center justify-between">
                                <span className="text-sm text-muted-foreground">{t.total}</span>
                                <span className="text-lg font-bold text-primary">
                                    {formatPrice(totalPrice())}
                                </span>
                            </div>
                            <Link href="/checkout" onClick={closeCart} className="w-full">
                                <Button className="w-full gap-2" size="lg">
                                    <ShoppingCart className="w-4 h-4" />
                                    {t.checkout}
                                </Button>
                            </Link>
                        </SheetFooter>
                    </>
                )}
            </SheetContent>
        </Sheet>
    );
}
