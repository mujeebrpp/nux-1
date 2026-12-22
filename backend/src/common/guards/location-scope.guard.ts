import {
  CanActivate,
  ExecutionContext,
  Injectable,
  ForbiddenException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { PrismaService } from '../../prisma/prisma.service';
import { RequireLocation } from '../decorators/auth.decorators';

@Injectable()
export class LocationScopeGuard implements CanActivate {
  constructor(private readonly reflector: Reflector, private readonly prisma: PrismaService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const scoped = this.reflector.get<boolean>('locationScope', context.getHandler());
    if (!scoped) {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const user: { sub: string; role: string } | null = request.user ?? null;
    if (!user) {
      return true;
    }

    if (user.role === 'SUPERADMIN' || user.role === 'ADMIN') {
      return true;
    }

    const locationId =
      request.params?.locationId ||
      request.body?.locationId ||
      request.query?.locationId;

    if (!locationId) {
      return true;
    }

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
