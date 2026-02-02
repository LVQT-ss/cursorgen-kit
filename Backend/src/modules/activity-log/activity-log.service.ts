import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { AdminAction, ResourceType } from '@prisma/client';

interface LogActivityDto {
    adminId: string;
    action: AdminAction;
    resourceType: ResourceType;
    resourceId: string;
    oldValues?: Record<string, any>;
    newValues?: Record<string, any>;
    ipAddress: string;
    userAgent?: string;
    details?: Record<string, any>;
}

interface GetLogsOptions {
    page?: number;
    limit?: number;
    adminId?: string;
    action?: AdminAction;
    resourceType?: ResourceType;
    startDate?: Date;
    endDate?: Date;
}

@Injectable()
export class ActivityLogService {
    constructor(private readonly prisma: PrismaService) { }

    async logActivity(dto: LogActivityDto) {
        return this.prisma.adminActivityLog.create({
            data: {
                adminId: dto.adminId,
                action: dto.action,
                resourceType: dto.resourceType,
                resourceId: dto.resourceId,
                oldValues: dto.oldValues,
                newValues: dto.newValues,
                ipAddress: dto.ipAddress,
                userAgent: dto.userAgent,
                details: dto.details,
            },
        });
    }

    async getActivityLogs(options: GetLogsOptions = {}) {
        const { page = 1, limit = 50, adminId, action, resourceType, startDate, endDate } = options;
        const skip = (page - 1) * limit;

        const where: any = {};
        if (adminId) where.adminId = adminId;
        if (action) where.action = action;
        if (resourceType) where.resourceType = resourceType;
        if (startDate || endDate) {
            where.timestamp = {};
            if (startDate) where.timestamp.gte = startDate;
            if (endDate) where.timestamp.lte = endDate;
        }

        const [logs, total] = await Promise.all([
            this.prisma.adminActivityLog.findMany({
                where,
                skip,
                take: limit,
                orderBy: { timestamp: 'desc' },
                include: {
                    admin: {
                        select: { id: true, fullName: true, email: true, avatar: true }
                    }
                }
            }),
            this.prisma.adminActivityLog.count({ where })
        ]);

        return {
            data: logs,
            meta: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit)
            }
        };
    }

    async getLogById(id: string) {
        return this.prisma.adminActivityLog.findUnique({
            where: { id },
            include: {
                admin: {
                    select: { id: true, fullName: true, email: true, avatar: true }
                }
            }
        });
    }

    // Helper to calculate field-level changes
    calculateChanges(oldObj: any, newObj: any): { field: string; oldValue: any; newValue: any }[] {
        const changes: { field: string; oldValue: any; newValue: any }[] = [];
        const allKeys = new Set([...Object.keys(oldObj || {}), ...Object.keys(newObj || {})]);

        for (const key of allKeys) {
            const oldVal = oldObj?.[key];
            const newVal = newObj?.[key];

            // Skip internal fields
            if (['createdAt', 'updatedAt', 'passwordHash'].includes(key)) continue;

            if (JSON.stringify(oldVal) !== JSON.stringify(newVal)) {
                changes.push({ field: key, oldValue: oldVal, newValue: newVal });
            }
        }

        return changes;
    }
}
