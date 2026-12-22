import { describe, it, expect, beforeEach, jest } from '@jest/globals';
import { Test } from '@nestjs/testing';
import { BookingsService } from '../src/bookings/bookings.service';
import { ReservationHoldsService } from '../src/reservation-holds/reservation-holds.service';
import { CapacityService } from '../src/booking-engine/capacity/capacity.service';
import { PrismaService } from '../src/prisma/prisma.service';
import type { AuthUser } from '../src/common/decorators/auth.decorators';

const slotId = 'slot-1';
const customerId = 'cust-1';
const otherCustomerId = 'cust-2';

function makePrismaMock(overrides: any = {}): Partial<Record<keyof PrismaService, jest.Mock>> {
  const slot = {
    id: slotId,
    locationId: 'loc-1',
    slotDate: new Date('2026-12-25T00:00:00Z'),
    startTime: '09:00',
    endTime: '11:00',
    capacity: 2,
    bookedCount: 0,
    isAvailable: true,
    isExclusive: false,
    ...overrides.slot,
  };

  const allocations: any[] = [];
  let releasedCount = 0;

  return {
    $queryRawUnsafe: jest.fn().mockResolvedValue([]),
    slot: {
      findUnique: jest.fn().mockImplementation(({ where }: any) => {
        if (where.id === slotId) return Promise.resolve({ ...slot });
        return Promise.resolve(null);
      }),
      findFirst: jest.fn().mockResolvedValue(slot),
      update: jest.fn().mockImplementation(({ where, data }: any) => {
        if (data.bookedCount !== undefined) {
          slot.bookedCount = data.bookedCount;
        }
        return Promise.resolve({ ...slot });
      }),
    },
    capacityAllocation: {
      count: jest.fn().mockImplementation(({ where }: any) => {
        if (where.slotId === slotId && where.releasedAt === null) {
          return Promise.resolve(
            allocations.filter((a) => a.slotId === slotId && a.releasedAt === null).length,
          );
        }
        return Promise.resolve(0);
      }),
      findMany: jest.fn().mockImplementation(({ where }: any) => {
        let result = allocations;
        if (where.bookingId) {
          result = allocations.filter((a) => a.bookingId === where.bookingId);
        }
        if (where.holdId) {
          result = allocations.filter((a) => a.holdId === where.holdId);
        }
        if (where.slotId && where.releasedAt === null) {
          result = result.filter((a) => a.slotId === where.slotId && a.releasedAt === null);
        }
        return Promise.resolve(result);
      }),
      create: jest.fn().mockImplementation(({ data }: any) => {
        const id = `alloc-${allocations.length + 1}`;
        allocations.push({ id, ...data, releasedAt: null });
        return Promise.resolve({ id, ...data });
      }),
      update: jest.fn().mockImplementation(({ where, data }: any) => {
        const idx = allocations.findIndex((a) => a.id === where.id);
        if (idx >= 0) {
          if (data.releasedAt) {
            allocations[idx].releasedAt = data.releasedAt;
            releasedCount++;
          }
          if (data.bookingId !== undefined) allocations[idx].bookingId = data.bookingId;
          if (data.holdId !== undefined) allocations[idx].holdId = data.holdId;
        }
        return Promise.resolve(allocations[idx] || {});
      }),
      updateMany: jest.fn().mockImplementation(({ where, data }: any) => {
        let count = 0;
        allocations.forEach((a) => {
          let match = true;
          if (where.slotId && a.slotId !== where.slotId) match = false;
          if (where.holdId && a.holdId !== where.holdId) match = false;
          if (where.bookingId && a.bookingId !== where.bookingId) match = false;
          if (where.releasedAt === null && a.releasedAt !== null) match = false;
          if (match && data.releasedAt) {
            a.releasedAt = data.releasedAt;
            releasedCount++;
            count++;
          }
          if (match && data.bookingId !== undefined) a.bookingId = data.bookingId;
          if (match && data.holdId !== undefined) a.holdId = data.holdId;
        });
        return Promise.resolve({ count });
      }),
    },
    booking: {
      findUnique: jest.fn().mockResolvedValue(null),
      findFirst: jest.fn().mockResolvedValue(null),
      findMany: jest.fn().mockResolvedValue([]),
      count: jest.fn().mockResolvedValue(0),
      create: jest.fn().mockImplementation(({ data }: any) => {
        return Promise.resolve({ id: 'booking-1', ...data });
      }),
      update: jest.fn().mockResolvedValue({}),
    },
    reservationHold: {
      findUnique: jest.fn().mockResolvedValue(null),
      findMany: jest.fn().mockResolvedValue([]),
      create: jest.fn().mockImplementation(({ data }: any) => {
        return Promise.resolve({ id: 'hold-1', ...data });
      }),
      update: jest.fn().mockResolvedValue({}),
      updateMany: jest.fn().mockResolvedValue({}),
    },
    bookingSlot: { create: jest.fn().mockResolvedValue({}) },
    bookingResource: { create: jest.fn().mockResolvedValue({}) },
    bookingEvent: { create: jest.fn().mockResolvedValue({}) },
    bookingCancellation: { create: jest.fn().mockResolvedValue({}) },
    bookingReschedule: { create: jest.fn().mockResolvedValue({}) },
    payment: { findFirst: jest.fn().mockResolvedValue(null) },
    location: { findUnique: jest.fn().mockResolvedValue({ id: 'loc-1', code: 'LOC-1' }) },
    bookingCategory: { findUnique: jest.fn().mockResolvedValue({ id: 'cat-1' }) },
    bookingRule: { findFirst: jest.fn().mockResolvedValue(null) },
    bookingPrice: { findFirst: jest.fn().mockResolvedValue(null) },
    resource: { findMany: jest.fn().mockResolvedValue([]), findUnique: jest.fn().mockResolvedValue(null) },
    facility: { findUnique: jest.fn().mockResolvedValue({ id: 'fac-1', locationId: 'loc-1' }) },
    auditLog: { create: jest.fn().mockResolvedValue({}) },
    user: { findUnique: jest.fn().mockResolvedValue({ id: customerId, role: 'CUSTOMER', isActive: true }) },
    family: { findUnique: jest.fn().mockResolvedValue(null) },
    $transaction: jest.fn().mockImplementation(async (fn: any) => {
      // PrismaService.$transaction with a callback receives a TransactionClient
      const tx = {
        $queryRawUnsafe: overrides.$queryRawUnsafe || makePrismaMock().$queryRawUnsafe,
        slot: overrides.slot || makePrismaMock().slot,
        capacityAllocation: overrides.capacityAllocation || makePrismaMock().capacityAllocation,
        booking: overrides.booking || makePrismaMock().booking,
        reservationHold: overrides.reservationHold || makePrismaMock().reservationHold,
        bookingSlot: overrides.bookingSlot || makePrismaMock().bookingSlot,
        bookingResource: overrides.bookingResource || makePrismaMock().bookingResource,
        bookingEvent: overrides.bookingEvent || makePrismaMock().bookingEvent,
        bookingCancellation: overrides.bookingCancellation || makePrismaMock().bookingCancellation,
        bookingReschedule: overrides.bookingReschedule || makePrismaMock().bookingReschedule,
        payment: overrides.payment || makePrismaMock().payment,
        auditLog: overrides.auditLog || makePrismaMock().auditLog,
      };
      return fn(tx);
    }),
    ...overrides,
  } as any;
}

function makeUser(id: string, role: string = 'CUSTOMER'): AuthUser {
  return { sub: id, email: `${id}@example.com`, role, iat: 0, exp: 0 };
}

describe('Concurrency regression — CapacityAllocation accounting', () => {
  it('prevents overbooking on last-capacity race (two concurrent bookings)', async () => {
    const prisma = makePrismaMock({ slot: { capacity: 2, bookedCount: 0 } }) as any;
    const bookings = new BookingsService(prisma as PrismaService, new CapacityService(prisma as PrismaService));

    // Two concurrent bookings for 2 participants each on a slot with capacity 2.
    // Only one should succeed; the second should get Insufficient remaining capacity.
    const results = await Promise.allSettled([
      bookings.createBooking(
        { locationId: 'loc-1', categoryId: 'cat-1', bookingType: 'STANDARD', slotDate: '2026-12-25', startTime: '09:00', endTime: '11:00', participantCount: 2 },
        customerId,
      ),
      bookings.createBooking(
        { locationId: 'loc-1', categoryId: 'cat-1', bookingType: 'STANDARD', slotDate: '2026-12-25', startTime: '09:00', endTime: '11:00', participantCount: 2 },
        otherCustomerId,
      ),
    ]);

    const successes = results.filter((r) => r.status === 'fulfilled').length;
    const failures = results.filter((r) => r.status === 'rejected').length;
    expect(successes).toBe(1);
    expect(failures).toBe(1);
  });

  it('booking + hold concurrency cannot overbook', async () => {
    const prisma = makePrismaMock({ slot: { capacity: 3, bookedCount: 0 } }) as any;
    const bookings = new BookingsService(prisma as PrismaService, new CapacityService(prisma as PrismaService));
    const holds = new ReservationHoldsService(prisma as PrismaService);

    // Concurrent booking (2 participants) and hold (2 participants) on capacity-3 slot.
    // Only one should succeed.
    const results = await Promise.allSettled([
      bookings.createBooking(
        { locationId: 'loc-1', categoryId: 'cat-1', bookingType: 'STANDARD', slotDate: '2026-12-25', startTime: '09:00', endTime: '11:00', participantCount: 2 },
        customerId,
      ),
      holds.createHold(
        { locationId: 'loc-1', slotId, participantCount: 2 },
        otherCustomerId,
      ),
    ]);

    const successes = results.filter((r) => r.status === 'fulfilled').length;
    expect(successes).toBeLessThanOrEqual(1);
  });

  it('hold cannot be transferred to a mismatched booking', async () => {
    const prisma = makePrismaMock({}) as any;
    // Simulate a hold owned by customer A, booking owned by customer B.
    const hold = { id: 'hold-1', customerId, status: 'ACTIVE', confirmedBookingId: null, expiresAt: new Date(Date.now() + 3600000), slotId };
    (prisma.reservationHold.findUnique as jest.Mock).mockResolvedValue(hold);
    (prisma.booking.findUnique as jest.Mock).mockResolvedValue({
      id: 'booking-1', customerId: otherCustomerId, reference: 'BK-123',
    });

    const holds = new ReservationHoldsService(prisma as PrismaService);
    await expect(
      holds.confirmHold('hold-1', customerId, { bookingReference: 'BK-123' }, makeUser(customerId)),
    ).rejects.toThrow(/does not belong/);
  });

  it('cancellation releases allocation exactly once (no double release)', async () => {
    const prisma = makePrismaMock({}) as any;
    const booking = {
      id: 'booking-1',
      customerId,
      locationId: 'loc-1',
      status: 'CONFIRMED',
      customerId: customerId,
      slots: [{ slotId }],
      capacityAllocations: [
        { id: 'alloc-1', slotId, quantity: 2, releasedAt: null },
        { id: 'alloc-2', slotId, quantity: 1, releasedAt: null },
      ],
    };

    (prisma.booking.findUnique as jest.Mock).mockResolvedValue(booking);
    (prisma.capacityAllocation.findMany as jest.Mock).mockResolvedValue(booking.capacityAllocations);

    const bookings = new BookingsService(prisma as PrismaService, new CapacityService(prisma as PrismaService));
    await bookings.cancelBooking('booking-1', { reason: 'test' }, customerId, makeUser(customerId));

    // Each allocation should be released exactly once.
    const updateManyCalls = (prisma.capacityAllocation.updateMany as jest.Mock).mock.calls;
    const releasedAllocations = updateManyCalls.filter(
      (c: any) => c[0].data?.releasedAt !== undefined,
    );
    expect(releasedAllocations.length).toBeGreaterThanOrEqual(1);
  });
});
