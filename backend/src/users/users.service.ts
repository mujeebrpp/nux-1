import {
  Injectable,
  ConflictException,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import * as bcrypt from 'bcryptjs';
import { Prisma } from '@prisma/client';
import { Role } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';

const MAX_PAGE_SIZE = 100;
const DEFAULT_PAGE_SIZE = 10;

export interface UserResponse {
  id: string;
  name: string;
  email: string;
  role: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

interface PaginatedUsers {
  data: UserResponse[];
  meta: {
    page: number;
    limit: number;
    total: number;
  };
}

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateUserDto): Promise<UserResponse> {
    const passwordHash = await this.hashPassword(dto.password);
    try {
      const user = await this.prisma.user.create({
        data: {
          name: dto.name,
          email: dto.email,
          passwordHash,
          role: Role.USER,
          isActive: dto.isActive ?? true,
        },
      });
      return this.toResponse(user);
    } catch (error) {
      throw this.mapPrismaError(error);
    }
  }

  async findAll(
    page?: string,
    limit?: string,
  ): Promise<PaginatedUsers> {
    const pageNum = Math.max(parseInt(page ?? '1', 10), 1);
    const limitNum = Math.min(
      Math.max(parseInt(limit ?? String(DEFAULT_PAGE_SIZE), 10), 1),
      MAX_PAGE_SIZE,
    );
    const skip = (pageNum - 1) * limitNum;

    const [users, total] = await this.prisma.$transaction([
      this.prisma.user.findMany({
        skip,
        take: limitNum,
        orderBy: { createdAt: 'asc' },
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          isActive: true,
          createdAt: true,
          updatedAt: true,
        },
      }),
      this.prisma.user.count(),
    ]);

    return {
      data: users.map((user) => this.toResponse(user)),
      meta: { page: pageNum, limit: limitNum, total },
    };
  }

  async findOne(id: string): Promise<UserResponse> {
    const user = await this.prisma.user.findUnique({ where: { id } });
    if (!user) {
      throw new NotFoundException(`User with id ${id} not found`);
    }
    return this.toResponse(user);
  }

  async update(
    id: string,
    dto: UpdateUserDto,
    requestingUserId?: string,
    requestingUserRole?: string,
  ): Promise<UserResponse> {
    await this.findOne(id);

    const data: Prisma.UserUpdateInput = {};
    if (dto.name !== undefined) data.name = dto.name;
    if (dto.email !== undefined) data.email = dto.email;
    if (dto.password !== undefined) {
      data.passwordHash = await this.hashPassword(dto.password);
    }

    if (dto.role !== undefined || dto.isActive !== undefined) {
      if (requestingUserRole !== Role.ADMIN) {
        throw new ForbiddenException(
          'Only administrators can modify role or isActive',
        );
      }
      if (dto.role !== undefined) data.role = dto.role as Role;
      if (dto.isActive !== undefined) data.isActive = dto.isActive;
    }

    if (requestingUserId && requestingUserRole !== Role.ADMIN && requestingUserId === id) {
      if (dto.role !== undefined) {
        throw new ForbiddenException('Users cannot modify their own role');
      }
    }

    try {
      const updated = await this.prisma.user.update({ where: { id }, data });
      return this.toResponse(updated);
    } catch (error) {
      throw this.mapPrismaError(error);
    }
  }

  async remove(id: string): Promise<void> {
    const user = await this.findOne(id);
    await this.prisma.user.delete({ where: { id: user.id } });
  }

  private async hashPassword(password: string): Promise<string> {
    return bcrypt.hash(password, 10);
  }

  private mapPrismaError(error: unknown): Error {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === 'P2002') {
        return new ConflictException('A user with that email already exists');
      }
      if (error.code === 'P2025') {
        return new NotFoundException('User not found');
      }
    }
    return error instanceof Error ? error : new Error('Unknown database error');
  }

  private toResponse(user: {
    id: string;
    name: string;
    email: string;
    role: string;
    passwordHash?: string | null;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
  }): UserResponse {
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      isActive: user.isActive,
      createdAt: user.createdAt.toISOString(),
      updatedAt: user.updatedAt.toISOString(),
    };
  }
}
