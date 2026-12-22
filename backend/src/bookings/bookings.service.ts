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

export interface Paged<T> {
  data: T[];
  meta: { page: number; limit: number; total: number };
}

function paged(page: number, limit: number) {
  const p = Math.max(parseInt(String(page ?? '1'), 10), 1);
  const l = Math.min(Math.max(parseInt(String(limit ?? '10'), 10), 1), 100);
  return { page: p, limit: l, skip: (p - 1) * l };
}

function reference(prefix: string): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 10).toUpperCase()}`;
}

@Injectable()
export class BookingsService {
  constructor(private readonly prisma: PrismaService) {}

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

    // Category rule checks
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

    // Price snapshot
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

    return await this.prisma.$transaction(async (tx) => {
      // Row-level lock on the slot to prevent concurrent overbooking.
      await tx.$queryRawUnsafe(
        'SELECT * FROM "Slot" WHERE id = $1 FOR UPDATE',
        slot.id,
      );

      const lockedSlot = await tx.slot.findUnique({ where: { id: slot.id } });
      if (!lockedSlot || !lockedSlot.isAvailable || lockedSlot.isExclusive) {
        throw new BadRequestException('Slot is no longer available');
      }

      const activeHolds = await tx.capacityAllocation.count({
        where: {
          slotId: lockedSlot.id,
          releasedAt: null,
          hold: { status: 'ACTIVE' },
        },
      });
      const remaining = Math.max(lockedSlot.capacity - lockedSlot.bookedCount - activeHolds, 0);
      if (participants > remaining) {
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

      await tx.slot.update({
        where: { id: lockedSlot.id },
        data: { bookedCount: lockedSlot.bookedCount + participants },
      });

      if (dto.resourceIds && dto.resourceIds.length > 0) {
        for (const resourceId of dto.resourceIds) {
          const resource = await tx.resource.findUnique({ where: { id: resourceId } });
          if (!resource) continue;
          await tx.bookingResource.create({
            data: { bookingId: booking.id, resourceId, quantity: 1 },
          });
          await tx.capacityAllocation.create({
            data: {
              bookingId: booking.id,
              slotId: lockedSlot.id,
              resourceId,
              quantity: 1,
            },
          });
        }
      }

      await tx.bookingEvent.create({
        data: {
          bookingId: booking.id,
          actorId: customerId,
          action: 'BOOKING_CREATED',
          details: { slotId: lockedSlot.id, participants },
        },
      });

      return booking;
    });
  }

  // ---- Confirm ----
  async confirmBooking(id: string, actorId: string, dto?: ConfirmBookingDto) {
    const booking = await this.prisma.booking.findUnique({ where: { id } });
    if (!booking) throw new NotFoundException('Booking not found');
    if (booking.status === 'CONFIRMED') {
      throw new ConflictException('Booking already confirmed');
    }
    if (booking.status === 'CANCELLED') {
      throw new BadRequestException('Cannot confirm a cancelled booking');
    }

    return await this.prisma.$transaction(async (tx) => {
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
  async listBookings(query: BookingQueryDto): Promise<Paged<any>> {
    const { skip, page: p, limit: l } = paged(query.page ?? 1, query.limit ?? 10);
    const where: any = {};
    if (query.locationId) where.locationId = query.locationId;
    if (query.customerId) where.customerId = query.customerId;
    if (query.status) where.status = query.status;

    const [data, total] = await this.prisma.$transaction([
      this.prisma.booking.findMany({
        where,
        skip,
        take: l,
        orderBy: { createdAt: 'desc' } as any,
        include: { customer: true, location: true, category: true, package: true, slots: { include: { slot: true } } },
      }),
      this.prisma.booking.count({ where }),
    ]);
    return { data, meta: { page: p, limit: l, total } };
  }

  async getBooking(id: string) {
    const booking = await this.prisma.booking.findUnique({
      where: { id },
      include: {
        customer: true,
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
    return booking;
  }

  // ---- Cancel ----
  async cancelBooking(id: string, dto: CancelBookingDto, actorId: string) {
    const booking = await this.prisma.booking.findUnique({ where: { id } });
    if (!booking) throw new NotFoundException('Booking not found');
    if (booking.status === 'CANCELLED') {
      throw new ConflictException('Booking already cancelled');
    }
    if (booking.status === 'CONFIRMED' && booking.confirmedAt) {
      // allow cancellation but release capacity
    }

    return await this.prisma.$transaction(async (tx) => {
      const updated = await tx.booking.update({
        where: { id },
        data: {
          status: 'CANCELLED',
          cancelledAt: new Date(),
          cancellationReason: dto.reason,
        },
      });

      // Release capacity and allocations
      const allocations = await tx.capacityAllocation.findMany({
        where: { bookingId: id, releasedAt: null },
      });
      for (const alloc of allocations) {
        await tx.capacityAllocation.update({
          where: { id: alloc.id },
          data: { releasedAt: new Date() },
        });
        if (alloc.slotId) {
          const s = await tx.slot.findUnique({ where: { id: alloc.slotId } });
          await tx.slot.update({
            where: { id: alloc.slotId },
            data: { bookedCount: Math.max(0, (s?.bookedCount ?? 0) - alloc.quantity) },
          });
        }
      }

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
  async rescheduleBooking(id: string, dto: RescheduleBookingDto, actorId: string) {
    const booking = await this.prisma.booking.findUnique({
      where: { id },
      include: { slots: true },
    });
    if (!booking) throw new NotFoundException('Booking not found');
    if (booking.status !== 'CONFIRMED') {
      throw new BadRequestException('Only confirmed bookings can be rescheduled');
    }

    const newSlot = await this.prisma.slot.findUnique({ where: { id: dto.slotId } });
    if (!newSlot) throw new NotFoundException('New slot not found');
    if (!newSlot.isAvailable || newSlot.isExclusive) {
      throw new BadRequestException('New slot is not available');
    }

    return await this.prisma.$transaction(async (tx) => {
      // Lock both slots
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

      const activeHolds = await tx.capacityAllocation.count({
        where: {
          slotId: lockedNewSlot.id,
          releasedAt: null,
          hold: { status: 'ACTIVE' },
        },
      });
      const remaining = Math.max(lockedNewSlot.capacity - lockedNewSlot.bookedCount - activeHolds, 0);
      if (participants > remaining) {
        throw new ConflictException('Insufficient capacity in the new slot');
      }

      // Create the new booking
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

      await tx.bookingSlot.create({
        data: { bookingId: newBooking.id, slotId: lockedNewSlot.id },
      });

      await tx.slot.update({
        where: { id: lockedNewSlot.id },
        data: { bookedCount: lockedNewSlot.bookedCount + participants },
      });

      // Mark old booking cancelled and release its capacity
      await tx.booking.update({
        where: { id },
        data: { status: 'CANCELLED', cancelledAt: new Date(), cancellationReason: 'Rescheduled' },
      });

      const oldAllocations = await tx.capacityAllocation.findMany({
        where: { bookingId: id, releasedAt: null },
      });
      for (const alloc of oldAllocations) {
        await tx.capacityAllocation.update({
          where: { id: alloc.id },
          data: { releasedAt: new Date() },
        });
        if (alloc.slotId) {
          const s = await tx.slot.findUnique({ where: { id: alloc.slotId } });
          await tx.slot.update({
            where: { id: alloc.slotId },
            data: { bookedCount: Math.max(0, (s?.bookedCount ?? 0) - alloc.quantity) },
          });
        }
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
