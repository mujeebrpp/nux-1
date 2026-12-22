import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateReservationHoldDto, ConfirmHoldDto, ReleaseHoldDto } from './dto/hold.dto';
import type { AuthUser } from '../common/decorators/auth.decorators';

function reference(prefix: string): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 10).toUpperCase()}`;
}

function isGlobalRole(role: string): boolean {
  return role === 'SUPERADMIN' || role === 'ADMIN';
}

@Injectable()
export class ReservationHoldsService {
  constructor(private readonly prisma: PrismaService) {}

  async createHold(dto: CreateReservationHoldDto, customerId: string) {
    const slot = await this.prisma.slot.findUnique({ where: { id: dto.slotId } });
    if (!slot) throw new NotFoundException('Slot not found');
    if (slot.locationId !== dto.locationId) {
      throw new BadRequestException('Slot does not belong to the location');
    }
    if (!slot.isAvailable || slot.isExclusive) {
      throw new BadRequestException('Slot is not available for hold');
    }

    const participants = Math.max(dto.participantCount ?? 1, 1);
    if (participants > slot.capacity) {
      throw new BadRequestException('Requested participants exceed slot capacity');
    }

    const defaultTtlMs = 15 * 60 * 1000; // 15 minutes default hold
    const expiresAt = dto.expiresAt ? new Date(dto.expiresAt) : new Date(Date.now() + defaultTtlMs);

    // Validate future expiration and permitted TTL (max 24 hours).
    const maxTtlMs = 24 * 60 * 60 * 1000;
    if (expiresAt <= new Date()) {
      throw new BadRequestException('Hold expiration must be in the future');
    }
    if (expiresAt.getTime() - Date.now() > maxTtlMs) {
      throw new BadRequestException('Hold TTL cannot exceed 24 hours');
    }

    return await this.prisma.$transaction(async (tx) => {
      await tx.$queryRawUnsafe('SELECT * FROM "Slot" WHERE id = $1 FOR UPDATE', slot.id);

      const locked = await tx.slot.findUnique({ where: { id: slot.id } });
      if (!locked || !locked.isAvailable || locked.isExclusive) {
        throw new BadRequestException('Slot is no longer available');
      }

      const activeHolds = await tx.capacityAllocation.count({
        where: {
          slotId: locked.id,
          releasedAt: null,
          hold: { status: 'ACTIVE' },
        },
      });
      const remaining = Math.max(locked.capacity - locked.bookedCount - activeHolds, 0);
      if (participants > remaining) {
        throw new ConflictException('Insufficient remaining capacity');
      }

      const hold = await tx.reservationHold.create({
        data: {
          reference: reference('HOLD'),
          customerId,
          locationId: dto.locationId,
          slotId: dto.slotId,
          status: 'ACTIVE',
          expiresAt,
          participantCount: participants,
          resourcesJson: (dto.resourceIds ?? null) as any,
        },
      });

      await tx.capacityAllocation.create({
        data: {
          holdId: hold.id,
          slotId: locked.id,
          quantity: participants,
        },
      });

      return hold;
    });
  }

  async getHold(id: string, user: AuthUser | null) {
    const hold = await this.prisma.reservationHold.findUnique({ where: { id } });
    if (!hold) throw new NotFoundException('Hold not found');

    const isOwner = user ? hold.customerId === user.sub : false;
    const isAdmin = isGlobalRole(user?.role ?? '');
    if (!isOwner && !isAdmin) {
      throw new ForbiddenException('Hold belongs to another customer');
    }
    return hold;
  }

  async confirmHold(id: string, actorId: string, dto?: ConfirmHoldDto, user?: AuthUser | null) {
    return await this.prisma.$transaction(async (tx) => {
      const hold = await tx.reservationHold.findUnique({ where: { id } });
      if (!hold) throw new NotFoundException('Hold not found');

      const isOwner = user ? hold.customerId === user.sub : false;
      const isAdmin = isGlobalRole(user?.role ?? '');
      if (!isOwner && !isAdmin) {
        throw new ForbiddenException('Hold belongs to another customer');
      }

      if (hold.status !== 'ACTIVE') {
        throw new ConflictException('Hold is not active');
      }
      if (hold.expiresAt < new Date()) {
        await tx.reservationHold.update({
          where: { id },
          data: { status: 'EXPIRED' },
        });
        throw new ConflictException('Reservation hold expired');
      }

      // Prevent multiple confirmations.
      if (hold.confirmedBookingId) {
        throw new ConflictException('Hold already confirmed');
      }

      // Atomically transfer allocation to a booking; booking owner must match hold owner
      // unless an approved administrative workflow permits otherwise.
      if (dto?.bookingReference) {
        const booking = await tx.booking.findUnique({ where: { reference: dto.bookingReference } });
        if (!booking) {
          throw new BadRequestException('Referenced booking not found');
        }
        if (!isAdmin && booking.customerId !== hold.customerId) {
          throw new ForbiddenException('Booking does not belong to the hold customer');
        }

        await tx.capacityAllocation.updateMany({
          where: { holdId: id, releasedAt: null },
          data: { bookingId: booking.id, holdId: null },
        });
        await tx.reservationHold.update({
          where: { id },
          data: { status: 'CONFIRMED', confirmedBookingId: booking.id },
        });

        await tx.bookingEvent.create({
          data: {
            bookingId: booking.id,
            actorId,
            action: 'HOLD_CONFIRMED',
            details: { holdId: id },
          },
        });
      } else {
        await tx.reservationHold.update({
          where: { id },
          data: { status: 'CONFIRMED' },
        });
        await tx.auditLog.create({
          data: {
            userId: actorId,
            action: 'HOLD_CONFIRMED',
            target: id,
            details: { actorId },
          },
        });
      }

      return tx.reservationHold.findUnique({ where: { id } });
    });
  }

  async releaseHold(id: string, actorId: string, dto?: ReleaseHoldDto, user?: AuthUser | null) {
    return await this.prisma.$transaction(async (tx) => {
      const hold = await tx.reservationHold.findUnique({ where: { id } });
      if (!hold) throw new NotFoundException('Hold not found');

      const isOwner = user ? hold.customerId === user.sub : false;
      const isAdmin = isGlobalRole(user?.role ?? '');
      if (!isOwner && !isAdmin) {
        throw new ForbiddenException('Hold belongs to another customer');
      }

      // Idempotent: already released/expired/confirmed is a no-op success.
      if (hold.status !== 'ACTIVE') {
        return hold;
      }

      const updated = await tx.reservationHold.update({
        where: { id },
        data: { status: 'RELEASED' },
      });

      await tx.capacityAllocation.updateMany({
        where: { holdId: id, releasedAt: null },
        data: { releasedAt: new Date() },
      });

      await tx.auditLog.create({
        data: {
          userId: actorId,
          action: 'HOLD_RELEASED',
          target: id,
          details: { reason: dto?.reason ?? null },
        },
      });

      return updated;
    });
  }

  async expireExpiredHolds() {
    const now = new Date();
    const expired = await this.prisma.reservationHold.findMany({
      where: { status: 'ACTIVE', expiresAt: { lt: now } },
    });
    for (const hold of expired) {
      await this.prisma.reservationHold.update({
        where: { id: hold.id },
        data: { status: 'EXPIRED' },
      });
      await this.prisma.capacityAllocation.updateMany({
        where: { holdId: hold.id, releasedAt: null },
        data: { releasedAt: new Date() },
      });
      await this.prisma.auditLog.create({
        data: {
          action: 'HOLD_EXPIRED',
          target: hold.id,
          details: { customerId: hold.customerId, slotId: hold.slotId },
        },
      });
    }
    return { expired: expired.length };
  }
}
