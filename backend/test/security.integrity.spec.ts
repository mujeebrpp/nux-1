import { describe, it, expect, beforeAll, afterAll, jest } from '@jest/globals';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/prisma/prisma.service';
import { AllExceptionsFilter } from '../src/common/filters/all-exceptions.filter';
import { JwtService } from '@nestjs/jwt';
import { Role, BookingStatus, PaymentStatus, HoldStatus } from '@prisma/client';

function token(sub: string, role: string, email = `${sub}@example.com`) {
  return new JwtService({ secret: 'test-secret-not-for-production' }).sign({
    sub,
    email,
    role,
  });
}

describe('Security & Integrity', () => {
  let app: INestApplication;
  let prisma: Partial<Record<keyof PrismaService, jest.Mock>>;

  const customerId = 'cust-1';
  const otherCustomerId = 'cust-2';
  const adminId = 'admin-1';

  beforeAll(async () => {
    prisma = {
      user: {
        findUnique: jest.fn().mockResolvedValue({
          id: customerId,
          email: 'cust@example.com',
          role: Role.USER,
          isActive: true,
        }),
        findMany: jest.fn().mockResolvedValue([]),
        count: jest.fn().mockResolvedValue(0),
        update: jest.fn().mockResolvedValue({}),
        delete: jest.fn().mockResolvedValue({}),
      },
      booking: {
        findUnique: jest.fn(),
        findFirst: jest.fn(),
        findMany: jest.fn().mockResolvedValue([]),
        count: jest.fn().mockResolvedValue(0),
        create: jest.fn(),
        update: jest.fn(),
      },
      slot: {
        findUnique: jest.fn(),
        findFirst: jest.fn(),
        update: jest.fn(),
      },
      capacityAllocation: {
        count: jest.fn().mockResolvedValue(0),
        findMany: jest.fn().mockResolvedValue([]),
        update: jest.fn().mockResolvedValue({}),
        updateMany: jest.fn().mockResolvedValue({}),
        create: jest.fn(),
      },
      bookingCategory: { findUnique: jest.fn().mockResolvedValue({ id: 'cat-1' }) },
      bookingRule: { findFirst: jest.fn().mockResolvedValue(null) },
      bookingPrice: { findFirst: jest.fn().mockResolvedValue(null) },
      bookingSlot: { create: jest.fn() },
      bookingResource: { create: jest.fn() },
      bookingEvent: { create: jest.fn() },
      resource: { findUnique: jest.fn(), findMany: jest.fn().mockResolvedValue([]) },
      location: { findUnique: jest.fn().mockResolvedValue({ id: 'loc-1', isActive: true }) },
      payment: {
        findUnique: jest.fn(),
        findMany: jest.fn().mockResolvedValue([]),
        create: jest.fn(),
        update: jest.fn(),
      },
      refund: { findMany: jest.fn().mockResolvedValue([]), create: jest.fn() },
      receipt: { findFirst: jest.fn().mockResolvedValue(null), findMany: jest.fn().mockResolvedValue([]), create: jest.fn() },
      reservationHold: {
        findUnique: jest.fn(),
        update: jest.fn(),
        updateMany: jest.fn(),
        create: jest.fn(),
      },
      auditLog: { create: jest.fn().mockResolvedValue({}) },
      refreshToken: {
        findFirst: jest.fn().mockResolvedValue(null),
        update: jest.fn().mockResolvedValue({}),
        updateMany: jest.fn().mockResolvedValue({}),
        create: jest.fn(),
      },
      family: { findUnique: jest.fn(), findFirst: jest.fn() },
      familyMember: { findFirst: jest.fn(), create: jest.fn() },
      $queryRawUnsafe: jest.fn().mockResolvedValue([]),
      $transaction: jest.fn().mockImplementation((arg: any) => {
        if (Array.isArray(arg)) {
          return Promise.all(
            arg.map((p: any) =>
              typeof p === 'function' ? (p as any)(prisma) : p,
            ),
          );
        }
        return (arg as any)(prisma);
      }),
      $connect: jest.fn().mockResolvedValue(undefined),
      $disconnect: jest.fn().mockResolvedValue(undefined),
    } as any;

    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(PrismaService)
      .useValue(prisma as any)
      .compile();

    app = moduleRef.createNestApplication();
    app.setGlobalPrefix('api');
    app.enableCors({
      origin: ['https://app.nux.localdev'],
      credentials: true,
    });
    app.useGlobalPipes(
      new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }),
    );
    app.useGlobalFilters(new AllExceptionsFilter());
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  // ---------- Authorization / Data isolation ----------

  it('Anonymous request to protected booking endpoint returns 401', async () => {
    await request(app.getHttpServer()).get('/api/bookings/some-id').expect(401);
  });

  it('Customer cannot read another customer\'s booking (IDOR)', async () => {
    (prisma.booking.findUnique as jest.Mock).mockResolvedValue({
      id: 'bk-1', customerId: otherCustomerId, status: BookingStatus.CONFIRMED,
    });
    await request(app.getHttpServer())
      .get('/api/bookings/bk-1')
      .set('Authorization', `Bearer ${token(customerId, Role.USER)}`)
      .expect(403);
  });

  it('Customer can read their own booking', async () => {
    (prisma.booking.findUnique as jest.Mock).mockResolvedValue({
      id: 'bk-1', customerId, status: BookingStatus.CONFIRMED,
      customer: { id: customerId, name: 'Cust', email: 'c@e.com', role: Role.USER, isActive: true },
      location: {}, category: {}, package: null, slots: [], resources: [],
      payments: [], receipts: [], qr: null, attendance: [],
    });
    const res = await request(app.getHttpServer())
      .get('/api/bookings/bk-1')
      .set('Authorization', `Bearer ${token(customerId, Role.USER)}`)
      .expect(200);
    expect(res.body.passwordHash).toBeUndefined();
  });

  it('Customer cannot list other customers\' bookings via customerId filter', async () => {
    (prisma.booking.findMany as jest.Mock).mockResolvedValue([]);
    (prisma.booking.count as jest.Mock).mockResolvedValue(0);
    await request(app.getHttpServer())
      .get(`/api/bookings?customerId=${otherCustomerId}`)
      .set('Authorization', `Bearer ${token(customerId, Role.USER)}`)
      .expect(200);
    // Service should override customerId to the authenticated customer.
    expect(prisma.booking.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: expect.objectContaining({ customerId }) }),
    );
  });

  it('Admin can list bookings filtered by customerId', async () => {
    (prisma.booking.findMany as jest.Mock).mockResolvedValue([]);
    (prisma.booking.count as jest.Mock).mockResolvedValue(0);
    await request(app.getHttpServer())
      .get(`/api/bookings?customerId=${otherCustomerId}`)
      .set('Authorization', `Bearer ${token(adminId, Role.ADMIN)}`)
      .expect(200);
  });

  it('Customer cannot read another customer\'s payment', async () => {
    (prisma.payment.findUnique as jest.Mock).mockResolvedValue({
      id: 'pay-1', customerId: otherCustomerId, status: PaymentStatus.PAID,
      booking: { id: 'bk-1' }, receipt: null, refunds: [],
    });
    await request(app.getHttpServer())
      .get('/api/payments/pay-1')
      .set('Authorization', `Bearer ${token(customerId, Role.USER)}`)
      .expect(403);
  });

  it('Customer cannot verify their own payment (staff only)', async () => {
    (prisma.payment.findUnique as jest.Mock).mockResolvedValue({
      id: 'pay-1', customerId, status: PaymentStatus.PENDING,
    });
    await request(app.getHttpServer())
      .post('/api/payments/pay-1/verify')
      .set('Authorization', `Bearer ${token(customerId, Role.USER)}`)
      .expect(403);
  });

  it('Admin can verify a payment', async () => {
    (prisma.payment.findUnique as jest.Mock).mockResolvedValue({
      id: 'pay-1', customerId, status: PaymentStatus.PENDING,
    });
    (prisma.payment.update as jest.Mock).mockResolvedValue({ id: 'pay-1', status: PaymentStatus.PAID });
    (prisma.booking.findUnique as jest.Mock).mockResolvedValue({ id: 'bk-1', totalAmount: 100 });
    (prisma.payment.findMany as jest.Mock).mockResolvedValue([{ amount: 100 }]);
    (prisma.booking.update as jest.Mock).mockResolvedValue({});
    (prisma.auditLog.create as jest.Mock).mockResolvedValue({});
    await request(app.getHttpServer())
      .post('/api/payments/pay-1/verify')
      .set('Authorization', `Bearer ${token(adminId, Role.ADMIN)}`)
      .expect(200);
  });

  it('Customer cannot confirm another customer\'s booking', async () => {
    (prisma.booking.findUnique as jest.Mock).mockResolvedValue({
      id: 'bk-1', customerId: otherCustomerId, status: BookingStatus.PENDING,
      categoryId: 'cat-1',
    });
    (prisma.bookingRule.findFirst as jest.Mock).mockResolvedValue(null);
    await request(app.getHttpServer())
      .post('/api/bookings/bk-1/confirm')
      .set('Authorization', `Bearer ${token(customerId, Role.USER)}`)
      .expect(403);
  });

  it('Customer cannot cancel another customer\'s booking', async () => {
    (prisma.booking.findUnique as jest.Mock).mockResolvedValue({
      id: 'bk-1', customerId: otherCustomerId, status: BookingStatus.CONFIRMED,
      slots: [{ slotId: 's-1' }],
    });
    (prisma.capacityAllocation.findMany as jest.Mock).mockResolvedValue([]);
    await request(app.getHttpServer())
      .post('/api/bookings/bk-1/cancel')
      .set('Authorization', `Bearer ${token(customerId, Role.USER)}`)
      .expect(403);
  });

  it('Unassigned location access denied', async () => {
    (prisma.booking.findFirst as jest.Mock).mockResolvedValue(null);
    (prisma.family.findFirst as jest.Mock).mockResolvedValue(null);
    await request(app.getHttpServer())
      .post('/api/bookings/bk-1/reschedule')
      .set('Authorization', `Bearer ${token(customerId, Role.USER)}`)
      .send({ slotId: 's-2', startTime: '10:00', endTime: '12:00', reason: 'x' })
      .expect(403);
  });

  // ---------- Booking integrity / state machine ----------

  it('Cannot confirm a cancelled booking (invalid transition)', async () => {
    (prisma.booking.findUnique as jest.Mock).mockResolvedValue({
      id: 'bk-1', customerId, status: BookingStatus.CANCELLED,
      categoryId: 'cat-1',
    });
    (prisma.bookingRule.findFirst as jest.Mock).mockResolvedValue(null);
    await request(app.getHttpServer())
      .post('/api/bookings/bk-1/confirm')
      .set('Authorization', `Bearer ${token(customerId, Role.USER)}`)
      .expect(409);
  });

  it('Repeated confirmation is idempotent / rejected after already confirmed', async () => {
    (prisma.booking.findUnique as jest.Mock).mockResolvedValue({
      id: 'bk-1', customerId, status: BookingStatus.CONFIRMED,
      categoryId: 'cat-1',
    });
    await request(app.getHttpServer())
      .post('/api/bookings/bk-1/confirm')
      .set('Authorization', `Bearer ${token(customerId, Role.USER)}`)
      .expect(409);
  });

  // ---------- Holds ----------

  it('Customer cannot read another customer\'s hold', async () => {
    (prisma.reservationHold.findUnique as jest.Mock).mockResolvedValue({
      id: 'hold-1', customerId: otherCustomerId, status: HoldStatus.ACTIVE,
    });
    await request(app.getHttpServer())
      .get('/api/reservations/holds/hold-1')
      .set('Authorization', `Bearer ${token(customerId, Role.USER)}`)
      .expect(403);
  });

  // ---------- Payments ----------

  it('Refund greater than remaining refundable amount is rejected', async () => {
    (prisma.payment.findUnique as jest.Mock).mockResolvedValue({
      id: 'pay-1', amount: 100, status: PaymentStatus.PAID, currency: 'INR',
      bookingId: 'bk-1',
    });
    (prisma.refund.findMany as jest.Mock).mockResolvedValue([{ amount: 60 }]);
    await request(app.getHttpServer())
      .post('/api/payments/pay-1/refund')
      .set('Authorization', `Bearer ${token(adminId, Role.ADMIN)}`)
      .send({ amount: 50, reason: 'x' })
      .expect(400);
  });

  // ---------- Security ----------

  it('Validation rejects unknown properties', async () => {
    await request(app.getHttpServer())
      .post('/api/users')
      .set('Authorization', `Bearer ${token(adminId, Role.ADMIN)}`)
      .send({ name: 'X', email: 'x@e.com', password: 'password123', isAdmin: true })
      .expect(400);
  });

  it('Error response does not leak stack traces or connection strings', async () => {
    const res = await request(app.getHttpServer())
      .get('/api/bookings/not-a-uuid')
      .set('Authorization', `Bearer ${token(customerId, Role.USER)}`)
      .expect(400);
    expect(JSON.stringify(res.body)).not.toContain('postgresql://');
    expect(JSON.stringify(res.body)).not.toContain('stack');
  });

  it('CORS allows configured origin and rejects unknown origin', async () => {
    const allowed = await request(app.getHttpServer())
      .get('/api/health')
      .set('Origin', 'https://app.nux.localdev')
      .expect(200);
    expect(allowed.headers['access-control-allow-origin']).toBe('https://app.nux.localdev');

    const denied = await request(app.getHttpServer())
      .get('/api/health')
      .set('Origin', 'https://evil.example.com')
      .expect(200);
    expect(denied.headers['access-control-allow-origin']).toBeUndefined();
  });
});
