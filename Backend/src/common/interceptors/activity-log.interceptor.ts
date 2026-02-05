import {
    Injectable,
    NestInterceptor,
    ExecutionContext,
    CallHandler,
    Inject,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { ACTIVITY_LOG_KEY, ActivityLogMetadata } from '../decorators/activity-log.decorator';
import { ActivityLogService } from '../../modules/activity-log/activity-log.service';
import { AdminAction, ResourceType, UserRole } from '@prisma/client';

@Injectable()
export class ActivityLogInterceptor implements NestInterceptor {
    constructor(
        private reflector: Reflector,
        @Inject(ActivityLogService)
        private activityLogService: ActivityLogService,
    ) { }

    intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
        const metadata = this.reflector.get<ActivityLogMetadata>(
            ACTIVITY_LOG_KEY,
            context.getHandler(),
        );

        // If no decorator, skip logging
        if (!metadata) {
            return next.handle();
        }

        const request = context.switchToHttp().getRequest();
        const user = request.user;

        // Only log for admin users
        if (!user || !['ADMIN', 'SUPER_ADMIN', 'STAFF'].includes(user.role)) {
            return next.handle();
        }

        const resourceId = request.params[metadata.resourceIdParam || 'id'] || 'N/A';
        const oldValues = request.body?.oldValues; // If passed for comparison

        return next.handle().pipe(
            tap({
                next: (response) => {
                    // Log successful action
                    this.activityLogService.logActivity({
                        adminId: user.id,
                        action: metadata.action as AdminAction,
                        resourceType: metadata.resourceType as ResourceType,
                        resourceId,
                        oldValues,
                        newValues: request.body,
                        ipAddress: this.getClientIp(request),
                        userAgent: request.headers['user-agent'],
                        details: {
                            method: request.method,
                            path: request.path,
                            description: metadata.description,
                            responseStatus: 'success',
                        },
                    }).catch(console.error); // Don't block on logging failure
                },
                error: (error) => {
                    // Optionally log failed actions
                    this.activityLogService.logActivity({
                        adminId: user.id,
                        action: metadata.action as AdminAction,
                        resourceType: metadata.resourceType as ResourceType,
                        resourceId,
                        ipAddress: this.getClientIp(request),
                        userAgent: request.headers['user-agent'],
                        details: {
                            method: request.method,
                            path: request.path,
                            description: metadata.description,
                            responseStatus: 'error',
                            errorMessage: error.message,
                        },
                    }).catch(console.error);
                },
            }),
        );
    }

    private getClientIp(request: any): string {
        const forwarded = request.headers['x-forwarded-for'];
        if (forwarded) {
            return forwarded.split(',')[0].trim();
        }
        return request.ip || request.connection?.remoteAddress || 'unknown';
    }
}
