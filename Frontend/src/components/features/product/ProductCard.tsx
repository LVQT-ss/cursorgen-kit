'use client';

import { memo, useState, useMemo } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import type { Product } from '@/types';
import { useCartStore } from '@/stores/cart.store';

interface ProductCardProps {
    product: Product;
}

export const ProductCard = memo(function ProductCard({ product }: ProductCardProps) {
    if (!product) return null;

    const isOutOfStock = product.status === 'SOLD';
    const addItem = useCartStore((state) => state.addItem);

    // Check if product has children/plans
    const hasPlans = product.children && product.children.length > 0;

    // Calculate min price from plans if exists
    const displayPrice = useMemo(() => {
        if (hasPlans && product.children) {
            const prices = product.children.map((p: any) => p.price).filter(Boolean);
            if (prices.length > 0) {
                return Math.min(...prices);
            }
        }
        return product.price;
    }, [hasPlans, product.children, product.price]);

    // Simple formatter
    const formatPrice = (price: number) =>
        new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);

    const PLACEHOLDER_IMAGE = '/images/product-placeholder.png';
    const [imgSrc, setImgSrc] = useState(
        product.thumbnail || product.image || product.images?.[0] || PLACEHOLDER_IMAGE
    );

    return (
        <Card className="group overflow-hidden transition-all hover:shadow-lg">
            <Link href={`/accounts/${product.slug}`}>
                <div className="relative aspect-video overflow-hidden bg-muted">
                    <Image
                        src={imgSrc || PLACEHOLDER_IMAGE}
                        alt={product?.name || 'Product Image'}
                        fill
                        className="object-cover transition-transform group-hover:scale-105"
                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                        onError={() => setImgSrc(PLACEHOLDER_IMAGE)}
                    />
                    {product.originalPrice && product.originalPrice > displayPrice && (
                        <Badge className="absolute left-2 top-2 bg-red-500 hover:bg-red-600">
                            -{Math.round((1 - displayPrice / product.originalPrice) * 100)}%
                        </Badge>
                    )}
                    {hasPlans && (
                        <Badge className="absolute right-2 top-2 bg-purple-500 hover:bg-purple-600">
                            {product.children!.length} gói
                        </Badge>
                    )}
                    {isOutOfStock && (
                        <div className="absolute inset-0 flex items-center justify-center bg-black/50">
                            <Badge variant="destructive" className="text-lg px-4 py-1">SOLD OUT</Badge>
                        </div>
                    )}
                </div>
            </Link>

            <CardContent className="p-4">
                <Link href={`/accounts/${product.slug}`}>
                    <h3 className="line-clamp-2 min-h-[3rem] font-semibold hover:text-primary transition-colors">
                        {product.name}
                    </h3>
                </Link>

                <div className="mt-2 flex items-center gap-2">
                    <span className="text-lg font-bold text-primary">
                        {hasPlans ? `Từ ${formatPrice(displayPrice)}` : formatPrice(displayPrice)}
                    </span>
                    {product.originalPrice && !hasPlans && (
                        <span className="text-sm text-muted-foreground line-through">
                            {formatPrice(product.originalPrice)}
                        </span>
                    )}
                </div>
            </CardContent>

            <CardFooter className="p-4 pt-0">
                {hasPlans ? (
                    <Link href={`/accounts/${product.slug}`} className="w-full">
                        <Button className="w-full font-semibold" variant="outline">
                            Xem chi tiết
                        </Button>
                    </Link>
                ) : (
                    <Button
                        className="w-full font-semibold"
                        disabled={isOutOfStock}
                        variant={isOutOfStock ? 'secondary' : 'default'}
                        onClick={() => addItem(product)}
                    >
                        {isOutOfStock ? 'Hết hàng' : 'Thêm vào giỏ'}
                    </Button>
                )}
            </CardFooter>
        </Card>
    );
});
