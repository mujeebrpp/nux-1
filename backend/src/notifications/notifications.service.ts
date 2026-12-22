import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateNotificationDto } from './dto/notification.dto';
import {
  CreateNotificationPreferenceDto,
  UpdateNotificationPreferenceDto,
  NotificationPreferenceResponse,
} from './dto/notification-preference.dto';
import {
  CreateNotificationDeliveryDto,
  NotificationDeliveryResponse,
} from './dto/notification-delivery.dto';
import {
  CreateOutboxEventDto,
  OutboxEventResponse,
  OutboxEventQueryDto,
} from './dto/outbox-event.dto';

export interface Paged<T> {
  data: T[];
  meta: { page: number; limit: number; total: number };
}

function paged(page: number, limit: number) {
  const p = Math.max(parseInt(String(page ?? '1'), 10), 1);
  const l = Math.min(Math.max(parseInt(String(limit ?? '10'), 10), 1), 100);
  return { page: p, limit: l, skip: (p - 1) * l };
}

const NP = (prisma: PrismaService) => (prisma as any).notificationPreference;
const ND = (prisma: PrismaService) => (prisma as any).notificationDelivery;
const OE = (prisma: PrismaService) => (prisma as any).outboxEvent;

@Injectable()
export class NotificationsService {
  constructor(private readonly prisma: PrismaService) {}

  // ---- Notifications ----

  async create(dto: CreateNotificationDto) {
    return this.prisma.notification.create({
      data: {
        userId: dto.userId ?? null,
        bookingId: dto.bookingId ?? null,
        type: dto.type,
        channel: dto.channel,
        recipient: dto.recipient ?? null,
        subject: dto.subject ?? null,
        content: dto.content,
        status: dto.status ?? 'PENDING',
      },
    });
  }

  async list(page = 1, limit = 10, userId?: string): Promise<Paged<any>> {
    const { skip, page: p, limit: l } = paged(page, limit);
    const where: any = {};
    if (userId) where.userId = userId;
    const [data, total] = await this.prisma.$transaction([
      this.prisma.notification.findMany({ where, skip, take: l, orderBy: { createdAt: 'desc' } as any }),
      this.prisma.notification.count({ where }),
    ]);
    return { data, meta: { page: p, limit: l, total } };
  }

  async markSent(id: string) {
    const n = await this.prisma.notification.findUnique({ where: { id } });
    if (!n) throw new NotFoundException('Notification not found');
    return this.prisma.notification.update({ where: { id }, data: { status: 'SENT', sentAt: new Date() } });
  }

  // ---- Notification Preferences ----

  async getPreference(userId: string): Promise<NotificationPreferenceResponse> {
    let pref = await NP(this.prisma).findUnique({ where: { userId } });
    if (!pref) {
      pref = await NP(this.prisma).create({ data: { userId } });
    }
    return pref;
  }

  async updatePreference(userId: string, dto: UpdateNotificationPreferenceDto): Promise<NotificationPreferenceResponse> {
    await this.getPreference(userId);
    return NP(this.prisma).update({
      where: { userId },
      data: {
        ...(dto.email !== undefined && { email: dto.email }),
        ...(dto.sms !== undefined && { sms: dto.sms }),
        ...(dto.whatsapp !== undefined && { whatsapp: dto.whatsapp }),
        ...(dto.inApp !== undefined && { inApp: dto.inApp }),
        ...(dto.bookingCreated !== undefined && { bookingCreated: dto.bookingCreated }),
        ...(dto.holdExpiring !== undefined && { holdExpiring: dto.holdExpiring }),
        ...(dto.bookingConfirmed !== undefined && { bookingConfirmed: dto.bookingConfirmed }),
        ...(dto.paymentRecorded !== undefined && { paymentRecorded: dto.paymentRecorded }),
        ...(dto.paymentVerified !== undefined && { paymentVerified: dto.paymentVerified }),
        ...(dto.receiptGenerated !== undefined && { receiptGenerated: dto.receiptGenerated }),
        ...(dto.bookingCancelled !== undefined && { bookingCancelled: dto.bookingCancelled }),
        ...(dto.bookingRescheduled !== undefined && { bookingRescheduled: dto.bookingRescheduled }),
        ...(dto.maintenanceClosure !== undefined && { maintenanceClosure: dto.maintenanceClosure }),
        ...(dto.reminder !== undefined && { reminder: dto.reminder }),
        ...(dto.checkIn !== undefined && { checkIn: dto.checkIn }),
        ...(dto.membershipExpiry !== undefined && { membershipExpiry: dto.membershipExpiry }),
        ...(dto.orderConfirmation !== undefined && { orderConfirmation: dto.orderConfirmation }),
        ...(dto.orderStatus !== undefined && { orderStatus: dto.orderStatus }),
      },
    });
  }

  // ---- Notification Deliveries ----

  async createDelivery(dto: CreateNotificationDeliveryDto): Promise<NotificationDeliveryResponse> {
    return ND(this.prisma).create({
      data: {
        notificationId: dto.notificationId,
        userId: dto.userId ?? null,
        channel: dto.channel,
        recipient: dto.recipient,
        status: dto.status ?? 'PENDING',
        providerRef: dto.providerRef ?? null,
        errorMessage: dto.errorMessage ?? null,
        sentAt: dto.sentAt ?? null,
      },
    });
  }

  async listDeliveries(page = 1, limit = 10, notificationId?: string, channel?: string, status?: string): Promise<Paged<any>> {
    const { skip, page: p, limit: l } = paged(page, limit);
    const where: any = {};
    if (notificationId) where.notificationId = notificationId;
    if (channel) where.channel = channel;
    if (status) where.status = status;
    const [data, total] = await this.prisma.$transaction([
      ND(this.prisma).findMany({ where, skip, take: l, orderBy: { createdAt: 'desc' } as any }),
      ND(this.prisma).count({ where }),
    ]);
    return { data, meta: { page: p, limit: l, total } };
  }

  async markDeliverySent(id: string, providerRef?: string) {
    const d = await ND(this.prisma).findUnique({ where: { id } });
    if (!d) throw new NotFoundException('Notification delivery not found');
    return ND(this.prisma).update({
      where: { id },
      data: { status: 'SENT', providerRef: providerRef ?? d.providerRef, sentAt: new Date() },
    });
  }

  async markDeliveryFailed(id: string, errorMessage: string) {
    const d = await ND(this.prisma).findUnique({ where: { id } });
    if (!d) throw new NotFoundException('Notification delivery not found');
    return ND(this.prisma).update({
      where: { id },
      data: { status: 'FAILED', errorMessage },
    });
  }

  // ---- Outbox Events ----

  async createOutboxEvent(dto: CreateOutboxEventDto): Promise<OutboxEventResponse> {
    return OE(this.prisma).create({
      data: {
        aggregateType: dto.aggregateType,
        aggregateId: dto.aggregateId,
        eventType: dto.eventType,
        payload: dto.payload,
        status: dto.status ?? 'PENDING',
      },
    });
  }

  async listOutboxEvents(query: OutboxEventQueryDto): Promise<Paged<any>> {
    const { skip, page: p, limit: l } = paged(query.page ?? 1, query.limit ?? 10);
    const where: any = {};
    if (query.aggregateType) where.aggregateType = query.aggregateType;
    if (query.aggregateId) where.aggregateId = query.aggregateId;
    if (query.eventType) where.eventType = query.eventType;
    if (query.status) where.status = query.status;
    const [data, total] = await this.prisma.$transaction([
      OE(this.prisma).findMany({ where, skip, take: l, orderBy: { createdAt: 'desc' } as any }),
      OE(this.prisma).count({ where }),
    ]);
    return { data, meta: { page: p, limit: l, total } };
  }

  async markOutboxPublished(id: string) {
    const e = await OE(this.prisma).findUnique({ where: { id } });
    if (!e) throw new NotFoundException('Outbox event not found');
    return OE(this.prisma).update({
      where: { id },
      data: { status: 'PUBLISHED', publishedAt: new Date() },
    });
  }

  async markOutboxFailed(id: string, errorMessage: string) {
    const e = await OE(this.prisma).findUnique({ where: { id } });
    if (!e) throw new NotFoundException('Outbox event not found');
    return OE(this.prisma).update({
      where: { id },
      data: { status: 'FAILED', errorMessage },
    });
  }
}
