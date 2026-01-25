'use client';

import Link from 'next/link';
import { ShoppingCart } from 'lucide-react';
import { useCartStore } from '@/stores/cart.store';
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
    SheetDescription
} from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { CartItem } from './CartItem';
import { CartSummary } from './CartSummary';

export function CartDrawer() {
    const { items, totalPrice } = useCartStore();
    const itemCount = items.length;

    return (
        <Sheet>
            <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="relative">
                    <ShoppingCart className="h-5 w-5" />
                    <span className="sr-only">Cart</span>
                    {itemCount > 0 && (
                        <span className="absolute -right-1 -top-1 h-4 w-4 rounded-full bg-primary text-[10px] font-bold text-primary-foreground flex items-center justify-center">
                            {itemCount}
                        </span>
                    )}
                </Button>
            </SheetTrigger>
            <SheetContent className="flex w-full flex-col sm:max-w-md">
                <SheetHeader>
                    <SheetTitle>Shopping Cart ({itemCount})</SheetTitle>
                    <SheetDescription>Verify your items before checkout.</SheetDescription>
                </SheetHeader>

                {itemCount === 0 ? (
                    <div className="flex flex-1 flex-col items-center justify-center space-y-4 text-center">
                        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-muted">
                            <ShoppingCart className="h-10 w-10 text-muted-foreground" />
                        </div>
                        <div className="space-y-1">
                            <h3 className="font-semibold">Your cart is empty</h3>
                            <p className="text-sm text-muted-foreground">
                                Browse our products and add them to your cart.
                            </p>
                        </div>
                        <SheetTrigger asChild>
                            <Button variant="outline" className="mt-4">
                                Continue Shopping
                            </Button>
                        </SheetTrigger>
                    </div>
                ) : (
                    <>
                        <ScrollArea className="flex-1 -mx-6 px-6 my-4">
                            <div className="divide-y">
                                {items.map((item) => (
                                    <CartItem key={item.product.id} item={item} />
                                ))}
                            </div>
                        </ScrollArea>

                        <div className="space-y-4 pt-4">
                            <Separator />
                            <CartSummary total={totalPrice()} />
                            <SheetTrigger asChild>
                                <Link href="/checkout">
                                    <Button className="w-full" size="lg">
                                        Proceed to Checkout
                                    </Button>
                                </Link>
                            </SheetTrigger>
                        </div>
                    </>
                )}
            </SheetContent>
        </Sheet>
    );
}
