import { Prisma } from '@prisma/client';
import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import {
  CreateBookingDto,
  ConfirmBookingDto,
  CancelBookingDto,
  RescheduleBookingDto,
  BookingQueryDto,
} from './dto/booking.dto';
import type { AuthUser } from '../common/decorators/auth.decorators';
import { CapacityService } from '../booking-engine/capacity/capacity.service';

export interface Paged<T> {
  data: T[];
  meta: { page: number; limit: number; total: number };
}

function paged(page?: string | number, limit?: string | number) {
  const p = Math.max(parseInt(String(page ?? '1'), 10), 1);
  const l = Math.min(Math.max(parseInt(String(limit ?? '10'), 10), 1), 100);
  return { page: p, limit: l, skip: (p - 1) * l };
}

function reference(prefix: string): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 10).toUpperCase()}`;
}

// Canonical booking state machine: current status -> allowed next statuses.
const BOOKING_TRANSITIONS: Record<string, string[]> = {
  PENDING: ['CONFIRMED', 'CANCELLED', 'REJECTED'],
  HELD: ['CONFIRMED', 'EXPIRED', 'RELEASED'],
  CONFIRMED: ['CANCELLED', 'COMPLETED', 'NO_SHOW'],
  CANCELLED: [],
  REJECTED: [],
  COMPLETED: [],
  NO_SHOW: [],
  EXPIRED: [],
  RELEASED: [],
};

function isValidTransition(from: string, to: string): boolean {
  return BOOKING_TRANSITIONS[from]?.includes(to) ?? false;
}

function isGlobalRole(role: string): boolean {
  return role === 'SUPERADMIN' || role === 'ADMIN';
}

@Injectable()
export class BookingsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly capacity: CapacityService,
  ) {}

  // ---- Access helpers ----

  private async bookingOwnedByOrAccessible(
    tx: Prisma.TransactionClient,
    bookingId: string,
    user: AuthUser | null,
  ) {
    const booking = await tx.booking.findUnique({
      where: { id: bookingId },
      select: {
        id: true,
        customerId: true,
        locationId: true,
        status: true,
        categoryId: true,
        familyId: true,
        packageId: true,
        bookingType: true,
        slotDate: true,
        participantCount: true,
        totalAmount: true,
        currency: true,
        paymentStatus: true,
        priceSnapshot: true,
        slots: { select: { slotId: true } },
      },
    });
    if (!booking) return null;
    const isOwner = user ? booking.customerId === user.sub : false;
    const isAdmin = isGlobalRole(user?.role ?? '');
    return { booking, isOwner, isAdmin };
  }

  // ---- Create ----
  async createBooking(dto: CreateBookingDto, customerId: string) {
    const location = await this.prisma.location.findUnique({
      where: { id: dto.locationId },
    });
    if (!location) throw new NotFoundException('Location not found');

    const slotDate = new Date(dto.slotDate);
    slotDate.setHours(0, 0, 0, 0);

    const slot = await this.prisma.slot.findFirst({
      where: {
        locationId: dto.locationId,
        slotDate,
        startTime: dto.startTime,
        endTime: dto.endTime,
      },
    });
    if (!slot) throw new NotFoundException('Slot not found');
    if (!slot.isAvailable) throw new BadRequestException('Slot is not available');
    if (slot.isExclusive)
      throw new ConflictException('Slot is reserved for exclusive booking');

    const participants = Math.max(dto.participantCount ?? 1, 1);
    if (participants > slot.capacity) {
      throw new BadRequestException('Requested participants exceed slot capacity');
    }

    const category = await this.prisma.bookingCategory.findUnique({
      where: { id: dto.categoryId },
    });
    if (!category) throw new NotFoundException('Category not found');
    const rule = await this.prisma.bookingRule.findFirst({
      where: { categoryId: category.id },
    });

    const now = new Date();
    const bookingDateTime = new Date(dto.slotDate);
    if (rule?.advanceBookingDays) {
      const minDate = new Date(now);
      minDate.setDate(minDate.getDate() + rule.advanceBookingDays);
      if (bookingDateTime < minDate) {
        throw new BadRequestException(
          `Bookings must be made at least ${rule.advanceBookingDays} day(s) in advance`,
        );
      }
    }
    if (rule?.maxAdvanceDays) {
      const maxDate = new Date(now);
      maxDate.setDate(maxDate.getDate() + rule.maxAdvanceDays);
      if (bookingDateTime > maxDate) {
        throw new BadRequestException(
          `Bookings cannot be made more than ${rule.maxAdvanceDays} day(s) in advance`,
        );
      }
    }

    // Price snapshot (immutable at booking time).
    let totalAmount = 0;
    let priceSnapshot: any = { currency: 'INR', items: [] };
    if (dto.packageId) {
      const price = await this.prisma.bookingPrice.findFirst({
        where: {
          packageId: dto.packageId,
          isActive: true,
          effectiveFrom: { lte: now },
          OR: [{ effectiveTo: null }, { effectiveTo: { gte: now } }],
        },
        orderBy: { effectiveFrom: 'desc' } as any,
      });
      if (price) {
        totalAmount = Number(price.price) * participants;
        priceSnapshot = {
          packageId: price.packageId,
          price: Number(price.price),
          currency: price.currency,
          participants,
          effectiveFrom: price.effectiveFrom,
        };
      }
    }

    // Validate resources belong to the requested location/facility; never
    // silently ignore unknown, inactive or unavailable resources.
    const resourceIds = (dto.resourceIds ?? []).filter(Boolean);
    const validatedResources: { id: string; quantity: number }[] = [];
    if (resourceIds.length > 0) {
      const resources = await this.prisma.resource.findMany({
        where: { id: { in: resourceIds } },
        include: { facility: true },
      });
      const requestedSet = new Set(resourceIds);
      const foundSet = new Set(resources.map((r) => r.id));
      const unknown = [...requestedSet].filter((id) => !foundSet.has(id));
      if (unknown.length > 0) {
        throw new BadRequestException(
          `Unknown or unavailable resources: ${unknown.join(', ')}`,
        );
      }
      for (const resource of resources) {
        if (!resource.isActive) {
          throw new BadRequestException(
            `Resource ${resource.code} is inactive`,
          );
        }
        if (resource.underMaintenance) {
          throw new BadRequestException(
            `Resource ${resource.code} is under maintenance`,
          );
        }
        if (resource.facility.locationId !== dto.locationId) {
          throw new BadRequestException(
            `Resource ${resource.code} does not belong to location ${dto.locationId}`,
          );
        }
        validatedResources.push({ id: resource.id, quantity: 1 });
      }
    }

    return await this.prisma.$transaction(async (tx) => {
      // Row-level lock on the slot to prevent concurrent overbooking.
      await tx.$queryRawUnsafe(
        'SELECT * FROM "Slot" WHERE id = $1 FOR UPDATE',
        slot.id,
      );

      const lockedSlot = await tx.slot.findUnique({ where: { id: slot.id } });
      if (!lockedSlot || !lockedSlot.isAvailable) {
        throw new BadRequestException('Slot is no longer available');
      }

      // Full-day exclusive: slot must not already be exclusive.
      if (lockedSlot.isExclusive && dto.bookingType !== 'FULL_DAY_EXCLUSIVE') {
        throw new ConflictException('Slot is reserved for exclusive booking');
      }
      if (dto.bookingType === 'FULL_DAY_EXCLUSIVE' && lockedSlot.isExclusive) {
        throw new ConflictException('Slot is already reserved for exclusive booking');
      }

      // Use CapacityAllocation as the single authoritative accounting model.
      const remaining = await this.capacity.computeRemainingCapacity(tx, lockedSlot.id);
      if (dto.bookingType === 'FULL_DAY_EXCLUSIVE') {
        // Exclusive booking consumes all remaining capacity.
        if (remaining.remaining < 1) {
          throw new ConflictException('Slot has no remaining capacity for exclusive booking');
        }
      } else if (participants > remaining.remaining) {
        throw new ConflictException('Insufficient remaining capacity');
      }

      const booking = await tx.booking.create({
        data: {
          reference: reference('BK'),
          customerId,
          locationId: dto.locationId,
          familyId: dto.familyId ?? null,
          categoryId: dto.categoryId,
          packageId: dto.packageId ?? null,
          bookingType: dto.bookingType,
          slotDate,
          startTime: dto.startTime,
          endTime: dto.endTime,
          status: 'PENDING',
          participantCount: participants,
          priceSnapshot,
          totalAmount,
          currency: 'INR',
          paymentStatus: 'PENDING',
        },
      });

      await tx.bookingSlot.create({
        data: { bookingId: booking.id, slotId: lockedSlot.id },
      });

      // Allocate participant capacity via CapacityAllocation (authoritative model).
      await this.capacity.assertParticipantCapacity(tx, lockedSlot.id, participants);
      await this.capacity.allocateParticipantCapacity(tx, lockedSlot.id, participants, {
        bookingId: booking.id,
      });

      // Full-day exclusive: mark slot exclusive so no other bookings can be made.
      if (dto.bookingType === 'FULL_DAY_EXCLUSIVE') {
        await tx.slot.update({
          where: { id: lockedSlot.id },
          data: { isExclusive: true },
        });
      }

      for (const resource of validatedResources) {
        await tx.bookingResource.create({
          data: { bookingId: booking.id, resourceId: resource.id, quantity: resource.quantity },
        });
        await this.capacity.allocateResourceCapacity(tx, lockedSlot.id, resource.id, resource.quantity, {
          bookingId: booking.id,
        });
      }

      await tx.bookingEvent.create({
        data: {
          bookingId: booking.id,
          actorId: customerId,
          action: 'BOOKING_CREATED',
          details: { slotId: lockedSlot.id, participants, bookingType: dto.bookingType },
        },
      });

      return booking;
    });
  }

  // ---- Confirm ----
  async confirmBooking(id: string, actorId: string, dto?: ConfirmBookingDto, user?: AuthUser | null) {
    return await this.prisma.$transaction(async (tx) => {
      const booking = await tx.booking.findUnique({ where: { id } });
      if (!booking) throw new NotFoundException('Booking not found');

      // Ownership or admin check.
      const isOwner = user ? booking.customerId === user.sub : false;
      const isAdmin = isGlobalRole(user?.role ?? '');
      if (!isOwner && !isAdmin) {
        throw new ForbiddenException('Booking belongs to another customer');
      }

      if (!isValidTransition(booking.status, 'CONFIRMED')) {
        throw new ConflictException(
          `Cannot confirm booking in status ${booking.status}`,
        );
      }

      // Approval requirement check.
      const rule = await this.prisma.bookingRule.findFirst({
        where: { categoryId: booking.categoryId },
      });
      if (rule?.requiresApproval && !isAdmin) {
        throw new BadRequestException(
          'Booking requires administrative approval before confirmation',
        );
      }

      // Payment requirement check.
      if (rule?.requiresPayment) {
        const payment = await tx.payment.findFirst({
          where: { bookingId: id, status: 'PAID' },
        });
        if (!payment) {
          throw new BadRequestException('Payment is required before confirmation');
        }
      }

      const updated = await tx.booking.update({
        where: { id },
        data: { status: 'CONFIRMED', confirmedAt: new Date() },
      });
      await tx.bookingEvent.create({
        data: {
          bookingId: id,
          actorId,
          action: 'BOOKING_CONFIRMED',
          details: { paymentReference: dto?.paymentReference ?? null },
        },
      });
      return updated;
    });
  }

  // ---- List ----
  async listBookings(query: BookingQueryDto, user: AuthUser | null) {
    const { skip, page: p, limit: l } = paged(query.page, query.limit);
    const where: any = {};

    // Derive customer identity from the authenticated principal; never trust
    // a client-supplied customerId for non-admin users.
    if (user && !isGlobalRole(user.role)) {
      where.customerId = user.sub;
    } else if (query.customerId) {
      where.customerId = query.customerId;
    }

    if (query.locationId) where.locationId = query.locationId;
    if (query.status) where.status = query.status;

    const [data, total] = await this.prisma.$transaction([
      this.prisma.booking.findMany({
        where,
        skip,
        take: l,
        orderBy: { createdAt: 'desc' } as any,
        include: {
          customer: {
            select: { id: true, name: true, email: true, role: true, isActive: true },
          },
          location: true,
          category: true,
          package: true,
          slots: { include: { slot: true } },
        },
      }),
      this.prisma.booking.count({ where }),
    ]);
    return { data, meta: { page: p, limit: l, total } };
  }

  async getBooking(id: string, user: AuthUser | null) {
    const booking = await this.prisma.booking.findUnique({
      where: { id },
      include: {
        customer: {
          select: { id: true, name: true, email: true, role: true, isActive: true },
        },
        location: true,
        category: true,
        package: true,
        slots: { include: { slot: true } },
        resources: { include: { resource: true } },
        payments: true,
        receipts: true,
        qr: true,
        attendance: true,
      },
    });
    if (!booking) throw new NotFoundException('Booking not found');

    const isOwner = user ? booking.customerId === user.sub : false;
    const isAdmin = isGlobalRole(user?.role ?? '');
    if (!isOwner && !isAdmin) {
      throw new ForbiddenException('Booking belongs to another customer');
    }
    return booking;
  }

  // ---- Cancel ----
  async cancelBooking(id: string, dto: CancelBookingDto, actorId: string, user: AuthUser | null) {
    return await this.prisma.$transaction(async (tx) => {
      const check = await this.bookingOwnedByOrAccessible(tx, id, user);
      if (!check) throw new NotFoundException('Booking not found');
      const { booking, isOwner, isAdmin } = check;
      if (!isOwner && !isAdmin) {
        throw new ForbiddenException('Booking belongs to another customer');
      }

      if (!isValidTransition(booking.status, 'CANCELLED')) {
        throw new ConflictException(
          `Cannot cancel booking in status ${booking.status}`,
        );
      }

      const updated = await tx.booking.update({
        where: { id },
        data: {
          status: 'CANCELLED',
          cancelledAt: new Date(),
          cancellationReason: dto.reason,
        },
      });

      // Release every allocation exactly once (authoritative model).
      await this.capacity.releaseAllocationsForBooking(tx, id);

      await tx.bookingEvent.create({
        data: {
          bookingId: id,
          actorId,
          action: 'BOOKING_CANCELLED',
          details: { reason: dto.reason },
        },
      });
      return updated;
    });
  }

  // ---- Reschedule (atomic) ----
  async rescheduleBooking(id: string, dto: RescheduleBookingDto, actorId: string, user: AuthUser | null) {
    return await this.prisma.$transaction(async (tx) => {
      const check = await this.bookingOwnedByOrAccessible(tx, id, user);
      if (!check) throw new NotFoundException('Booking not found');
      const { booking, isOwner, isAdmin } = check;
      if (!isOwner && !isAdmin) {
        throw new ForbiddenException('Booking belongs to another customer');
      }

      if (booking.status !== 'CONFIRMED') {
        throw new BadRequestException('Only confirmed bookings can be rescheduled');
      }

      const rule = await this.prisma.bookingRule.findFirst({
        where: { categoryId: booking.categoryId },
      });
      if (rule?.rescheduleAllowed === false && !isAdmin) {
        throw new BadRequestException('Rescheduling is not allowed for this booking category');
      }

      const newSlot = await this.prisma.slot.findUnique({ where: { id: dto.slotId } });
      if (!newSlot) throw new NotFoundException('New slot not found');
      if (!newSlot.isAvailable || newSlot.isExclusive) {
        throw new BadRequestException('New slot is not available');
      }
      // New slot must belong to the same location.
      if (newSlot.locationId !== booking.locationId) {
        throw new BadRequestException('New slot does not belong to the booking location');
      }

      // Lock both slots atomically.
      await tx.$queryRawUnsafe(
        'SELECT * FROM "Slot" WHERE id IN ($1, $2) FOR UPDATE',
        booking.slots[0]?.slotId,
        dto.slotId,
      );

      const currentSlot = await tx.slot.findUnique({
        where: { id: booking.slots[0]?.slotId },
      });
      const lockedNewSlot = await tx.slot.findUnique({ where: { id: dto.slotId } });
      if (!currentSlot || !lockedNewSlot) throw new NotFoundException('Slot not found');

      const participants = booking.participantCount;

      const remaining = await this.capacity.computeRemainingCapacity(tx, lockedNewSlot.id);
      if (participants > remaining.remaining) {
        throw new ConflictException('Insufficient capacity in the new slot');
      }

      // Create the new booking first.
      const newBooking = await tx.booking.create({
        data: {
          reference: reference('BK'),
          customerId: booking.customerId,
          locationId: booking.locationId,
          familyId: booking.familyId,
          categoryId: booking.categoryId,
          packageId: booking.packageId,
          bookingType: booking.bookingType,
          slotDate: booking.slotDate,
          startTime: dto.startTime,
          endTime: dto.endTime,
          status: 'CONFIRMED',
          confirmedAt: new Date(),
          participantCount: participants,
          priceSnapshot: booking.priceSnapshot as any,
          totalAmount: booking.totalAmount,
          currency: booking.currency,
          paymentStatus: booking.paymentStatus,
        },
      });

      // Allocate new slot capacity.
      await this.capacity.assertParticipantCapacity(tx, lockedNewSlot.id, participants);
      await tx.bookingSlot.create({
        data: { bookingId: newBooking.id, slotId: lockedNewSlot.id },
      });
      await this.capacity.allocateParticipantCapacity(tx, lockedNewSlot.id, participants, {
        bookingId: newBooking.id,
      });

      // Release old allocation exactly once and cancel old booking.
      await tx.booking.update({
        where: { id },
        data: { status: 'CANCELLED', cancelledAt: new Date(), cancellationReason: 'Rescheduled' },
      });
      await this.capacity.releaseAllocationsForBooking(tx, id);

      // Move resource allocations from old booking to new booking.
      const oldResourceAllocs = await tx.capacityAllocation.findMany({
        where: { bookingId: id, releasedAt: null, resourceId: { not: null } },
      });
      for (const alloc of oldResourceAllocs) {
        await this.capacity.transferAllocation(tx, alloc.id, { bookingId: newBooking.id });
      }

      await tx.bookingReschedule.create({
        data: { fromBookingId: id, toBookingId: newBooking.id, reason: dto.reason },
      });

      await tx.bookingEvent.create({
        data: {
          bookingId: id,
          actorId,
          action: 'BOOKING_RESCHEDULED',
          details: { fromBookingId: id, toBookingId: newBooking.id },
        },
      });
      await tx.bookingEvent.create({
        data: {
          bookingId: newBooking.id,
          actorId,
          action: 'BOOKING_CREATED',
          details: { rescheduledFrom: id },
        },
      });

      return newBooking;
    });
  }
}
