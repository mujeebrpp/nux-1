import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateNotificationDto } from './dto/notification.dto';

export interface Paged<T> {
  data: T[];
  meta: { page: number; limit: number; total: number };
}

function paged(page: number, limit: number) {
  const p = Math.max(parseInt(String(page ?? '1'), 10), 1);
  const l = Math.min(Math.max(parseInt(String(limit ?? '10'), 10), 1), 100);
  return { page: p, limit: l, skip: (p - 1) * l };
}

@Injectable()
export class NotificationsService {
  constructor(private readonly prisma: PrismaService) {}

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
}
