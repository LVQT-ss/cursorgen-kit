import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { ProductStatus } from '@prisma/client';

import { LeaderboardService } from '../leaderboard/leaderboard.service';

@Injectable()
export class SyncService {
    constructor(
        private prisma: PrismaService,
        private leaderboardService: LeaderboardService
    ) { }

    async getVersions() {
        const [
            lastProduct,
            lastCategory,
            lastPost,
            lastSkin,
            lastTopupService
        ] = await Promise.all([
            this.prisma.product.findFirst({
                orderBy: { updatedAt: 'desc' },
                select: { updatedAt: true }
            }),
            this.prisma.category.findFirst({
                orderBy: { updatedAt: 'desc' },
                select: { updatedAt: true }
            }),
            this.prisma.blogPost.findFirst({
                orderBy: { updatedAt: 'desc' },
                select: { updatedAt: true }
            }),
            this.prisma.cs2Skin.findFirst({
                orderBy: { updatedAt: 'desc' },
                select: { updatedAt: true }
            }),
            this.prisma.gameTopupService.findFirst({
                orderBy: { updatedAt: 'desc' },
                select: { updatedAt: true }
            })
        ]);

        return {
            products: lastProduct?.updatedAt.getTime() || 0,
            categories: lastCategory?.updatedAt.getTime() || 0,
            blog: lastPost?.updatedAt.getTime() || 0,
            skins: lastSkin?.updatedAt.getTime() || 0,
            topupServices: lastTopupService?.updatedAt.getTime() || 0,
            leaderboard: (await this.leaderboardService.getLeaderboardData()).updatedAt || 0
        };
    }

    async getFullDump() {
        const [
            categories,
            products,
            skins,
            topupServices,
            blogPosts
        ] = await Promise.all([
            this.prisma.category.findMany({
                include: { domainType: true }
            }),
            this.prisma.product.findMany({
                where: {
                    status: ProductStatus.ACTIVE,
                    parentProductId: null, // Only parent products, not plan children
                },
                include: {
                    category: {
                        include: { domainType: true } // Needed for frontend URL building
                    },
                    children: { // Include plan children for detail page edition selector
                        where: { status: ProductStatus.ACTIVE },
                        select: {
                            id: true,
                            nameVi: true,
                            nameEn: true,
                            price: true,
                            planType: true,
                            planNameVi: true,
                            planNameEn: true,
                            status: true,
                            thumbnail: true,
                        },
                        orderBy: { price: 'asc' },
                    },
                    _count: {
                        select: {
                            accounts: true,
                            children: true,
                            orderItems: true,
                            comments: { where: { isApproved: true } },
                        }
                    }
                }
            }),
            this.prisma.cs2Skin.findMany({
                where: { isAvailable: true }
            }),
            this.prisma.gameTopupService.findMany(),
            this.prisma.blogPost.findMany({
                where: { status: 'PUBLISHED' },
                include: { category: true }
            })
        ]);

        // Batch fetch average ratings for all products
        const productIds = products.map(p => p.id);
        const ratingAggregates = productIds.length > 0
            ? await this.prisma.productComment.groupBy({
                by: ['productId'],
                where: {
                    productId: { in: productIds },
                    rating: { not: null },
                    isApproved: true,
                },
                _avg: { rating: true },
                _count: { rating: true },
            })
            : [];

        const ratingMap = new Map(
            ratingAggregates.map(r => [r.productId, {
                averageRating: Math.round((r._avg.rating || 0) * 10) / 10,
                totalRatings: r._count.rating,
            }])
        );

        return {
            version: Date.now(),
            categories,
            products: products.map(p => ({
                ...p,
                stockCount: p.stockCount || p._count.accounts,
                averageRating: ratingMap.get(p.id)?.averageRating || 0,
                totalRatings: ratingMap.get(p.id)?.totalRatings || 0,
            })),
            skins,
            topupServices,
            blogPosts,
            leaderboard: await this.leaderboardService.getLeaderboardData()
        };
    }
}
