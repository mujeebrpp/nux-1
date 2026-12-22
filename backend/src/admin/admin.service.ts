import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import type { Prisma } from '@prisma/client';
import type { AuthUser } from '../common/decorators/auth.decorators';
import {
  CreateSystemSettingDto,
  UpdateSystemSettingDto,
  SystemSettingResponse,
  SystemSettingQueryDto,
  Paged,
} from './dto/admin.dto';

function paged(page?: number, limit?: number) {
  const p = Math.max(parseInt(String(page ?? '1'), 10), 1);
  const l = Math.min(Math.max(parseInt(String(limit ?? '10'), 10), 1), 100);
  return { page: p, limit: l, skip: (p - 1) * l };
}

function toSystemSettingResponse(s: any): SystemSettingResponse {
  return {
    id: s.id,
    key: s.key,
    value: s.value,
    description: s.description,
    category: s.category,
    isPublic: s.isPublic,
    updatedBy: s.updatedBy,
    updatedAt: s.updatedAt,
    createdAt: s.createdAt,
  };
}

const SS = (prisma: PrismaService) => (prisma as any).systemSetting;

@Injectable()
export class AdminService {
  constructor(private readonly prisma: PrismaService) {}

  // ---- System Settings ----

  async createSetting(dto: CreateSystemSettingDto, actor: AuthUser): Promise<SystemSettingResponse> {
    const existing = await SS(this.prisma).findUnique({ where: { key: dto.key } });
    if (existing) throw new ConflictException('System setting key already exists');

    const setting = await SS(this.prisma).create({
      data: {
        key: dto.key,
        value: dto.value,
        description: dto.description ?? null,
        category: dto.category,
        isPublic: dto.isPublic ?? false,
        updatedBy: actor.sub,
      },
    });
    return toSystemSettingResponse(setting);
  }

  async listSettings(query: SystemSettingQueryDto): Promise<Paged<SystemSettingResponse>> {
    const { skip, page: p, limit: l } = paged(query.page, query.limit);
    const where: any = {};
    if (query.category) where.category = query.category;
    if (query.isPublic !== undefined) where.isPublic = query.isPublic;

    const [data, total] = await this.prisma.$transaction([
      SS(this.prisma).findMany({
        where,
        skip,
        take: l,
        orderBy: { key: 'asc' },
      }),
      SS(this.prisma).count({ where }),
    ]);
    return { data: data.map(toSystemSettingResponse), meta: { page: p, limit: l, total } };
  }

  async getSetting(id: string): Promise<SystemSettingResponse> {
    const setting = await SS(this.prisma).findUnique({ where: { id } });
    if (!setting) throw new NotFoundException('System setting not found');
    return toSystemSettingResponse(setting);
  }

  async getSettingByKey(key: string): Promise<SystemSettingResponse> {
    const setting = await SS(this.prisma).findUnique({ where: { key } });
    if (!setting) throw new NotFoundException('System setting not found');
    return toSystemSettingResponse(setting);
  }

  async updateSetting(id: string, dto: UpdateSystemSettingDto, actor: AuthUser): Promise<SystemSettingResponse> {
    await this.getSetting(id);
    const setting = await SS(this.prisma).update({
      where: { id },
      data: {
        ...(dto.value !== undefined && { value: dto.value }),
        ...(dto.description !== undefined && { description: dto.description }),
        ...(dto.category !== undefined && { category: dto.category }),
        ...(dto.isPublic !== undefined && { isPublic: dto.isPublic }),
        updatedBy: actor.sub,
      },
    });
    return toSystemSettingResponse(setting);
  }

  async deleteSetting(id: string): Promise<void> {
    await this.getSetting(id);
    await SS(this.prisma).delete({ where: { id } });
  }

  // ---- Health / Readiness ----

  async getHealth() {
    try {
      await this.prisma.$queryRaw`SELECT 1`;
      return {
        success: true,
        service: 'nestjs-backend',
        status: 'healthy',
        databaseStatus: 'up',
        timestamp: new Date().toISOString(),
      };
    } catch {
      return {
        success: false,
        service: 'nestjs-backend',
        status: 'unhealthy',
        databaseStatus: 'down',
        timestamp: new Date().toISOString(),
      };
    }
  }

  // ---- Background Jobs ----

  async getBackgroundJobs() {
    // Return status of known background jobs
    return [
      {
        name: 'hold-expiry',
        description: 'Expires reservation holds and releases capacity',
        schedule: 'every 1 minute',
        status: 'active',
        lastRun: null,
      },
    ];
  }
}
