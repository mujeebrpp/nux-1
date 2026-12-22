import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import {
  CreatePermissionDto,
  UpdatePermissionDto,
  PermissionResponse,
} from './dto/permission.dto';

function toResponse(permission: any): PermissionResponse {
  return {
    id: permission.id,
    code: permission.code,
    name: permission.name,
    description: permission.description,
    createdAt: permission.createdAt,
  };
}

@Injectable()
export class PermissionsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreatePermissionDto): Promise<PermissionResponse> {
    try {
      const data: Record<string, unknown> = { code: dto.code };
      if (dto.name !== undefined) data.name = dto.name;
      if (dto.description !== undefined) data.description = dto.description;
      const permission = await this.prisma.permission.create({
        data: data as any,
      });
      return toResponse(permission);
    } catch (error) {
      if ((error as { code?: string }).code === 'P2002') {
        throw new ConflictException(
          `Permission code '${dto.code}' already exists`,
        );
      }
      throw error;
    }
  }

  async findAll(): Promise<PermissionResponse[]> {
    const permissions = await this.prisma.permission.findMany({
      orderBy: { code: 'asc' },
    });
    return permissions.map(toResponse);
  }

  async findOne(id: string): Promise<PermissionResponse> {
    const permission = await this.prisma.permission.findUnique({ where: { id } });
    if (!permission) throw new NotFoundException('Permission not found');
    return toResponse(permission);
  }

  async findByCode(code: string): Promise<PermissionResponse | null> {
    const permission = await this.prisma.permission.findUnique({ where: { code } });
    if (!permission) return null;
    return toResponse(permission);
  }

  async update(id: string, dto: UpdatePermissionDto): Promise<PermissionResponse> {
    await this.findOne(id);
    try {
      const data: Record<string, unknown> = {};
      if (dto.code !== undefined) data.code = dto.code;
      if (dto.name !== undefined) data.name = dto.name;
      if (dto.description !== undefined) data.description = dto.description;
      const permission = await this.prisma.permission.update({
        where: { id },
        data: data as any,
      });
      return toResponse(permission);
    } catch (error) {
      if ((error as { code?: string }).code === 'P2002') {
        throw new ConflictException(
          `Permission code '${dto.code ?? ''}' already exists`,
        );
      }
      throw error;
    }
  }

  async remove(id: string): Promise<void> {
    await this.findOne(id);
    await this.prisma.permission.delete({ where: { id } });
  }
}
