'use client';

import { useState, useEffect, useCallback } from 'react';
import { MessageSquare, Star, Send, Trash2, User, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { productReactionsApi } from '@/lib/api/reactions.api';
import { useAuthStore } from '@/stores/auth.store';
import { toast } from 'sonner';
import { useLocale } from 'next-intl';
import type { ProductComment, ProductCommentStats } from '@/types';
import { formatDistanceToNow } from 'date-fns';
import { vi, enUS } from 'date-fns/locale';

interface ProductCommentsProps {
    productId: string;
    className?: string;
}

// Star Rating Component
function StarRating({
    rating,
    onChange,
    readonly = false,
    size = 'md'
}: {
    rating: number;
    onChange?: (rating: number) => void;
    readonly?: boolean;
    size?: 'sm' | 'md' | 'lg';
}) {
    const [hoverRating, setHoverRating] = useState(0);

    const sizeClasses = {
        sm: 'h-4 w-4',
        md: 'h-5 w-5',
        lg: 'h-6 w-6',
    };

    return (
        <div className="flex gap-0.5">
            {[1, 2, 3, 4, 5].map((star) => (
                <button
                    key={star}
                    type="button"
                    disabled={readonly}
                    onClick={() => onChange?.(star)}
                    onMouseEnter={() => !readonly && setHoverRating(star)}
                    onMouseLeave={() => !readonly && setHoverRating(0)}
                    className={cn(
                        'transition-colors',
                        !readonly && 'cursor-pointer hover:scale-110',
                        readonly && 'cursor-default'
                    )}
                >
                    <Star
                        className={cn(
                            sizeClasses[size],
                            'transition-colors',
                            (hoverRating || rating) >= star
                                ? 'fill-yellow-400 text-yellow-400'
                                : 'text-gray-300'
                        )}
                    />
                </button>
            ))}
        </div>
    );
}

// Comment Form Component
function CommentForm({
    productId,
    parentId,
    onSuccess,
    onCancel,
    canReview = true,
    hasReviewed = false,
}: {
    productId: string;
    parentId?: string;
    onSuccess: (comment: ProductComment) => void;
    onCancel?: () => void;
    canReview?: boolean;
    hasReviewed?: boolean;
}) {
    const [content, setContent] = useState('');
    const [rating, setRating] = useState(0);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const { isAuthenticated } = useAuthStore();
    const locale = useLocale();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!content.trim()) {
            toast.error(locale === 'vi' ? 'Vui lòng nhập nội dung' : 'Please enter content');
            return;
        }

        setIsSubmitting(true);
        try {
            const newComment = await productReactionsApi.createComment(
                productId,
                content.trim(),
                rating > 0 ? rating : undefined,
                parentId
            );

            setContent('');
            setRating(0);
            onSuccess(newComment);

            toast.success(locale === 'vi' ? 'Đã đăng bình luận' : 'Comment posted');
        } catch (error: any) {
            console.error('Failed to post comment:', error);
            // Extract error message from API response
            const errorMessage = error?.response?.data?.message
                || error?.message
                || (locale === 'vi' ? 'Không thể đăng bình luận' : 'Failed to post comment');
            toast.error(errorMessage);
        } finally {
            setIsSubmitting(false);
        }
    };

    if (!isAuthenticated) {
        return (
            <div className="text-center py-4 text-muted-foreground">
                {locale === 'vi'
                    ? 'Vui lòng đăng nhập để bình luận'
                    : 'Please login to comment'}
            </div>
        );
    }

    // Show message if user cannot review (not purchased or already reviewed)
    // Only apply to top-level comments, not replies
    if (!parentId) {
        if (hasReviewed) {
            return (
                <div className="text-center py-4 text-muted-foreground bg-muted/50 rounded-lg">
                    {locale === 'vi'
                        ? '✅ Bạn đã đánh giá sản phẩm này rồi'
                        : '✅ You have already reviewed this product'}
                </div>
            );
        }
        if (!canReview) {
            return (
                <div className="text-center py-4 text-muted-foreground bg-muted/50 rounded-lg">
                    {locale === 'vi'
                        ? '🛒 Mua sản phẩm này để có thể đánh giá'
                        : '🛒 Purchase this product to leave a review'}
                </div>
            );
        }
    }

    return (
        <form onSubmit={handleSubmit} className="space-y-3">
            {!parentId && (
                <div className="flex items-center gap-2">
                    <span className="text-sm text-muted-foreground">
                        {locale === 'vi' ? 'Đánh giá:' : 'Rating:'}
                    </span>
                    <StarRating rating={rating} onChange={setRating} />
                </div>
            )}

            <Textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder={
                    parentId
                        ? (locale === 'vi' ? 'Viết trả lời...' : 'Write a reply...')
                        : (locale === 'vi' ? 'Viết bình luận của bạn...' : 'Write your comment...')
                }
                rows={3}
                className="resize-none"
            />

            <div className="flex justify-end gap-2">
                {onCancel && (
                    <Button type="button" variant="ghost" onClick={onCancel}>
                        {locale === 'vi' ? 'Hủy' : 'Cancel'}
                    </Button>
                )}
                <Button type="submit" disabled={isSubmitting || !content.trim()}>
                    {isSubmitting ? (
                        <Loader2 className="h-4 w-4 animate-spin mr-2" />
                    ) : (
                        <Send className="h-4 w-4 mr-2" />
                    )}
                    {locale === 'vi' ? 'Gửi' : 'Send'}
                </Button>
            </div>
        </form>
    );
}

// Single Comment Component
function CommentItem({
    comment,
    productId,
    onDelete,
    onReplySuccess,
}: {
    comment: ProductComment;
    productId: string;
    onDelete: (commentId: string) => void;
    onReplySuccess: (reply: ProductComment, parentId: string) => void;
}) {
    const [showReplyForm, setShowReplyForm] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);

    const { user } = useAuthStore();
    const locale = useLocale();

    const isOwner = user?.id === comment.userId;

    const handleDelete = async () => {
        if (!confirm(locale === 'vi' ? 'Xóa bình luận này?' : 'Delete this comment?')) {
            return;
        }

        setIsDeleting(true);
        try {
            await productReactionsApi.deleteComment(productId, comment.id);
            onDelete(comment.id);
            toast.success(locale === 'vi' ? 'Đã xóa' : 'Deleted');
        } catch (error) {
            toast.error(locale === 'vi' ? 'Không thể xóa bình luận' : 'Failed to delete');
        } finally {
            setIsDeleting(false);
        }
    };

    const dateLocale = locale === 'vi' ? vi : enUS;

    return (
        <div className="space-y-3">
            <div className="flex gap-3">
                <Avatar className="h-10 w-10">
                    <AvatarImage src={comment.user.avatar} />
                    <AvatarFallback>
                        <User className="h-5 w-5" />
                    </AvatarFallback>
                </Avatar>

                <div className="flex-1 space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-medium">{comment.user.fullName || 'User'}</span>
                        {comment.rating && (
                            <StarRating rating={comment.rating} readonly size="sm" />
                        )}
                        <span className="text-xs text-muted-foreground">
                            {formatDistanceToNow(new Date(comment.createdAt), {
                                addSuffix: true,
                                locale: dateLocale
                            })}
                        </span>
                    </div>

                    <p className="text-sm text-foreground/90">{comment.content}</p>

                    <div className="flex items-center gap-2 pt-1">
                        <Button
                            variant="ghost"
                            size="sm"
                            className="h-7 text-xs"
                            onClick={() => setShowReplyForm(!showReplyForm)}
                        >
                            <MessageSquare className="h-3 w-3 mr-1" />
                            {locale === 'vi' ? 'Trả lời' : 'Reply'}
                        </Button>

                        {isOwner && (
                            <Button
                                variant="ghost"
                                size="sm"
                                className="h-7 text-xs text-destructive hover:text-destructive"
                                onClick={handleDelete}
                                disabled={isDeleting}
                            >
                                {isDeleting ? (
                                    <Loader2 className="h-3 w-3 animate-spin" />
                                ) : (
                                    <Trash2 className="h-3 w-3" />
                                )}
                            </Button>
                        )}
                    </div>
                </div>
            </div>

            {/* Reply Form */}
            {showReplyForm && (
                <div className="ml-12 pl-4 border-l-2 border-muted">
                    <CommentForm
                        productId={productId}
                        parentId={comment.id}
                        onSuccess={(reply) => {
                            onReplySuccess(reply, comment.id);
                            setShowReplyForm(false);
                        }}
                        onCancel={() => setShowReplyForm(false)}
                    />
                </div>
            )}

            {/* Replies */}
            {comment.replies && comment.replies.length > 0 && (
                <div className="ml-12 pl-4 border-l-2 border-muted space-y-4">
                    {comment.replies.map((reply) => (
                        <CommentItem
                            key={reply.id}
                            comment={reply}
                            productId={productId}
                            onDelete={onDelete}
                            onReplySuccess={onReplySuccess}
                        />
                    ))}
                </div>
            )}
        </div>
    );
}

// Main Comments Component
export function ProductComments({ productId, className }: ProductCommentsProps) {
    const [comments, setComments] = useState<ProductComment[]>([]);
    const [stats, setStats] = useState<ProductCommentStats>({ averageRating: 0, totalRatings: 0 });
    const [isLoading, setIsLoading] = useState(true);
    const [page, setPage] = useState(1);
    const [hasMore, setHasMore] = useState(false);
    const [canReview, setCanReview] = useState(false);
    const [hasReviewed, setHasReviewed] = useState(false);

    const locale = useLocale();
    const { isAuthenticated } = useAuthStore();

    const fetchComments = useCallback(async (pageNum: number, append = false) => {
        try {
            const response = await productReactionsApi.getComments(productId, pageNum, 10);

            if (append) {
                setComments((prev) => [...prev, ...response.items]);
            } else {
                setComments(response.items);
            }

            setStats(response.stats);
            setHasMore(pageNum < response.pagination.totalPages);
        } catch (error) {
            console.error('Failed to fetch comments:', error);
        } finally {
            setIsLoading(false);
        }
    }, [productId]);

    // Fetch review permission status
    const fetchReviewStatus = useCallback(async () => {
        if (!isAuthenticated) {
            setCanReview(false);
            setHasReviewed(false);
            return;
        }
        try {
            const likeInfo = await productReactionsApi.getLikeInfo(productId);
            setCanReview(likeInfo.canReview);
            setHasReviewed(likeInfo.hasReviewed);
        } catch (error) {
            console.error('Failed to fetch review status:', error);
        }
    }, [productId, isAuthenticated]);

    useEffect(() => {
        fetchComments(1);
        fetchReviewStatus();
    }, [fetchComments, fetchReviewStatus]);

    const handleNewComment = (comment: ProductComment) => {
        setComments((prev) => [comment, ...prev]);
        setHasReviewed(true); // Mark as reviewed after successful comment
        setCanReview(false);
    };

    const handleDelete = (commentId: string) => {
        setComments((prev) => prev.filter((c) => c.id !== commentId));
    };

    const handleReplySuccess = (reply: ProductComment, parentId: string) => {
        setComments((prev) =>
            prev.map((c) =>
                c.id === parentId
                    ? { ...c, replies: [...(c.replies || []), reply] }
                    : c
            )
        );
    };

    const loadMore = () => {
        const nextPage = page + 1;
        setPage(nextPage);
        fetchComments(nextPage, true);
    };

    return (
        <Card className={cn('', className)}>
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <MessageSquare className="h-5 w-5" />
                    {locale === 'vi' ? 'Bình luận & Đánh giá' : 'Comments & Reviews'}
                    {stats.totalRatings > 0 && (
                        <Badge variant="secondary" className="ml-2">
                            <Star className="h-3 w-3 fill-yellow-400 text-yellow-400 mr-1" />
                            {stats.averageRating.toFixed(1)} ({stats.totalRatings})
                        </Badge>
                    )}
                </CardTitle>
            </CardHeader>

            <CardContent className="space-y-6">
                {/* Comment Form */}
                <CommentForm
                    productId={productId}
                    onSuccess={handleNewComment}
                    canReview={canReview}
                    hasReviewed={hasReviewed}
                />

                {/* Divider */}
                <div className="border-t" />

                {/* Comments List */}
                {isLoading ? (
                    <div className="flex justify-center py-8">
                        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                    </div>
                ) : comments.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                        {locale === 'vi'
                            ? 'Chưa có bình luận nào. Hãy là người đầu tiên!'
                            : 'No comments yet. Be the first!'}
                    </div>
                ) : (
                    <div className="space-y-6">
                        {comments.map((comment) => (
                            <CommentItem
                                key={comment.id}
                                comment={comment}
                                productId={productId}
                                onDelete={handleDelete}
                                onReplySuccess={handleReplySuccess}
                            />
                        ))}

                        {hasMore && (
                            <div className="text-center">
                                <Button variant="outline" onClick={loadMore}>
                                    {locale === 'vi' ? 'Xem thêm' : 'Load more'}
                                </Button>
                            </div>
                        )}
                    </div>
                )}
            </CardContent>
        </Card>
    );
}

export default ProductComments;
