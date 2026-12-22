import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import {
  CreateOperatingHoursDto,
  UpdateOperatingHoursDto,
  OperatingHoursResponse,
  OperatingHoursQueryDto,
} from './dto/operating-hours.dto';

export interface Paged<T> {
  data: T[];
  meta: { page: number; limit: number; total: number };
}

function paged(page?: number, limit?: number) {
  const p = Math.max(parseInt(String(page ?? '1'), 10), 1);
  const l = Math.min(Math.max(parseInt(String(limit ?? '10'), 10), 1), 100);
  return { page: p, limit: l, skip: (p - 1) * l };
}

function toResponse(oh: any): OperatingHoursResponse {
  return {
    id: oh.id,
    locationId: oh.locationId,
    facilityId: oh.facilityId,
    resourceId: oh.resourceId,
    dayOfWeek: oh.dayOfWeek,
    openTime: oh.openTime,
    closeTime: oh.closeTime,
    isClosed: oh.isClosed,
    breakStart: oh.breakStart,
    breakEnd: oh.breakEnd,
    createdAt: oh.createdAt,
    updatedAt: oh.updatedAt,
  };
}

function validateTime(value: string): void {
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(value)) {
    throw new BadRequestException(`Invalid time format '${value}'; expected HH:MM`);
  }
}

@Injectable()
export class OperatingHoursService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateOperatingHoursDto): Promise<OperatingHoursResponse> {
    validateTime(dto.openTime);
    validateTime(dto.closeTime);

    const location = await this.prisma.location.findUnique({
      where: { id: dto.locationId },
    });
    if (!location) throw new NotFoundException('Location not found');

    if (dto.facilityId) {
      const facility = await this.prisma.facility.findUnique({
        where: { id: dto.facilityId },
      });
      if (!facility) throw new NotFoundException('Facility not found');
      if (facility.locationId !== dto.locationId) {
        throw new BadRequestException('Facility does not belong to the location');
      }
    }

    if (dto.resourceId) {
      const resource = await this.prisma.resource.findUnique({
        where: { id: dto.resourceId },
        include: { facility: true },
      });
      if (!resource) throw new NotFoundException('Resource not found');
      if (resource.facility.locationId !== dto.locationId) {
        throw new BadRequestException('Resource does not belong to the location');
      }
      if (dto.facilityId && resource.facilityId !== dto.facilityId) {
        throw new BadRequestException('Resource does not belong to the facility');
      }
    }

    const existing = await this.prisma.operatingHours.findFirst({
      where: {
        locationId: dto.locationId,
        facilityId: dto.facilityId ?? null,
        resourceId: dto.resourceId ?? null,
        dayOfWeek: dto.dayOfWeek,
      },
    });
    if (existing) {
      throw new ConflictException(
        'Operating hours already exist for this scope and day of week',
      );
    }

    const oh = await this.prisma.operatingHours.create({
      data: {
        locationId: dto.locationId,
        facilityId: dto.facilityId ?? null,
        resourceId: dto.resourceId ?? null,
        dayOfWeek: dto.dayOfWeek,
        openTime: dto.openTime,
        closeTime: dto.closeTime,
        isClosed: dto.isClosed ?? false,
        breakStart: dto.breakStart ?? null,
        breakEnd: dto.breakEnd ?? null,
      },
    });
    return toResponse(oh);
  }

  async list(query: OperatingHoursQueryDto): Promise<Paged<OperatingHoursResponse>> {
    const { skip, page: p, limit: l } = paged(query.page, query.limit);
    const where: any = {};
    if (query.locationId) where.locationId = query.locationId;
    if (query.facilityId) where.facilityId = query.facilityId;
    if (query.resourceId) where.resourceId = query.resourceId;

    const [data, total] = await this.prisma.$transaction([
      this.prisma.operatingHours.findMany({
        where,
        skip,
        take: l,
        orderBy: [{ dayOfWeek: 'asc' }, { openTime: 'asc' }],
      }),
      this.prisma.operatingHours.count({ where }),
    ]);
    return { data: data.map(toResponse), meta: { page: p, limit: l, total } };
  }

  async get(id: string): Promise<OperatingHoursResponse> {
    const oh = await this.prisma.operatingHours.findUnique({ where: { id } });
    if (!oh) throw new NotFoundException('Operating hours not found');
    return toResponse(oh);
  }

  async update(
    id: string,
    dto: UpdateOperatingHoursDto,
  ): Promise<OperatingHoursResponse> {
    await this.get(id);

    if (dto.openTime !== undefined) validateTime(dto.openTime);
    if (dto.closeTime !== undefined) validateTime(dto.closeTime);

    const data: any = { ...dto };
    return this.prisma.operatingHours.update({
      where: { id },
      data,
    }).then(toResponse);
  }

  async remove(id: string): Promise<void> {
    await this.get(id);
    await this.prisma.operatingHours.delete({ where: { id } });
  }
}
