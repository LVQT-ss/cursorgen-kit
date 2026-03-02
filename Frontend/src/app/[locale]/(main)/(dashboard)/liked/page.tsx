'use client';

import { useQuery } from '@tanstack/react-query';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { userLikesApi } from '@/lib/api/reactions.api';
import { Heart, ShoppingBag, ExternalLink } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import { getImageAlt } from '@/lib/utils';
import { useLocale } from 'next-intl';
import { useFormatPrice } from '@/hooks/useFormatPrice';

interface LikedProduct {
    id: string;
    name: string;
    slug: string;
    thumbnail: string;
    price: number;
    originalPrice?: number;
    status: string;
    likedAt: string;
}

export default function LikedProductsPage() {
    const locale = useLocale();
    const { formatPrice: formatCurrency } = useFormatPrice();

    const { data, isLoading, isError } = useQuery({
        queryKey: ['user-liked-products'],
        queryFn: () => userLikesApi.getLikedProducts(),
    });

    const likedProducts: LikedProduct[] = Array.isArray((data as any)?.data)
        ? (data as any).data
        : Array.isArray(data)
            ? data
            : [];

    if (isLoading) {
        return (
            <div className="space-y-6">
                <div>
                    <h3 className="text-lg font-medium">
                        {locale === 'vi' ? 'Sản phẩm yêu thích' : 'Liked Products'}
                    </h3>
                    <p className="text-sm text-muted-foreground">
                        {locale === 'vi'
                            ? 'Các sản phẩm bạn đã thích'
                            : 'Products you have liked'}
                    </p>
                </div>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {[...Array(6)].map((_, i) => (
                        <Card key={i}>
                            <Skeleton className="aspect-video w-full" />
                            <CardContent className="pt-4">
                                <Skeleton className="h-4 w-3/4 mb-2" />
                                <Skeleton className="h-6 w-1/2" />
                            </CardContent>
                        </Card>
                    ))}
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h3 className="text-lg font-medium">
                    {locale === 'vi' ? 'Sản phẩm yêu thích' : 'Liked Products'}
                </h3>
                <p className="text-sm text-muted-foreground">
                    {locale === 'vi'
                        ? `${likedProducts.length} sản phẩm đã thích`
                        : `${likedProducts.length} liked products`}
                </p>
            </div>

            {/* Products Grid */}
            {likedProducts.length === 0 ? (
                <div className="text-center py-12 border rounded-lg bg-muted/20">
                    <Heart className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                    <h3 className="text-lg font-medium mb-2">
                        {locale === 'vi' ? 'Chưa có sản phẩm yêu thích' : 'No liked products yet'}
                    </h3>
                    <p className="text-muted-foreground mb-4">
                        {locale === 'vi'
                            ? 'Khám phá và thích các sản phẩm để lưu lại'
                            : 'Explore and like products to save them here'}
                    </p>
                    <Link href={`/${locale}/accounts`}>
                        <Button>
                            <ShoppingBag className="mr-2 h-4 w-4" />
                            {locale === 'vi' ? 'Khám phá sản phẩm' : 'Explore Products'}
                        </Button>
                    </Link>
                </div>
            ) : (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {likedProducts.map((product) => (
                        <Link
                            key={product.id}
                            href={`/${locale}/accounts/${product.slug}`}
                        >
                            <Card className="overflow-hidden hover:border-primary transition-colors group">
                                <div className="relative aspect-video bg-muted">
                                    <Image
                                        src={product.thumbnail || '/images/product-placeholder.png'}
                                        alt={getImageAlt(product, locale as 'vi' | 'en')}
                                        fill
                                        className="object-cover group-hover:scale-105 transition-transform duration-300"
                                    />
                                    {product.status === 'SOLD' && (
                                        <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                                            <span className="text-white font-bold">
                                                {locale === 'vi' ? 'Đã bán' : 'Sold'}
                                            </span>
                                        </div>
                                    )}
                                    <div className="absolute top-2 right-2">
                                        <div className="p-1.5 bg-red-500 rounded-full">
                                            <Heart className="h-4 w-4 text-white fill-white" />
                                        </div>
                                    </div>
                                </div>
                                <CardContent className="pt-4">
                                    <h4 className="font-medium line-clamp-1 group-hover:text-primary transition-colors">
                                        {product.name}
                                    </h4>
                                    <div className="flex items-center gap-2 mt-2">
                                        <span className="text-lg font-bold text-primary">
                                            {formatCurrency(product.price)}
                                        </span>
                                        {product.originalPrice && product.originalPrice > product.price && (
                                            <span className="text-sm text-muted-foreground line-through">
                                                {formatCurrency(product.originalPrice)}
                                            </span>
                                        )}
                                    </div>
                                    <div className="flex items-center justify-between mt-3">
                                        <span className="text-xs text-muted-foreground">
                                            {locale === 'vi' ? 'Đã thích' : 'Liked'}{' '}
                                            {new Date(product.likedAt).toLocaleDateString(locale === 'vi' ? 'vi-VN' : 'en-US')}
                                        </span>
                                        <ExternalLink className="h-4 w-4 text-muted-foreground" />
                                    </div>
                                </CardContent>
                            </Card>
                        </Link>
                    ))}
                </div>
            )}
        </div>
    );
}
