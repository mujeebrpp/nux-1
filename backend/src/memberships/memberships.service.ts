import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import {
  CreateMembershipPlanDto,
  UpdateMembershipPlanDto,
  MembershipPlanResponse,
  AssignMembershipDto,
  MembershipResponse,
  RecordMembershipUsageDto,
  MembershipUsageResponse,
  MembershipQueryDto,
} from './dto/membership.dto';

export interface Paged<T> {
  data: T[];
  meta: { page: number; limit: number; total: number };
}

function paged(page?: number, limit?: number) {
  const p = Math.max(parseInt(String(page ?? '1'), 10), 1);
  const l = Math.min(Math.max(parseInt(String(limit ?? '10'), 10), 1), 100);
  return { page: p, limit: l, skip: (p - 1) * l };
}

function toPlanResponse(plan: any): MembershipPlanResponse {
  return {
    id: plan.id,
    code: plan.code,
    name: plan.name,
    description: plan.description,
    price: String(plan.price),
    currency: plan.currency,
    durationMonths: plan.durationMonths,
    benefits: plan.benefits,
    isActive: plan.isActive,
    createdAt: plan.createdAt,
    updatedAt: plan.updatedAt,
  };
}

function toMembershipResponse(membership: any): MembershipResponse {
  return {
    id: membership.id,
    planId: membership.planId,
    userId: membership.userId,
    familyId: membership.familyId,
    startDate: membership.startDate,
    endDate: membership.endDate,
    isActive: membership.isActive,
    usageCount: membership.usageCount,
    createdAt: membership.createdAt,
    updatedAt: membership.updatedAt,
  };
}

function toUsageResponse(usage: any): MembershipUsageResponse {
  return {
    id: usage.id,
    membershipId: usage.membershipId,
    bookingId: usage.bookingId,
    usedAt: usage.usedAt,
    benefitType: usage.benefitType,
    amountSaved: usage.amountSaved ? String(usage.amountSaved) : null,
  };
}

@Injectable()
export class MembershipsService {
  constructor(private readonly prisma: PrismaService) {}

  // ---- Membership Plans ----

  async createPlan(dto: CreateMembershipPlanDto): Promise<MembershipPlanResponse> {
    const existing = await this.prisma.membershipPlan.findUnique({
      where: { code: dto.code },
    });
    if (existing) {
      throw new ConflictException('A membership plan with this code already exists');
    }
    const plan = await this.prisma.membershipPlan.create({
      data: {
        code: dto.code,
        name: dto.name,
        description: dto.description ?? null,
        price: dto.price,
        currency: dto.currency ?? 'INR',
        durationMonths: dto.durationMonths,
        benefits: dto.benefits ?? null,
        isActive: dto.isActive ?? true,
      },
    });
    return toPlanResponse(plan);
  }

  async findAllPlans(): Promise<MembershipPlanResponse[]> {
    const plans = await this.prisma.membershipPlan.findMany({
      where: { isActive: true },
      orderBy: { code: 'asc' },
    });
    return plans.map(toPlanResponse);
  }

  async getPlan(id: string): Promise<MembershipPlanResponse> {
    const plan = await this.prisma.membershipPlan.findUnique({ where: { id } });
    if (!plan) throw new NotFoundException('Membership plan not found');
    return toPlanResponse(plan);
  }

  async updatePlan(id: string, dto: UpdateMembershipPlanDto): Promise<MembershipPlanResponse> {
    await this.getPlan(id);
    const plan = await this.prisma.membershipPlan.update({
      where: { id },
      data: {
        ...(dto.name !== undefined && { name: dto.name }),
        ...(dto.description !== undefined && { description: dto.description }),
        ...(dto.price !== undefined && { price: dto.price }),
        ...(dto.currency !== undefined && { currency: dto.currency }),
        ...(dto.durationMonths !== undefined && { durationMonths: dto.durationMonths }),
        ...(dto.benefits !== undefined && { benefits: dto.benefits }),
        ...(dto.isActive !== undefined && { isActive: dto.isActive }),
      },
    });
    return toPlanResponse(plan);
  }

  // ---- Membership Assignment ----

  async assignMembership(dto: AssignMembershipDto): Promise<MembershipResponse> {
    const user = await this.prisma.user.findUnique({ where: { id: dto.userId } });
    if (!user) throw new NotFoundException('User not found');

    const plan = await this.prisma.membershipPlan.findUnique({
      where: { id: dto.planId },
    });
    if (!plan) throw new NotFoundException('Membership plan not found');
    if (!plan.isActive) throw new BadRequestException('Membership plan is not active');

    const startDate = new Date(dto.startDate);
    const endDate = new Date(dto.endDate);
    if (endDate <= startDate) {
      throw new BadRequestException('End date must be after start date');
    }

    if (dto.familyId) {
      const family = await this.prisma.family.findUnique({ where: { id: dto.familyId } });
      if (!family) throw new NotFoundException('Family not found');
    }

    const existing = await this.prisma.membership.findFirst({
      where: {
        userId: dto.userId,
        planId: dto.planId,
        familyId: dto.familyId ?? null,
        isActive: true,
        endDate: { gt: new Date() },
      },
    });
    if (existing) {
      throw new ConflictException('User already has an active membership for this plan');
    }

    const membership = await this.prisma.membership.create({
      data: {
        planId: dto.planId,
        userId: dto.userId,
        familyId: dto.familyId ?? null,
        startDate,
        endDate,
        isActive: true,
        usageCount: 0,
      },
    });
    return toMembershipResponse(membership);
  }

  async listMemberships(query: MembershipQueryDto): Promise<Paged<MembershipResponse>> {
    const { skip, page: p, limit: l } = paged(query.page, query.limit);
    const where: any = {};
    if (query.userId) where.userId = query.userId;
    if (query.familyId) where.familyId = query.familyId;
    if (query.planId) where.planId = query.planId;
    if (query.isActive !== undefined) where.isActive = query.isActive;

    const [data, total] = await this.prisma.$transaction([
      this.prisma.membership.findMany({
        where,
        skip,
        take: l,
        orderBy: { createdAt: 'desc' },
        include: { plan: true, user: true, family: true },
      }),
      this.prisma.membership.count({ where }),
    ]);
    return { data: data.map(toMembershipResponse), meta: { page: p, limit: l, total } };
  }

  async getMembership(id: string): Promise<MembershipResponse> {
    const membership = await this.prisma.membership.findUnique({ where: { id } });
    if (!membership) throw new NotFoundException('Membership not found');
    return toMembershipResponse(membership);
  }

  async getMembershipByUser(userId: string): Promise<MembershipResponse | null> {
    const membership = await this.prisma.membership.findFirst({
      where: { userId, isActive: true, endDate: { gt: new Date() } },
      include: { plan: true, family: true },
    });
    if (!membership) return null;
    return toMembershipResponse(membership);
  }

  async isUserEligibleForMembershipBenefit(userId: string): Promise<boolean> {
    const membership = await this.prisma.membership.findFirst({
      where: {
        userId,
        isActive: true,
        endDate: { gt: new Date() },
      },
    });
    return !!membership;
  }

  async deactivateMembership(id: string): Promise<void> {
    await this.getMembership(id);
    await this.prisma.membership.update({
      where: { id },
      data: { isActive: false },
    });
  }

  // ---- Membership Usage ----

  async recordUsage(
    membershipId: string,
    dto: RecordMembershipUsageDto,
  ): Promise<MembershipUsageResponse> {
    const membership = await this.prisma.membership.findUnique({
      where: { id: membershipId },
    });
    if (!membership) throw new NotFoundException('Membership not found');
    if (!membership.isActive) throw new BadRequestException('Membership is not active');
    if (new Date(membership.endDate) <= new Date()) {
      throw new BadRequestException('Membership has expired');
    }

    const booking = await this.prisma.booking.findUnique({
      where: { id: dto.bookingId },
    });
    if (!booking) throw new NotFoundException('Booking not found');

    const usage = await this.prisma.$transaction(async (tx) => {
      const created = await tx.membershipUsage.create({
        data: {
          membershipId,
          userId: membership.userId,
          bookingId: dto.bookingId,
          benefitType: dto.benefitType ?? null,
          amountSaved: dto.amountSaved ?? null,
        },
      });
      await tx.membership.update({
        where: { id: membershipId },
        data: { usageCount: { increment: 1 } },
      });
      return created;
    });
    return toUsageResponse(usage);
  }

  async listUsage(
    membershipId: string,
    query: MembershipQueryDto,
  ): Promise<Paged<MembershipUsageResponse>> {
    const { skip, page: p, limit: l } = paged(query.page, query.limit);
    const [data, total] = await this.prisma.$transaction([
      this.prisma.membershipUsage.findMany({
        where: { membershipId },
        skip,
        take: l,
        orderBy: { usedAt: 'desc' },
      }),
      this.prisma.membershipUsage.count({ where: { membershipId } }),
    ]);
    return { data: data.map(toUsageResponse), meta: { page: p, limit: l, total } };
  }
}
