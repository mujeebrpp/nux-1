import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import type { AuthUser } from '../common/decorators/auth.decorators';
import {
  CreateTrainerDto,
  UpdateTrainerDto,
  TrainerResponse,
  PublicTrainerResponse,
  CreateFitnessProgramDto,
  FitnessProgramResponse,
  CreateWorkoutSessionDto,
  WorkoutSessionResponse,
  MarkAttendanceDto,
  WorkoutSessionAttendeeResponse,
  CreateExerciseDto,
  ExerciseResponse,
  CreateExerciseInstructionDto,
  ExerciseInstructionResponse,
  FitQueryDto,
  Paged,
} from './dto/fit.dto';

function paged(page?: number, limit?: number) {
  const p = Math.max(parseInt(String(page ?? '1'), 10), 1);
  const l = Math.min(Math.max(parseInt(String(limit ?? '10'), 10), 1), 100);
  return { page: p, limit: l, skip: (p - 1) * l };
}

function toTrainerResponse(t: any): TrainerResponse {
  return {
    id: t.id,
    code: t.code,
    name: t.name,
    email: t.email,
    phone: t.phone,
    specializations: t.specializations,
    certifications: t.certifications,
    locationId: t.locationId,
    userId: t.userId,
    hireDate: t.hireDate,
    hourlyRate: t.hourlyRate ? String(t.hourlyRate) : null,
    currency: t.currency,
    isActive: t.isActive,
    createdAt: t.createdAt,
    updatedAt: t.updatedAt,
  };
}

/**
 * Public view of a coach. Contact details and pay rate stay internal.
 */
function toPublicTrainerResponse(t: any): PublicTrainerResponse {
  return {
    id: t.id,
    code: t.code,
    name: t.name,
    specializations: t.specializations,
    certifications: t.certifications,
    locationId: t.locationId,
    isActive: t.isActive,
  };
}

function toProgramResponse(p: any): FitnessProgramResponse {
  return {
    id: p.id,
    code: p.code,
    name: p.name,
    description: p.description,
    trainerId: p.trainerId,
    locationId: p.locationId,
    category: p.category,
    level: p.level,
    durationMin: p.durationMin,
    maxParticipants: p.maxParticipants,
    pricePerSession: String(p.pricePerSession),
    currency: p.currency,
    isActive: p.isActive,
    createdAt: p.createdAt,
    updatedAt: p.updatedAt,
  };
}

function toSessionResponse(s: any): WorkoutSessionResponse {
  return {
    id: s.id,
    code: s.code,
    programId: s.programId,
    trainerId: s.trainerId,
    locationId: s.locationId,
    slotId: s.slotId,
    bookingId: s.bookingId,
    startTime: s.startTime,
    endTime: s.endTime,
    capacity: s.capacity,
    bookedCount: s.bookedCount,
    status: s.status,
    priceOverride: s.priceOverride ? String(s.priceOverride) : null,
    currency: s.currency,
    createdAt: s.createdAt,
    updatedAt: s.updatedAt,
  };
}

function toAttendeeResponse(a: any): WorkoutSessionAttendeeResponse {
  return {
    id: a.id,
    sessionId: a.sessionId,
    userId: a.userId,
    attended: a.attended,
    checkInTime: a.checkInTime,
    createdAt: a.createdAt,
  };
}

function toExerciseResponse(e: any): ExerciseResponse {
  return {
    id: e.id,
    code: e.code,
    name: e.name,
    description: e.description,
    category: e.category,
    equipment: e.equipment,
    createdAt: e.createdAt,
    updatedAt: e.updatedAt,
  };
}

function toInstructionResponse(i: any): ExerciseInstructionResponse {
  return {
    id: i.id,
    exerciseId: i.exerciseId,
    stepNumber: i.stepNumber,
    instruction: i.instruction,
    imageUrl: i.imageUrl,
    videoUrl: i.videoUrl,
    createdAt: i.createdAt,
    updatedAt: i.updatedAt,
  };
}

function isGlobalRole(role: string): boolean {
  return role === 'SUPERADMIN' || role === 'ADMIN';
}

@Injectable()
export class FitService {
  constructor(private readonly prisma: PrismaService) {}

  private get prismaFit() {
    return this.prisma as any;
  }

  // ---- Trainers ----

  async createTrainer(dto: CreateTrainerDto): Promise<TrainerResponse> {
    const location = await this.prisma.location.findUnique({
      where: { id: dto.locationId },
    });
    if (!location) throw new NotFoundException('Location not found');

    const existing = await this.prismaFit.trainer.findUnique({
      where: { code: dto.code },
    });
    if (existing) throw new ConflictException('Trainer code already exists');

    const trainer = await this.prismaFit.trainer.create({
      data: {
        code: dto.code,
        name: dto.name,
        email: dto.email ?? null,
        phone: dto.phone ?? null,
        specializations: dto.specializations ?? null,
        certifications: dto.certifications ?? null,
        locationId: dto.locationId,
        hireDate: dto.hireDate ? new Date(dto.hireDate) : null,
        hourlyRate: dto.hourlyRate ?? null,
        currency: 'INR',
        isActive: dto.isActive ?? true,
      },
    });
    return toTrainerResponse(trainer);
  }

  async listTrainers(query: FitQueryDto): Promise<Paged<TrainerResponse>> {
    const { skip, page: p, limit: l } = paged(query.page, query.limit);
    const where: any = {};
    if (query.locationId) where.locationId = query.locationId;

    const [data, total] = await this.prisma.$transaction([
      this.prismaFit.trainer.findMany({
        where,
        skip,
        take: l,
        orderBy: { name: 'asc' },
      }),
      this.prismaFit.trainer.count({ where }),
    ]);
    return { data: data.map(toTrainerResponse), meta: { page: p, limit: l, total } };
  }

  /**
   * Public coach roster for the programme pages. Only active coaches are
   * returned and the internal contact and pay fields are stripped.
   */
  async listPublicCoaches(query: FitQueryDto): Promise<Paged<PublicTrainerResponse>> {
    const { skip, page: p, limit: l } = paged(query.page, query.limit);
    const where: any = { isActive: true };
    if (query.locationId) where.locationId = query.locationId;

    const [data, total] = await this.prisma.$transaction([
      this.prismaFit.trainer.findMany({
        where,
        skip,
        take: l,
        orderBy: { name: 'asc' },
      }),
      this.prismaFit.trainer.count({ where }),
    ]);
    return { data: data.map(toPublicTrainerResponse), meta: { page: p, limit: l, total } };
  }

  async getTrainer(id: string): Promise<TrainerResponse> {
    const trainer = await this.prismaFit.trainer.findUnique({ where: { id } });
    if (!trainer) throw new NotFoundException('Trainer not found');
    return toTrainerResponse(trainer);
  }

  async updateTrainer(id: string, dto: UpdateTrainerDto): Promise<TrainerResponse> {
    await this.getTrainer(id);
    const trainer = await this.prismaFit.trainer.update({
      where: { id },
      data: {
        ...(dto.name !== undefined && { name: dto.name }),
        ...(dto.email !== undefined && { email: dto.email }),
        ...(dto.phone !== undefined && { phone: dto.phone }),
        ...(dto.isActive !== undefined && { isActive: dto.isActive }),
      },
    });
    return toTrainerResponse(trainer);
  }

  // ---- Fitness Programs ----

  async createProgram(dto: CreateFitnessProgramDto): Promise<FitnessProgramResponse> {
    const trainer = await this.prismaFit.trainer.findUnique({
      where: { id: dto.trainerId },
    });
    if (!trainer) throw new NotFoundException('Trainer not found');
    if (trainer.locationId !== dto.locationId) {
      throw new BadRequestException('Trainer does not belong to the location');
    }

    const location = await this.prisma.location.findUnique({
      where: { id: dto.locationId },
    });
    if (!location) throw new NotFoundException('Location not found');

    const existing = await this.prismaFit.fitnessProgram.findUnique({
      where: { code: dto.code },
    });
    if (existing) throw new ConflictException('Program code already exists');

    const program = await this.prismaFit.fitnessProgram.create({
      data: {
        code: dto.code,
        name: dto.name,
        description: dto.description ?? null,
        trainerId: dto.trainerId,
        locationId: dto.locationId,
        category: dto.category,
        level: dto.level,
        durationMin: dto.durationMin,
        maxParticipants: dto.maxParticipants ?? 10,
        pricePerSession: dto.pricePerSession,
        currency: 'INR',
        isActive: dto.isActive ?? true,
      },
    });
    return toProgramResponse(program);
  }

  async listPrograms(query: FitQueryDto): Promise<Paged<FitnessProgramResponse>> {
    const { skip, page: p, limit: l } = paged(query.page, query.limit);
    const where: any = {};
    if (query.locationId) where.locationId = query.locationId;
    if (query.trainerId) where.trainerId = query.trainerId;
    if (query.category) where.category = query.category;

    const [data, total] = await this.prisma.$transaction([
      this.prismaFit.fitnessProgram.findMany({
        where,
        skip,
        take: l,
        orderBy: { name: 'asc' },
        include: { trainer: true },
      }),
      this.prismaFit.fitnessProgram.count({ where }),
    ]);
    return { data: data.map(toProgramResponse), meta: { page: p, limit: l, total } };
  }

  async getProgram(id: string): Promise<FitnessProgramResponse> {
    const program = await this.prismaFit.fitnessProgram.findUnique({
      where: { id },
      include: { trainer: true },
    });
    if (!program) throw new NotFoundException('Program not found');
    return toProgramResponse(program);
  }

  // ---- Workout Sessions ----

  async createSession(dto: CreateWorkoutSessionDto, actor: AuthUser): Promise<WorkoutSessionResponse> {
    const program = await this.prismaFit.fitnessProgram.findUnique({
      where: { id: dto.programId },
      include: { trainer: true },
    });
    if (!program) throw new NotFoundException('Program not found');

    const trainer = await this.prismaFit.trainer.findUnique({
      where: { id: dto.trainerId },
    });
    if (!trainer) throw new NotFoundException('Trainer not found');
    if (trainer.locationId !== dto.locationId) {
      throw new BadRequestException('Trainer does not belong to the location');
    }
    if (program.trainerId !== dto.trainerId) {
      throw new BadRequestException('Trainer is not assigned to this program');
    }

    const location = await this.prisma.location.findUnique({
      where: { id: dto.locationId },
    });
    if (!location) throw new NotFoundException('Location not found');

    const start = new Date(dto.startTime);
    const end = new Date(dto.endTime);
    if (end <= start) throw new BadRequestException('End time must be after start time');

    // Check trainer availability (no overlapping sessions).
    const conflict = await this.prismaFit.workoutSession.findFirst({
      where: {
        trainerId: dto.trainerId,
        status: { not: 'CANCELLED' },
        OR: [
          { startTime: { lt: end }, endTime: { gt: start } },
        ],
      },
    });
    if (conflict) throw new ConflictException('Trainer has a conflicting session');

    const session = await this.prismaFit.workoutSession.create({
      data: {
        programId: dto.programId,
        trainerId: dto.trainerId,
        locationId: dto.locationId,
        slotId: dto.slotId ?? null,
        startTime: start,
        endTime: end,
        capacity: dto.capacity ?? program.maxParticipants,
        bookedCount: 0,
        status: 'SCHEDULED',
        priceOverride: dto.priceOverride ?? null,
        currency: program.currency,
      },
    });
    return toSessionResponse(session);
  }

  async listSessions(query: FitQueryDto): Promise<Paged<WorkoutSessionResponse>> {
    const { skip, page: p, limit: l } = paged(query.page, query.limit);
    const where: any = {};
    if (query.locationId) where.locationId = query.locationId;
    if (query.trainerId) where.trainerId = query.trainerId;
    if (query.programId) where.programId = query.programId;

    const [data, total] = await this.prisma.$transaction([
      this.prismaFit.workoutSession.findMany({
        where,
        skip,
        take: l,
        orderBy: { startTime: 'asc' },
        include: { program: true, trainer: true },
      }),
      this.prismaFit.workoutSession.count({ where }),
    ]);
    return { data: data.map(toSessionResponse), meta: { page: p, limit: l, total } };
  }

  async getSession(id: string): Promise<WorkoutSessionResponse> {
    const session = await this.prismaFit.workoutSession.findUnique({
      where: { id },
      include: { program: true, trainer: true },
    });
    if (!session) throw new NotFoundException('Session not found');
    return toSessionResponse(session);
  }

  async markAttendance(
    sessionId: string,
    dto: MarkAttendanceDto,
    actor: AuthUser,
  ): Promise<WorkoutSessionAttendeeResponse> {
    const session = await this.prismaFit.workoutSession.findUnique({
      where: { id: sessionId },
    });
    if (!session) throw new NotFoundException('Session not found');

    const user = await this.prisma.user.findUnique({ where: { id: dto.userId } });
    if (!user) throw new NotFoundException('User not found');

    const attendee = await this.prismaFit.workoutSessionAttendee.upsert({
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

  async listAttendees(sessionId: string): Promise<WorkoutSessionAttendeeResponse[]> {
    const attendees = await this.prismaFit.workoutSessionAttendee.findMany({
      where: { sessionId },
      orderBy: { createdAt: 'asc' },
      include: { user: true },
    });
    return attendees.map(toAttendeeResponse);
  }

  // ---- Exercises ----

  async createExercise(dto: CreateExerciseDto): Promise<ExerciseResponse> {
    const existing = await this.prismaFit.exercise.findUnique({
      where: { code: dto.code },
    });
    if (existing) throw new ConflictException('Exercise code already exists');

    const exercise = await this.prismaFit.exercise.create({
      data: {
        code: dto.code,
        name: dto.name,
        description: dto.description ?? null,
        category: dto.category,
        equipment: dto.equipment ?? null,
      },
    });
    return toExerciseResponse(exercise);
  }

  async listExercises(): Promise<ExerciseResponse[]> {
    const exercises = await this.prismaFit.exercise.findMany({
      orderBy: { name: 'asc' },
    });
    return exercises.map(toExerciseResponse);
  }

  // ---- Exercise Instructions ----

  async createInstruction(
    dto: CreateExerciseInstructionDto,
  ): Promise<ExerciseInstructionResponse> {
    const exercise = await this.prismaFit.exercise.findUnique({
      where: { id: dto.exerciseId },
    });
    if (!exercise) throw new NotFoundException('Exercise not found');

    const instruction = await this.prismaFit.exerciseInstruction.create({
      data: {
        exerciseId: dto.exerciseId,
        stepNumber: dto.stepNumber,
        instruction: dto.instruction,
        imageUrl: dto.imageUrl ?? null,
        videoUrl: dto.videoUrl ?? null,
      },
    });
    return toInstructionResponse(instruction);
  }

  async listInstructions(exerciseId: string): Promise<ExerciseInstructionResponse[]> {
    const instructions = await this.prismaFit.exerciseInstruction.findMany({
      where: { exerciseId },
      orderBy: { stepNumber: 'asc' },
    });
    return instructions.map(toInstructionResponse);
  }
}
