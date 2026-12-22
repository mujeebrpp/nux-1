import {
  CanActivate,
  ExecutionContext,
  Injectable,
  ForbiddenException,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { PrismaService } from '../../prisma/prisma.service';
import { RequireLocation } from '../decorators/auth.decorators';

@Injectable()
export class LocationScopeGuard implements CanActivate {
  constructor(private readonly reflector: Reflector, private readonly prisma: PrismaService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const scoped = this.reflector.get<boolean>('locationScope', context.getHandler());
    const request = context.switchToHttp().getRequest();
    const user: { sub: string; role: string } | null = request.user ?? null;

    // Never allow an unauthenticated request through a location guard.
    if (!user) {
      throw new UnauthorizedException('Authentication required');
    }

    // Global roles bypass location scoping.
    if (user.role === 'SUPERADMIN' || user.role === 'ADMIN') {
      return true;
    }

    // When location scope is not explicitly required, the service/data layer
    // performs ownership checks based on the resource id.
    if (!scoped) {
      return true;
    }

    const locationId =
      request.params?.locationId ||
      request.body?.locationId ||
      request.query?.locationId;

    // Require location context when a protected operation needs it.
    if (!locationId) {
      throw new ForbiddenException('Location context is required');
    }

    // Derive the customer identity from the verified authenticated principal;
    // never trust a client-submitted customerId/userId/locationId as proof of access.
    const [bookingAtLocation, familyAtLocation] = await Promise.all([
      this.prisma.booking.findFirst({
        where: { locationId, customerId: user.sub },
        select: { id: true },
      }),
      this.prisma.family.findFirst({
        where: { locationId, members: { some: { userId: user.sub } } },
        select: { id: true },
      }),
    ]);

    if (bookingAtLocation || familyAtLocation) {
      return true;
    }

    throw new ForbiddenException('Location access denied');
  }
}
