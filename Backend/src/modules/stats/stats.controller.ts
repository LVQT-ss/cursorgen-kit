import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { StatsService } from './stats.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { UserRole } from '@prisma/client';

@ApiTags('stats')
@Controller('stats')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
@ApiBearerAuth('JWT-auth')
export class StatsController {
    constructor(private readonly statsService: StatsService) { }

    @Get('dashboard')
    @ApiOperation({ summary: 'Get dashboard statistics' })
    @ApiResponse({ status: 200, description: 'Dashboard stats' })
    getDashboardStats() {
        return this.statsService.getDashboardStats();
    }

    @Get('analytics/revenue')
    @ApiOperation({ summary: 'Get revenue analytics with chart data' })
    @ApiQuery({ name: 'period', required: false, enum: ['day', 'week', 'month', 'year'] })
    @ApiResponse({ status: 200, description: 'Revenue analytics' })
    getRevenueAnalytics(@Query('period') period?: 'day' | 'week' | 'month' | 'year') {
        return this.statsService.getRevenueAnalytics(period || 'month');
    }

    @Get('analytics/products')
    @ApiOperation({ summary: 'Get products analytics - top selling, top revenue' })
    @ApiQuery({ name: 'limit', required: false, type: Number })
    @ApiResponse({ status: 200, description: 'Products analytics' })
    getProductsAnalytics(@Query('limit') limit?: string) {
        return this.statsService.getProductsAnalytics(limit ? parseInt(limit) : 10);
    }

    @Get('analytics/customers')
    @ApiOperation({ summary: 'Get customers analytics - top spenders, trends' })
    @ApiQuery({ name: 'limit', required: false, type: Number })
    @ApiResponse({ status: 200, description: 'Customers analytics' })
    getCustomersAnalytics(@Query('limit') limit?: string) {
        return this.statsService.getCustomersAnalytics(limit ? parseInt(limit) : 10);
    }
}
