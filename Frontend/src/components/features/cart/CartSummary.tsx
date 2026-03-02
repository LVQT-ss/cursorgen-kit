'use client';

import { useFormatPrice } from '@/hooks/useFormatPrice';

interface Props {
    total: number;
}

export function CartSummary({ total }: Props) {
    const { formatPrice } = useFormatPrice();

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Subtotal</span>
                <span>{formatPrice(total)}</span>
            </div>
            <div className="flex items-center justify-between font-bold text-lg">
                <span>Total</span>
                <span className="text-primary">{formatPrice(total)}</span>
            </div>
        </div>
    );
}
