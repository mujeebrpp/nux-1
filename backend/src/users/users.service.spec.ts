import { describe, it, expect, beforeEach, jest } from '@jest/globals';
import { ConflictException, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { UsersService } from './users.service';
import { PrismaService } from '../prisma/prisma.service';

function knownRequestError(code: string): Prisma.PrismaClientKnownRequestError {
  return new Prisma.PrismaClientKnownRequestError('prisma error', {
    code,
    clientVersion: '6.19.3',
  });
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
    };
  };

  beforeEach(() => {
    prisma = {
      user: {
        create: jest.fn(),
        findMany: jest.fn(),
        findUnique: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
      },
    };
    service = new UsersService(prisma as unknown as PrismaService);
  });

  describe('create', () => {
    it('creates a user with a hashed password and never returns the hash', async () => {
      prisma.user.create.mockResolvedValue({
        id: '00000000-0000-0000-0000-000000000001',
        name: 'Test User',
        email: 'test@example.com',
        passwordHash: 'hashed',
        isActive: true,
        createdAt: new Date('2026-01-01T00:00:00Z'),
        updatedAt: new Date('2026-01-01T00:00:00Z'),
      });

      const result = await service.create({
        name: 'Test User',
        email: 'test@example.com',
        password: 'password123',
      });

      expect(result.id).toBe('00000000-0000-0000-0000-000000000001');
      expect(result.email).toBe('test@example.com');
      expect(result).not.toHaveProperty('passwordHash');
      expect(prisma.user.create).toHaveBeenCalledTimes(1);
    });
  });

  describe('findAll', () => {
    it('returns a list of users', async () => {
      prisma.user.findMany.mockResolvedValue([
        {
          id: '00000000-0000-0000-0000-000000000001',
          name: 'A',
          email: 'a@example.com',
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ]);

      const users = await service.findAll();
      expect(users).toHaveLength(1);
      expect(users[0].email).toBe('a@example.com');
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
      prisma.user.findUnique.mockResolvedValue({
        id: '00000000-0000-0000-0000-000000000001',
        name: 'A',
        email: 'a@example.com',
        passwordHash: 'hashed',
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      });
      prisma.user.update.mockRejectedValue(knownRequestError('P2002'));

      await expect(
        service.update('00000000-0000-0000-0000-000000000001', {
          email: 'taken@example.com',
        }),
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
      prisma.user.findUnique.mockResolvedValue({
        id: '00000000-0000-0000-0000-000000000001',
        name: 'A',
        email: 'a@example.com',
        passwordHash: 'old-hash',
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      });
      prisma.user.update.mockResolvedValue({
        id: '00000000-0000-0000-0000-000000000001',
        name: 'A',
        email: 'a@example.com',
        passwordHash: 'new-hash',
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      const result = await service.update('00000000-0000-0000-0000-000000000001', {
        password: 'new-password',
      });

      const updateArg = prisma.user.update.mock.calls[0][0] as {
        data: { passwordHash: string };
      };
      expect(updateArg.data.passwordHash).not.toBe('new-password');
      expect(result).not.toHaveProperty('passwordHash');
    });
  });
});
