'use client';

import { memo, useState, useMemo, useCallback } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import type { Product } from '@/types';
import { useLocale } from 'next-intl';
import { Eye, Heart, ShoppingCart } from 'lucide-react';
import { useCartStore } from '@/stores/cart.store';

// i18n text
const texts = {
    vi: {
        from: 'Từ',
        plans: 'gói',
        sold: 'Đã bán',
        favorite: 'Yêu thích',
        hot: 'Hot',
        views: 'lượt xem',
        addToCart: 'Thêm giỏ hàng',
        outOfStock: 'Hết hàng',
    },
    en: {
        from: 'From',
        plans: 'plans',
        sold: 'Sold',
        favorite: 'Favorite',
        hot: 'Hot',
        views: 'views',
        addToCart: 'Add to Cart',
        outOfStock: 'Out of Stock',
    }
};

interface ProductCardProps {
    product: Product;
    variant?: 'grid' | 'list';
}

export const ProductCard = memo(function ProductCard({ product }: ProductCardProps) {
    const locale = useLocale() as 'vi' | 'en';
    const t = texts[locale] || texts.en;
    const addItem = useCartStore((state) => state.addItem);

    if (!product) return null;

    const isOutOfStock = product.status === 'SOLD';

    // Check if product has children/plans
    const hasPlans = product.children && product.children.length > 0;

    // Detect logo-style product (AI or Licensed Tools - needs object-contain)
    const isLogoProduct = useMemo(() => {
        const thumb = product.thumbnail || '';
        const catSlug = product.category?.slugVi || product.category?.slugEn || '';
        return thumb.includes('/images/ai/') || thumb.includes('/images/tools/') || catSlug.includes('ai') || catSlug.includes('ban-quyen') || catSlug.includes('licensed');
    }, [product.thumbnail, product.category]);

    // Calculate min price from plans if exists
    const displayPrice = useMemo(() => {
        if (hasPlans && product.children) {
            const prices = product.children.map((p: any) => p.price).filter(Boolean);
            if (prices.length > 0) {
                return Math.min(...prices);
            }
        }
        // If price is 0 but originalPrice exists, use originalPrice as display
        if ((!product.price || product.price === 0) && product.originalPrice) {
            return product.originalPrice;
        }
        return product.price;
    }, [hasPlans, product.children, product.price, product.originalPrice]);

    // Calculate discount percentage - use displayPrice vs originalPrice
    const discountPercent = useMemo(() => {
        if (product.originalPrice && displayPrice && product.originalPrice > displayPrice && displayPrice > 0) {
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

    // Default to Standard plan for Add to Cart - enrich with parent data for cart display
    const cartProduct = useMemo(() => {
        if (hasPlans && product.children) {
            const plan = product.children.find((p: any) => p.planType === 'STANDARD') || product.children[0];
            if (plan) {
                const planName = locale === 'vi'
                    ? (plan.planNameVi || plan.planNameEn || plan.nameVi || plan.nameEn || '')
                    : (plan.planNameEn || plan.planNameVi || plan.nameEn || plan.nameVi || '');
                return {
                    ...plan,
                    name: planName ? `${product.name} - ${planName}` : product.name,
                    thumbnail: product.thumbnail,
                    category: product.category,
                    slug: product.slug,
                };
            }
        }
        return product;
    }, [hasPlans, product, locale]);

    const handleAddToCart = useCallback((e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        if (!isOutOfStock) {
            addItem(cartProduct as Product);
        }
    }, [isOutOfStock, addItem, cartProduct]);

    return (
        <Link href={productUrl} className="block">
            <div className="group bg-white dark:bg-card rounded-sm overflow-hidden transition-all hover:shadow-lg hover:-translate-y-0.5 border border-border/50">
                {/* Image Container */}
                <div className={`relative aspect-video overflow-hidden ${isLogoProduct ? 'bg-gradient-to-br from-slate-100 to-slate-200 dark:from-slate-800 dark:to-slate-900' : 'bg-muted'}`}>
                    <Image
                        src={imgSrc || PLACEHOLDER_IMAGE}
                        alt={product?.name || 'Product Image'}
                        fill
                        className={`transition-transform duration-300 group-hover:scale-105 ${isLogoProduct ? 'object-contain p-4' : 'object-cover'}`}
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

                    {/* Star Rating & Comment Count */}
                    <div className="flex items-center gap-1 mb-1">
                        <div className="flex items-center gap-px">
                            {[1, 2, 3, 4, 5].map((star) => (
                                <svg
                                    key={star}
                                    className={`w-3 h-3 ${star <= Math.round(product.averageRating || 0) ? 'text-yellow-400' : 'text-gray-300 dark:text-gray-600'}`}
                                    fill="currentColor"
                                    viewBox="0 0 20 20"
                                >
                                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                                </svg>
                            ))}
                        </div>
                        <span className="text-[10px] text-muted-foreground">
                            {(product.averageRating || 0) > 0
                                ? `${product.averageRating!.toFixed(1)} (${product._count?.comments || 0})`
                                : `(${product._count?.comments || 0})`
                            }
                        </span>
                    </div>


                    {/* Price Row + Add to Cart */}
                    <div className="flex items-center justify-between gap-1">
                        <div className="flex items-baseline gap-1 flex-wrap min-w-0">
                            <span className="text-[#ee4d2d] font-bold text-sm sm:text-base">
                                {displayPrice > 0 ? formatPrice(displayPrice) : (locale === 'vi' ? 'Liên hệ' : 'Contact')}
                            </span>
                            {product.originalPrice && displayPrice > 0 && product.originalPrice > displayPrice && (
                                <span className="text-muted-foreground text-[10px] sm:text-xs line-through">
                                    {formatPrice(product.originalPrice)}
                                </span>
                            )}
                        </div>
                        <button
                            onClick={handleAddToCart}
                            disabled={isOutOfStock}
                            className={`flex-shrink-0 p-1.5 rounded transition-all ${isOutOfStock
                                ? 'bg-muted text-muted-foreground cursor-not-allowed'
                                : 'bg-primary text-primary-foreground hover:bg-primary/90 active:scale-[0.95]'
                                }`}
                            title={isOutOfStock ? t.outOfStock : t.addToCart}
                        >
                            <ShoppingCart className="w-3.5 h-3.5" />
                        </button>
                    </div>

                    {/* Sold Count */}
                    {soldCount > 0 && (
                        <div className="mt-1 text-[10px] sm:text-xs text-muted-foreground">
                            {t.sold} {formatSoldCount(soldCount)}
                        </div>
                    )}
                </div>
            </div>
        </Link>
    );
});
