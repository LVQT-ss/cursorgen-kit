'use client';

import Image from 'next/image';
import { X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useCartStore, CartItem as CartItemType } from '@/stores/cart.store';

interface Props {
    item: CartItemType;
}

export function CartItem({ item }: Props) {
    const removeItem = useCartStore((state) => state.removeItem);

    const formatPrice = (price: number) =>
        new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);

    return (
        <div className="flex gap-4 py-3">
            <div className="relative h-16 w-16 overflow-hidden rounded-md border bg-muted">
                <Image
                    src={item.product.thumbnail || '/images/product-placeholder.png'}
                    alt={item.product.name}
                    fill
                    className="object-cover"
                />
            </div>
            <div className="flex flex-1 flex-col justify-between">
                <div className="grid gap-1">
                    <h4 className="text-sm font-medium line-clamp-1">{item.product.name}</h4>
                    <p className="text-sm text-muted-foreground line-clamp-1">
                        {item.product.category?.name || 'Game Account'}
                    </p>
                </div>
                <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-primary">
                        {formatPrice(item.product.price)}
                    </span>
                    <Button
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6 text-muted-foreground hover:text-destructive"
                        onClick={() => removeItem(item.product.id)}
                    >
                        <X className="h-4 w-4" />
                        <span className="sr-only">Remove</span>
                    </Button>
                </div>
            </div>
        </div>
    );
}
