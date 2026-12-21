import { describe, it, expect, beforeAll, afterAll, jest } from '@jest/globals';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/prisma/prisma.service';
import { AllExceptionsFilter } from '../src/common/filters/all-exceptions.filter';

describe('App (e2e)', () => {
  let app: INestApplication;

  const mockUser = {
    id: '00000000-0000-0000-0000-0000000000aa',
    name: 'E2E User',
    email: 'e2e@example.com',
    passwordHash: 'hashed-value',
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
        user: {
          create: jest.fn().mockResolvedValue(mockUser),
          findMany: jest.fn().mockResolvedValue([mockUser]),
          findUnique: jest.fn().mockResolvedValue(mockUser),
          update: jest.fn().mockResolvedValue(mockUser),
          delete: jest.fn().mockResolvedValue(mockUser),
        },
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

  it('GET /api/users lists users', async () => {
    const response = await request(app.getHttpServer()).get('/api/users').expect(200);
    expect(Array.isArray(response.body)).toBe(true);
    expect(response.body[0]).not.toHaveProperty('passwordHash');
  });

  it('GET /api/users/:id rejects a non-uuid id', async () => {
    await request(app.getHttpServer()).get('/api/users/not-a-uuid').expect(400);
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
