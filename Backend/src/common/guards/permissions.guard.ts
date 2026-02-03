import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { UserRole } from '@prisma/client';

@Injectable()
export class PermissionsGuard implements CanActivate {
    constructor(private reflector: Reflector) { }

    canActivate(context: ExecutionContext): boolean {
        const requiredPermission = this.reflector.get<string>('permission', context.getHandler());
        if (!requiredPermission) {
            return true;
        }

        const { user } = context.switchToHttp().getRequest();

        // SuperAdmin bypasses all checks
        if (user?.role === UserRole.SUPER_ADMIN) {
            return true;
        }

        if (!user || !user.permissions) {
            return false;
        }

        return user.permissions.includes(requiredPermission);
    }
}
