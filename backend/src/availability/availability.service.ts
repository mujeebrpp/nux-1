import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AvailabilityQueryDto, AvailabilityValidateDto, AvailabilitySlot } from './dto/availability.dto';

@Injectable()
export class AvailabilityService {
  constructor(private readonly prisma: PrismaService) {}

  async availability(query: AvailabilityQueryDto): Promise<AvailabilitySlot[]> {
    const location = await this.prisma.location.findUnique({ where: { id: query.locationId } });
    if (!location) throw new NotFoundException('Location not found');

    const d = new Date(query.date);
    d.setHours(0, 0, 0, 0);
    const end = new Date(d);
    end.setDate(d.getDate() + 1);

    // Holiday / maintenance closure for the whole date
    const holiday = await this.prisma.holiday.findFirst({
      where: {
        locationId: query.locationId,
        isActive: true,
        holidayDate: { gte: d, lt: end },
      },
    });
    if (holiday) {
      return [];
    }

    const slots = await this.prisma.slot.findMany({
      where: {
        locationId: query.locationId,
        slotDate: { gte: d, lt: end },
        isAvailable: true,
        isExclusive: false,
      },
      orderBy: [{ startTime: 'asc' }],
      include: { resources: { include: { resource: true } } },
    });

    const participants = Math.max(query.participants ?? 1, 1);
    const results: AvailabilitySlot[] = [];

    for (const slot of slots) {
      const activeHolds = await this.prisma.capacityAllocation.count({
        where: {
          slotId: slot.id,
          releasedAt: null,
          OR: [
            { booking: { status: { not: 'CANCELLED' } } },
            { hold: { status: 'ACTIVE' } },
          ],
        },
      });

      const booked = slot.bookedCount;
      const held = activeHolds;
      const remaining = Math.max(slot.capacity - booked - held, 0);

      let status: AvailabilitySlot['status'] = 'available';
      let reason: string | undefined;
      const restrictions: string[] = [];

      if (remaining <= 0) {
        status = 'full';
        reason = 'No remaining capacity';
      } else if (remaining < participants) {
        status = 'limited';
        reason = `Only ${remaining} of ${participants} requested participants available`;
      } else if (slot.isExclusive) {
        status = 'unavailable';
        reason = 'Exclusive booking in place';
      } else {
        restrictions.push('Standard booking rules apply');
      }

      // Maintenance on resources for this slot/date
      const maintenance = await this.prisma.maintenance.findFirst({
        where: {
          isActive: true,
          startDate: { lte: d },
          endDate: { gte: d },
          OR: [{ locationId: query.locationId }, { resourceId: { in: slot.resources.map((r: any) => r.resourceId) } }],
        },
        select: { id: true, title: true },
      });
      if (maintenance) {
        status = 'unavailable';
        reason = `Maintenance: ${maintenance.title}`;
      }

      results.push({
        slotId: slot.id,
        date: query.date,
        startTime: slot.startTime,
        endTime: slot.endTime,
        status,
        remainingCapacity: remaining,
        maxParticipants: slot.capacity,
        availableResources: slot.resources.map((r: any) => r.resource),
        restrictions,
        reason,
      });
    }

    return results;
  }

  async calendar(query: AvailabilityQueryDto) {
    const slots = await this.availability(query);
    const byStatus = slots.reduce(
      (acc, s) => {
        acc[s.status] = (acc[s.status] || 0) + 1;
        return acc;
      },
      {} as Record<string, number>,
    );
    return { date: query.date, locationId: query.locationId, slots, summary: byStatus };
  }

  async slots(query: AvailabilityQueryDto) {
    return this.availability(query);
  }

  async resources(query: AvailabilityQueryDto) {
    const location = await this.prisma.location.findUnique({ where: { id: query.locationId } });
    if (!location) throw new NotFoundException('Location not found');
    return this.prisma.resource.findMany({
      where: { facility: { locationId: query.locationId }, isActive: true, underMaintenance: false },
      include: { facility: true },
    });
  }

  async validate(dto: AvailabilityValidateDto) {
    const slot = await this.prisma.slot.findUnique({ where: { id: dto.slotId } });
    if (!slot) throw new NotFoundException('Slot not found');
    if (!slot.isAvailable) {
      throw new BadRequestException('Slot is not available');
    }

    const participants = Math.max(dto.participants ?? 1, 1);

    const booked = slot.bookedCount;
    const activeHolds = await this.prisma.capacityAllocation.count({
      where: {
        slotId: slot.id,
        releasedAt: null,
        OR: [
          { booking: { status: { not: 'CANCELLED' } } },
          { hold: { status: 'ACTIVE' } },
        ],
      },
    });
    const remaining = Math.max(slot.capacity - booked - activeHolds, 0);

    if (remaining < participants) {
      return {
        valid: false,
        reason: `Only ${remaining} participant(s) available, ${participants} requested`,
        remainingCapacity: remaining,
      };
    }

    // Validate requested resources exist and are part of the slot
    if (dto.resourceIds && dto.resourceIds.length > 0) {
      const slotResources = await this.prisma.slotResource.findMany({
        where: { slotId: slot.id },
        include: { resource: true },
      });
      const availableIds = new Set(slotResources.map((r) => r.resourceId));
      const missing = dto.resourceIds.filter((id) => !availableIds.has(id));
      if (missing.length > 0) {
        return { valid: false, reason: `Resources not available for slot: ${missing.join(', ')}`, remainingCapacity: remaining };
      }
    }

    return {
      valid: true,
      reason: 'Slot available',
      remainingCapacity: remaining,
      slot,
    };
  }
}
