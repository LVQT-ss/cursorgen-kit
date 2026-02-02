import { Controller, Get, Query, UseGuards, Param } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { ActivityLogService } from './activity-log.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { UserRole, AdminAction, ResourceType } from '@prisma/client';

@ApiTags('activity-logs')
@Controller('admin/activity-logs')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN, UserRole.SUPER_ADMIN)
@ApiBearerAuth('JWT-auth')
export class ActivityLogController {
    constructor(private readonly activityLogService: ActivityLogService) { }

    @Get()
    @ApiOperation({ summary: 'Get admin activity logs' })
    @ApiQuery({ name: 'page', required: false, type: Number })
    @ApiQuery({ name: 'limit', required: false, type: Number })
    @ApiQuery({ name: 'adminId', required: false, type: String })
    @ApiQuery({ name: 'action', required: false, enum: AdminAction })
    @ApiQuery({ name: 'resourceType', required: false, enum: ResourceType })
    @ApiQuery({ name: 'startDate', required: false, type: String })
    @ApiQuery({ name: 'endDate', required: false, type: String })
    @ApiResponse({ status: 200, description: 'Activity logs list' })
    async getLogs(
        @Query('page') page?: string,
        @Query('limit') limit?: string,
        @Query('adminId') adminId?: string,
        @Query('action') action?: AdminAction,
        @Query('resourceType') resourceType?: ResourceType,
        @Query('startDate') startDate?: string,
        @Query('endDate') endDate?: string,
    ) {
        return this.activityLogService.getActivityLogs({
            page: page ? parseInt(page) : 1,
            limit: limit ? parseInt(limit) : 50,
            adminId,
            action,
            resourceType,
            startDate: startDate ? new Date(startDate) : undefined,
            endDate: endDate ? new Date(endDate) : undefined,
        });
    }

    @Get(':id')
    @ApiOperation({ summary: 'Get activity log by ID' })
    @ApiResponse({ status: 200, description: 'Activity log details' })
    async getLogById(@Param('id') id: string) {
        return this.activityLogService.getLogById(id);
    }
}
