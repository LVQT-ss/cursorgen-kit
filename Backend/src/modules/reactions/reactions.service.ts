import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { CreateCommentDto, UpdateCommentDto, AdminUpdateCommentDto } from './dto';

@Injectable()
export class ReactionsService {
    constructor(private readonly prisma: PrismaService) { }

    // ============================================
    // LIKES
    // ============================================

    /**
     * Toggle like on a product
     * Returns true if liked, false if unliked
     */
    async toggleLike(userId: string, productId: string): Promise<{ liked: boolean; likeCount: number }> {
        // Check product exists
        const product = await this.prisma.product.findUnique({
            where: { id: productId },
        });

        if (!product) {
            throw new NotFoundException('Product not found');
        }

        // Check if already liked
        const existingLike = await this.prisma.productLike.findUnique({
            where: {
                userId_productId: { userId, productId },
            },
        });

        if (existingLike) {
            // Unlike
            await this.prisma.$transaction([
                this.prisma.productLike.delete({
                    where: { id: existingLike.id },
                }),
                this.prisma.product.update({
                    where: { id: productId },
                    data: { likeCount: { decrement: 1 } },
                }),
            ]);

            const updatedProduct = await this.prisma.product.findUnique({
                where: { id: productId },
                select: { likeCount: true },
            });

            return { liked: false, likeCount: updatedProduct?.likeCount || 0 };
        } else {
            // Like
            await this.prisma.$transaction([
                this.prisma.productLike.create({
                    data: { userId, productId },
                }),
                this.prisma.product.update({
                    where: { id: productId },
                    data: { likeCount: { increment: 1 } },
                }),
            ]);

            const updatedProduct = await this.prisma.product.findUnique({
                where: { id: productId },
                select: { likeCount: true },
            });

            return { liked: true, likeCount: updatedProduct?.likeCount || 0 };
        }
    }

    /**
     * Check if user has liked a product
     */
    async hasLiked(userId: string, productId: string): Promise<boolean> {
        const like = await this.prisma.productLike.findUnique({
            where: {
                userId_productId: { userId, productId },
            },
        });
        return !!like;
    }

    /**
     * Get like count and user's like status for a product
     * Also returns canReview to help frontend decide if showing review button
     */
    async getLikeInfo(productId: string, userId?: string): Promise<{
        likeCount: number;
        userHasLiked: boolean;
        canReview: boolean;
        hasReviewed: boolean;
    }> {
        const product = await this.prisma.product.findUnique({
            where: { id: productId },
            select: { likeCount: true },
        });

        if (!product) {
            throw new NotFoundException('Product not found');
        }

        let userHasLiked = false;
        let canReview = false;
        let hasReviewed = false;

        if (userId) {
            // Parallel queries for performance
            const [liked, hasPurchased, existingComment] = await Promise.all([
                this.hasLiked(userId, productId),
                // Check if user has purchased
                this.prisma.orderItem.findFirst({
                    where: {
                        productId,
                        order: {
                            userId,
                            status: { in: ['COMPLETED', 'PAID'] },
                        },
                    },
                    select: { id: true },
                }),
                // Check if user already reviewed
                this.prisma.productComment.findFirst({
                    where: {
                        userId,
                        productId,
                        parentId: null,
                    },
                    select: { id: true },
                }),
            ]);

            userHasLiked = liked;
            hasReviewed = !!existingComment;
            canReview = !!hasPurchased && !hasReviewed; // Đã mua + chưa review
        }

        return {
            likeCount: product.likeCount,
            userHasLiked,
            canReview,
            hasReviewed,
        };
    }

    /**
     * Get products liked by user
     */
    async getUserLikedProducts(userId: string, page = 1, limit = 20) {
        const skip = (page - 1) * limit;

        const [likes, total] = await Promise.all([
            this.prisma.productLike.findMany({
                where: { userId },
                include: {
                    product: {
                        select: {
                            id: true,
                            slugVi: true,
                            slugEn: true,
                            nameVi: true,
                            nameEn: true,
                            price: true,
                            originalPrice: true,
                            thumbnail: true,
                            likeCount: true,
                        },
                    },
                },
                orderBy: { createdAt: 'desc' },
                skip,
                take: limit,
            }),
            this.prisma.productLike.count({ where: { userId } }),
        ]);

        return {
            items: likes.map((l) => l.product),
            pagination: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit),
            },
        };
    }

    // ============================================
    // COMMENTS
    // ============================================

    /**
     * Create a new comment
     * Rules:
     * 1. User must have purchased this product
     * 2. User can only comment once per product (but can reply to other comments)
     */
    async createComment(userId: string, productId: string, dto: CreateCommentDto) {
        // Check product exists
        const product = await this.prisma.product.findUnique({
            where: { id: productId },
        });

        if (!product) {
            throw new NotFoundException('Product not found');
        }

        // If this is a reply, skip purchase check (anyone can reply)
        if (!dto.parentId) {
            // Check if user has purchased this product
            const hasPurchased = await this.prisma.orderItem.findFirst({
                where: {
                    productId,
                    order: {
                        userId,
                        status: { in: ['COMPLETED', 'PAID'] }, // Only count successful orders
                    },
                },
            });

            if (!hasPurchased) {
                throw new ForbiddenException('Bạn chỉ có thể đánh giá sản phẩm đã mua');
            }

            // Check if user already has a comment on this product (top-level only)
            const existingComment = await this.prisma.productComment.findFirst({
                where: {
                    userId,
                    productId,
                    parentId: null, // Only top-level comments count
                },
            });

            if (existingComment) {
                throw new ForbiddenException('Bạn đã đánh giá sản phẩm này rồi');
            }
        }

        // If replying, check parent comment exists
        if (dto.parentId) {
            const parentComment = await this.prisma.productComment.findUnique({
                where: { id: dto.parentId },
            });

            if (!parentComment || parentComment.productId !== productId) {
                throw new NotFoundException('Parent comment not found');
            }
        }

        return this.prisma.productComment.create({
            data: {
                userId,
                productId,
                content: dto.content,
                rating: dto.parentId ? null : dto.rating, // Only allow rating on top-level comments
                parentId: dto.parentId,
            },
            include: {
                user: {
                    select: {
                        id: true,
                        fullName: true,
                        avatar: true,
                    },
                },
            },
        });
    }


    /**
     * Get comments for a product (paginated)
     */
    async getProductComments(
        productId: string,
        page = 1,
        limit = 10,
        includeReplies = true,
    ) {
        const skip = (page - 1) * limit;

        // Only get top-level comments (no parentId)
        const where = {
            productId,
            parentId: null,
            isApproved: true,
        };

        const [comments, total] = await Promise.all([
            this.prisma.productComment.findMany({
                where,
                include: {
                    user: {
                        select: {
                            id: true,
                            fullName: true,
                            avatar: true,
                        },
                    },
                    ...(includeReplies && {
                        replies: {
                            where: { isApproved: true },
                            include: {
                                user: {
                                    select: {
                                        id: true,
                                        fullName: true,
                                        avatar: true,
                                    },
                                },
                            },
                            orderBy: { createdAt: 'asc' },
                        },
                    }),
                },
                orderBy: { createdAt: 'desc' },
                skip,
                take: limit,
            }),
            this.prisma.productComment.count({ where }),
        ]);

        // Calculate average rating
        const avgRating = await this.prisma.productComment.aggregate({
            where: {
                productId,
                rating: { not: null },
                isApproved: true,
            },
            _avg: { rating: true },
            _count: { rating: true },
        });

        return {
            items: comments,
            stats: {
                averageRating: avgRating._avg.rating || 0,
                totalRatings: avgRating._count.rating,
            },
            pagination: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit),
            },
        };
    }

    /**
     * Update own comment
     */
    async updateComment(userId: string, commentId: string, dto: UpdateCommentDto) {
        const comment = await this.prisma.productComment.findUnique({
            where: { id: commentId },
        });

        if (!comment) {
            throw new NotFoundException('Comment not found');
        }

        if (comment.userId !== userId) {
            throw new ForbiddenException('You can only edit your own comments');
        }

        return this.prisma.productComment.update({
            where: { id: commentId },
            data: dto,
            include: {
                user: {
                    select: {
                        id: true,
                        fullName: true,
                        avatar: true,
                    },
                },
            },
        });
    }

    /**
     * Delete own comment
     */
    async deleteComment(userId: string, commentId: string) {
        const comment = await this.prisma.productComment.findUnique({
            where: { id: commentId },
        });

        if (!comment) {
            throw new NotFoundException('Comment not found');
        }

        if (comment.userId !== userId) {
            throw new ForbiddenException('You can only delete your own comments');
        }

        await this.prisma.productComment.delete({
            where: { id: commentId },
        });

        return { success: true };
    }

    // ============================================
    // ADMIN METHODS
    // ============================================

    /**
     * Admin: Get all comments (including unapproved)
     */
    async adminGetComments(page = 1, limit = 20, isApproved?: boolean) {
        const skip = (page - 1) * limit;
        const where = isApproved !== undefined ? { isApproved } : {};

        const [comments, total] = await Promise.all([
            this.prisma.productComment.findMany({
                where,
                include: {
                    user: {
                        select: {
                            id: true,
                            fullName: true,
                            email: true,
                        },
                    },
                    product: {
                        select: {
                            id: true,
                            nameVi: true,
                            nameEn: true,
                            slugVi: true,
                        },
                    },
                },
                orderBy: { createdAt: 'desc' },
                skip,
                take: limit,
            }),
            this.prisma.productComment.count({ where }),
        ]);

        return {
            items: comments,
            pagination: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit),
            },
        };
    }

    /**
     * Admin: Update comment (approve/unapprove)
     */
    async adminUpdateComment(commentId: string, dto: AdminUpdateCommentDto) {
        const comment = await this.prisma.productComment.findUnique({
            where: { id: commentId },
        });

        if (!comment) {
            throw new NotFoundException('Comment not found');
        }

        return this.prisma.productComment.update({
            where: { id: commentId },
            data: dto,
        });
    }

    /**
     * Admin: Delete any comment
     */
    async adminDeleteComment(commentId: string) {
        const comment = await this.prisma.productComment.findUnique({
            where: { id: commentId },
        });

        if (!comment) {
            throw new NotFoundException('Comment not found');
        }

        // Delete all replies first
        await this.prisma.productComment.deleteMany({
            where: { parentId: commentId },
        });

        await this.prisma.productComment.delete({
            where: { id: commentId },
        });

        return { success: true };
    }
}
