import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { UserRole } from '@prisma/client';

/**
 * Permission format:
 *   "key:view"  – read-only access
 *   "key:edit"  – read + write access
 *   "key"       – legacy full access (treated as view+edit)
 *
 * Use @SetMetadata('permission', 'blog')       → requires blog:view, blog:edit, or blog
 * Use @SetMetadata('permission', 'blog:edit')  → requires blog:edit or blog
 */
@Injectable()
export class PermissionsGuard implements CanActivate {
    constructor(private reflector: Reflector) {}

    canActivate(context: ExecutionContext): boolean {
        const requiredPermission = this.reflector.get<string>(
            'permission',
            context.getHandler(),
        );
        if (!requiredPermission) {
            return true;
        }

        const { user } = context.switchToHttp().getRequest();

        if (user?.role === UserRole.SUPER_ADMIN) {
            return true;
        }

        if (!user || !user.permissions) {
            return false;
        }

        const perms: string[] = user.permissions;

        if (requiredPermission.endsWith(':edit')) {
            const base = requiredPermission.replace(/:edit$/, '');
            return perms.includes(requiredPermission) || perms.includes(base);
        }

        if (requiredPermission.endsWith(':view')) {
            const base = requiredPermission.replace(/:view$/, '');
            return (
                perms.includes(requiredPermission) ||
                perms.includes(`${base}:edit`) ||
                perms.includes(base)
            );
        }

        const key = requiredPermission;
        return (
            perms.includes(key) ||
            perms.includes(`${key}:view`) ||
            perms.includes(`${key}:edit`)
        );
    }
}
