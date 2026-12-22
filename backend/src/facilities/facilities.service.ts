import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateFacilityDto, UpdateFacilityDto, FacilityQueryDto } from './dto/facility.dto';

export interface FacilityList {
  data: any[];
  meta: { page: number; limit: number; total: number };
}

@Injectable()
export class FacilitiesService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateFacilityDto) {
    const location = await this.prisma.location.findUnique({ where: { id: dto.locationId } });
    if (!location) {
      throw new NotFoundException('Location not found');
    }
    const existing = await this.prisma.facility.findUnique({ where: { code: dto.code } });
    if (existing) {
      throw new ConflictException('A facility with this code already exists');
    }
    return this.prisma.facility.create({
      data: {
        code: dto.code,
        name: dto.name,
        category: dto.category,
        locationId: dto.locationId,
        isActive: dto.isActive ?? true,
        maxCapacity: dto.maxCapacity ?? null,
      },
    });
  }

  async findAll(query: FacilityQueryDto): Promise<FacilityList> {
    const page = Math.max(parseInt(String(query.page ?? '1'), 10), 1);
    const limit = Math.min(Math.max(parseInt(String(query.limit ?? '10'), 10), 1), 100);
    const skip = (page - 1) * limit;

    const where: any = {};
    if (query.locationId) where.locationId = query.locationId;
    if (query.category) where.category = query.category;
    if (query.isActive !== undefined) where.isActive = query.isActive;

    const [data, total] = await this.prisma.$transaction([
      this.prisma.facility.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' } as any,
        include: { location: true },
      }),
      this.prisma.facility.count({ where }),
    ]);

    return { data, meta: { page, limit, total } };
  }

  async findOne(id: string) {
    const facility = await this.prisma.facility.findUnique({ where: { id }, include: { location: true } });
    if (!facility) {
      throw new NotFoundException('Facility not found');
    }
    return facility;
  }

  async update(id: string, dto: UpdateFacilityDto) {
    await this.findOne(id);
    if (dto.locationId) {
      const location = await this.prisma.location.findUnique({ where: { id: dto.locationId } });
      if (!location) {
        throw new NotFoundException('Location not found');
      }
    }
    return this.prisma.facility.update({ where: { id }, data: dto });
  }

  async remove(id: string) {
    await this.findOne(id);
    await this.prisma.facility.delete({ where: { id } });
  }
}
