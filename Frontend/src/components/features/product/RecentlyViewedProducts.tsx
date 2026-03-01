'use client';

import { memo } from 'react';
import { useLocale } from 'next-intl';
import { Clock } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { ProductCard } from './ProductCard';
import { useRecentlyViewed } from '@/hooks/useRecentlyViewed';

const texts = {
    vi: { title: 'Sản phẩm đã xem' },
    en: { title: 'Recently Viewed' },
};

interface RecentlyViewedProductsProps {
    excludeId?: string;
    limit?: number;
}

function RecentlyViewedSkeleton() {
    return (
        <div className="flex gap-3 overflow-hidden">
            {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="flex-shrink-0 w-[45vw] sm:w-[35vw] md:w-[220px]">
                    <div className="bg-card rounded-sm overflow-hidden border border-border/50">
                        <Skeleton className="aspect-video" />
                        <div className="p-2 space-y-2">
                            <Skeleton className="h-8 w-full" />
                            <Skeleton className="h-4 w-2/3" />
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );
}

export const RecentlyViewedProducts = memo(function RecentlyViewedProducts({
    excludeId,
    limit = 10,
}: RecentlyViewedProductsProps) {
    const locale = useLocale() as 'vi' | 'en';
    const t = texts[locale] || texts.en;
    const { data: products, isLoading } = useRecentlyViewed(limit, excludeId);

    // Don't render if no products and not loading
    if (!isLoading && products.length === 0) return null;

    return (
        <section className="py-6 sm:py-8">
            {/* Section Header */}
            <div className="flex items-center gap-2 mb-4 sm:mb-5">
                <Clock className="w-5 h-5 text-muted-foreground" />
                <h2 className="text-lg sm:text-xl font-bold tracking-tight">
                    {t.title}
                </h2>
            </div>

            {/* Loading */}
            {isLoading && <RecentlyViewedSkeleton />}

            {/* Products */}
            {!isLoading && products.length > 0 && (
                <>
                    {/* Mobile: Horizontal scroll */}
                    <div className="flex gap-2 sm:gap-3 overflow-x-auto pb-2 scrollbar-hide snap-x snap-mandatory md:hidden">
                        {products.map((product) => (
                            <div
                                key={product.id}
                                className="flex-shrink-0 w-[45vw] sm:w-[35vw] snap-start"
                            >
                                <ProductCard product={product as any} />
                            </div>
                        ))}
                    </div>

                    {/* Desktop: Grid */}
                    <div className="hidden md:grid md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-2 sm:gap-3">
                        {products.map((product) => (
                            <ProductCard key={product.id} product={product as any} />
                        ))}
                    </div>
                </>
            )}
        </section>
    );
});
