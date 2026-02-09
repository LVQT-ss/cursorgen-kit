'use client';

import { ProductCard } from './ProductCard';
import { Skeleton } from '@/components/ui/skeleton';
import type { Product } from '@/types';

interface ProductGridProps {
    products: Product[];
    isLoading?: boolean;
}

export function ProductGridSkeleton({ count = 10 }: { count?: number }) {
    return (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-2 sm:gap-3">
            {Array.from({ length: count }).map((_, i) => (
                <div key={i} className="bg-card rounded-sm overflow-hidden border border-border/50">
                    <Skeleton className="aspect-square" />
                    <div className="p-2 space-y-2">
                        <Skeleton className="h-8 w-full" />
                        <Skeleton className="h-4 w-2/3" />
                        <Skeleton className="h-3 w-1/3" />
                    </div>
                </div>
            ))}
        </div>
    );
}

export function ProductGrid({ products, isLoading }: ProductGridProps) {
    if (isLoading) {
        return <ProductGridSkeleton />;
    }

    if (products.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center py-20 text-center">
                <p className="text-muted-foreground text-lg">Không tìm thấy sản phẩm nào.</p>
            </div>
        );
    }

    return (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-2 sm:gap-3">
            {Array.isArray(products) && products.map((product) => (
                <ProductCard key={product.id} product={product} />
            ))}
        </div>
    );
}
