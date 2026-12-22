import {
  CanActivate,
  ExecutionContext,
  Injectable,
  ForbiddenException,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { PrismaService } from '../../prisma/prisma.service';
import { RequirePermissions, RequireRoles } from '../decorators/auth.decorators';
import type { AuthUser } from '../decorators/auth.decorators';

@Injectable()
export class PermissionsGuard implements CanActivate {
  constructor(private readonly reflector: Reflector, private readonly prisma: PrismaService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const permissions = this.reflector.get<string[]>('permissions', context.getHandler());
    const roles = this.reflector.get<string[]>('roles', context.getHandler());

    const request = context.switchToHttp().getRequest();
    const user: AuthUser | null = request.user ?? null;

    if (!user) {
      throw new UnauthorizedException('Authentication required');
    }

    if (roles && roles.length > 0 && !roles.includes(user.role)) {
      throw new ForbiddenException('Insufficient role');
    }

    if (!permissions || permissions.length === 0) {
      return true;
    }

    const rolePermissions = await this.prisma.rolePermission.findMany({
      where: { role: user.role },
      select: { permission: { select: { code: true } } },
    });

    const granted = new Set(rolePermissions.map((rp) => rp.permission.code));

    // SUPERADMIN is implicitly granted every permission.
    if (user.role === 'SUPERADMIN') {
      return true;
    }

    const missing = permissions.filter((p) => !granted.has(p));
    if (missing.length > 0) {
      throw new ForbiddenException(
        `Missing permissions: ${missing.join(', ')}`,
      );
    }

    return true;
  }
}
