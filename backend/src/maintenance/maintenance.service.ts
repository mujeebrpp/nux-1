import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateMaintenanceDto, UpdateMaintenanceDto } from './dto/maintenance.dto';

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
export class MaintenanceService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateMaintenanceDto) {
    const existing = await this.prisma.maintenance.findUnique({ where: { code: dto.code } });
    if (existing) throw new ConflictException('Maintenance code already exists');
    return this.prisma.maintenance.create({
      data: {
        code: dto.code,
        title: dto.title,
        locationId: dto.locationId ?? null,
        facilityId: dto.facilityId ?? null,
        resourceId: dto.resourceId ?? null,
        startDate: new Date(dto.startDate),
        endDate: new Date(dto.endDate),
        reason: dto.reason ?? null,
        status: dto.status ?? 'SCHEDULED',
        isActive: true,
      },
    });
  }

  async list(page = 1, limit = 10): Promise<Paged<any>> {
    const { skip, page: p, limit: l } = paged(page, limit);
    const [data, total] = await this.prisma.$transaction([
      this.prisma.maintenance.findMany({
        skip,
        take: l,
        orderBy: { startDate: 'asc' } as any,
      }),
      this.prisma.maintenance.count(),
    ]);
    return { data, meta: { page: p, limit: l, total } };
  }

  async get(id: string) {
    const m = await this.prisma.maintenance.findUnique({ where: { id } });
    if (!m) throw new NotFoundException('Maintenance not found');
    return m;
  }

  async update(id: string, dto: UpdateMaintenanceDto) {
    await this.get(id);
    return this.prisma.maintenance.update({ where: { id }, data: dto });
  }

  async complete(id: string) {
    const m = await this.get(id);
    return this.prisma.maintenance.update({
      where: { id },
      data: { status: 'COMPLETED', isActive: false },
    });
  }

  async remove(id: string) {
    await this.get(id);
    await this.prisma.maintenance.delete({ where: { id } });
  }
}
