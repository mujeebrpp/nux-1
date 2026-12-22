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

export interface Paged<T> {
  data: T[];
  meta: { page: number; limit: number; total: number };
}

function paged(page: number, limit: number) {
  const p = Math.max(parseInt(String(page ?? '1'), 10), 1);
  const l = Math.min(Math.max(parseInt(String(limit ?? '10'), 10), 1), 100);
  return { page: p, limit: l, skip: (p - 1) * l };
}

function reference(prefix: string): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 10).toUpperCase()}`;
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

  async listPayments(query: PaymentQueryDto): Promise<Paged<any>> {
    const { skip, page: p, limit: l } = paged(query.page ?? 1, query.limit ?? 10);
    const where: any = {};
    if (query.bookingId) where.bookingId = query.bookingId;
    if (query.customerId) where.customerId = query.customerId;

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

  async getPayment(id: string) {
    const payment = await this.prisma.payment.findUnique({
      where: { id },
      include: { booking: true, receipt: true, refunds: true },
    });
    if (!payment) throw new NotFoundException('Payment not found');
    return payment;
  }

  async verifyPayment(id: string, dto: VerifyPaymentDto, actorId: string) {
    const payment = await this.prisma.payment.findUnique({ where: { id } });
    if (!payment) throw new NotFoundException('Payment not found');
    if (payment.status === 'PAID') {
      throw new ConflictException('Payment already verified');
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

  async refundPayment(id: string, dto: RefundPaymentDto, actorId: string) {
    const payment = await this.prisma.payment.findUnique({ where: { id } });
    if (!payment) throw new NotFoundException('Payment not found');
    if (payment.status !== 'PAID') {
      throw new BadRequestException('Only paid payments can be refunded');
    }
    if (Number(dto.amount) > Number(payment.amount)) {
      throw new BadRequestException('Refund amount exceeds payment amount');
    }

    return await this.prisma.$transaction(async (tx) => {
      const refund = await tx.refund.create({
        data: {
          paymentId: id,
          amount: dto.amount,
          currency: payment.currency,
          reason: dto.reason ?? null,
          status: 'COMPLETED',
          processedAt: new Date(),
        },
      });

      await tx.payment.update({
        where: { id },
        data: { status: 'REFUNDED' },
      });

      await tx.booking.update({
        where: { id: payment.bookingId },
        data: { paymentStatus: 'PARTIAL' },
      });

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

  async generateReceipt(bookingId: string, actorId: string) {
    const booking = await this.prisma.booking.findUnique({ where: { id: bookingId } });
    if (!booking) throw new NotFoundException('Booking not found');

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

  async getReceipts(bookingId: string) {
    const booking = await this.prisma.booking.findUnique({ where: { id: bookingId } });
    if (!booking) throw new NotFoundException('Booking not found');
    return this.prisma.receipt.findMany({
      where: { bookingId },
      orderBy: { issuedAt: 'desc' } as any,
      include: { payment: true },
    });
  }
}
