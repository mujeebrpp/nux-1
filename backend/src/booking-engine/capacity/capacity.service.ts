import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import type { Prisma, HoldStatus, BookingStatus } from '@prisma/client';

export interface CapacityCheck {
  capacity: number;
  consumed: number;
  remaining: number;
}

// Statuses whose CapacityAllocation rows consume slot capacity.
const CONSUMING_HOLD_STATUSES: HoldStatus[] = ['ACTIVE', 'CONFIRMED'];
const CONSUMING_BOOKING_STATUSES: BookingStatus[] = [
  'PENDING',
  'HELD',
  'CONFIRMED',
];

@Injectable()
export class CapacityService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Compute remaining participant capacity for a slot based solely on
   * CapacityAllocation rows (the single authoritative accounting model).
   * `slot.bookedCount` is intentionally NOT used for decisions.
   */
  async computeRemainingCapacity(
    tx: Prisma.TransactionClient,
    slotId: string,
  ): Promise<CapacityCheck> {
    const slot = await tx.slot.findUnique({
      where: { id: slotId },
      select: { capacity: true },
    });
    if (!slot) throw new NotFoundException('Slot not found');

    const allocations = await tx.capacityAllocation.findMany({
      where: {
        slotId,
        releasedAt: null,
        resourceId: null,
        OR: [
          { hold: { status: { in: CONSUMING_HOLD_STATUSES } } },
          { booking: { status: { in: CONSUMING_BOOKING_STATUSES } } },
        ],
      },
      select: { quantity: true },
    });

    const consumed = allocations.reduce((sum, a) => sum + a.quantity, 0);
    const remaining = Math.max(slot.capacity - consumed, 0);
    return { capacity: slot.capacity, consumed, remaining };
  }

  /** Reserve participant capacity for a booking or hold. */
  async allocateParticipantCapacity(
    tx: Prisma.TransactionClient,
    slotId: string,
    quantity: number,
    options: { bookingId?: string; holdId?: string } = {},
  ) {
    return tx.capacityAllocation.create({
      data: {
        slotId,
        resourceId: null,
        quantity,
        ...(options.bookingId ? { bookingId: options.bookingId } : {}),
        ...(options.holdId ? { holdId: options.holdId } : {}),
      },
    });
  }

  /** Reserve resource-specific capacity for a booking or hold. */
  async allocateResourceCapacity(
    tx: Prisma.TransactionClient,
    slotId: string,
    resourceId: string,
    quantity: number,
    options: { bookingId?: string; holdId?: string } = {},
  ) {
    return tx.capacityAllocation.create({
      data: {
        slotId,
        resourceId,
        quantity,
        ...(options.bookingId ? { bookingId: options.bookingId } : {}),
        ...(options.holdId ? { holdId: options.holdId } : {}),
      },
    });
  }

  /** Release a single allocation exactly once. */
  async releaseAllocation(
    tx: Prisma.TransactionClient,
    allocationId: string,
  ) {
    return tx.capacityAllocation.update({
      where: { id: allocationId },
      data: { releasedAt: new Date() },
    });
  }

  /** Release all non-released allocations for a booking. */
  async releaseAllocationsForBooking(
    tx: Prisma.TransactionClient,
    bookingId: string,
  ) {
    return tx.capacityAllocation.updateMany({
      where: { bookingId, releasedAt: null },
      data: { releasedAt: new Date() },
    });
  }

  /** Release all non-released allocations for a hold. */
  async releaseAllocationsForHold(
    tx: Prisma.TransactionClient,
    holdId: string,
  ) {
    return tx.capacityAllocation.updateMany({
      where: { holdId, releasedAt: null },
      data: { releasedAt: new Date() },
    });
  }

  /** Transfer an allocation from a hold to a booking (or vice versa). */
  async transferAllocation(
    tx: Prisma.TransactionClient,
    allocationId: string,
    options: { bookingId?: string; holdId?: string } = {},
  ) {
    return tx.capacityAllocation.update({
      where: { id: allocationId },
      data: {
        ...(options.bookingId !== undefined
          ? { bookingId: options.bookingId, holdId: null }
          : {}),
        ...(options.holdId !== undefined
          ? { holdId: options.holdId, bookingId: null }
          : {}),
      },
    });
  }

  /**
   * Validate that requesting `quantity` participant capacity on a slot would
   * not exceed remaining capacity. Throws ConflictException if insufficient.
   */
  async assertParticipantCapacity(
    tx: Prisma.TransactionClient,
    slotId: string,
    quantity: number,
  ): Promise<CapacityCheck> {
    const check = await this.computeRemainingCapacity(tx, slotId);
    if (quantity > check.remaining) {
      throw new ConflictException('Insufficient remaining capacity');
    }
    return check;
  }
}
