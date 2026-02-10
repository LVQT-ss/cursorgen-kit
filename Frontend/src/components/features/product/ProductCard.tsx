'use client';

import { memo, useState, useMemo } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import type { Product } from '@/types';
import { useLocale } from 'next-intl';
import { Star, Eye, Heart } from 'lucide-react';

// i18n text
const texts = {
    vi: {
        from: 'Từ',
        plans: 'gói',
        sold: 'Đã bán',
        favorite: 'Yêu thích',
        hot: 'Hot',
        views: 'lượt xem',
    },
    en: {
        from: 'From',
        plans: 'plans',
        sold: 'Sold',
        favorite: 'Favorite',
        hot: 'Hot',
        views: 'views',
    }
};

interface ProductCardProps {
    product: Product;
    variant?: 'grid' | 'list';
}

export const ProductCard = memo(function ProductCard({ product }: ProductCardProps) {
    const locale = useLocale() as 'vi' | 'en';
    const t = texts[locale] || texts.en;

    if (!product) return null;

    const isOutOfStock = product.status === 'SOLD';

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

    // Calculate discount percentage
    const discountPercent = useMemo(() => {
        if (product.originalPrice && product.originalPrice > displayPrice) {
            return Math.round((1 - displayPrice / product.originalPrice) * 100);
        }
        return 0;
    }, [product.originalPrice, displayPrice]);

    // Show "Yêu thích" badge if likeCount > 50
    const isFavorite = (product.likeCount || 0) > 50;

    // Show "Hot" badge if viewCount > 100
    const isHot = (product.viewCount || 0) > 100;

    // Format sold count
    const formatSoldCount = (count: number) => {
        if (count >= 1000) {
            return `${(count / 1000).toFixed(1)}k`;
        }
        return String(count);
    };

    // Simple price formatter
    const formatPrice = (price: number) => {
        return new Intl.NumberFormat('vi-VN').format(price) + 'đ';
    };

    const PLACEHOLDER_IMAGE = '/images/product-placeholder.png';
    const [imgSrc, setImgSrc] = useState(
        product.thumbnail || product.image || product.images?.[0] || PLACEHOLDER_IMAGE
    );

    const soldCount = product.soldCount || product._count?.orderItems || 0;
    const viewCount = product.viewCount || 0;
    const likeCount = product.likeCount || 0;

    // Build dynamic product URL
    const productUrl = useMemo(() => {
        const category = product.category;
        const domainType = category?.domainType;
        if (domainType && category) {
            const domainSlug = locale === 'vi' ? (domainType.slugVi || domainType.slugEn) : (domainType.slugEn || domainType.slugVi);
            const catSlug = locale === 'vi' ? (category.slugVi || category.slugEn) : (category.slugEn || category.slugVi);
            return `/${domainSlug}/${catSlug}/${product.slug}`;
        }
        // Fallback for products without full category data
        return `/accounts/${product.slug}`;
    }, [product.category, product.slug, locale]);

    return (
        <Link href={productUrl} className="block">
            <div className="group bg-white dark:bg-card rounded-sm overflow-hidden transition-all hover:shadow-lg hover:-translate-y-0.5 border border-border/50">
                {/* Image Container */}
                <div className="relative aspect-square overflow-hidden bg-muted">
                    <Image
                        src={imgSrc || PLACEHOLDER_IMAGE}
                        alt={product?.name || 'Product Image'}
                        fill
                        className="object-cover transition-transform duration-300 group-hover:scale-105"
                        sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
                        onError={() => setImgSrc(PLACEHOLDER_IMAGE)}
                    />

                    {/* Top Left: Badges Stack */}
                    <div className="absolute top-0 left-0 flex flex-col gap-0.5">
                        {/* Favorite Badge */}
                        {isFavorite && (
                            <div className="bg-[#ee4d2d] text-white text-[9px] font-medium px-1.5 py-0.5">
                                {t.favorite}
                            </div>
                        )}
                        {/* Hot Badge */}
                        {isHot && !isFavorite && (
                            <div className="bg-gradient-to-r from-orange-500 to-red-500 text-white text-[9px] font-medium px-1.5 py-0.5">
                                🔥 {t.hot}
                            </div>
                        )}
                    </div>

                    {/* Top Right: Discount Badge */}
                    {discountPercent > 0 && (
                        <div className="absolute top-0 right-0">
                            <div className="bg-[#ee4d2d] text-white text-[10px] font-bold px-1.5 py-0.5 rounded-bl-sm">
                                -{discountPercent}%
                            </div>
                        </div>
                    )}

                    {/* Plan Badge - Bottom Left */}
                    {hasPlans && (
                        <div className="absolute bottom-1 left-1">
                            <div className="bg-purple-500/90 text-white text-[9px] font-medium px-1.5 py-0.5 rounded-sm">
                                {product.children!.length} {t.plans}
                            </div>
                        </div>
                    )}

                    {/* Out of Stock Overlay */}
                    {isOutOfStock && (
                        <div className="absolute inset-0 flex items-center justify-center bg-black/60">
                            <span className="bg-red-500 text-white text-xs font-bold px-3 py-1 rounded">
                                HẾT HÀNG
                            </span>
                        </div>
                    )}
                </div>

                {/* Content */}
                <div className="p-2">
                    {/* Product Name */}
                    <h3 className="text-xs sm:text-sm font-normal line-clamp-2 min-h-[2.5rem] leading-tight text-foreground mb-1">
                        {product.name}
                    </h3>

                    {/* Price Row */}
                    <div className="flex items-baseline gap-1.5 flex-wrap">
                        <span className="text-[#ee4d2d] font-bold text-sm sm:text-base">
                            {hasPlans ? `${t.from} ` : ''}{formatPrice(displayPrice)}
                        </span>
                        {product.originalPrice && product.originalPrice > displayPrice && !hasPlans && (
                            <span className="text-muted-foreground text-[10px] sm:text-xs line-through">
                                {formatPrice(product.originalPrice)}
                            </span>
                        )}
                    </div>

                    {/* Stats Row */}
                    <div className="flex items-center justify-between mt-1.5 text-[10px] sm:text-xs text-muted-foreground">
                        {/* Left: Views and Likes */}
                        <div className="flex items-center gap-2">
                            {viewCount > 0 && (
                                <span className="flex items-center gap-0.5">
                                    <Eye className="h-3 w-3" />
                                    {formatSoldCount(viewCount)}
                                </span>
                            )}
                            {likeCount > 0 && (
                                <span className="flex items-center gap-0.5">
                                    <Heart className="h-3 w-3" />
                                    {formatSoldCount(likeCount)}
                                </span>
                            )}
                        </div>

                        {/* Right: Sold Count */}
                        {soldCount > 0 && (
                            <span>{t.sold} {formatSoldCount(soldCount)}</span>
                        )}
                    </div>
                </div>
            </div>
        </Link>
    );
});
