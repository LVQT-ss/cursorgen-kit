'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { getImageAlt } from '@/lib/utils';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import type { Product } from '@/types';
import { useCartStore } from '@/stores/cart.store';
import { ProductLikeButton } from '@/components/features/products/ProductLikeButton';
import { ProductComments } from '@/components/features/products/ProductComments';
import { productReactionsApi } from '@/lib/api/reactions.api';
import {
    Eye, ShoppingCart, ShoppingBag, Monitor, Apple, Terminal,
    Calendar, Users, Star, ExternalLink, ThumbsUp, ThumbsDown,
    ChevronLeft, ChevronRight, Play, Tag
} from 'lucide-react';
import { useLocale } from 'next-intl';
import { useFormatPrice } from '@/hooks/useFormatPrice';

interface ProductDetailProps {
    product: Product;
}

export function ProductDetail({ product }: ProductDetailProps) {
    const locale = useLocale();
    const { formatPrice } = useFormatPrice();
    const router = useRouter();
    const [selectedImage, setSelectedImage] = useState(0);
    const [selectedPlanId, setSelectedPlanId] = useState<string | null>(null);
    const [likeInfo, setLikeInfo] = useState({
        likeCount: product.likeCount || 0,
        userHasLiked: false
    });

    const addItem = useCartStore((state) => state.addItem);
    const gi = product.gameInfo;
    const isSteamGame = !!gi?.steamAppId;

    // Fetch like info on mount
    useEffect(() => {
        const fetchLikeInfo = async () => {
            try {
                const info = await productReactionsApi.getLikeInfo(product.id);
                setLikeInfo(info);
            } catch (error) { }
        };
        fetchLikeInfo();
    }, [product.id]);

    // Auto-select first plan
    useEffect(() => {
        if (product.children && product.children.length > 0 && !selectedPlanId) {
            setSelectedPlanId(product.children[0].id);
        }
    }, [product.children, selectedPlanId]);

    const selectedPlan = product.children?.find(c => c.id === selectedPlanId);
    // Always use parent's screenshot images for gallery (plans share the same game screenshots)
    const screenshotImages = (product.images || []).filter(Boolean);
    // Fallback to thumbnail only if no screenshots exist at all
    const images = screenshotImages.length > 0
        ? screenshotImages
        : [product.thumbnail].filter(Boolean);

    useEffect(() => { setSelectedImage(0); }, [selectedPlanId]);

    const currentPrice = selectedPlan ? selectedPlan.price : product.price;
    const displayPrice = currentPrice || product.originalPrice || 0;

    // Review stats
    const positive = gi?.positiveReviews || 0;
    const negative = gi?.negativeReviews || 0;
    const totalReviews = positive + negative;
    const reviewPercent = totalReviews > 0 ? Math.round((positive / totalReviews) * 100) : 0;
    const reviewLabel = reviewPercent >= 95 ? 'Overwhelmingly Positive' :
        reviewPercent >= 80 ? 'Very Positive' :
            reviewPercent >= 70 ? 'Mostly Positive' :
                reviewPercent >= 40 ? 'Mixed' :
                    reviewPercent >= 20 ? 'Mostly Negative' : 'Negative';
    const metacritic = gi?.metacriticScore ?? gi?.metacritic ?? 0;

    const handlePrevImage = () => setSelectedImage(i => i > 0 ? i - 1 : images.length - 1);
    const handleNextImage = () => setSelectedImage(i => i < images.length - 1 ? i + 1 : 0);

    // ========================================
    // STEAM-STYLE LAYOUT for game products
    // ========================================
    if (isSteamGame) {
        return (
            <div className="space-y-0 overflow-hidden">
                {/* ====== GAME TITLE BAR ====== */}
                <div className="mb-2">
                    <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-foreground tracking-tight break-words">
                        {product.name}
                    </h1>
                </div>

                {/* ====== MAIN CONTENT: Hero + Info Sidebar ====== */}
                <div className="grid grid-cols-1 lg:grid-cols-[2fr_1fr] gap-4">

                    {/* LEFT: Screenshot Gallery (2/3) */}
                    <div className="space-y-2 min-w-0">
                        {/* Main Image */}
                        <div className="relative aspect-video overflow-hidden rounded-md bg-black group">
                            <Image
                                src={images[selectedImage] || '/images/product-placeholder.png'}
                                alt={getImageAlt(product, locale as 'vi' | 'en')}
                                fill
                                className="object-cover"
                                priority
                            />
                            {/* Navigation Arrows */}
                            {images.length > 1 && (
                                <>
                                    <button
                                        onClick={handlePrevImage}
                                        className="absolute left-2 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/60 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-black/80"
                                    >
                                        <ChevronLeft className="w-5 h-5" />
                                    </button>
                                    <button
                                        onClick={handleNextImage}
                                        className="absolute right-2 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/60 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-black/80"
                                    >
                                        <ChevronRight className="w-5 h-5" />
                                    </button>
                                </>
                            )}
                        </div>

                        {/* Thumbnail Strip */}
                        <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-hide">
                            {images.map((img, i) => (
                                <button
                                    key={i}
                                    onClick={() => setSelectedImage(i)}
                                    className={`relative flex-shrink-0 w-[120px] aspect-video overflow-hidden rounded transition-all duration-150 ${i === selectedImage
                                        ? 'ring-2 ring-primary brightness-100'
                                        : 'opacity-60 hover:opacity-90 brightness-90'
                                        }`}
                                >
                                    <Image src={img} alt={getImageAlt(product, locale as 'vi' | 'en') + (locale === 'vi' ? ` - Hình ${i + 1}` : ` - Image ${i + 1}`)} fill className="object-cover" />
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* RIGHT: Game Info Sidebar (1/3) */}
                    <div className="rounded-lg border border-border bg-card overflow-hidden w-full">
                        {/* Header Image (compact, hidden on mobile) */}
                        <div className="relative h-[100px] overflow-hidden bg-muted hidden lg:block">
                            <Image
                                src={product.thumbnail || '/images/product-placeholder.png'}
                                alt={getImageAlt(product, locale as 'vi' | 'en')}
                                fill
                                className="object-cover"
                            />
                        </div>

                        {/* Short Description */}
                        <div className="p-3 space-y-3">
                            <p className="text-xs text-muted-foreground leading-relaxed line-clamp-3">
                                {locale === 'vi'
                                    ? (product.descriptionVi || product.descriptionEn || 'Chưa có mô tả.')
                                    : (product.descriptionEn || product.descriptionVi || 'No description available.')
                                }
                            </p>

                            {/* Compact Info Rows */}
                            <div className="space-y-1.5 text-xs">
                                {gi?.releaseDate && (
                                    <div className="flex justify-between gap-2">
                                        <span className="text-muted-foreground">{locale === 'vi' ? 'Phát hành:' : 'Release:'}</span>
                                        <span className="font-medium text-right">{gi.releaseDate}</span>
                                    </div>
                                )}
                                {gi?.developers && gi.developers.length > 0 && (
                                    <div className="flex justify-between gap-2">
                                        <span className="text-muted-foreground">{locale === 'vi' ? 'Nhà PT:' : 'Dev:'}</span>
                                        <span className="font-medium text-primary text-right truncate max-w-[160px]">{gi.developers.join(', ')}</span>
                                    </div>
                                )}
                                {gi?.publishers && gi.publishers.length > 0 && (
                                    <div className="flex justify-between gap-2">
                                        <span className="text-muted-foreground">{locale === 'vi' ? 'Nhà PH:' : 'Pub:'}</span>
                                        <span className="font-medium text-primary text-right truncate max-w-[160px]">{gi.publishers.join(', ')}</span>
                                    </div>
                                )}
                                {gi?.genres && gi.genres.length > 0 && (
                                    <div className="flex flex-wrap gap-1 pt-1">
                                        {gi.genres.map((g: string) => (
                                            <span key={g} className="px-1.5 py-0.5 text-[10px] rounded bg-primary/10 text-primary border border-primary/20">
                                                {g}
                                            </span>
                                        ))}
                                    </div>
                                )}
                            </div>

                            {/* ====== PLAN SELECTOR (inside sidebar) ====== */}
                            {product.children && product.children.length > 0 && (
                                <div className="pt-3 border-t border-border/50">
                                    <p className="text-sm font-bold mb-2 flex items-center gap-1.5">
                                        <Tag className="w-4 h-4 text-primary" />
                                        {locale === 'vi' ? 'Chọn phiên bản:' : 'Select Edition:'}
                                    </p>
                                    <div className="space-y-2">
                                        {product.children.map((plan) => (
                                            <div
                                                key={plan.id}
                                                onClick={() => setSelectedPlanId(plan.id)}
                                                className={`cursor-pointer rounded-lg border-2 p-2.5 transition-all hover:bg-muted/50 ${selectedPlanId === plan.id
                                                    ? 'border-primary ring-1 ring-primary/30 bg-primary/10 shadow-sm'
                                                    : 'border-border hover:border-primary/40'
                                                    }`}
                                            >
                                                <div className="flex justify-between items-center">
                                                    <span className="text-sm font-medium">{locale === 'vi' ? (plan.planNameVi || plan.name) : (plan.planNameEn || plan.name)}</span>
                                                    <span className="font-bold text-primary text-sm">{formatPrice(plan.price)}</span>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* ====== PRICE + ADD TO CART (inside sidebar) ====== */}
                            <div className="pt-3 border-t border-border/50 space-y-3">
                                <div className="flex items-baseline gap-2 flex-wrap">
                                    <span className="text-2xl font-bold text-primary">
                                        {displayPrice > 0 ? formatPrice(displayPrice) : (locale === 'vi' ? 'Liên hệ' : 'Contact')}
                                    </span>
                                    {product.originalPrice && product.originalPrice > displayPrice && displayPrice > 0 && (
                                        <>
                                            <span className="text-sm text-muted-foreground line-through">
                                                {formatPrice(product.originalPrice)}
                                            </span>
                                            <Badge className="bg-green-600 hover:bg-green-700 text-white text-[10px] px-1.5 py-0">
                                                -{Math.round(((product.originalPrice - displayPrice) / product.originalPrice) * 100)}%
                                            </Badge>
                                        </>
                                    )}
                                </div>
                                <div className="flex gap-2">
                                    <Button
                                        size="default"
                                        className="gap-2 flex-1 text-sm font-semibold h-10"
                                        disabled={product.status === 'SOLD'}
                                        onClick={() => addItem(selectedPlan || product)}
                                    >
                                        <ShoppingCart className="w-4 h-4" />
                                        {locale === 'vi' ? 'Thêm vào giỏ' : 'Add to Cart'}
                                    </Button>
                                    <ProductLikeButton
                                        productId={product.id}
                                        initialLikeCount={likeInfo.likeCount}
                                        initialLiked={likeInfo.userHasLiked}
                                        size="sm"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* ====== STATS BAR ====== */}
                <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                    {/* Platforms */}
                    {gi?.platforms && (
                        <div className="rounded-lg border border-border bg-card p-3">
                            <p className="text-xs text-muted-foreground mb-1.5 uppercase tracking-wider">
                                {locale === 'vi' ? 'Nền tảng' : 'Platforms'}
                            </p>
                            <div className="flex gap-2">
                                {gi.platforms.windows && (
                                    <div className="flex items-center gap-1 text-sm">
                                        <Monitor className="w-4 h-4" /> <span className="text-xs">Win</span>
                                    </div>
                                )}
                                {gi.platforms.mac && (
                                    <div className="flex items-center gap-1 text-sm">
                                        <Apple className="w-4 h-4" /> <span className="text-xs">Mac</span>
                                    </div>
                                )}
                                {gi.platforms.linux && (
                                    <div className="flex items-center gap-1 text-sm">
                                        <Terminal className="w-4 h-4" /> <span className="text-xs">Linux</span>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {/* Metacritic */}
                    {metacritic > 0 && (
                        <div className="rounded-lg border border-border bg-card p-3">
                            <p className="text-xs text-muted-foreground mb-1.5 uppercase tracking-wider">Metacritic</p>
                            <div className={`text-2xl font-bold ${metacritic >= 75 ? 'text-green-500' :
                                metacritic >= 50 ? 'text-yellow-500' : 'text-red-500'
                                }`}>
                                {metacritic}
                            </div>
                        </div>
                    )}

                    {/* Views */}
                    {product.viewCount !== undefined && (
                        <div className="rounded-lg border border-border bg-card p-3">
                            <p className="text-xs text-muted-foreground mb-1.5 uppercase tracking-wider">
                                {locale === 'vi' ? 'Lượt xem' : 'Views'}
                            </p>
                            <div className="flex items-center gap-1.5">
                                <Eye className="w-4 h-4 text-muted-foreground" />
                                <span className="text-lg font-bold">{product.viewCount.toLocaleString()}</span>
                            </div>
                        </div>
                    )}

                    {/* Sold */}
                    {product.soldCount !== undefined && product.soldCount > 0 && (
                        <div className="rounded-lg border border-border bg-card p-3">
                            <p className="text-xs text-muted-foreground mb-1.5 uppercase tracking-wider">
                                {locale === 'vi' ? 'Đã bán' : 'Sold'}
                            </p>
                            <div className="flex items-center gap-1.5">
                                <ShoppingBag className="w-4 h-4 text-muted-foreground" />
                                <span className="text-lg font-bold">{product.soldCount.toLocaleString()}</span>
                            </div>
                        </div>
                    )}

                    {/* Reviews summary */}
                    {totalReviews > 0 && (
                        <div className="rounded-lg border border-border bg-card p-3">
                            <p className="text-xs text-muted-foreground mb-1.5 uppercase tracking-wider">
                                {locale === 'vi' ? 'Đánh giá' : 'Reviews'}
                            </p>
                            <div className="flex items-center gap-2">
                                <div className="flex items-center gap-1 text-green-500">
                                    <ThumbsUp className="w-3.5 h-3.5" />
                                    <span className="text-sm font-medium">{positive.toLocaleString()}</span>
                                </div>
                                <div className="flex items-center gap-1 text-red-400">
                                    <ThumbsDown className="w-3.5 h-3.5" />
                                    <span className="text-sm font-medium">{negative.toLocaleString()}</span>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Steam Link */}
                    {gi?.steamAppId && (
                        <div className="rounded-lg border border-border bg-card p-3">
                            <p className="text-xs text-muted-foreground mb-1.5 uppercase tracking-wider">Steam</p>
                            <a
                                href={`https://store.steampowered.com/app/${gi.steamAppId}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 text-sm text-primary hover:underline font-medium"
                            >
                                <ExternalLink className="w-3.5 h-3.5" />
                                {locale === 'vi' ? 'Xem trên Steam' : 'View on Steam'}
                            </a>
                        </div>
                    )}
                </div>

                {/* ====== ABOUT THIS GAME ====== */}
                <div className="mt-6">
                    <h2 className="text-xl font-bold mb-4 pb-2 border-b border-border">
                        {locale === 'vi' ? 'Về trò chơi này' : 'About This Game'}
                    </h2>

                    {/* Rich HTML content from Steam (sanitized at import time) */}
                    {(locale === 'vi' ? (gi?.aboutGameVi || gi?.aboutGame) : gi?.aboutGame) ? (
                        <div
                            className="prose dark:prose-invert max-w-none text-muted-foreground leading-relaxed text-sm sm:text-base
                                       prose-headings:text-foreground prose-headings:font-bold
                                       prose-strong:text-foreground
                                       prose-img:rounded-lg prose-img:my-4
                                       prose-a:text-primary prose-a:no-underline hover:prose-a:underline"
                            dangerouslySetInnerHTML={{ __html: (locale === 'vi' ? (gi?.aboutGameVi || gi?.aboutGame) : gi?.aboutGame) || '' }}
                        />
                    ) : (
                        <p className="text-sm sm:text-base text-muted-foreground whitespace-pre-line">
                            {locale === 'vi'
                                ? (product.descriptionVi || product.descriptionEn || 'Chưa có mô tả.')
                                : (product.descriptionEn || product.descriptionVi || 'No description available.')
                            }
                        </p>
                    )}
                </div>

                {/* ====== GAME DETAILS (Categories, Languages, etc.) ====== */}
                {(gi?.categories?.length || gi?.languages || gi?.recommendations) && (
                    <div className="mt-6">
                        <h2 className="text-xl font-bold mb-4 pb-2 border-b border-border">
                            {locale === 'vi' ? 'Chi tiết game' : 'Game Details'}
                        </h2>
                        <div className="space-y-4">
                            {/* Steam Categories (Single-player, Co-op, etc.) */}
                            {gi.categories && gi.categories.length > 0 && (
                                <div>
                                    <p className="text-sm text-muted-foreground mb-2">
                                        {locale === 'vi' ? 'Tính năng:' : 'Features:'}
                                    </p>
                                    <div className="flex flex-wrap gap-2">
                                        {gi.categories.map((cat: string) => (
                                            <span
                                                key={cat}
                                                className="px-3 py-1 text-xs rounded-full bg-muted text-muted-foreground border border-border"
                                            >
                                                {cat}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Languages */}
                            {gi.languages && (
                                <div>
                                    <p className="text-sm text-muted-foreground mb-1">
                                        {locale === 'vi' ? 'Ngôn ngữ hỗ trợ:' : 'Supported Languages:'}
                                    </p>
                                    <p className="text-sm">{gi.languages}</p>
                                </div>
                            )}

                            {/* Recommendations */}
                            {gi.recommendations && gi.recommendations > 0 && (
                                <div className="flex items-center gap-2">
                                    <p className="text-sm text-muted-foreground">
                                        {locale === 'vi' ? 'Lượt đề xuất Steam:' : 'Steam Recommendations:'}
                                    </p>
                                    <span className="font-bold text-primary">
                                        {gi.recommendations.toLocaleString()}
                                    </span>
                                </div>
                            )}

                            {/* Required Age */}
                            {gi.requiredAge && gi.requiredAge > 0 && (
                                <div className="flex items-center gap-2">
                                    <p className="text-sm text-muted-foreground">
                                        {locale === 'vi' ? 'Độ tuổi yêu cầu:' : 'Required Age:'}
                                    </p>
                                    <span className="px-2 py-0.5 text-xs rounded bg-red-500/10 text-red-500 border border-red-500/20 font-medium">
                                        {gi.requiredAge}+
                                    </span>
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {/* ====== SYSTEM REQUIREMENTS ====== */}
                {(gi?.pcRequirements || gi?.macRequirements || gi?.linuxRequirements) && (
                    <SystemRequirements
                        pc={gi.pcRequirements}
                        mac={gi.macRequirements}
                        linux={gi.linuxRequirements}
                        locale={locale}
                    />
                )}

                {/* ====== ACCOUNT HIGHLIGHTS ====== */}
                <div className="mt-6 rounded-lg border border-border bg-gradient-to-r from-primary/5 to-transparent p-5">
                    <h3 className="font-bold text-lg mb-3">
                        {locale === 'vi' ? '🎮 Thông tin tài khoản' : '🎮 Account Highlights'}
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div className="flex items-center gap-2.5 text-sm">
                            <span className="w-6 h-6 rounded-full bg-green-500/20 flex items-center justify-center text-green-500">✓</span>
                            <span>{locale === 'vi' ? 'Full quyền truy cập (Email & Password)' : 'Full Access (Email & Password)'}</span>
                        </div>
                        <div className="flex items-center gap-2.5 text-sm">
                            <span className="w-6 h-6 rounded-full bg-green-500/20 flex items-center justify-center text-green-500">✓</span>
                            <span>{locale === 'vi' ? 'Bảo hành trọn đời' : 'Lifetime Warranty'}</span>
                        </div>
                        <div className="flex items-center gap-2.5 text-sm">
                            <span className="w-6 h-6 rounded-full bg-green-500/20 flex items-center justify-center text-green-500">✓</span>
                            <span>{locale === 'vi' ? 'Hỗ trợ 24/7' : '24/7 Support'}</span>
                        </div>
                        <div className="flex items-center gap-2.5 text-sm">
                            <span className="w-6 h-6 rounded-full bg-green-500/20 flex items-center justify-center text-green-500">✓</span>
                            <span>{locale === 'vi' ? 'Giao hàng tự động' : 'Instant Delivery'}</span>
                        </div>
                    </div>
                </div>

                {/* ====== COMMENTS & REVIEWS ====== */}
                <div className="mt-6">
                    <ProductComments productId={product.id} />
                </div>
            </div>
        );
    }

    // ========================================
    // DEFAULT LAYOUT for non-Steam products
    // ========================================
    return (
        <div className="space-y-8">
            <div className="grid gap-8 lg:grid-cols-2">
                {/* Gallery */}
                <div className="space-y-4">
                    <div className="relative aspect-video overflow-hidden rounded-lg border bg-muted">
                        <Image
                            src={images[selectedImage] || '/images/product-placeholder.png'}
                            alt={getImageAlt(product, locale as 'vi' | 'en')}
                            fill
                            className="object-cover"
                            priority
                        />
                    </div>
                    <div className="flex gap-4 overflow-x-auto pb-2">
                        {images.map((img, i) => (
                            <button
                                key={i}
                                onClick={() => setSelectedImage(i)}
                                className={`relative aspect-video w-32 flex-shrink-0 overflow-hidden rounded-md border-2 transition-colors ${i === selectedImage ? 'border-primary' : 'border-transparent'
                                    }`}
                            >
                                <Image src={img} alt={`${getImageAlt(product, locale as 'vi' | 'en')} - ${i + 1}`} fill className="object-cover" />
                            </button>
                        ))}
                    </div>
                </div>

                {/* Info */}
                <div className="space-y-6">
                    <div>
                        <h1 className="text-3xl font-bold">{product.name}</h1>
                        <div className="mt-4 flex items-baseline gap-4">
                            <span className="text-4xl font-bold text-primary">
                                {formatPrice(currentPrice)}
                            </span>
                            {product.originalPrice && product.originalPrice > currentPrice && (
                                <span className="text-xl text-muted-foreground line-through">
                                    {formatPrice(product.originalPrice)}
                                </span>
                            )}
                        </div>
                    </div>

                    {/* Stats & Like */}
                    <div className="flex items-center gap-4 flex-wrap">
                        {product.status !== 'SOLD' ? (
                            <Badge className="bg-green-500 hover:bg-green-600">Available</Badge>
                        ) : (
                            <Badge variant="destructive">Sold Out</Badge>
                        )}
                        {product.viewCount !== undefined && (
                            <div className="flex items-center gap-1 text-sm text-muted-foreground">
                                <Eye className="h-4 w-4" />
                                <span>{product.viewCount.toLocaleString()}</span>
                            </div>
                        )}
                        {product.soldCount !== undefined && product.soldCount > 0 && (
                            <div className="flex items-center gap-1 text-sm text-muted-foreground">
                                <ShoppingBag className="h-4 w-4" />
                                <span>{product.soldCount.toLocaleString()} sold</span>
                            </div>
                        )}
                        <ProductLikeButton
                            productId={product.id}
                            initialLikeCount={likeInfo.likeCount}
                            initialLiked={likeInfo.userHasLiked}
                            size="sm"
                        />
                    </div>

                    {/* ====== SIBLING VARIANT SELECTOR ====== */}
                    {product.siblingVariants && product.siblingVariants.length > 0 && (
                        <div className="space-y-2">
                            <h3 className="font-semibold text-sm flex items-center gap-1.5">
                                <Tag className="w-4 h-4" />
                                {locale === 'vi' ? 'Chọn gói:' : 'Select Option:'}
                            </h3>
                            <div className="flex flex-wrap gap-2">
                                {/* Current product (active) */}
                                <button
                                    className="px-3 py-2 rounded-lg border-2 border-primary bg-primary/10 text-primary font-medium text-sm transition-all"
                                >
                                    <div className="text-xs font-semibold">{locale === 'vi' ? (product.planNameVi || product.nameVi || product.name) : (product.planNameEn || product.nameEn || product.name)}</div>
                                    <div className="text-xs font-bold mt-0.5">{formatPrice(product.price)}</div>
                                </button>
                                {/* Sibling variants */}
                                {product.siblingVariants.map((variant: any) => {
                                    const variantSlug = locale === 'vi' ? (variant.slugVi || variant.slug) : (variant.slugEn || variant.slug);
                                    const categorySlug = product.category?.slugEn || product.category?.slugVi || '';
                                    const domainSlug = product.category?.domainType?.slugEn || product.category?.domainType?.slugVi || 'accounts';
                                    const href = `/${locale}/${domainSlug}/${categorySlug}/${variantSlug}`;
                                    return (
                                        <button
                                            key={variant.id}
                                            onClick={() => router.push(href)}
                                            className="px-3 py-2 rounded-lg border-2 border-border hover:border-primary/50 hover:bg-muted/50 text-sm transition-all"
                                        >
                                            <div className="text-xs font-medium">{locale === 'vi' ? (variant.planNameVi || variant.nameVi || variant.name) : (variant.planNameEn || variant.nameEn || variant.name)}</div>
                                            <div className="text-xs font-bold mt-0.5 text-primary">{formatPrice(variant.price)}</div>
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    )}

                    {/* Plan Selector */}
                    {product.children && product.children.length > 0 && (
                        <div className="space-y-3">
                            <h3 className="font-semibold text-sm">Select Plan (Gói/Phiên bản)</h3>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                {product.children.map((plan) => (
                                    <div
                                        key={plan.id}
                                        onClick={() => setSelectedPlanId(plan.id)}
                                        className={`cursor-pointer rounded-lg border p-3 transition-all hover:bg-muted/50 ${selectedPlanId === plan.id
                                            ? 'border-primary ring-1 ring-primary bg-muted/20'
                                            : 'border-border'
                                            }`}
                                    >
                                        <div className="flex justify-between items-center mb-1">
                                            <span className="text-sm font-medium">{plan.planNameVi || plan.name}</span>
                                            {selectedPlanId === plan.id && <Badge className="text-[10px] h-5">Selected</Badge>}
                                        </div>
                                        <div className="font-bold text-primary">{formatPrice(plan.price)}</div>
                                        <div className="text-xs text-muted-foreground mt-1">{plan.planType}</div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    <Card className="p-4 bg-muted/50">
                        <h3 className="font-semibold mb-2">Highlights</h3>
                        <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground">
                            <li>Full Access (Email & Password change)</li>
                            <li>Lifetime Warranty</li>
                            <li>24/7 Support</li>
                        </ul>
                    </Card>

                    <div className="flex flex-col gap-2 sm:flex-row">
                        <Button
                            size="lg"
                            className="flex-1"
                            disabled={product.status === 'SOLD'}
                            onClick={() => addItem(selectedPlan || product)}
                        >
                            Add to Cart
                        </Button>
                        <Button size="lg" variant="secondary" className="flex-1">
                            Buy Now
                        </Button>
                    </div>

                    {/* Description */}
                    <div className="prose dark:prose-invert max-w-none">
                        <p className="whitespace-pre-line">{product.description || product.descriptionVi || product.descriptionEn}</p>
                    </div>

                    {/* Attributes */}
                    {product.attributes && Object.keys(product.attributes).length > 0 && (
                        <div>
                            <h3 className="font-semibold mb-3">Account Info</h3>
                            <div className="grid grid-cols-2 gap-4 text-sm">
                                {Object.entries(product.attributes).map(([key, value]) => (
                                    <div key={key} className="flex justify-between border-b py-2">
                                        <span className="text-muted-foreground capitalize">{key}</span>
                                        <span className="font-medium">{String(value)}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Comments */}
            <ProductComments productId={product.id} />
        </div>
    );
}

// ========================================
// System Requirements Component (Steam-style tabs)
// ========================================
interface SysReq { minimum?: string; recommended?: string }

function SystemRequirements({ pc, mac, linux, locale }: {
    pc?: SysReq; mac?: SysReq; linux?: SysReq; locale: string;
}) {
    const [activeTab, setActiveTab] = useState<'windows' | 'mac' | 'linux'>(
        pc ? 'windows' : mac ? 'mac' : 'linux'
    );

    const tabs = [
        ...(pc ? [{ key: 'windows' as const, label: 'Windows', icon: <Monitor className="w-4 h-4" />, data: pc }] : []),
        ...(mac ? [{ key: 'mac' as const, label: 'macOS', icon: <Apple className="w-4 h-4" />, data: mac }] : []),
        ...(linux ? [{ key: 'linux' as const, label: 'Linux', icon: <Terminal className="w-4 h-4" />, data: linux }] : []),
    ];

    const current = tabs.find(t => t.key === activeTab)?.data;

    if (tabs.length === 0) return null;

    return (
        <div className="mt-6">
            <h2 className="text-xl font-bold mb-4 pb-2 border-b border-border">
                {locale === 'vi' ? 'Cấu hình yêu cầu' : 'System Requirements'}
            </h2>

            {/* Platform Tabs */}
            {tabs.length > 1 && (
                <div className="flex gap-1 mb-4">
                    {tabs.map(tab => (
                        <button
                            key={tab.key}
                            onClick={() => setActiveTab(tab.key)}
                            className={`flex items-center gap-2 px-4 py-2 text-sm rounded-t-lg transition-colors ${activeTab === tab.key
                                ? 'bg-primary/10 text-primary border border-border border-b-0 font-medium'
                                : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
                                }`}
                        >
                            {tab.icon}
                            {tab.label}
                        </button>
                    ))}
                </div>
            )}

            {/* Requirements Content */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {current?.minimum && (
                    <div className="rounded-lg border border-border bg-card p-4">
                        <h3 className="text-sm font-bold mb-3 text-muted-foreground uppercase tracking-wider">
                            {locale === 'vi' ? 'Tối thiểu' : 'Minimum'}
                        </h3>
                        <div
                            className="text-sm text-muted-foreground space-y-1 [&_strong]:text-foreground [&_br]:hidden [&_ul]:list-none [&_ul]:p-0 [&_li]:py-0.5"
                            dangerouslySetInnerHTML={{ __html: current.minimum }}
                        />
                    </div>
                )}
                {current?.recommended && (
                    <div className="rounded-lg border border-primary/20 bg-primary/5 p-4">
                        <h3 className="text-sm font-bold mb-3 text-primary uppercase tracking-wider">
                            {locale === 'vi' ? 'Khuyến nghị' : 'Recommended'}
                        </h3>
                        <div
                            className="text-sm text-muted-foreground space-y-1 [&_strong]:text-foreground [&_br]:hidden [&_ul]:list-none [&_ul]:p-0 [&_li]:py-0.5"
                            dangerouslySetInnerHTML={{ __html: current.recommended }}
                        />
                    </div>
                )}
            </div>
        </div>
    );
}
