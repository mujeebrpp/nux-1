import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import {
  CreateScheduleTemplateDto,
  UpdateScheduleTemplateDto,
  SlotQueryDto,
  GenerateSlotsDto,
} from './dto/scheduling.dto';

export interface Paged<T> {
  data: T[];
  meta: { page: number; limit: number; total: number };
}

function paged(page: number, limit: number) {
  const p = Math.max(parseInt(String(page ?? '1'), 10), 1);
  const l = Math.min(Math.max(parseInt(String(limit ?? '10'), 10), 1), 100);
  return { page: p, limit: l, skip: (p - 1) * l };
}

function parseTime(hhmm: string): { h: number; m: number } {
  const [h, m] = hhmm.split(':').map(Number);
  return { h: h ?? 0, m: m ?? 0 };
}

function addMinutes(hhmm: string, minutes: number): string {
  const { h, m } = parseTime(hhmm);
  const total = h * 60 + m + minutes;
  const nh = Math.floor(total / 60) % 24;
  const nm = total % 60;
  return `${String(nh).padStart(2, '0')}:${String(nm).padStart(2, '0')}`;
}

@Injectable()
export class SchedulingService {
  constructor(private readonly prisma: PrismaService) {}

  // ---- Templates ----
  async createTemplate(dto: CreateScheduleTemplateDto) {
    const location = await this.prisma.location.findUnique({
      where: { id: dto.locationId },
    });
    if (!location) throw new NotFoundException('Location not found');
    if (dto.resourceId) {
      const resource = await this.prisma.resource.findUnique({
        where: { id: dto.resourceId },
      });
      if (!resource) throw new NotFoundException('Resource not found');
    }
    const existing = await this.prisma.scheduleTemplate.findUnique({
      where: { code: dto.code },
    });
    if (existing) throw new ConflictException('Template code already exists');
    return this.prisma.scheduleTemplate.create({
      data: {
        code: dto.code,
        name: dto.name,
        locationId: dto.locationId,
        resourceId: dto.resourceId ?? null,
        operatingDays: dto.operatingDays,
        openTime: dto.openTime,
        closeTime: dto.closeTime,
        slotDurationMinutes: dto.slotDurationMinutes ?? 120,
        breakDurationMinutes: dto.breakDurationMinutes ?? 0,
        bufferDurationMinutes: dto.bufferDurationMinutes ?? 0,
        maxBookingsPerSlot: dto.maxBookingsPerSlot ?? 10,
        maxParticipants: dto.maxParticipants ?? null,
        effectiveFrom: dto.effectiveFrom ? new Date(dto.effectiveFrom) : new Date(),
        effectiveTo: dto.effectiveTo ? new Date(dto.effectiveTo) : null,
        isActive: dto.isActive ?? true,
      },
    });
  }

  async listTemplates(page = 1, limit = 10): Promise<Paged<any>> {
    const { skip, page: p, limit: l } = paged(page, limit);
    const [data, total] = await this.prisma.$transaction([
      this.prisma.scheduleTemplate.findMany({
        skip,
        take: l,
        orderBy: { createdAt: 'desc' } as any,
        include: { location: true, resource: true },
      }),
      this.prisma.scheduleTemplate.count(),
    ]);
    return { data, meta: { page: p, limit: l, total } };
  }

  async getTemplate(id: string) {
    const t = await this.prisma.scheduleTemplate.findUnique({ where: { id } });
    if (!t) throw new NotFoundException('Template not found');
    return t;
  }

  async updateTemplate(id: string, dto: UpdateScheduleTemplateDto) {
    await this.getTemplate(id);
    const data: any = { ...dto };
    if (dto.effectiveTo !== undefined) data.effectiveTo = new Date(dto.effectiveTo);
    return this.prisma.scheduleTemplate.update({ where: { id }, data });
  }

  async deleteTemplate(id: string) {
    await this.getTemplate(id);
    await this.prisma.scheduleTemplate.delete({ where: { id } });
  }

  // ---- Slots ----
  async listSlots(query: SlotQueryDto): Promise<Paged<any>> {
    const { skip, page: p, limit: l } = paged(query.page ?? 1, query.limit ?? 20);
    const where: any = {};
    if (query.locationId) where.locationId = query.locationId;
    if (query.resourceId) where.resourceId = query.resourceId;
    if (query.isAvailable !== undefined) where.isAvailable = query.isAvailable;
    if (query.date) {
      const d = new Date(query.date);
      d.setHours(0, 0, 0, 0);
      const end = new Date(d);
      end.setDate(d.getDate() + 1);
      where.slotDate = { gte: d, lt: end };
    }

    const [data, total] = await this.prisma.$transaction([
      this.prisma.slot.findMany({
        where,
        skip,
        take: l,
        orderBy: [{ slotDate: 'asc' }, { startTime: 'asc' }] as any,
        include: { location: true },
      }),
      this.prisma.slot.count({ where }),
    ]);
    return { data, meta: { page: p, limit: l, total } };
  }

  async getSlot(id: string) {
    const s = await this.prisma.slot.findUnique({ where: { id } });
    if (!s) throw new NotFoundException('Slot not found');
    return s;
  }

  // ---- Generation ----
  async generateSlots(dto: GenerateSlotsDto, actorId?: string) {
    const template = await this.prisma.scheduleTemplate.findUnique({
      where: { id: dto.templateId },
      include: { location: true },
    });
    if (!template) throw new NotFoundException('Template not found');
    if (!template.isActive) throw new BadRequestException('Template is not active');

    const tzOffset = 5 * 60 + 30; // Asia/Kolkata = UTC+5:30
    const start = dto.startDate
      ? new Date(dto.startDate + 'T00:00:00')
      : new Date(template.effectiveFrom);
    const end = dto.endDate
      ? new Date(dto.endDate + 'T00:00:00')
      : new Date(
          new Date(template.effectiveFrom).getTime() + 30 * 24 * 60 * 60 * 1000,
        );

    if (end <= start) {
      throw new BadRequestException('endDate must be after startDate');
    }

    const job = await this.prisma.slotGenerationJob.create({
      data: { templateId: template.id, status: 'PENDING' },
    });

    let generated = 0;
    let skipped = 0;

    try {
      const current = new Date(start);
      while (current < end) {
        const dayOfWeek = current.getDay(); // 0=Sun
        if (template.operatingDays.includes(dayOfWeek)) {
          // Skip if location is closed for the date (holiday/maintenance)
          const closed = await this.isLocationClosed(template.locationId, current);
          if (!closed) {
            const slots = this.buildSlotsForDate(template, current);
            for (const slot of slots) {
              const existing = await this.prisma.slot.findFirst({
                where: {
                  locationId: template.locationId,
                  slotDate: slot.slotDate,
                  startTime: slot.startTime,
                  endTime: slot.endTime,
                },
                select: { id: true },
              });

              let created: any;
              if (existing) {
                created = await this.prisma.slot.update({
                  where: { id: existing.id },
                  data: {
                    isAvailable: true,
                    isExclusive: false,
                    capacity: slot.capacity,
                    updatedAt: new Date(),
                  },
                });
              } else {
                created = await this.prisma.slot.create({
                  data: {
                    code: this.slotCode(template.locationId, slot.slotDate, slot.startTime),
                    templateId: template.id,
                    locationId: template.locationId,
                    slotDate: slot.slotDate,
                    startTime: slot.startTime,
                    endTime: slot.endTime,
                    slotType: 'STANDARD',
                    capacity: slot.capacity,
                    bookedCount: 0,
                    isAvailable: true,
                    isExclusive: false,
                  },
                });
              }
              generated++;
              await this.prisma.slotGenerationLog.create({
                data: { jobId: job.id, slotId: created.id, action: 'CREATED' },
              });
            }
          } else {
            skipped++;
            await this.prisma.slotGenerationLog.create({
              data: { jobId: job.id, action: 'SKIPPED', message: 'Location closed' },
            });
          }
        } else {
          skipped++;
        }
        current.setDate(current.getDate() + 1);
      }

      await this.prisma.slotGenerationJob.update({
        where: { id: job.id },
        data: { status: 'COMPLETED', generatedCount: generated, skippedCount: skipped, completedAt: new Date() },
      });

      await this.prisma.auditLog.create({
        data: {
          userId: actorId ?? null,
          action: 'SLOT_GENERATION_COMPLETED',
          target: template.id,
          details: { templateId: template.id, generated, skipped },
        },
      });

      return { jobId: job.id, generated, skipped };
    } catch (error) {
      await this.prisma.slotGenerationJob.update({
        where: { id: job.id },
        data: { status: 'FAILED', error: error instanceof Error ? error.message : String(error), completedAt: new Date() },
      });
      throw error;
    }
  }

  private isLocationClosed(locationId: string, date: Date): Promise<boolean> {
    const d = new Date(date);
    d.setHours(0, 0, 0, 0);
    const end = new Date(d);
    end.setDate(d.getDate() + 1);
    return this.prisma.holiday
      .findFirst({
        where: {
          locationId,
          isActive: true,
          holidayDate: { gte: d, lt: end },
        },
        select: { id: true },
      })
      .then((h) => Boolean(h))
      .catch(() => false);
  }

  private buildSlotsForDate(template: any, date: Date) {
    const slots: Array<{ slotDate: Date; startTime: string; endTime: string; capacity: number }> = [];
    const dayStart = new Date(date);
    dayStart.setHours(0, 0, 0, 0);

    let cursor = template.openTime;
    const close = template.closeTime;
    const duration = template.slotDurationMinutes;
    const buffer = template.bufferDurationMinutes;

    while (true) {
      const endTime = addMinutes(cursor, duration);
      // Compare endTime <= close
      if (timeToMinutes(endTime) > timeToMinutes(close)) break;

      slots.push({
        slotDate: new Date(dayStart),
        startTime: cursor,
        endTime,
        capacity: template.maxBookingsPerSlot,
      });

      cursor = addMinutes(endTime, buffer);
      if (timeToMinutes(cursor) >= timeToMinutes(close)) break;
    }

    return slots;
  }

  private slotCode(locationId: string, slotDate: Date, startTime: string): string {
    const d = new Date(slotDate);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `SLOT-${locationId.slice(0, 4)}-${y}${m}${day}-${startTime.replace(':', '')}`;
  }
}

function timeToMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number);
  return (h ?? 0) * 60 + (m ?? 0);
}
