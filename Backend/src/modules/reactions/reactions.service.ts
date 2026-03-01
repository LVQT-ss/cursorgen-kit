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
     * Get all product IDs in the same family (parent + children + sibling variants)
     * This allows purchase check to work across plans AND sibling variants
     */
    private async getProductFamilyIds(productId: string): Promise<string[]> {
        const product = await this.prisma.product.findUnique({
            where: { id: productId },
            select: { id: true, parentProductId: true, nameVi: true, nameEn: true, categoryId: true },
        });

        if (!product) return [productId];

        const ids = new Set<string>([productId]);

        // If this is a child, get parent and all siblings
        if (product.parentProductId) {
            ids.add(product.parentProductId);
            const siblings = await this.prisma.product.findMany({
                where: { parentProductId: product.parentProductId },
                select: { id: true },
            });
            siblings.forEach(s => ids.add(s.id));
        } else {
            // If this is a parent, get all children
            const children = await this.prisma.product.findMany({
                where: { parentProductId: productId },
                select: { id: true },
            });
            children.forEach(c => ids.add(c.id));
        }

        // Also include sibling variants (same base name, same category)
        const baseName = this.extractBaseName(product.nameVi || product.nameEn || '');
        if (baseName && baseName.length >= 3) {
            const siblingVariants = await this.prisma.product.findMany({
                where: {
                    categoryId: product.categoryId,
                    id: { not: productId },
                    parentProductId: null,
                    OR: [
                        { nameVi: { contains: baseName, mode: 'insensitive' } },
                        { nameEn: { contains: baseName, mode: 'insensitive' } },
                    ],
                },
                select: { id: true, nameVi: true, nameEn: true },
            });
            siblingVariants
                .filter(s => this.extractBaseName(s.nameVi || s.nameEn || '') === baseName)
                .forEach(s => ids.add(s.id));
        }

        return Array.from(ids);
    }

    /**
     * Extract base product name (shared with ProductsService logic)
     */
    private extractBaseName(name: string): string {
        return name
            .replace(/\s*\([^)]*\)\s*$/g, '')
            .replace(/^(Nâng cấp|Tài khoản)\s+/i, '')
            .replace(/^(Upgrade|Account)\s+/i, '')
            .replace(/\s+\d+\s*(ngày|tháng|năm|thang|nam|ngay)\b.*$/i, '')
            .replace(/\s+v[iĩ]nh vi[eễ]n\b.*$/i, '')
            .replace(/\s+\d+\s*(days?|months?|years?|mo)\b.*$/i, '')
            .replace(/\s+lifetime\b.*$/i, '')
            .replace(/\s*-\s*(Dùng chung|Dùng riêng|Shared|Private)\s*$/i, '')
            .replace(/\s+chính chủ\s*$/i, '')
            .replace(/[\s-]+$/, '')
            .trim();
    }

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
            // Get product family IDs (parent + all children/plans)
            const familyIds = await this.getProductFamilyIds(productId);

            // Parallel queries for performance
            const [liked, hasPurchased, existingComment] = await Promise.all([
                this.hasLiked(userId, productId),
                // Check if user has purchased ANY product in the family
                this.prisma.orderItem.findFirst({
                    where: {
                        productId: { in: familyIds },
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
    async createComment(userId: string, productId: string, dto: CreateCommentDto, userRole?: string) {
        // Check product exists
        const product = await this.prisma.product.findUnique({
            where: { id: productId },
        });

        if (!product) {
            throw new NotFoundException('Product not found');
        }

        // Admin/SuperAdmin can always comment/reply without purchase check
        const isAdmin = userRole === 'ADMIN' || userRole === 'SUPER_ADMIN';

        if (!isAdmin) {
            // Get product family IDs (parent + all children/plans)
            const familyIds = await this.getProductFamilyIds(productId);

            // Check if user has purchased ANY product in the family
            const hasPurchased = await this.prisma.orderItem.findFirst({
                where: {
                    productId: { in: familyIds },
                    order: {
                        userId,
                        status: { in: ['COMPLETED', 'PAID'] },
                    },
                },
            });

            if (!hasPurchased) {
                throw new ForbiddenException('Bạn chỉ có thể đánh giá sản phẩm đã mua');
            }

            // For top-level comments: check if user already reviewed
            if (!dto.parentId) {
                const existingComment = await this.prisma.productComment.findFirst({
                    where: {
                        userId,
                        productId,
                        parentId: null,
                    },
                });

                if (existingComment) {
                    throw new ForbiddenException('Bạn đã đánh giá sản phẩm này rồi');
                }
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
