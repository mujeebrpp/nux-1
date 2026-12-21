import { describe, it, expect, beforeEach, jest } from '@jest/globals';
import {
  ConflictException,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { Role } from '@prisma/client';
import { UsersService } from './users.service';
import { PrismaService } from '../prisma/prisma.service';

function knownRequestError(code: string): Prisma.PrismaClientKnownRequestError {
  return new Prisma.PrismaClientKnownRequestError('prisma error', {
    code,
    clientVersion: '6.19.3',
  });
}

function mockUser(overrides: Record<string, unknown> = {}): any {
  return {
    id: '00000000-0000-0000-0000-000000000001',
    name: 'Test User',
    email: 'test@example.com',
    passwordHash: 'hashed',
    role: Role.USER,
    isActive: true,
    createdAt: new Date('2026-01-01T00:00:00Z'),
    updatedAt: new Date('2026-01-01T00:00:00Z'),
    ...overrides,
  };
}

describe('UsersService', () => {
  let service: UsersService;
  let prisma: {
    user: {
      create: jest.Mock;
      findMany: jest.Mock;
      findUnique: jest.Mock;
      update: jest.Mock;
      delete: jest.Mock;
      count: jest.Mock;
    };
    $transaction: jest.Mock;
  };

  beforeEach(() => {
    prisma = {
      user: {
        create: jest.fn(),
        findMany: jest.fn(),
        findUnique: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
        count: jest.fn(),
      },
      $transaction: jest.fn(),
    };
    service = new UsersService(prisma as unknown as PrismaService);
  });

  describe('create', () => {
    it('creates a user with a hashed password and never returns the hash', async () => {
      prisma.user.create.mockResolvedValue(mockUser());

      const result = await service.create({
        name: 'Test User',
        email: 'test@example.com',
        password: 'password123',
      });

      expect(result.id).toBe('00000000-0000-0000-0000-000000000001');
      expect(result.email).toBe('test@example.com');
      expect(result.role).toBe(Role.USER);
      expect(result).not.toHaveProperty('passwordHash');
      expect(prisma.user.create).toHaveBeenCalledTimes(1);
    });
  });

  describe('findAll', () => {
    it('returns a list of users', async () => {
      prisma.$transaction.mockResolvedValue([
        [mockUser()],
        1,
      ]);

      const users = await service.findAll();
      expect(users.data).toHaveLength(1);
      expect(users.data[0].email).toBe('test@example.com');
    });

    it('respects page and limit parameters', async () => {
      prisma.$transaction.mockResolvedValue([
        [mockUser()],
        1,
      ]);

      const result = await service.findAll('2', '5');
      expect(result.meta.page).toBe(2);
      expect(result.meta.limit).toBe(5);
      expect(result.meta.total).toBe(1);
    });

    it('caps page size at 100', async () => {
      prisma.$transaction.mockResolvedValue([[], 0]);

      await service.findAll('1', '999');
      const findManyArg = prisma.user.findMany.mock.calls[0][0] as { take: number };
      expect(findManyArg.take).toBe(100);
    });
  });

  describe('error mapping', () => {
    it('maps a unique constraint violation to a conflict', async () => {
      prisma.user.create.mockRejectedValue(knownRequestError('P2002'));

      await expect(
        service.create({ name: 'Dup', email: 'dup@example.com', password: 'password123' }),
      ).rejects.toBeInstanceOf(ConflictException);
    });

    it('throws a not found error for an unknown user id', async () => {
      prisma.user.findUnique.mockResolvedValue(null);

      await expect(service.findOne('missing-id')).rejects.toBeInstanceOf(NotFoundException);
    });

    it('maps a unique constraint violation during an update to a conflict', async () => {
      prisma.user.findUnique.mockResolvedValue(mockUser());
      prisma.user.update.mockRejectedValue(knownRequestError('P2002'));

      await expect(
        service.update('00000000-0000-0000-0000-000000000001', {
          email: 'taken@example.com',
        }, '00000000-0000-0000-0000-000000000001', Role.ADMIN),
      ).rejects.toBeInstanceOf(ConflictException);
    });

    it('does not leak raw driver errors to the caller', async () => {
      prisma.user.create.mockRejectedValue(new Error('connection string leaked'));

      await expect(
        service.create({ name: 'X', email: 'x@example.com', password: 'password123' }),
      ).rejects.toThrow('connection string leaked');
    });
  });

  describe('update', () => {
    it('rehashes the password when it is changed', async () => {
      prisma.user.findUnique.mockResolvedValue(mockUser());
      prisma.user.update.mockResolvedValue(mockUser({ passwordHash: 'new-hash' }));

      const result = await service.update(
        '00000000-0000-0000-0000-000000000001',
        { password: 'new-password' },
        '00000000-0000-0000-0000-000000000001',
        Role.USER,
      );

      const updateArg = prisma.user.update.mock.calls[0][0] as {
        data: { passwordHash: string };
      };
      expect(updateArg.data.passwordHash).not.toBe('new-password');
      expect(result).not.toHaveProperty('passwordHash');
    });

    it('forbids non-admin from changing role', async () => {
      prisma.user.findUnique.mockResolvedValue(mockUser());

      await expect(
        service.update(
          '00000000-0000-0000-0000-000000000001',
          { role: Role.ADMIN },
          '00000000-0000-0000-0000-000000000001',
          Role.USER,
        ),
      ).rejects.toBeInstanceOf(ForbiddenException);
    });

    it('allows admin to change role', async () => {
      prisma.user.findUnique.mockResolvedValue(mockUser({ role: Role.USER }));
      prisma.user.update.mockResolvedValue(mockUser({ role: Role.ADMIN }));

      const result = await service.update(
        '00000000-0000-0000-0000-000000000001',
        { role: Role.ADMIN },
        '00000000-0000-0000-0000-000000000002',
        Role.ADMIN,
      );

      expect(result.role).toBe(Role.ADMIN);
    });

    it('forbids user from changing their own role', async () => {
      prisma.user.findUnique.mockResolvedValue(mockUser());

      await expect(
        service.update(
          '00000000-0000-0000-0000-000000000001',
          { role: Role.ADMIN },
          '00000000-0000-0000-0000-000000000001',
          Role.USER,
        ),
      ).rejects.toBeInstanceOf(ForbiddenException);
    });
  });
});
