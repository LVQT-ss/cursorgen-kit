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
                    _count: { select: { accounts: true } } // needed for stock display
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

        return {
            version: Date.now(),
            categories,
            products: products.map(p => ({
                ...p,
                stockCount: p.stockCount || p._count.accounts, // Ensure stock is consistent
                // Compact data if needed, but for now sending full object per user request
            })),
            skins,
            topupServices,
            blogPosts,
            leaderboard: await this.leaderboardService.getLeaderboardData()
        };
    }
}
