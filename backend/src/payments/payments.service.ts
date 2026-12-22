import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import type { Prisma } from '@prisma/client';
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

function toDecimal(value: number | string | Prisma.Decimal): number {
  return Number(value);
}

@Injectable()
export class PaymentsService {
  constructor(private readonly prisma: PrismaService) {}

  // ---- Internal: record a financial event for audit ----
  private async recordFinancialEvent(
    tx: Prisma.TransactionClient,
    data: {
      type: string;
      amount: number | string | Prisma.Decimal;
      currency?: string;
      reference?: string;
      bookingId?: string;
      paymentId?: string;
      refundId?: string;
      actorId?: string;
      metadata?: any;
    },
  ) {
    return (tx as any).financialEvent.create({
      data: {
        type: data.type,
        amount: data.amount,
        currency: data.currency ?? 'INR',
        reference: data.reference ?? null,
        bookingId: data.bookingId ?? null,
        paymentId: data.paymentId ?? null,
        refundId: data.refundId ?? null,
        actorId: data.actorId ?? null,
        metadata: data.metadata ?? null,
      },
    });
  }

  async createPayment(dto: CreatePaymentDto, customerId: string) {
    const booking = await this.prisma.booking.findUnique({ where: { id: dto.bookingId } });
    if (!booking) throw new NotFoundException('Booking not found');
    if (booking.customerId !== customerId) {
      throw new ForbiddenException('Booking belongs to another customer');
    }

    // Idempotency: if a payment with this key already exists, return it.
    if (dto.idempotencyKey) {
      const existing = await (this.prisma as any).payment.findUnique({
        where: { idempotencyKey: dto.idempotencyKey },
      });
      if (existing) return existing;
    }

    return await this.prisma.$transaction(async (tx) => {
      const payment = await (tx as any).payment.create({
        data: {
          reference: reference('PAY'),
          bookingId: dto.bookingId,
          customerId,
          amount: dto.amount,
          currency: dto.currency ?? 'INR',
          method: dto.method,
          status: 'PENDING',
          transactionId: dto.transactionId ?? null,
          ...(dto.idempotencyKey ? { idempotencyKey: dto.idempotencyKey } : {}),
        },
      });

      await this.recordFinancialEvent(tx, {
        type: 'PAYMENT_RECORDED',
        amount: dto.amount,
        currency: dto.currency ?? 'INR',
        reference: payment.reference,
        bookingId: dto.bookingId,
        paymentId: payment.id,
        actorId: customerId,
        metadata: { method: dto.method },
      });

      return payment;
    });
  }

  async listPayments(query: PaymentQueryDto, user: AuthUser | null): Promise<Paged<any>> {
    const { skip, page: p, limit: l } = paged(query.page, query.limit);
    const where: any = {};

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
      // Row-level lock on the payment to prevent concurrent verification.
      await tx.$queryRawUnsafe('SELECT * FROM "Payment" WHERE id = $1 FOR UPDATE', id);

      const current = await tx.payment.findUnique({ where: { id } });
      if (!current || current.status === 'PAID') {
        throw new ConflictException('Payment is no longer eligible for verification');
      }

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
        const paidTotal = payments.reduce((sum, p) => sum + toDecimal(p.amount), 0);
        const paymentStatus =
          paidTotal >= toDecimal(booking.totalAmount) ? 'PAID' : 'PARTIAL';
        await tx.booking.update({
          where: { id: booking.id },
          data: { paymentStatus },
        });
      }

      await this.recordFinancialEvent(tx, {
        type: 'PAYMENT_VERIFIED',
        amount: payment.amount,
        currency: payment.currency,
        reference: payment.reference,
        bookingId: payment.bookingId,
        paymentId: payment.id,
        actorId,
        metadata: { status: updated.status, verifiedBy: actorId },
      });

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

    if (toDecimal(dto.amount) <= 0) {
      throw new BadRequestException('Refund amount must be greater than zero');
    }

    return await this.prisma.$transaction(async (tx) => {
      // Row-level lock on the payment to prevent concurrent refunds.
      await tx.$queryRawUnsafe('SELECT * FROM "Payment" WHERE id = $1 FOR UPDATE', id);

      const current = await tx.payment.findUnique({ where: { id } });
      if (!current || current.status !== 'PAID') {
        throw new BadRequestException('Payment is no longer eligible for refund');
      }

      // Calculate cumulative refunded amount and remaining refundable amount.
      const existingRefunds = await tx.refund.findMany({
        where: { paymentId: id, status: 'COMPLETED' },
      });
      const refundedTotal = existingRefunds.reduce(
        (sum, r) => sum + toDecimal(r.amount),
        0,
      );
      const refundableAmount = toDecimal(current.amount) - refundedTotal;

      if (toDecimal(dto.amount) > refundableAmount) {
        throw new BadRequestException(
          `Refund amount exceeds remaining refundable amount of ${refundableAmount}`,
        );
      }

      // Create refund in PENDING state (approval workflow).
      const refund = await tx.refund.create({
        data: {
          paymentId: id,
          amount: dto.amount,
          currency: current.currency,
          reason: dto.reason ?? null,
          status: 'PENDING',
        },
      });

      await this.recordFinancialEvent(tx, {
        type: 'REFUND_REQUESTED',
        amount: dto.amount,
        currency: current.currency,
        reference: current.reference,
        bookingId: current.bookingId,
        paymentId: current.id,
        refundId: refund.id,
        actorId,
        metadata: { reason: dto.reason },
      });

      await tx.auditLog.create({
        data: {
          userId: actorId,
          action: 'REFUND_REQUESTED',
          target: refund.id,
          details: { paymentId: id, amount: dto.amount },
        },
      });

      return refund;
    });
  }

  async approveRefund(id: string, actorId: string, user: AuthUser | null) {
    const isAdmin = isGlobalRole(user?.role ?? '');
    if (!isAdmin) {
      throw new ForbiddenException('Only authorized staff can approve refunds');
    }

    return await this.prisma.$transaction(async (tx) => {
      const refund = await tx.refund.findUnique({ where: { id } });
      if (!refund) throw new NotFoundException('Refund not found');
      if (refund.status !== 'PENDING') {
        throw new ConflictException('Refund is not in PENDING state');
      }

      // Row-level lock on the payment to prevent concurrent refund approvals.
      await tx.$queryRawUnsafe(
        'SELECT * FROM "Payment" WHERE id = $1 FOR UPDATE',
        refund.paymentId,
      );

      const payment = await tx.payment.findUnique({ where: { id: refund.paymentId } });
      if (!payment || payment.status !== 'PAID') {
        throw new BadRequestException('Payment is no longer eligible for refund');
      }

      // Re-verify cumulative refund cap under lock.
      const existingRefunds = await tx.refund.findMany({
        where: { paymentId: refund.paymentId, status: 'COMPLETED' },
      });
      const refundedTotal = existingRefunds.reduce(
        (sum, r) => sum + toDecimal(r.amount),
        0,
      );
      const refundableAmount = toDecimal(payment.amount) - refundedTotal;
      if (toDecimal(refund.amount) > refundableAmount) {
        throw new BadRequestException(
          `Refund amount exceeds remaining refundable amount of ${refundableAmount}`,
        );
      }

      const updated = await (tx as any).refund.update({
        where: { id },
        data: {
          status: 'APPROVED',
          approvedBy: actorId,
          approvedAt: new Date(),
        },
      });

      await this.recordFinancialEvent(tx, {
        type: 'REFUND_APPROVED',
        amount: refund.amount,
        currency: payment.currency,
        reference: payment.reference,
        bookingId: payment.bookingId,
        paymentId: payment.id,
        refundId: refund.id,
        actorId,
        metadata: { approvedBy: actorId },
      });

      await tx.auditLog.create({
        data: {
          userId: actorId,
          action: 'REFUND_APPROVED',
          target: refund.id,
          details: { paymentId: refund.paymentId, amount: refund.amount },
        },
      });

      return updated;
    });
  }

  async completeRefund(id: string, actorId: string, user: AuthUser | null) {
    const isAdmin = isGlobalRole(user?.role ?? '');
    if (!isAdmin) {
      throw new ForbiddenException('Only authorized staff can complete refunds');
    }

    return await this.prisma.$transaction(async (tx) => {
      const refund = await tx.refund.findUnique({ where: { id } });
      if (!refund) throw new NotFoundException('Refund not found');
      if (refund.status !== 'APPROVED') {
        throw new ConflictException('Refund is not in APPROVED state');
      }

      // Row-level lock on the payment.
      await tx.$queryRawUnsafe(
        'SELECT * FROM "Payment" WHERE id = $1 FOR UPDATE',
        refund.paymentId,
      );

      const payment = await tx.payment.findUnique({ where: { id: refund.paymentId } });
      if (!payment || payment.status !== 'PAID') {
        throw new BadRequestException('Payment is no longer eligible for refund');
      }

      // Re-verify cumulative refund cap under lock.
      const existingRefunds = await tx.refund.findMany({
        where: { paymentId: refund.paymentId, status: 'COMPLETED' },
      });
      const refundedTotal = existingRefunds.reduce(
        (sum, r) => sum + toDecimal(r.amount),
        0,
      );
      const refundableAmount = toDecimal(payment.amount) - refundedTotal;
      if (toDecimal(refund.amount) > refundableAmount) {
        throw new BadRequestException(
          `Refund amount exceeds remaining refundable amount of ${refundableAmount}`,
        );
      }

      const updated = await tx.refund.update({
        where: { id },
        data: {
          status: 'COMPLETED',
          processedAt: new Date(),
        },
      });

      // Update payment status based on cumulative refunds.
      const newRefunded = refundedTotal + toDecimal(refund.amount);
      const paymentStatus =
        newRefunded >= toDecimal(payment.amount) ? 'REFUNDED' : 'PARTIAL';
      await tx.payment.update({
        where: { id: payment.id },
        data: { status: paymentStatus },
      });

      // Update booking payment status.
      const booking = await tx.booking.findUnique({ where: { id: payment.bookingId } });
      if (booking) {
        const payments = await tx.payment.findMany({
          where: { bookingId: booking.id },
        });
        const paidTotal = payments.reduce(
          (sum, p) => sum + (p.status === 'PAID' ? toDecimal(p.amount) : 0),
          0,
        );
        const totalRefunded = payments.reduce((sum, p) => {
          const r = existingRefunds.find((x) => x.paymentId === p.id);
          const addl = p.id === payment.id ? toDecimal(refund.amount) : 0;
          return sum + (r ? toDecimal(r.amount) : 0) + addl;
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

      await this.recordFinancialEvent(tx, {
        type: 'REFUND_COMPLETED',
        amount: refund.amount,
        currency: payment.currency,
        reference: payment.reference,
        bookingId: payment.bookingId,
        paymentId: payment.id,
        refundId: refund.id,
        actorId,
        metadata: { processedAt: new Date() },
      });

      await tx.auditLog.create({
        data: {
          userId: actorId,
          action: 'REFUND_COMPLETED',
          target: refund.id,
          details: { paymentId: refund.paymentId, amount: refund.amount },
        },
      });

      return updated;
    });
  }

  async rejectRefund(id: string, actorId: string, user: AuthUser | null, reason?: string) {
    const isAdmin = isGlobalRole(user?.role ?? '');
    if (!isAdmin) {
      throw new ForbiddenException('Only authorized staff can reject refunds');
    }

    return await this.prisma.$transaction(async (tx) => {
      const refund = await tx.refund.findUnique({ where: { id } });
      if (!refund) throw new NotFoundException('Refund not found');
      if (refund.status !== 'PENDING') {
        throw new ConflictException('Refund is not in PENDING state');
      }

      const updated = await tx.refund.update({
        where: { id },
        data: { status: 'REJECTED', reason: reason ?? refund.reason },
      });

      await this.recordFinancialEvent(tx, {
        type: 'REFUND_REJECTED',
        amount: refund.amount,
        currency: 'INR',
        bookingId: refund.paymentId ? undefined : undefined,
        actorId,
        metadata: { reason, refundId: refund.id },
      });

      await tx.auditLog.create({
        data: {
          userId: actorId,
          action: 'REFUND_REJECTED',
          target: refund.id,
          details: { paymentId: refund.paymentId, amount: refund.amount, reason },
        },
      });

      return updated;
    });
  }

  async generateReceipt(
    bookingId: string,
    actorId: string,
    user: AuthUser | null,
    idempotencyKey?: string,
  ) {
    const booking = await this.prisma.booking.findUnique({ where: { id: bookingId } });
    if (!booking) throw new NotFoundException('Booking not found');

    const isOwner = user ? booking.customerId === user.sub : false;
    const isAdmin = isGlobalRole(user?.role ?? '');
    if (!isOwner && !isAdmin) {
      throw new ForbiddenException('Booking belongs to another customer');
    }

    // Idempotency: if a receipt with this key already exists, return it.
    if (idempotencyKey) {
      const existing = await (this.prisma as any).receipt.findFirst({
        where: { idempotencyKey },
      });
      if (existing) return existing;
    }

    const payment = await this.prisma.payment.findFirst({
      where: { bookingId, status: 'PAID' },
      orderBy: { paidAt: 'desc' } as any,
    });
    if (!payment) throw new BadRequestException('No paid payment for this booking');

    // Double-check existing receipt under transaction.
    return await this.prisma.$transaction(async (tx) => {
      const existing = await (tx as any).receipt.findFirst({ where: { bookingId } });
      if (existing) return existing;

      const receipt = await (tx as any).receipt.create({
        data: {
          receiptNumber: reference('RCPT'),
          bookingId,
          paymentId: payment.id,
          amount: payment.amount,
          currency: payment.currency,
          ...(idempotencyKey ? { idempotencyKey } : {}),
        },
      });

      await this.recordFinancialEvent(tx, {
        type: 'RECEIPT_GENERATED',
        amount: payment.amount,
        currency: payment.currency,
        reference: receipt.receiptNumber,
        bookingId,
        paymentId: payment.id,
        actorId,
        metadata: { receiptNumber: receipt.receiptNumber },
      });

      await tx.auditLog.create({
        data: {
          userId: actorId,
          action: 'RECEIPT_GENERATED',
          target: receipt.id,
          details: { bookingId, paymentId: payment.id, receiptNumber: receipt.receiptNumber },
        },
      });

      return receipt;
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
