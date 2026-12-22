import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateResourceDto, UpdateResourceDto, ResourceQueryDto } from './dto/resource.dto';

export interface ResourceList {
  data: any[];
  meta: { page: number; limit: number; total: number };
}

@Injectable()
export class ResourcesService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateResourceDto) {
    const facility = await this.prisma.facility.findUnique({ where: { id: dto.facilityId } });
    if (!facility) {
      throw new NotFoundException('Facility not found');
    }
    const existing = await this.prisma.resource.findUnique({ where: { code: dto.code } });
    if (existing) {
      throw new ConflictException('A resource with this code already exists');
    }
    return this.prisma.resource.create({
      data: {
        code: dto.code,
        name: dto.name,
        category: dto.category,
        facilityId: dto.facilityId,
        capacity: dto.capacity ?? 1,
        quantity: dto.quantity ?? 1,
        isActive: dto.isActive ?? true,
        underMaintenance: dto.underMaintenance ?? false,
        configJson: dto.configJson ?? null,
        effectiveFrom: dto.effectiveFrom ? new Date(dto.effectiveFrom) : new Date(),
        effectiveTo: dto.effectiveTo ? new Date(dto.effectiveTo) : null,
      },
    });
  }

  async findAll(query: ResourceQueryDto): Promise<ResourceList> {
    const page = Math.max(parseInt(String(query.page ?? '1'), 10), 1);
    const limit = Math.min(Math.max(parseInt(String(query.limit ?? '10'), 10), 1), 100);
    const skip = (page - 1) * limit;

    const where: any = {};
    if (query.facilityId) where.facilityId = query.facilityId;
    if (query.category) where.category = query.category;
    if (query.isActive !== undefined) where.isActive = query.isActive;
    if (query.underMaintenance !== undefined) where.underMaintenance = query.underMaintenance;

    const [data, total] = await this.prisma.$transaction([
      this.prisma.resource.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: { facility: true },
      }),
      this.prisma.resource.count({ where }),
    ]);

    return { data, meta: { page, limit, total } };
  }

  async findOne(id: string) {
    const resource = await this.prisma.resource.findUnique({ where: { id }, include: { facility: true } });
    if (!resource) {
      throw new NotFoundException('Resource not found');
    }
    return resource;
  }

  async update(id: string, dto: UpdateResourceDto) {
    const resource = await this.findOne(id);
    const data: any = { ...dto };
    if (dto.effectiveFrom) data.effectiveFrom = new Date(dto.effectiveFrom);
    if (dto.effectiveTo !== undefined) data.effectiveTo = new Date(dto.effectiveTo);

    // Validate facility→location ownership when facility is reassigned.
    if (dto.facilityId && dto.facilityId !== resource.facilityId) {
      const facility = await this.prisma.facility.findUnique({
        where: { id: dto.facilityId },
      });
      if (!facility) throw new NotFoundException('Facility not found');
    }

    return this.prisma.resource.update({ where: { id }, data });
  }

  async remove(id: string) {
    await this.findOne(id);
    await this.prisma.resource.delete({ where: { id } });
  }

  async setMaintenance(id: string, underMaintenance: boolean) {
    await this.findOne(id);
    return this.prisma.resource.update({ where: { id }, data: { underMaintenance } });
  }
}
