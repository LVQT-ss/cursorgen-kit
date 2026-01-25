import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';

@Injectable()
export class SyncService {
    constructor(private prisma: PrismaService) { }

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
            topupServices: lastTopupService?.updatedAt.getTime() || 0
        };
    }
}
