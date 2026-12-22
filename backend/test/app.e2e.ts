import { describe, it, expect, beforeAll, afterAll, jest } from '@jest/globals';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { AuthService } from '../src/auth/auth.service';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../src/prisma/prisma.service';
import { AllExceptionsFilter } from '../src/common/filters/all-exceptions.filter';
import { Role } from '@prisma/client';

describe('App (e2e)', () => {
  let app: INestApplication;
  let accessToken: string;

  const mockUser = {
    id: '00000000-0000-0000-0000-0000000000aa',
    name: 'E2E User',
    email: 'e2e@example.com',
    passwordHash: 'hashed-value',
    role: Role.USER,
    isActive: true,
    createdAt: new Date('2026-01-01T00:00:00Z'),
    updatedAt: new Date('2026-01-01T00:00:00Z'),
  };

  const adminUser = {
    id: '00000000-0000-0000-0000-0000000000bb',
    name: 'Admin User',
    email: 'admin@example.com',
    passwordHash: 'hashed-value',
    role: Role.ADMIN,
    isActive: true,
    createdAt: new Date('2026-01-01T00:00:00Z'),
    updatedAt: new Date('2026-01-01T00:00:00Z'),
  };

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
          create: jest.fn().mockResolvedValue(mockUser),
          findMany: jest.fn().mockResolvedValue([mockUser]),
          findUnique: jest.fn().mockResolvedValue(mockUser),
          update: jest.fn().mockResolvedValue(mockUser),
          delete: jest.fn().mockResolvedValue(mockUser),
          count: jest.fn().mockResolvedValue(1),
        },
        refreshToken: {
          create: jest.fn().mockResolvedValue({
            id: 'refresh-1',
            userId: mockUser.id,
            hashedToken: 'hashed',
            expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
            revokedAt: null,
          }),
          findFirst: jest.fn().mockResolvedValue(null),
          update: jest.fn().mockResolvedValue({}),
          updateMany: jest.fn().mockResolvedValue({}),
        },
        auditLog: {
          create: jest.fn().mockResolvedValue({}),
        },
      } as any)
      .overrideProvider(AuthService)
      .useValue({
        login: jest.fn().mockResolvedValue({
          accessToken: 'test-access-token',
          refreshToken: 'test-refresh-token',
        }),
        refresh: jest.fn().mockResolvedValue({
          accessToken: 'test-access-token',
          refreshToken: 'test-refresh-token',
        }),
        logout: jest.fn().mockResolvedValue(undefined),
        register: jest.fn().mockResolvedValue({
          id: mockUser.id,
          email: mockUser.email,
          role: Role.USER,
        }),
      })
      .compile();

    app = moduleRef.createNestApplication();
    app.setGlobalPrefix('api');
    app.enableCors({
      origin: ['https://app.nux.localdev'],
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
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

    // Generate a real JWT for authenticated endpoint tests
    const jwtService = moduleRef.get(JwtService);
    accessToken = jwtService.sign({
      sub: mockUser.id,
      email: mockUser.email,
      role: Role.USER,
    });
  });

  afterAll(async () => {
    await app.close();
  });

  it('GET /api/health returns healthy status', async () => {
    const response = await request(app.getHttpServer()).get('/api/health').expect(200);
    expect(response.body.success).toBe(true);
    expect(response.body.service).toBe('nestjs-backend');
    expect(response.body.status).toBe('healthy');
  });

  it('GET /api/health/database reports database status', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/health/database')
      .expect(200);
    expect(response.body.status).toBe('healthy');
    expect(response.body.databaseStatus).toBe('up');
  });

  it('GET /api/health/database never exposes the connection string', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/health/database')
      .expect(200);
    const body = JSON.stringify(response.body);
    expect(body).not.toContain('postgresql://');
    expect(body).not.toContain('password');
  });

  it('ValidationPipe rejects a user without a valid email', async () => {
    const response = await request(app.getHttpServer())
      .post('/api/users')
      .send({ name: 'No Email', email: 'not-an-email', password: 'password123' })
      .expect(400);
    expect(response.body.message).toBeDefined();
  });

  it('ValidationPipe rejects a password shorter than 8 characters', async () => {
    await request(app.getHttpServer())
      .post('/api/users')
      .send({ name: 'Short', email: 'short@example.com', password: 'short' })
      .expect(400);
  });

  it('ValidationPipe strips unknown properties from the payload', async () => {
    const response = await request(app.getHttpServer())
      .post('/api/users')
      .send({
        name: 'E2E User',
        email: 'e2e@example.com',
        password: 'password123',
        isAdmin: true,
      })
      .expect(400);
    expect(response.body.message).toBeDefined();
  });

  it('POST /api/users creates a user and never returns the password hash', async () => {
    const response = await request(app.getHttpServer())
      .post('/api/users')
      .send({ name: 'E2E User', email: 'e2e@example.com', password: 'password123' })
      .expect(201);
    expect(response.body.email).toBe('e2e@example.com');
    expect(response.body).not.toHaveProperty('passwordHash');
  });

  it('Anonymous GET /api/users returns 401', async () => {
    await request(app.getHttpServer()).get('/api/users').expect(401);
  });

  it('Authenticated GET /api/users lists users with pagination', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/users')
      .set('Authorization', `Bearer ${accessToken}`)
      .expect(200);
    expect(response.body.data).toBeDefined();
    expect(response.body.meta).toBeDefined();
    expect(response.body.data[0]).not.toHaveProperty('passwordHash');
  });

  it('GET /api/users/:id rejects a non-uuid id', async () => {
    await request(app.getHttpServer())
      .get('/api/users/not-a-uuid')
      .set('Authorization', `Bearer ${accessToken}`)
      .expect(400);
  });

  it('DELETE /api/users/:id requires admin role', async () => {
    await request(app.getHttpServer())
      .delete(`/api/users/${mockUser.id}`)
      .set('Authorization', `Bearer ${accessToken}`)
      .expect(403);
  });

  it('CORS allows the configured Angular origin', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/health')
      .set('Origin', 'https://app.nux.localdev')
      .expect(200);
    expect(response.headers['access-control-allow-origin']).toBe(
      'https://app.nux.localdev',
    );
    expect(response.headers['access-control-allow-credentials']).toBe('true');
  });

  it('CORS does not allow an unknown origin', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/health')
      .set('Origin', 'https://evil.example.com')
      .expect(200);
    expect(response.headers['access-control-allow-origin']).toBeUndefined();
  });
});
