import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateLocationDto, UpdateLocationDto, LocationQueryDto } from './dto/location.dto';

export interface LocationList {
  data: any[];
  meta: { page: number; limit: number; total: number };
}

@Injectable()
export class LocationsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateLocationDto, actorId?: string) {
    const existing = await this.prisma.location.findUnique({ where: { code: dto.code } });
    if (existing) {
      throw new ConflictException('A location with this code already exists');
    }
    const location = await this.prisma.location.create({
      data: {
        code: dto.code,
        name: dto.name,
        address: dto.address ?? null,
        city: dto.city,
        state: dto.state,
        postalCode: dto.postalCode ?? null,
        country: dto.country ?? 'IN',
        phone: dto.phone ?? null,
        email: dto.email ?? null,
        isActive: dto.isActive ?? true,
        maxCapacity: dto.maxCapacity ?? 100,
        operationalTarget: dto.operationalTarget ?? 70,
      },
    });
    return location;
  }

  async findAll(query: LocationQueryDto): Promise<LocationList> {
    const page = Math.max(parseInt(String(query.page ?? '1'), 10), 1);
    const limit = Math.min(Math.max(parseInt(String(query.limit ?? '10'), 10), 1), 100);
    const skip = (page - 1) * limit;

    const where: any = {};
    if (query.code) where.code = query.code;
    if (query.isActive !== undefined) where.isActive = query.isActive;

    const [data, total] = await this.prisma.$transaction([
      this.prisma.location.findMany({ where, skip, take: limit, orderBy: { createdAt: 'desc' } }),
      this.prisma.location.count({ where }),
    ]);

    return { data, meta: { page, limit, total } };
  }

  async findOne(id: string) {
    const location = await this.prisma.location.findUnique({ where: { id } });
    if (!location) {
      throw new NotFoundException('Location not found');
    }
    return location;
  }

  async findOneByCode(code: string) {
    const location = await this.prisma.location.findUnique({ where: { code } });
    if (!location) {
      throw new NotFoundException('Location not found');
    }
    return location;
  }

  async update(id: string, dto: UpdateLocationDto, actorId?: string) {
    await this.findOne(id);
    const updated = await this.prisma.location.update({ where: { id }, data: dto });
    return updated;
  }

  async remove(id: string) {
    await this.findOne(id);
    await this.prisma.location.delete({ where: { id } });
  }
}
