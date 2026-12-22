import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import type { Prisma } from '@prisma/client';
import type { AuthUser } from '../common/decorators/auth.decorators';
import {
  CreateStaffAssignmentDto,
  UpdateStaffAssignmentDto,
  StaffAssignmentResponse,
  StaffAssignmentQueryDto,
  Paged,
} from './dto/staff.dto';
import {
  CreateIncidentDto,
  UpdateIncidentDto,
  IncidentResponse,
  ResolveIncidentDto,
  IncidentQueryDto,
} from './dto/incident.dto';

function paged(page?: number, limit?: number) {
  const p = Math.max(parseInt(String(page ?? '1'), 10), 1);
  const l = Math.min(Math.max(parseInt(String(limit ?? '10'), 10), 1), 100);
  return { page: p, limit: l, skip: (p - 1) * l };
}

function toStaffAssignmentResponse(a: any): StaffAssignmentResponse {
  return {
    id: a.id,
    userId: a.userId,
    user: a.user,
    locationId: a.locationId,
    role: a.role,
    isPrimary: a.isPrimary,
    assignedAt: a.assignedAt,
    assignedBy: a.assignedBy,
    isActive: a.isActive,
    createdAt: a.createdAt,
    updatedAt: a.updatedAt,
  };
}

function toIncidentResponse(i: any): IncidentResponse {
  return {
    id: i.id,
    code: i.code,
    title: i.title,
    description: i.description,
    locationId: i.locationId,
    facilityId: i.facilityId,
    reportedBy: i.reportedBy,
    status: i.status,
    severity: i.severity,
    resolvedAt: i.resolvedAt,
    resolvedBy: i.resolvedBy,
    createdAt: i.createdAt,
    updatedAt: i.updatedAt,
  };
}

function isGlobalRole(role: string): boolean {
  return role === 'SUPERADMIN' || role === 'ADMIN';
}

@Injectable()
export class StaffService {
  constructor(private readonly prisma: PrismaService) {}

  private get staff() {
    return this.prisma as any;
  }

  // ---- Staff Assignments ----

  async createAssignment(
    dto: CreateStaffAssignmentDto,
    actor: AuthUser,
  ): Promise<StaffAssignmentResponse> {
    const user = await this.prisma.user.findUnique({ where: { id: dto.userId } });
    if (!user) throw new NotFoundException('User not found');

    const location = await this.prisma.location.findUnique({
      where: { id: dto.locationId },
    });
    if (!location) throw new NotFoundException('Location not found');

    const existing = await this.staff.staffAssignment.findFirst({
      where: { userId: dto.userId, locationId: dto.locationId },
    });
    if (existing) throw new ConflictException('Staff assignment already exists');

    const assignment = await this.staff.staffAssignment.create({
      data: {
        userId: dto.userId,
        locationId: dto.locationId,
        role: dto.role,
        isPrimary: dto.isPrimary ?? false,
        assignedBy: actor.sub,
        isActive: dto.isActive ?? true,
      },
    });
    return toStaffAssignmentResponse(assignment);
  }

  async listAssignments(
    query: StaffAssignmentQueryDto,
  ): Promise<Paged<StaffAssignmentResponse>> {
    const { skip, page: p, limit: l } = paged(query.page, query.limit);
    const where: any = {};
    if (query.locationId) where.locationId = query.locationId;
    if (query.userId) where.userId = query.userId;
    if (query.role) where.role = query.role;
    if (query.isActive !== undefined) where.isActive = query.isActive;

    const [data, total] = await this.prisma.$transaction([
      this.staff.staffAssignment.findMany({
        where,
        skip,
        take: l,
        orderBy: { createdAt: 'desc' },
        include: { user: true },
      }),
      this.staff.staffAssignment.count({ where }),
    ]);
    return { data: data.map(toStaffAssignmentResponse), meta: { page: p, limit: l, total } };
  }

  async getAssignment(id: string): Promise<StaffAssignmentResponse> {
    const assignment = await this.staff.staffAssignment.findUnique({
      where: { id },
      include: { user: true },
    });
    if (!assignment) throw new NotFoundException('Staff assignment not found');
    return toStaffAssignmentResponse(assignment);
  }

  async updateAssignment(
    id: string,
    dto: UpdateStaffAssignmentDto,
  ): Promise<StaffAssignmentResponse> {
    await this.getAssignment(id);
    const assignment = await this.staff.staffAssignment.update({
      where: { id },
      data: {
        ...(dto.role !== undefined && { role: dto.role }),
        ...(dto.isPrimary !== undefined && { isPrimary: dto.isPrimary }),
        ...(dto.isActive !== undefined && { isActive: dto.isActive }),
      },
      include: { user: true },
    });
    return toStaffAssignmentResponse(assignment);
  }

  async removeAssignment(id: string): Promise<void> {
    await this.getAssignment(id);
    await this.staff.staffAssignment.delete({ where: { id } });
  }

  // ---- Incidents ----

  async createIncident(dto: CreateIncidentDto, actor: AuthUser): Promise<IncidentResponse> {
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

    const incident = await this.staff.incident.create({
      data: {
        code: dto.code,
        title: dto.title,
        description: dto.description ?? null,
        locationId: dto.locationId,
        facilityId: dto.facilityId ?? null,
        reportedBy: actor.sub,
        status: dto.status ?? 'OPEN',
        severity: dto.severity,
      },
    });
    return toIncidentResponse(incident);
  }

  async listIncidents(query: IncidentQueryDto): Promise<Paged<IncidentResponse>> {
    const { skip, page: p, limit: l } = paged(query.page, query.limit);
    const where: any = {};
    if (query.locationId) where.locationId = query.locationId;
    if (query.facilityId) where.facilityId = query.facilityId;
    if (query.status) where.status = query.status;
    if (query.severity) where.severity = query.severity;

    const [data, total] = await this.prisma.$transaction([
      this.staff.incident.findMany({
        where,
        skip,
        take: l,
        orderBy: { createdAt: 'desc' },
      }),
      this.staff.incident.count({ where }),
    ]);
    return { data: data.map(toIncidentResponse), meta: { page: p, limit: l, total } };
  }

  async getIncident(id: string): Promise<IncidentResponse> {
    const incident = await this.staff.incident.findUnique({ where: { id } });
    if (!incident) throw new NotFoundException('Incident not found');
    return toIncidentResponse(incident);
  }

  async updateIncident(id: string, dto: UpdateIncidentDto): Promise<IncidentResponse> {
    await this.getIncident(id);
    const incident = await this.staff.incident.update({
      where: { id },
      data: {
        ...(dto.title !== undefined && { title: dto.title }),
        ...(dto.description !== undefined && { description: dto.description }),
        ...(dto.facilityId !== undefined && { facilityId: dto.facilityId }),
        ...(dto.status !== undefined && { status: dto.status }),
        ...(dto.severity !== undefined && { severity: dto.severity }),
      },
    });
    return toIncidentResponse(incident);
  }

  async resolveIncident(
    id: string,
    dto: ResolveIncidentDto,
    actor: AuthUser,
  ): Promise<IncidentResponse> {
    const incident = await this.getIncident(id);
    if (incident.status === 'RESOLVED' || incident.status === 'CLOSED') {
      throw new BadRequestException('Incident is already resolved or closed');
    }

    const updated = await this.staff.incident.update({
      where: { id },
      data: {
        status: dto.status,
        resolvedAt: new Date(),
        resolvedBy: actor.sub,
      },
    });
    return toIncidentResponse(updated);
  }

  async removeIncident(id: string): Promise<void> {
    await this.getIncident(id);
    await this.staff.incident.delete({ where: { id } });
  }
}
