import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY } from './roles.decorator';
import { AuthService } from './auth.service';

@Injectable()
export class RolesGuard implements CanActivate {
    constructor(
        private reflector: Reflector,
        private authService: AuthService,
    ) { }

    async canActivate(context: ExecutionContext): Promise<boolean> {
        const requiredRoles = this.reflector.getAllAndOverride<string[]>(ROLES_KEY, [
            context.getHandler(),
            context.getClass(),
        ]);

        // No @Roles() decorator → public endpoint within the controller, allow all authenticated users
        if (!requiredRoles) {
            return true;
        }

        const request = context.switchToHttp().getRequest();
        const authHeader = request.headers.authorization;

        // Let UnauthorizedException (401) bubble up to trigger client-side token refresh.
        // Only return false (403 Forbidden) when the user IS authenticated but lacks the required role.
        const user = await this.authService.requireUser(authHeader);

        // ── Role Hierarchy (Self-Adaptive) ──────────────────────────────
        // System-level roles (s_*) automatically bypass restaurant-level
        // role checks. This ensures platform operators (MAVIX staff) can
        // manage any restaurant without hardcoding every role combination
        // on every endpoint. Fine-grained system permissions are handled
        // separately by @Roles() on SystemAdminController endpoints.
        if (user.role.startsWith('s_')) {
            return true;
        }

        // Standard role check for restaurant-level users (owner, manager, staff)
        return requiredRoles.some((role) => user.role === role);
    }
}
