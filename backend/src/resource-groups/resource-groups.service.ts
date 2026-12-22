import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import {
  CreateResourceGroupDto,
  UpdateResourceGroupDto,
  AddGroupResourceDto,
  ResourceGroupResponse,
  ResourceGroupQueryDto,
} from './dto/resource-group.dto';

export interface Paged<T> {
  data: T[];
  meta: { page: number; limit: number; total: number };
}

function paged(page?: number, limit?: number) {
  const p = Math.max(parseInt(String(page ?? '1'), 10), 1);
  const l = Math.min(Math.max(parseInt(String(limit ?? '10'), 10), 1), 100);
  return { page: p, limit: l, skip: (p - 1) * l };
}

function toResponse(group: any): ResourceGroupResponse {
  return {
    id: group.id,
    code: group.code,
    name: group.name,
    locationId: group.locationId,
    members: (group.members ?? []).map((m: any) => ({
      id: m.id,
      resourceId: m.resourceId,
    })),
  };
}

@Injectable()
export class ResourceGroupsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateResourceGroupDto): Promise<ResourceGroupResponse> {
    const location = await this.prisma.location.findUnique({
      where: { id: dto.locationId },
    });
    if (!location) throw new NotFoundException('Location not found');

    const existing = await this.prisma.resourceGroup.findUnique({
      where: { code: dto.code },
    });
    if (existing) {
      throw new ConflictException('A resource group with this code already exists');
    }

    const group = await this.prisma.resourceGroup.create({
      data: {
        code: dto.code,
        name: dto.name,
        locationId: dto.locationId,
        members:
          (dto.resourceIds ?? []).length > 0
            ? {
                create: (dto.resourceIds ?? []).map((rid) => ({
                  resourceId: rid,
                })),
              }
            : undefined,
      },
      include: { members: true },
    });
    return toResponse(group);
  }

  async list(query: ResourceGroupQueryDto): Promise<Paged<ResourceGroupResponse>> {
    const { skip, page: p, limit: l } = paged(query.page, query.limit);
    const where: any = {};
    if (query.locationId) where.locationId = query.locationId;

    const [data, total] = await this.prisma.$transaction([
      this.prisma.resourceGroup.findMany({
        where,
        skip,
        take: l,
        orderBy: { code: 'asc' },
        include: { members: true },
      }),
      this.prisma.resourceGroup.count({ where }),
    ]);
    return { data: data.map(toResponse), meta: { page: p, limit: l, total } };
  }

  async get(id: string): Promise<ResourceGroupResponse> {
    const group = await this.prisma.resourceGroup.findUnique({
      where: { id },
      include: { members: true },
    });
    if (!group) throw new NotFoundException('Resource group not found');
    return toResponse(group);
  }

  async update(
    id: string,
    dto: UpdateResourceGroupDto,
  ): Promise<ResourceGroupResponse> {
    await this.get(id);

    if (dto.locationId) {
      const location = await this.prisma.location.findUnique({
        where: { id: dto.locationId },
      });
      if (!location) throw new NotFoundException('Location not found');
    }

    const group = await this.prisma.resourceGroup.update({
      where: { id },
      data: {
        ...(dto.name !== undefined && { name: dto.name }),
        ...(dto.locationId !== undefined && { locationId: dto.locationId }),
      },
      include: { members: true },
    });
    return toResponse(group);
  }

  async addResource(
    groupId: string,
    dto: AddGroupResourceDto,
  ): Promise<ResourceGroupResponse> {
    const group = await this.prisma.resourceGroup.findUnique({
      where: { id: groupId },
    });
    if (!group) throw new NotFoundException('Resource group not found');

    const resource = await this.prisma.resource.findUnique({
      where: { id: dto.resourceId },
    });
    if (!resource) throw new NotFoundException('Resource not found');

    // Resource must belong to the group's location.
    if (resource.facilityId) {
      const facility = await this.prisma.facility.findUnique({
        where: { id: resource.facilityId },
      });
      if (!facility || facility.locationId !== group.locationId) {
        throw new BadRequestException(
          'Resource does not belong to the group location',
        );
      }
    }

    await this.prisma.resourceGroupMember.create({
      data: { resourceGroupId: groupId, resourceId: dto.resourceId },
    });

    return this.get(groupId);
  }

  async removeResource(groupId: string, resourceId: string): Promise<void> {
    const group = await this.prisma.resourceGroup.findUnique({
      where: { id: groupId },
    });
    if (!group) throw new NotFoundException('Resource group not found');

    await this.prisma.resourceGroupMember.delete({
      where: { resourceGroupId_resourceId: { resourceGroupId: groupId, resourceId } },
    });
  }

  async remove(id: string): Promise<void> {
    await this.get(id);
    await this.prisma.resourceGroup.delete({ where: { id } });
  }
}
