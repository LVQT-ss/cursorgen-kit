'use client';

import { useState, useCallback } from 'react';
import { Heart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { productReactionsApi } from '@/lib/api/reactions.api';
import { useAuthStore } from '@/stores/auth.store';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';
import { useLocale } from 'next-intl';

interface ProductLikeButtonProps {
    productId: string;
    initialLikeCount?: number;
    initialLiked?: boolean;
    size?: 'sm' | 'md' | 'lg';
    showCount?: boolean;
    className?: string;
}

export function ProductLikeButton({
    productId,
    initialLikeCount = 0,
    initialLiked = false,
    size = 'md',
    showCount = true,
    className,
}: ProductLikeButtonProps) {
    const [liked, setLiked] = useState(initialLiked);
    const [likeCount, setLikeCount] = useState(initialLikeCount);
    const [isLoading, setIsLoading] = useState(false);

    const { isAuthenticated } = useAuthStore();
    const router = useRouter();
    const locale = useLocale();

    const handleLike = useCallback(async () => {
        if (!isAuthenticated) {
            toast.error(
                locale === 'vi'
                    ? 'Vui lòng đăng nhập để thích sản phẩm'
                    : 'Please login to like this product'
            );
            router.push(`/${locale}/login`);
            return;
        }

        if (isLoading) return;

        setIsLoading(true);
        try {
            const result = await productReactionsApi.toggleLike(productId);
            setLiked(result.liked);
            setLikeCount(result.likeCount);

            toast.success(
                result.liked
                    ? (locale === 'vi' ? 'Đã thích' : 'Liked')
                    : (locale === 'vi' ? 'Đã bỏ thích' : 'Unliked')
            );
        } catch (error) {
            console.error('Failed to toggle like:', error);
            toast.error(
                locale === 'vi'
                    ? 'Không thể thực hiện thao tác'
                    : 'Failed to perform action'
            );
        } finally {
            setIsLoading(false);
        }
    }, [isAuthenticated, isLoading, locale, productId, router]);

    const sizeClasses = {
        sm: 'h-8 px-2 text-sm gap-1',
        md: 'h-10 px-3 text-base gap-1.5',
        lg: 'h-12 px-4 text-lg gap-2',
    };

    const iconSizes = {
        sm: 14,
        md: 18,
        lg: 22,
    };

    return (
        <Button
            variant={liked ? 'default' : 'outline'}
            size="sm"
            onClick={handleLike}
            disabled={isLoading}
            className={cn(
                sizeClasses[size],
                'transition-all duration-200',
                liked && 'bg-red-500 hover:bg-red-600 border-red-500 text-white',
                !liked && 'hover:border-red-300 hover:text-red-500',
                className
            )}
        >
            <Heart
                size={iconSizes[size]}
                className={cn(
                    'transition-all duration-200',
                    liked && 'fill-current',
                    isLoading && 'animate-pulse'
                )}
            />
            {showCount && (
                <span className="font-medium">
                    {likeCount > 0 ? likeCount.toLocaleString() : ''}
                </span>
            )}
        </Button>
    );
}

export default ProductLikeButton;
