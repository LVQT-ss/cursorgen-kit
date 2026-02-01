import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { UserRole } from '@prisma/client';

@Injectable()
export class LeaderboardService {
    private cache: any = null;
    private lastUpdated = 0;
    private readonly CACHE_TTL = 15 * 60 * 1000; // 15 Minutes

    constructor(private prisma: PrismaService) { }

    async getLeaderboardData() {
        // Return cached if fresh
        if (this.cache && (Date.now() - this.lastUpdated < this.CACHE_TTL)) {
            return this.cache;
        }

        // Calculate fresh data
        const [wallet, spending, purchase] = await Promise.all([
            this.getTopWallet(),
            this.getTopSpending(),
            this.getTopPurchase()
        ]);

        this.cache = {
            wallet,
            spending,
            purchase,
            updatedAt: Date.now()
        };
        this.lastUpdated = Date.now();

        return this.cache;
    }

    async getTopWallet(limit = 10) {
        console.log('LeaderboardService.getTopWallet START');
        try {
            const users = await this.prisma.user.findMany({
                where: {
                    role: UserRole.CUSTOMER,
                    status: 'ACTIVE',
                    walletBalance: { gt: 0 }
                },
                orderBy: { walletBalance: 'desc' },
                take: limit,
                select: {
                    id: true,
                    fullName: true,
                    avatar: true,
                    walletBalance: true
                }
            });
            console.log('LeaderboardService.getTopWallet SUCCESS, count:', users.length);
            // Standardize return structure
            return users.map((u, index) => ({
                rank: index + 1,
                userId: u.id,
                user: u,
                walletBalance: u.walletBalance
            }));
        } catch (error) {
            console.error('LeaderboardService.getTopWallet ERROR:', error);
            throw error;
        }
    }

    async getTopSpending(limit = 10) {
        // Aggregate Orders: Sum total
        // Note: Prisma groupBy is efficient enough for moderate data
        const grouped = await this.prisma.order.groupBy({
            by: ['userId'],
            where: { status: 'COMPLETED' },
            _sum: { total: true },
            orderBy: {
                _sum: { total: 'desc' }
            },
            take: limit,
        });

        if (!grouped || grouped.length === 0) return [];

        // Enrich with User info
        const userIds = grouped.map(g => g.userId);
        const users = await this.prisma.user.findMany({
            where: { id: { in: userIds } },
            select: { id: true, fullName: true, avatar: true }
        });

        return grouped.map((item, index) => {
            const user = users.find(u => u.id === item.userId);
            return {
                rank: index + 1,
                userId: item.userId,
                user: user || { fullName: 'Unknown', avatar: null },
                totalSpent: item._sum.total || 0 // Handle null total
            };
        });
    }

    async getTopPurchase(limit = 10) {
        // Aggregate Orders: Count
        const grouped = await this.prisma.order.groupBy({
            by: ['userId'],
            where: { status: 'COMPLETED' },
            _count: { id: true },
            orderBy: {
                _count: { id: 'desc' }
            },
            take: limit,
        });

        if (!grouped || grouped.length === 0) return [];

        // Enrich
        const userIds = grouped.map(g => g.userId);
        const users = await this.prisma.user.findMany({
            where: { id: { in: userIds } },
            select: { id: true, fullName: true, avatar: true }
        });

        return grouped.map((item, index) => {
            const user = users.find(u => u.id === item.userId);
            return {
                rank: index + 1,
                userId: item.userId,
                user: user || { fullName: 'Unknown', avatar: null },
                totalOrders: item._count.id || 0
            };
        });
    }

    async getMyRank(userId: string) {
        // This is tricky to calculate efficiently permanently.
        // For now, allow simple query or just return "Not Ranked" if not in Top 100 cache.
        // A full rank calculation requires scanning the whole table.
        // Optimization: Use Redis Sorted Sets (ZREVRANK) if this becomes slow.
        // Current implementation: Just checking cache.

        await this.getLeaderboardData(); // Ensure cache exists

        // Check finding user in cache
        // ... (Simplified for minimal resource usage: Client can find themselves in the full list if we send Top 100)

        return null; // Placeholder
    }
}
