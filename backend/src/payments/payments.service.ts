import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import {
  CreatePaymentDto,
  VerifyPaymentDto,
  RefundPaymentDto,
  PaymentQueryDto,
} from './dto/payment.dto';
import type { AuthUser } from '../common/decorators/auth.decorators';

export interface Paged<T> {
  data: T[];
  meta: { page: number; limit: number; total: number };
}

function paged(page?: string | number, limit?: string | number) {
  const p = Math.max(parseInt(String(page ?? '1'), 10), 1);
  const l = Math.min(Math.max(parseInt(String(limit ?? '10'), 10), 1), 100);
  return { page: p, limit: l, skip: (p - 1) * l };
}

function reference(prefix: string): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 10).toUpperCase()}`;
}

function isGlobalRole(role: string): boolean {
  return role === 'SUPERADMIN' || role === 'ADMIN';
}

@Injectable()
export class PaymentsService {
  constructor(private readonly prisma: PrismaService) {}

  async createPayment(dto: CreatePaymentDto, customerId: string) {
    const booking = await this.prisma.booking.findUnique({ where: { id: dto.bookingId } });
    if (!booking) throw new NotFoundException('Booking not found');
    if (booking.customerId !== customerId) {
      throw new ForbiddenException('Booking belongs to another customer');
    }

    return await this.prisma.payment.create({
      data: {
        reference: reference('PAY'),
        bookingId: dto.bookingId,
        customerId,
        amount: dto.amount,
        currency: dto.currency ?? 'INR',
        method: dto.method,
        status: 'PENDING',
        transactionId: dto.transactionId ?? null,
      },
    });
  }

  async listPayments(query: PaymentQueryDto, user: AuthUser | null): Promise<Paged<any>> {
    const { skip, page: p, limit: l } = paged(query.page, query.limit);
    const where: any = {};

    // Derive customer identity from the authenticated principal; non-admin
    // customers can only see their own payments.
    if (user && !isGlobalRole(user.role)) {
      where.customerId = user.sub;
    } else if (query.customerId) {
      where.customerId = query.customerId;
    }

    if (query.bookingId) where.bookingId = query.bookingId;

    const [data, total] = await this.prisma.$transaction([
      this.prisma.payment.findMany({
        where,
        skip,
        take: l,
        orderBy: { createdAt: 'desc' } as any,
        include: { booking: true },
      }),
      this.prisma.payment.count({ where }),
    ]);
    return { data, meta: { page: p, limit: l, total } };
  }

  async getPayment(id: string, user: AuthUser | null) {
    const payment = await this.prisma.payment.findUnique({
      where: { id },
      include: { booking: true, receipt: true, refunds: true },
    });
    if (!payment) throw new NotFoundException('Payment not found');

    const isOwner = user ? payment.customerId === user.sub : false;
    const isAdmin = isGlobalRole(user?.role ?? '');
    if (!isOwner && !isAdmin) {
      throw new ForbiddenException('Payment belongs to another customer');
    }
    return payment;
  }

  async verifyPayment(id: string, dto: VerifyPaymentDto, actorId: string, user: AuthUser | null) {
    const payment = await this.prisma.payment.findUnique({ where: { id } });
    if (!payment) throw new NotFoundException('Payment not found');
    if (payment.status === 'PAID') {
      throw new ConflictException('Payment already verified');
    }

    // Only authorized staff may verify payments; a customer cannot verify
    // their own payment.
    const isAdmin = isGlobalRole(user?.role ?? '');
    if (!isAdmin) {
      throw new ForbiddenException('Only authorized staff can verify payments');
    }

    return await this.prisma.$transaction(async (tx) => {
      const updated = await tx.payment.update({
        where: { id },
        data: {
          status: dto.status ?? 'PAID',
          transactionId: dto.transactionId ?? payment.transactionId,
          verifiedBy: actorId,
          verifiedAt: new Date(),
          paidAt: new Date(),
        },
      });

      const booking = await tx.booking.findUnique({ where: { id: payment.bookingId } });
      if (booking) {
        const payments = await tx.payment.findMany({
          where: { bookingId: booking.id, status: 'PAID' },
        });
        const paidTotal = payments.reduce((sum, p) => sum + Number(p.amount), 0);
        const paymentStatus =
          paidTotal >= Number(booking.totalAmount) ? 'PAID' : 'PARTIAL';
        await tx.booking.update({
          where: { id: booking.id },
          data: { paymentStatus },
        });
      }

      await tx.auditLog.create({
        data: {
          userId: actorId,
          action: 'PAYMENT_VERIFIED',
          target: id,
          details: { bookingId: payment.bookingId, amount: payment.amount },
        },
      });

      return updated;
    });
  }

  async refundPayment(id: string, dto: RefundPaymentDto, actorId: string, user: AuthUser | null) {
    const payment = await this.prisma.payment.findUnique({ where: { id } });
    if (!payment) throw new NotFoundException('Payment not found');
    if (payment.status !== 'PAID') {
      throw new BadRequestException('Only paid payments can be refunded');
    }

    const isAdmin = isGlobalRole(user?.role ?? '');
    if (!isAdmin) {
      throw new ForbiddenException('Only authorized staff can process refunds');
    }

    // Calculate cumulative refunded amount and remaining refundable amount.
    const existingRefunds = await this.prisma.refund.findMany({
      where: { paymentId: id, status: 'COMPLETED' },
    });
    const refundedTotal = existingRefunds.reduce(
      (sum, r) => sum + Number(r.amount),
      0,
    );
    const refundableAmount = Number(payment.amount) - refundedTotal;

    if (Number(dto.amount) <= 0) {
      throw new BadRequestException('Refund amount must be greater than zero');
    }
    if (Number(dto.amount) > refundableAmount) {
      throw new BadRequestException(
        `Refund amount exceeds remaining refundable amount of ${refundableAmount}`,
      );
    }

    return await this.prisma.$transaction(async (tx) => {
      // Re-check within transaction.
      const current = await tx.payment.findUnique({ where: { id } });
      if (!current || current.status !== 'PAID') {
        throw new BadRequestException('Payment is no longer eligible for refund');
      }

      const refunds = await tx.refund.findMany({
        where: { paymentId: id, status: 'COMPLETED' },
      });
      const already = refunds.reduce((sum, r) => sum + Number(r.amount), 0);
      const remaining = Number(current.amount) - already;
      if (Number(dto.amount) > remaining) {
        throw new BadRequestException('Refund amount exceeds remaining refundable amount');
      }

      const refund = await tx.refund.create({
        data: {
          paymentId: id,
          amount: dto.amount,
          currency: current.currency,
          reason: dto.reason ?? null,
          status: 'COMPLETED',
          processedAt: new Date(),
        },
      });

      const newRefunded = already + Number(dto.amount);
      // A partially refunded payment is NOT marked as fully refunded.
      const paymentStatus =
        newRefunded >= Number(current.amount) ? 'REFUNDED' : 'PARTIAL';

      await tx.payment.update({
        where: { id },
        data: { status: paymentStatus },
      });

      const booking = await tx.booking.findUnique({ where: { id: current.bookingId } });
      if (booking) {
        const payments = await tx.payment.findMany({
          where: { bookingId: booking.id },
        });
        const paidTotal = payments.reduce(
          (sum, p) => sum + (p.status === 'PAID' ? Number(p.amount) : 0),
          0,
        );
        const totalRefunded = payments.reduce((sum, p) => {
          const r = refunds.find((x) => x.paymentId === p.id);
          return sum + (r ? Number(r.amount) : 0);
        }, 0);
        await tx.booking.update({
          where: { id: booking.id },
          data: {
            paymentStatus:
              paidTotal === 0
                ? 'PENDING'
                : totalRefunded >= paidTotal
                  ? 'REFUNDED'
                  : 'PARTIAL',
          },
        });
      }

      await tx.auditLog.create({
        data: {
          userId: actorId,
          action: 'REFUND_RECORDED',
          target: refund.id,
          details: { paymentId: id, amount: dto.amount },
        },
      });

      return refund;
    });
  }

  async generateReceipt(bookingId: string, actorId: string, user: AuthUser | null) {
    const booking = await this.prisma.booking.findUnique({ where: { id: bookingId } });
    if (!booking) throw new NotFoundException('Booking not found');

    const isOwner = user ? booking.customerId === user.sub : false;
    const isAdmin = isGlobalRole(user?.role ?? '');
    if (!isOwner && !isAdmin) {
      throw new ForbiddenException('Booking belongs to another customer');
    }

    const payment = await this.prisma.payment.findFirst({
      where: { bookingId, status: 'PAID' },
      orderBy: { paidAt: 'desc' } as any,
    });
    if (!payment) throw new BadRequestException('No paid payment for this booking');

    const existing = await this.prisma.receipt.findFirst({ where: { bookingId } });
    if (existing) return existing;

    return await this.prisma.receipt.create({
      data: {
        receiptNumber: reference('RCPT'),
        bookingId,
        paymentId: payment.id,
        amount: payment.amount,
        currency: payment.currency,
      },
    });
  }

  async getReceipts(bookingId: string, user: AuthUser | null) {
    const booking = await this.prisma.booking.findUnique({ where: { id: bookingId } });
    if (!booking) throw new NotFoundException('Booking not found');

    const isOwner = user ? booking.customerId === user.sub : false;
    const isAdmin = isGlobalRole(user?.role ?? '');
    if (!isOwner && !isAdmin) {
      throw new ForbiddenException('Booking belongs to another customer');
    }
    return this.prisma.receipt.findMany({
      where: { bookingId },
      orderBy: { issuedAt: 'desc' } as any,
      include: { payment: true },
    });
  }
}
