import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateHolidayDto, UpdateHolidayDto } from './dto/holiday.dto';

export interface Paged<T> {
  data: T[];
  meta: { page: number; limit: number; total: number };
}

function paged(page: number, limit: number) {
  const p = Math.max(parseInt(String(page ?? '1'), 10), 1);
  const l = Math.min(Math.max(parseInt(String(limit ?? '10'), 10), 1), 100);
  return { page: p, limit: l, skip: (p - 1) * l };
}

@Injectable()
export class HolidaysService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateHolidayDto) {
    const existing = await this.prisma.holiday.findUnique({ where: { code: dto.code } });
    if (existing) throw new ConflictException('Holiday code already exists');
    const d = new Date(dto.holidayDate);
    d.setHours(0, 0, 0, 0);
    return this.prisma.holiday.create({
      data: {
        code: dto.code,
        name: dto.name,
        locationId: dto.locationId ?? null,
        holidayDate: d,
        isRecurring: dto.isRecurring ?? false,
        recurrenceRule: dto.recurrenceRule ?? null,
        isActive: true,
      },
    });
  }

  async list(page = 1, limit = 10, locationId?: string): Promise<Paged<any>> {
    const { skip, page: p, limit: l } = paged(page, limit);
    const where: any = { isActive: true };
    if (locationId) where.locationId = locationId;
    const [data, total] = await this.prisma.$transaction([
      this.prisma.holiday.findMany({ where, skip, take: l, orderBy: { holidayDate: 'asc' } as any }),
      this.prisma.holiday.count({ where }),
    ]);
    return { data, meta: { page: p, limit: l, total } };
  }

  async get(id: string) {
    const h = await this.prisma.holiday.findUnique({ where: { id } });
    if (!h) throw new NotFoundException('Holiday not found');
    return h;
  }

  async update(id: string, dto: UpdateHolidayDto) {
    await this.get(id);
    return this.prisma.holiday.update({ where: { id }, data: dto });
  }

  async remove(id: string) {
    await this.get(id);
    await this.prisma.holiday.delete({ where: { id } });
  }
}
