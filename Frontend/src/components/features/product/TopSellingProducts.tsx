'use client';

import { memo } from 'react';
import Link from 'next/link';
import { useLocale } from 'next-intl';
import { Flame, ChevronRight } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { ProductCard } from './ProductCard';
import { useTopProducts } from '@/hooks/useTopProducts';

const texts = {
    vi: {
        viewAll: 'Xem tất cả',
        topSelling: 'Bán chạy nhất',
    },
    en: {
        viewAll: 'View All',
        topSelling: 'Best Sellers',
    },
};

interface TopSellingProductsProps {
    domainCode: string | null;
    categorySlug?: string;
    title?: string;
    viewAllHref?: string;
    limit?: number;
}

function TopSellingProductsSkeleton({ count = 5 }: { count?: number }) {
    return (
        <>
            {/* Mobile: horizontal scroll skeleton */}
            <div className="flex gap-3 overflow-hidden md:hidden">
                {Array.from({ length: 3 }).map((_, i) => (
                    <div key={i} className="flex-shrink-0 w-[45vw] sm:w-[35vw]">
                        <div className="bg-card rounded-sm overflow-hidden border border-border/50">
                            <Skeleton className="aspect-video" />
                            <div className="p-2 space-y-2">
                                <Skeleton className="h-8 w-full" />
                                <Skeleton className="h-4 w-2/3" />
                                <Skeleton className="h-3 w-1/3" />
                            </div>
                        </div>
                    </div>
                ))}
            </div>
            {/* Desktop: grid skeleton */}
            <div className="hidden md:grid md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-2 sm:gap-3">
                {Array.from({ length: count }).map((_, i) => (
                    <div key={i} className="bg-card rounded-sm overflow-hidden border border-border/50">
                        <Skeleton className="aspect-video" />
                        <div className="p-2 space-y-2">
                            <Skeleton className="h-8 w-full" />
                            <Skeleton className="h-4 w-2/3" />
                            <Skeleton className="h-3 w-1/3" />
                        </div>
                    </div>
                ))}
            </div>
        </>
    );
}

export const TopSellingProducts = memo(function TopSellingProducts({
    domainCode,
    categorySlug,
    title,
    viewAllHref,
    limit = 10,
}: TopSellingProductsProps) {
    const locale = useLocale() as 'vi' | 'en';
    const t = texts[locale] || texts.en;
    const { data: products, isLoading } = useTopProducts(domainCode, limit, categorySlug);

    // Don't render section if no products and not loading
    if (!isLoading && products.length === 0) return null;

    const sectionTitle = title || t.topSelling;

    return (
        <section className="py-6 sm:py-8">
            {/* Section Header */}
            <div className="flex items-center justify-between mb-4 sm:mb-5">
                <div className="flex items-center gap-2">
                    <Flame className="w-5 h-5 text-orange-500" />
                    <h2 className="text-lg sm:text-xl font-bold font-heading tracking-tight">
                        {sectionTitle}
                    </h2>
                </div>
                {viewAllHref && (
                    <Link
                        href={viewAllHref}
                        className="flex items-center gap-1.5 text-sm text-primary font-semibold px-4 py-1.5 rounded-full bg-primary/8 hover:bg-primary/15 hover:shadow-sm transition-all duration-200 active:scale-[0.97]"
                    >
                        {t.viewAll}
                        <ChevronRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
                    </Link>
                )}
            </div>

            {/* Loading state */}
            {isLoading && <TopSellingProductsSkeleton count={limit} />}

            {/* Product display */}
            {!isLoading && products.length > 0 && (
                <>
                    {/* Mobile: Horizontal scroll carousel */}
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

                    {/* Desktop: Grid layout */}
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
