import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import {
  CreateRoleDto,
  UpdateRoleDto,
  RoleResponse,
  AssignRolePermissionDto,
} from './dto/role.dto';

function roleResponse(name: string, permissions: { code: string }[]): RoleResponse {
  return {
    id: name,
    name,
    description: undefined,
    permissions: permissions.map((p) => ({
      role: name,
      permissionCode: p.code,
    })),
  };
}

@Injectable()
export class RolesService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateRoleDto): Promise<RoleResponse> {
    const existing = await this.prisma.rolePermission.findFirst({
      where: { role: dto.name },
    });
    if (existing) {
      throw new ConflictException(`Role '${dto.name}' already exists`);
    }

    const permissionIds = dto.permissionIds ?? [];
    if (permissionIds.length > 0) {
      await this.prisma.rolePermission.createMany({
        data: permissionIds.map((pid) => ({ role: dto.name, permissionId: pid })),
        skipDuplicates: true,
      });
    }

    const rps = await this.prisma.rolePermission.findMany({
      where: { role: dto.name },
      include: { permission: true },
    });
    return roleResponse(dto.name, rps.map((rp) => rp.permission));
  }

  async findAll(): Promise<RoleResponse[]> {
    const rps = await this.prisma.rolePermission.findMany({
      include: { permission: true },
    });
    const byRole = new Map<string, { codeSet: Set<string> }>();
    for (const rp of rps) {
      if (!byRole.has(rp.role)) byRole.set(rp.role, { codeSet: new Set() });
      byRole.get(rp.role)!.codeSet.add(rp.permission.code);
    }
    return Array.from(byRole.entries()).map(([name, v]) =>
      roleResponse(name, Array.from(v.codeSet).map((code) => ({ code }))),
    );
  }

  async findOne(name: string): Promise<RoleResponse> {
    const rps = await this.prisma.rolePermission.findMany({
      where: { role: name },
      include: { permission: true },
    });
    if (rps.length === 0) throw new NotFoundException('Role not found');
    return roleResponse(name, rps.map((rp) => rp.permission));
  }

  async assignPermission(role: string, dto: AssignRolePermissionDto): Promise<void> {
    const existing = await this.prisma.rolePermission.findFirst({
      where: { role, permissionId: dto.permissionId },
    });
    if (existing) throw new ConflictException('Permission already assigned to role');
    await this.prisma.rolePermission.create({
      data: { role, permissionId: dto.permissionId },
    });
  }

  async removePermission(role: string, permissionId: string): Promise<void> {
    const existing = await this.prisma.rolePermission.findFirst({
      where: { role, permissionId },
    });
    if (!existing) throw new NotFoundException('Role permission not found');
    await this.prisma.rolePermission.delete({ where: { id: existing.id } });
  }

  async remove(name: string): Promise<void> {
    await this.findOne(name);
    await this.prisma.rolePermission.deleteMany({ where: { role: name } });
  }
}
