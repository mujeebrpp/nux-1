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
  CreateFarmZoneDto,
  UpdateFarmZoneDto,
  FarmZoneResponse,
  CreateFarmExperienceDto,
  FarmExperienceResponse,
  CreateTrainingProgramDto,
  TrainingProgramResponse,
  CreateFarmVisitDto,
  FarmVisitResponse,
  UpdateFarmVisitDto,
  CreateFarmTrainingSessionDto,
  FarmTrainingSessionResponse,
  MarkFarmTrainingAttendanceDto,
  FarmTrainingAttendeeResponse,
  FarmQueryDto,
  Paged,
} from './dto/farm.dto';

function paged(page?: number, limit?: number) {
  const p = Math.max(parseInt(String(page ?? '1'), 10), 1);
  const l = Math.min(Math.max(parseInt(String(limit ?? '10'), 10), 1), 100);
  return { page: p, limit: l, skip: (p - 1) * l };
}

function toZoneResponse(z: any): FarmZoneResponse {
  return {
    id: z.id,
    code: z.code,
    name: z.name,
    description: z.description,
    locationId: z.locationId,
    category: z.category,
    capacity: z.capacity,
    isActive: z.isActive,
    createdAt: z.createdAt,
    updatedAt: z.updatedAt,
  };
}

function toExperienceResponse(e: any): FarmExperienceResponse {
  return {
    id: e.id,
    code: e.code,
    name: e.name,
    description: e.description,
    locationId: e.locationId,
    zoneId: e.zoneId,
    durationMin: e.durationMin,
    maxParticipants: e.maxParticipants,
    pricePerPerson: String(e.pricePerPerson),
    currency: e.currency,
    isActive: e.isActive,
    createdAt: e.createdAt,
    updatedAt: e.updatedAt,
  };
}

function toProgramResponse(p: any): TrainingProgramResponse {
  return {
    id: p.id,
    code: p.code,
    name: p.name,
    description: p.description,
    locationId: p.locationId,
    category: p.category,
    durationMin: p.durationMin,
    maxParticipants: p.maxParticipants,
    pricePerPerson: String(p.pricePerPerson),
    currency: p.currency,
    isActive: p.isActive,
    createdAt: p.createdAt,
    updatedAt: p.updatedAt,
  };
}

function toVisitResponse(v: any): FarmVisitResponse {
  return {
    id: v.id,
    code: v.code,
    locationId: v.locationId,
    zoneId: v.zoneId,
    experienceId: v.experienceId,
    customerId: v.customerId,
    familyId: v.familyId,
    visitDate: v.visitDate,
    startTime: v.startTime,
    endTime: v.endTime,
    participantCount: v.participantCount,
    status: v.status,
    totalAmount: String(v.totalAmount),
    currency: v.currency,
    paymentStatus: v.paymentStatus,
    createdAt: v.createdAt,
    updatedAt: v.updatedAt,
  };
}

function toSessionResponse(s: any): FarmTrainingSessionResponse {
  return {
    id: s.id,
    code: s.code,
    programId: s.programId,
    experienceId: s.experienceId,
    locationId: s.locationId,
    startTime: s.startTime,
    endTime: s.endTime,
    capacity: s.capacity,
    bookedCount: s.bookedCount,
    status: s.status,
    pricePerPerson: s.pricePerPerson ? String(s.pricePerPerson) : null,
    currency: s.currency,
    createdAt: s.createdAt,
    updatedAt: s.updatedAt,
  };
}

function toAttendeeResponse(a: any): FarmTrainingAttendeeResponse {
  return {
    id: a.id,
    sessionId: a.sessionId,
    userId: a.userId,
    attended: a.attended,
    checkInTime: a.checkInTime,
    createdAt: a.createdAt,
  };
}

function isGlobalRole(role: string): boolean {
  return role === 'SUPERADMIN' || role === 'ADMIN';
}

@Injectable()
export class FarmService {
  constructor(private readonly prisma: PrismaService) {}

  private get farm() {
    return this.prisma as any;
  }

  // ---- Farm Zones ----

  async createZone(dto: CreateFarmZoneDto): Promise<FarmZoneResponse> {
    const location = await this.prisma.location.findUnique({
      where: { id: dto.locationId },
    });
    if (!location) throw new NotFoundException('Location not found');

    const existing = await this.farm.farmZone.findUnique({
      where: { code: dto.code },
    });
    if (existing) throw new ConflictException('Zone code already exists');

    const zone = await this.farm.farmZone.create({
      data: {
        code: dto.code,
        name: dto.name,
        description: dto.description ?? null,
        locationId: dto.locationId,
        category: dto.category,
        capacity: dto.capacity ?? 50,
        isActive: dto.isActive ?? true,
      },
    });
    return toZoneResponse(zone);
  }

  async listZones(query: FarmQueryDto): Promise<Paged<FarmZoneResponse>> {
    const { skip, page: p, limit: l } = paged(query.page, query.limit);
    const where: any = {};
    if (query.locationId) where.locationId = query.locationId;
    if (query.category) where.category = query.category;
    if (query.isActive !== undefined) where.isActive = query.isActive;

    const [data, total] = await this.prisma.$transaction([
      this.farm.farmZone.findMany({
        where,
        skip,
        take: l,
        orderBy: { code: 'asc' },
      }),
      this.farm.farmZone.count({ where }),
    ]);
    return { data: data.map(toZoneResponse), meta: { page: p, limit: l, total } };
  }

  async getZone(id: string): Promise<FarmZoneResponse> {
    const zone = await this.farm.farmZone.findUnique({ where: { id } });
    if (!zone) throw new NotFoundException('Zone not found');
    return toZoneResponse(zone);
  }

  async updateZone(id: string, dto: UpdateFarmZoneDto): Promise<FarmZoneResponse> {
    await this.getZone(id);
    const zone = await this.farm.farmZone.update({
      where: { id },
      data: {
        ...(dto.name !== undefined && { name: dto.name }),
        ...(dto.description !== undefined && { description: dto.description }),
        ...(dto.category !== undefined && { category: dto.category }),
        ...(dto.capacity !== undefined && { capacity: dto.capacity }),
        ...(dto.isActive !== undefined && { isActive: dto.isActive }),
      },
    });
    return toZoneResponse(zone);
  }

  // ---- Farm Experiences ----

  async createExperience(
    dto: CreateFarmExperienceDto,
  ): Promise<FarmExperienceResponse> {
    const location = await this.prisma.location.findUnique({
      where: { id: dto.locationId },
    });
    if (!location) throw new NotFoundException('Location not found');

    const existing = await this.farm.farmExperience.findUnique({
      where: { code: dto.code },
    });
    if (existing) throw new ConflictException('Experience code already exists');

    const experience = await this.farm.farmExperience.create({
      data: {
        code: dto.code,
        name: dto.name,
        description: dto.description ?? null,
        locationId: dto.locationId,
        zoneId: dto.zoneId ?? null,
        durationMin: dto.durationMin ?? 60,
        maxParticipants: dto.maxParticipants ?? 20,
        pricePerPerson: dto.pricePerPerson,
        currency: dto.currency ?? 'INR',
        isActive: dto.isActive ?? true,
      },
    });
    return toExperienceResponse(experience);
  }

  async listExperiences(query: FarmQueryDto): Promise<Paged<FarmExperienceResponse>> {
    const { skip, page: p, limit: l } = paged(query.page, query.limit);
    const where: any = {};
    if (query.locationId) where.locationId = query.locationId;
    if (query.zoneId) where.zoneId = query.zoneId;
    if (query.isActive !== undefined) where.isActive = query.isActive;

    const [data, total] = await this.prisma.$transaction([
      this.farm.farmExperience.findMany({
        where,
        skip,
        take: l,
        orderBy: { code: 'asc' },
      }),
      this.farm.farmExperience.count({ where }),
    ]);
    return { data: data.map(toExperienceResponse), meta: { page: p, limit: l, total } };
  }

  async getExperience(id: string): Promise<FarmExperienceResponse> {
    const experience = await this.farm.farmExperience.findUnique({
      where: { id },
    });
    if (!experience) throw new NotFoundException('Experience not found');
    return toExperienceResponse(experience);
  }

  // ---- Training Programs ----

  async createProgram(
    dto: CreateTrainingProgramDto,
  ): Promise<TrainingProgramResponse> {
    const location = await this.prisma.location.findUnique({
      where: { id: dto.locationId },
    });
    if (!location) throw new NotFoundException('Location not found');

    const existing = await this.farm.trainingProgram.findUnique({
      where: { code: dto.code },
    });
    if (existing) throw new ConflictException('Program code already exists');

    const program = await this.farm.trainingProgram.create({
      data: {
        code: dto.code,
        name: dto.name,
        description: dto.description ?? null,
        locationId: dto.locationId,
        category: dto.category,
        durationMin: dto.durationMin ?? 120,
        maxParticipants: dto.maxParticipants ?? 15,
        pricePerPerson: dto.pricePerPerson,
        currency: dto.currency ?? 'INR',
        isActive: dto.isActive ?? true,
      },
    });
    return toProgramResponse(program);
  }

  async listPrograms(query: FarmQueryDto): Promise<Paged<TrainingProgramResponse>> {
    const { skip, page: p, limit: l } = paged(query.page, query.limit);
    const where: any = {};
    if (query.locationId) where.locationId = query.locationId;
    if (query.category) where.category = query.category;
    if (query.isActive !== undefined) where.isActive = query.isActive;

    const [data, total] = await this.prisma.$transaction([
      this.farm.trainingProgram.findMany({
        where,
        skip,
        take: l,
        orderBy: { code: 'asc' },
      }),
      this.farm.trainingProgram.count({ where }),
    ]);
    return { data: data.map(toProgramResponse), meta: { page: p, limit: l, total } };
  }

  async getProgram(id: string): Promise<TrainingProgramResponse> {
    const program = await this.farm.trainingProgram.findUnique({ where: { id } });
    if (!program) throw new NotFoundException('Program not found');
    return toProgramResponse(program);
  }

  // ---- Farm Visits ----

  async createVisit(dto: CreateFarmVisitDto, actor: AuthUser): Promise<FarmVisitResponse> {
    const location = await this.prisma.location.findUnique({
      where: { id: dto.locationId },
    });
    if (!location) throw new NotFoundException('Location not found');

    if (dto.zoneId) {
      const zone = await this.farm.farmZone.findUnique({ where: { id: dto.zoneId } });
      if (!zone) throw new NotFoundException('Zone not found');
      if (zone.locationId !== dto.locationId) {
        throw new BadRequestException('Zone does not belong to the location');
      }
    }

    if (dto.experienceId) {
      const experience = await this.farm.farmExperience.findUnique({
        where: { id: dto.experienceId },
      });
      if (!experience) throw new NotFoundException('Experience not found');
      if (experience.locationId !== dto.locationId) {
        throw new BadRequestException('Experience does not belong to the location');
      }
    }

    const start = new Date(dto.startTime);
    const end = new Date(dto.endTime);
    if (end <= start) throw new BadRequestException('End time must be after start time');

    const visit = await this.farm.farmVisit.create({
      data: {
        code: `FV-${Math.random().toString(36).slice(2, 10).toUpperCase()}`,
        locationId: dto.locationId,
        zoneId: dto.zoneId ?? null,
        experienceId: dto.experienceId ?? null,
        customerId: dto.customerId ?? null,
        familyId: dto.familyId ?? null,
        visitDate: new Date(dto.visitDate),
        startTime: start,
        endTime: end,
        participantCount: dto.participantCount ?? 1,
        status: 'SCHEDULED',
        totalAmount: 0,
        currency: 'INR',
        paymentStatus: 'PENDING',
      },
    });
    return toVisitResponse(visit);
  }

  async listVisits(query: FarmQueryDto): Promise<Paged<FarmVisitResponse>> {
    const { skip, page: p, limit: l } = paged(query.page, query.limit);
    const where: any = {};
    if (query.locationId) where.locationId = query.locationId;
    if (query.zoneId) where.zoneId = query.zoneId;
    if (query.status) where.status = query.status;

    const [data, total] = await this.prisma.$transaction([
      this.farm.farmVisit.findMany({
        where,
        skip,
        take: l,
        orderBy: { visitDate: 'desc' },
      }),
      this.farm.farmVisit.count({ where }),
    ]);
    return { data: data.map(toVisitResponse), meta: { page: p, limit: l, total } };
  }

  async getVisit(id: string): Promise<FarmVisitResponse> {
    const visit = await this.farm.farmVisit.findUnique({ where: { id } });
    if (!visit) throw new NotFoundException('Visit not found');
    return toVisitResponse(visit);
  }

  async updateVisit(id: string, dto: UpdateFarmVisitDto): Promise<FarmVisitResponse> {
    await this.getVisit(id);
    const visit = await this.farm.farmVisit.update({
      where: { id },
      data: {
        ...(dto.status !== undefined && { status: dto.status }),
        ...(dto.paymentStatus !== undefined && { paymentStatus: dto.paymentStatus }),
      },
    });
    return toVisitResponse(visit);
  }

  // ---- Farm Training Sessions ----

  async createSession(
    dto: CreateFarmTrainingSessionDto,
    actor: AuthUser,
  ): Promise<FarmTrainingSessionResponse> {
    const program = await this.farm.trainingProgram.findUnique({
      where: { id: dto.programId },
    });
    if (!program) throw new NotFoundException('Program not found');

    const location = await this.prisma.location.findUnique({
      where: { id: dto.locationId },
    });
    if (!location) throw new NotFoundException('Location not found');

    const start = new Date(dto.startTime);
    const end = new Date(dto.endTime);
    if (end <= start) throw new BadRequestException('End time must be after start time');

    const conflict = await this.farm.farmTrainingSession.findFirst({
      where: {
        status: { not: 'CANCELLED' },
        OR: [
          { startTime: { lt: end }, endTime: { gt: start } },
        ],
      },
    });
    if (conflict) throw new ConflictException('Conflicting training session exists');

    const session = await this.farm.farmTrainingSession.create({
      data: {
        code: `FTS-${Math.random().toString(36).slice(2, 10).toUpperCase()}`,
        programId: dto.programId,
        experienceId: dto.experienceId ?? null,
        locationId: dto.locationId,
        startTime: start,
        endTime: end,
        capacity: dto.capacity ?? program.maxParticipants,
        bookedCount: 0,
        status: 'SCHEDULED',
        pricePerPerson: dto.pricePerPerson ?? null,
        currency: program.currency,
      },
    });
    return toSessionResponse(session);
  }

  async listSessions(query: FarmQueryDto): Promise<Paged<FarmTrainingSessionResponse>> {
    const { skip, page: p, limit: l } = paged(query.page, query.limit);
    const where: any = {};
    if (query.locationId) where.locationId = query.locationId;
    if (query.status) where.status = query.status;

    const [data, total] = await this.prisma.$transaction([
      this.farm.farmTrainingSession.findMany({
        where,
        skip,
        take: l,
        orderBy: { startTime: 'asc' },
      }),
      this.farm.farmTrainingSession.count({ where }),
    ]);
    return { data: data.map(toSessionResponse), meta: { page: p, limit: l, total } };
  }

  async getSession(id: string): Promise<FarmTrainingSessionResponse> {
    const session = await this.farm.farmTrainingSession.findUnique({ where: { id } });
    if (!session) throw new NotFoundException('Session not found');
    return toSessionResponse(session);
  }

  async markAttendance(
    sessionId: string,
    dto: MarkFarmTrainingAttendanceDto,
    actor: AuthUser,
  ): Promise<FarmTrainingAttendeeResponse> {
    const session = await this.farm.farmTrainingSession.findUnique({
      where: { id: sessionId },
    });
    if (!session) throw new NotFoundException('Session not found');

    const user = await this.prisma.user.findUnique({ where: { id: dto.userId } });
    if (!user) throw new NotFoundException('User not found');

    const attendee = await this.farm.farmTrainingAttendee.upsert({
      where: { sessionId_userId: { sessionId, userId: dto.userId } },
      update: {
        attended: dto.attended ?? true,
        checkInTime: dto.attended ? new Date() : null,
      },
      create: {
        sessionId,
        userId: dto.userId,
        attended: dto.attended ?? true,
        checkInTime: dto.attended ? new Date() : null,
      },
    });
    return toAttendeeResponse(attendee);
  }

  async listAttendees(sessionId: string): Promise<FarmTrainingAttendeeResponse[]> {
    const attendees = await this.farm.farmTrainingAttendee.findMany({
      where: { sessionId },
      orderBy: { createdAt: 'asc' },
    });
    return attendees.map(toAttendeeResponse);
  }
}
