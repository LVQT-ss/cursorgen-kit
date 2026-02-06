import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { OrderStatus } from '@prisma/client';

@Injectable()
export class StatsService {
    // In-memory cache for stats (TTL: 5 minutes)
    private dashboardCache: { data: any; expiry: number } | null = null;
    private revenueCache: Map<string, { data: any; expiry: number }> = new Map();
    private productsCache: { data: any; expiry: number } | null = null;
    private customersCache: { data: any; expiry: number } | null = null;

    private readonly CACHE_TTL = 5 * 60 * 1000; // 5 minutes in ms

    constructor(private readonly prisma: PrismaService) { }

    async getDashboardStats() {
        // Check cache first
        if (this.dashboardCache && Date.now() < this.dashboardCache.expiry) {
            console.log('[StatsService] Returning cached dashboard stats');
            return this.dashboardCache.data;
        }

        console.log('[StatsService] Fetching fresh dashboard stats from DB');

        // 1. Total Users
        const totalUsers = await this.prisma.user.count();

        // 2. Total Revenue (Completed/Paid Orders)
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
                    in: [OrderStatus.PENDING, OrderStatus.PAID],
                },
            },
        });

        // 5. Products Count
        const totalProducts = await this.prisma.product.count({ where: { status: 'ACTIVE' } });

        // 6. Pending Topup Requests
        const pendingTopups = await this.prisma.topupRequest.count({
            where: { status: 'PENDING' }
        });

        // 7. Pending Skin Trades
        const pendingSkinTrades = await this.prisma.skinTradeRequest.count({
            where: { status: 'PENDING' }
        });

        // 8. Pending Withdrawals
        const pendingWithdrawals = await this.prisma.withdrawRequest.count({
            where: { status: 'PENDING' }
        });

        const result = {
            totalUsers,
            totalRevenue: Number(totalRevenue),
            totalOrders,
            pendingOrders,
            totalProducts,
            pendingTopups,
            pendingSkinTrades,
            pendingWithdrawals,
        };

        // Cache the result
        this.dashboardCache = {
            data: result,
            expiry: Date.now() + this.CACHE_TTL
        };

        return result;
    }

    // ==================== REVENUE ANALYTICS ====================
    async getRevenueAnalytics(period: 'day' | 'week' | 'month' | 'year' = 'month') {
        // Check cache first
        const cached = this.revenueCache.get(period);
        if (cached && Date.now() < cached.expiry) {
            console.log(`[StatsService] Returning cached revenue analytics for ${period}`);
            return cached.data;
        }

        console.log(`[StatsService] Fetching fresh revenue analytics for ${period}`);
        const now = new Date();
        let startDate: Date;
        let groupBy: 'day' | 'week' | 'month';

        switch (period) {
            case 'day':
                startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000); // Last 7 days
                groupBy = 'day';
                break;
            case 'week':
                startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000); // Last 30 days
                groupBy = 'day';
                break;
            case 'month':
                startDate = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000); // Last 90 days
                groupBy = 'week';
                break;
            case 'year':
                startDate = new Date(now.getFullYear(), 0, 1); // Start of year
                groupBy = 'month';
                break;
        }

        // Get orders data for chart
        const orders = await this.prisma.order.findMany({
            where: {
                createdAt: { gte: startDate },
                status: { in: [OrderStatus.PAID, OrderStatus.COMPLETED] }
            },
            select: {
                total: true,
                createdAt: true
            },
            orderBy: { createdAt: 'asc' }
        });

        // Aggregate by period
        const chartData = this.aggregateByPeriod(orders, groupBy);

        // Calculate totals
        const totalRevenue = orders.reduce((sum, o) => sum + Number(o.total), 0);

        // Get topup revenue
        const topupOrders = await this.prisma.topupRequest.findMany({
            where: {
                createdAt: { gte: startDate },
                status: 'COMPLETED'
            },
            select: { price: true }
        });
        const topupRevenue = topupOrders.reduce((sum, o) => sum + Number(o.price), 0);

        // Get skin trade revenue
        const skinOrders = await this.prisma.skinTradeRequest.findMany({
            where: {
                createdAt: { gte: startDate },
                status: 'COMPLETED'
            },
            select: { price: true }
        });
        const skinRevenue = skinOrders.reduce((sum, o) => sum + Number(o.price), 0);

        const result = {
            period,
            startDate,
            endDate: now,
            totalRevenue,
            topupRevenue,
            skinRevenue,
            productRevenue: totalRevenue, // Orders are for products
            chartData
        };

        // Cache the result
        this.revenueCache.set(period, {
            data: result,
            expiry: Date.now() + this.CACHE_TTL
        });

        return result;
    }

    private aggregateByPeriod(orders: { total: any; createdAt: Date }[], groupBy: 'day' | 'week' | 'month') {
        const groups = new Map<string, number>();

        orders.forEach(order => {
            const date = new Date(order.createdAt);
            let key: string;

            switch (groupBy) {
                case 'day':
                    key = date.toISOString().split('T')[0];
                    break;
                case 'week':
                    const weekStart = new Date(date);
                    weekStart.setDate(date.getDate() - date.getDay());
                    key = weekStart.toISOString().split('T')[0];
                    break;
                case 'month':
                    key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
                    break;
            }

            groups.set(key, (groups.get(key) || 0) + Number(order.total));
        });

        return Array.from(groups.entries()).map(([date, revenue]) => ({
            date,
            revenue
        }));
    }

    // ==================== PRODUCTS ANALYTICS ====================
    async getProductsAnalytics(limit: number = 10) {
        // Check cache first (ignore limit for caching simplicity - use limit=10 cache)
        if (this.productsCache && Date.now() < this.productsCache.expiry) {
            console.log('[StatsService] Returning cached products analytics');
            return this.productsCache.data;
        }

        console.log('[StatsService] Fetching fresh products analytics');
        // Top selling products
        const topSelling = await this.prisma.product.findMany({
            where: { status: 'ACTIVE' },
            orderBy: { soldCount: 'desc' },
            take: limit,
            select: {
                id: true,
                nameVi: true,
                nameEn: true,
                price: true,
                soldCount: true,
                stockCount: true,
                thumbnail: true,
                category: {
                    select: { nameVi: true, nameEn: true }
                }
            }
        });

        // Top revenue products (price * soldCount approximation)
        const topRevenue = await this.prisma.product.findMany({
            where: { status: 'ACTIVE', soldCount: { gt: 0 } },
            orderBy: { soldCount: 'desc' },
            take: limit,
            select: {
                id: true,
                nameVi: true,
                nameEn: true,
                price: true,
                soldCount: true,
                stockCount: true,
                thumbnail: true,
                category: {
                    select: { nameVi: true, nameEn: true }
                }
            }
        });

        // Calculate estimated revenue for each
        const topRevenueWithCalc = topRevenue
            .map(p => ({
                ...p,
                estimatedRevenue: Number(p.price) * p.soldCount
            }))
            .sort((a, b) => b.estimatedRevenue - a.estimatedRevenue);

        // Low stock alert (stock < 5)
        const lowStock = await this.prisma.product.findMany({
            where: {
                status: 'ACTIVE',
                stockCount: { lt: 5 }
            },
            orderBy: { stockCount: 'asc' },
            take: 10,
            select: {
                id: true,
                nameVi: true,
                nameEn: true,
                stockCount: true,
                thumbnail: true
            }
        });

        // Category breakdown
        const categoryStats = await this.prisma.category.findMany({
            include: {
                _count: {
                    select: { products: true }
                }
            }
        });

        const result = {
            topSelling,
            topRevenue: topRevenueWithCalc,
            lowStock,
            categoryStats: categoryStats.map(c => ({
                id: c.id,
                nameVi: c.nameVi,
                nameEn: c.nameEn,
                productCount: c._count.products
            }))
        };

        // Cache the result
        this.productsCache = {
            data: result,
            expiry: Date.now() + this.CACHE_TTL
        };

        return result;
    }

    // ==================== CUSTOMERS ANALYTICS ====================
    async getCustomersAnalytics(limit: number = 10) {
        // Check cache first
        if (this.customersCache && Date.now() < this.customersCache.expiry) {
            console.log('[StatsService] Returning cached customers analytics');
            return this.customersCache.data;
        }

        console.log('[StatsService] Fetching fresh customers analytics');
        // Top spenders (users with most spending)
        const topSpenders = await this.prisma.user.findMany({
            where: {
                orders: {
                    some: {
                        status: { in: [OrderStatus.PAID, OrderStatus.COMPLETED] }
                    }
                }
            },
            select: {
                id: true,
                fullName: true,
                email: true,
                avatar: true,
                createdAt: true,
                orders: {
                    where: {
                        status: { in: [OrderStatus.PAID, OrderStatus.COMPLETED] }
                    },
                    select: { total: true }
                }
            },
            take: 50 // Get more to calculate totals
        });

        // Calculate total spent per user
        const spendersWithTotal = topSpenders
            .map(user => ({
                id: user.id,
                fullName: user.fullName,
                email: user.email,
                avatar: user.avatar,
                createdAt: user.createdAt,
                totalSpent: user.orders.reduce((sum, o) => sum + Number(o.total), 0),
                orderCount: user.orders.length
            }))
            .sort((a, b) => b.totalSpent - a.totalSpent)
            .slice(0, limit);

        // New customers (last 30 days)
        const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
        const newCustomers = await this.prisma.user.count({
            where: {
                createdAt: { gte: thirtyDaysAgo },
                role: 'CUSTOMER'
            }
        });

        // Returning customers (has more than 1 order)
        const returningCustomers = await this.prisma.user.count({
            where: {
                role: 'CUSTOMER',
                orders: { some: {} }
            }
        });

        const totalCustomers = await this.prisma.user.count({
            where: { role: 'CUSTOMER' }
        });

        // Registration trend (last 7 days)
        const registrationTrend = await this.getRegistrationTrend();

        const result = {
            topSpenders: spendersWithTotal,
            newCustomers,
            totalCustomers,
            returningRate: totalCustomers > 0 ? Math.round((returningCustomers / totalCustomers) * 100) : 0,
            registrationTrend
        };

        // Cache the result
        this.customersCache = {
            data: result,
            expiry: Date.now() + this.CACHE_TTL
        };

        return result;
    }

    private async getRegistrationTrend() {
        const last7Days = [];
        for (let i = 6; i >= 0; i--) {
            const date = new Date();
            date.setDate(date.getDate() - i);
            date.setHours(0, 0, 0, 0);

            const nextDay = new Date(date);
            nextDay.setDate(date.getDate() + 1);

            const count = await this.prisma.user.count({
                where: {
                    createdAt: {
                        gte: date,
                        lt: nextDay
                    },
                    role: 'CUSTOMER'
                }
            });

            last7Days.push({
                date: date.toISOString().split('T')[0],
                count
            });
        }
        return last7Days;
    }
}
