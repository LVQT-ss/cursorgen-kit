'use client';

import Image from 'next/image';
import { Trash2 } from 'lucide-react';
import { useLocale } from 'next-intl';
import { useCartStore, CartItem as CartItemType } from '@/stores/cart.store';
import { useFormatPrice } from '@/hooks/useFormatPrice';
import { getImageAlt } from '@/lib/utils';

interface Props {
    item: CartItemType;
}

export function CartItem({ item }: Props) {
    const locale = useLocale() as 'vi' | 'en';
    const removeItem = useCartStore((state) => state.removeItem);
    const { formatPrice } = useFormatPrice();

    return (
        <div className="flex gap-3 py-3 group">
            {/* Product Image */}
            <div className="relative h-[60px] w-[60px] flex-shrink-0 overflow-hidden rounded-lg border border-border/50 bg-muted">
                <Image
                    src={item.product.thumbnail || '/images/product-placeholder.png'}
                    alt={getImageAlt(item.product, locale)}
                    fill
                    className="object-cover"
                    sizes="60px"
                />
            </div>

            {/* Info */}
            <div className="flex flex-1 flex-col justify-between min-w-0">
                <div>
                    <h4 className="text-sm font-medium line-clamp-1 leading-tight">
                        {item.product.name || 'Unnamed Product'}
                    </h4>
                    <p className="text-[11px] text-muted-foreground mt-0.5 line-clamp-1">
                        {item.product.category?.name || item.product.category?.nameEn || 'Game Account'}
                    </p>
                </div>
                <div className="flex items-center justify-between mt-1">
                    <span className="text-sm font-bold text-primary">
                        {formatPrice(item.product.price)}
                    </span>
                    <button
                        onClick={() => removeItem(item.product.id)}
                        className="text-muted-foreground/50 hover:text-destructive transition-colors p-0.5"
                        aria-label="Remove item"
                    >
                        <Trash2 className="w-3.5 h-3.5" />
                    </button>
                </div>
            </div>
        </div>
    );
}
