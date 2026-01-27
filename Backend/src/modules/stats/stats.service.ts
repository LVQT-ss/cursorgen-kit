import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { OrderStatus } from '@prisma/client';

@Injectable()
export class StatsService {
    constructor(private readonly prisma: PrismaService) { }

    async getDashboardStats() {
        // 1. Total Users
        const totalUsers = await this.prisma.user.count();

        // 2. Total Revenue (Completed/Paid Orders)
        // Assuming 'PAID' or 'COMPLETED' status implies revenue. 
        // Let's use 'COMPLETED' + 'PAID' (if exists, checking schema would be best but safe assumption for now based on context)
        // Actually, looking at OrderStatus enum from previous files: PENDING, PAID, COMPLETED, CANCELLED, REFUNDED.
        const revenueResult = await this.prisma.order.aggregate({
            where: {
                status: {
                    in: [OrderStatus.PAID, OrderStatus.COMPLETED],
                },
            },
            _sum: {
                total: true,
            },
        });
        const totalRevenue = revenueResult._sum.total || 0;

        // 3. Total Orders
        const totalOrders = await this.prisma.order.count();

        // 4. Pending Orders (Action Required)
        const pendingOrders = await this.prisma.order.count({
            where: {
                status: {
                    in: [OrderStatus.PENDING, OrderStatus.PAID], // PAID might need manual delivery if not auto
                },
            },
        });

        // 5. Recent Orders (Last 5)
        // We can fetch this separately or here. Let's return stats for now.

        // 6. Products Count
        const totalProducts = await this.prisma.product.count({ where: { status: 'ACTIVE' } });

        return {
            totalUsers,
            totalRevenue: Number(totalRevenue), // Decimal to Number
            totalOrders,
            pendingOrders,
            totalProducts,
        };
    }
}
