import { describe, it, expect, beforeAll, afterAll, jest } from '@jest/globals';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/prisma/prisma.service';
import { AllExceptionsFilter } from '../src/common/filters/all-exceptions.filter';
import { JwtService } from '@nestjs/jwt';
import { Role } from '@prisma/client';

describe('Auth Security', () => {
  let app: INestApplication;
  let userToken: string;
  let adminToken: string;
  let expiredToken: string;
  let invalidToken: string = 'invalid.token.string';

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(PrismaService)
      .useValue({
        $connect: jest.fn().mockResolvedValue(undefined),
        $disconnect: jest.fn().mockResolvedValue(undefined),
        $queryRaw: jest.fn().mockResolvedValue([{ '?column?': 1 }]),
        $transaction: jest.fn().mockImplementation((calls: any[]) => Promise.all(calls)),
        user: {
          findUnique: jest.fn().mockResolvedValue({
            id: 'user-1',
            email: 'user@example.com',
            role: Role.USER,
            isActive: true,
            createdAt: new Date(),
            updatedAt: new Date(),
          }),
          findMany: jest.fn().mockResolvedValue([
            {
              id: 'user-1',
              name: 'Test User',
              email: 'user@example.com',
              role: Role.USER,
              isActive: true,
              createdAt: new Date(),
              updatedAt: new Date(),
            },
          ]),
          count: jest.fn().mockResolvedValue(1),
          delete: jest.fn().mockResolvedValue({}),
        },
        auditLog: {
          create: jest.fn().mockResolvedValue({}),
        },
        refreshToken: {
          findFirst: jest.fn().mockResolvedValue(null),
          update: jest.fn().mockResolvedValue({}),
          updateMany: jest.fn().mockResolvedValue({}),
          create: jest.fn().mockResolvedValue({}),
        },
      } as any)
      .compile();

    app = moduleRef.createNestApplication();
    app.setGlobalPrefix('api');
    app.enableCors({
      origin: ['https://app.nux.localdev'],
      credentials: true,
    });
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    app.useGlobalFilters(new AllExceptionsFilter());
    await app.init();

    const jwtService = moduleRef.get(JwtService);
    userToken = jwtService.sign({
      sub: 'user-1',
      email: 'user@example.com',
      role: Role.USER,
    });
    adminToken = jwtService.sign({
      sub: 'admin-1',
      email: 'admin@example.com',
      role: Role.ADMIN,
    });
    expiredToken = jwtService.sign(
      { sub: 'user-1', email: 'user@example.com', role: Role.USER },
      { expiresIn: 0 },
    );
  });

  afterAll(async () => {
    await app.close();
  });

  it('Anonymous request to protected endpoint returns 401', async () => {
    await request(app.getHttpServer()).get('/api/users').expect(401);
  });

  it('Invalid token returns 401', async () => {
    await request(app.getHttpServer())
      .get('/api/users')
      .set('Authorization', `Bearer ${invalidToken}`)
      .expect(401);
  });

  it('Expired token returns 401', async () => {
    await request(app.getHttpServer())
      .get('/api/users')
      .set('Authorization', `Bearer ${expiredToken}`)
      .expect(401);
  });

  it('Authenticated user can access authorized resources', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/users')
      .set('Authorization', `Bearer ${userToken}`)
      .expect(200);
    expect(response.body.data).toBeDefined();
  });

  it('Insufficient role returns 403 for admin-only endpoint', async () => {
    await request(app.getHttpServer())
      .delete('/api/users/some-id')
      .set('Authorization', `Bearer ${userToken}`)
      .expect(403);
  });

  it('Admin can access admin-only endpoints', async () => {
    await request(app.getHttpServer())
      .delete('/api/users/00000000-0000-0000-0000-000000000000')
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(204);
  });

  it('Password hashes never appear in API responses', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/users')
      .set('Authorization', `Bearer ${userToken}`)
      .expect(200);
    const body = JSON.stringify(response.body);
    expect(body).not.toContain('passwordHash');
  });
});
