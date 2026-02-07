import { Injectable, ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { AuthGuard } from '@nestjs/passport';
import { IS_PUBLIC_KEY } from '../decorators/public.decorator';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
    constructor(private reflector: Reflector) {
        super();
    }

    async canActivate(context: ExecutionContext): Promise<boolean> {
        const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
            context.getHandler(),
            context.getClass(),
        ]);

        if (isPublic) {
            // For public routes, still try to authenticate but don't fail if no token
            // This allows @CurrentUser to work optionally
            try {
                await super.canActivate(context);
            } catch {
                // Ignore auth errors for public routes
            }
            return true; // Always allow public routes
        }

        const result = super.canActivate(context);
        if (result instanceof Promise) {
            return result;
        }
        return result as boolean;
    }

    handleRequest(err: any, user: any, info: any, context: ExecutionContext) {
        const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
            context.getHandler(),
            context.getClass(),
        ]);

        // For public routes, don't throw error even if no user
        if (isPublic) {
            return user || null;
        }

        // For protected routes, use default behavior (throws if no user)
        return super.handleRequest(err, user, info, context);
    }
}