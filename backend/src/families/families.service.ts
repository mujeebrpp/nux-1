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
  CreateFamilyDto,
  UpdateFamilyDto,
  AddFamilyMemberDto,
  UpdateFamilyMemberDto,
  FamilyQueryDto,
} from './dto/family.dto';

function isGlobalRole(role: string): boolean {
  return role === 'SUPERADMIN' || role === 'ADMIN';
}

export interface FamilyList {
  data: any[];
  meta: { page: number; limit: number; total: number };
}

@Injectable()
export class FamiliesService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateFamilyDto, leaderId: string) {
    const leader = await this.prisma.user.findUnique({ where: { id: leaderId } });
    if (!leader) {
      throw new NotFoundException('Leader user not found');
    }
    const existing = await this.prisma.family.findUnique({ where: { code: dto.code } });
    if (existing) {
      throw new ConflictException('A family with this code already exists');
    }
    return this.prisma.family.create({
      data: {
        code: dto.code,
        leaderId,
        locationId: dto.locationId ?? null,
        maxMembers: dto.maxMembers ?? 6,
        isActive: true,
      },
      include: { leader: true, members: { include: { user: true } } },
    });
  }

  async findAll(query: FamilyQueryDto): Promise<FamilyList> {
    const page = Math.max(parseInt(String(query.page ?? '1'), 10), 1);
    const limit = Math.min(Math.max(parseInt(String(query.limit ?? '10'), 10), 1), 100);
    const skip = (page - 1) * limit;

    const where: any = {};
    if (query.locationId) where.locationId = query.locationId;
    if (query.isActive !== undefined) where.isActive = query.isActive;

    const [data, total] = await this.prisma.$transaction([
      this.prisma.family.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' } as any,
        include: { leader: true, members: { include: { user: true } } },
      }),
      this.prisma.family.count({ where }),
    ]);

    return { data, meta: { page, limit, total } };
  }

  async findOne(id: string) {
    const family = await this.prisma.family.findUnique({
      where: { id },
      include: { leader: true, members: { include: { user: true } } },
    });
    if (!family) {
      throw new NotFoundException('Family not found');
    }
    return family;
  }

  async update(id: string, dto: UpdateFamilyDto, actor?: AuthUser | null) {
    const family = await this.findOne(id);
    // A family may only be changed by its own leader or by a platform admin;
    // FAMILY_UPDATE alone must not allow editing somebody else's family.
    const isAdmin = isGlobalRole(actor?.role ?? '');
    if (!isAdmin && family.leaderId !== actor?.sub) {
      throw new ForbiddenException('Only the family leader can update this family');
    }
    return this.prisma.family.update({ where: { id }, data: dto });
  }

  async remove(id: string) {
    await this.findOne(id);
    await this.prisma.family.delete({ where: { id } });
  }

  async addMember(familyId: string, dto: AddFamilyMemberDto, actorId: string) {
    const family = await this.prisma.family.findUnique({
      where: { id: familyId },
      include: { members: true },
    });
    if (!family) {
      throw new NotFoundException('Family not found');
    }
    if (family.leaderId !== actorId) {
      throw new BadRequestException('Only the family leader can add members');
    }
    if (family.members.length >= family.maxMembers) {
      throw new BadRequestException('Family member limit reached');
    }
    const user = await this.prisma.user.findUnique({ where: { id: dto.userId } });
    if (!user) {
      throw new NotFoundException('User not found');
    }
    const existing = await this.prisma.familyMember.findFirst({
      where: { familyId, userId: dto.userId },
    });
    if (existing) {
      throw new ConflictException('User is already a member of this family');
    }
    return this.prisma.familyMember.create({
      data: {
        familyId,
        userId: dto.userId,
        relationship: dto.relationship,
        isGuardian: dto.isGuardian ?? false,
      },
      include: { user: true },
    });
  }

  async updateMember(familyId: string, memberId: string, dto: UpdateFamilyMemberDto, actorId: string) {
    const family = await this.prisma.family.findUnique({ where: { id: familyId } });
    if (!family || family.leaderId !== actorId) {
      throw new NotFoundException('Family not found or not the leader');
    }
    const member = await this.prisma.familyMember.findFirst({
      where: { id: memberId, familyId },
    });
    if (!member) {
      throw new NotFoundException('Family member not found');
    }
    return this.prisma.familyMember.update({
      where: { id: memberId },
      data: dto,
      include: { user: true },
    });
  }

  async removeMember(familyId: string, memberId: string, actorId: string) {
    const family = await this.prisma.family.findUnique({ where: { id: familyId } });
    if (!family || family.leaderId !== actorId) {
      throw new NotFoundException('Family not found or not the leader');
    }
    const member = await this.prisma.familyMember.findFirst({
      where: { id: memberId, familyId },
    });
    if (!member) {
      throw new NotFoundException('Family member not found');
    }
    await this.prisma.familyMember.delete({ where: { id: memberId } });
  }
}
