import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Prisma } from '@prisma/client';
import { Request } from 'express';

export interface AuditLogData {
  userId?: string;
  action: string;
  target?: string;
  details?: Record<string, unknown>;
  ipAddress?: string;
}

@Injectable()
export class AuditService {
  constructor(private readonly prisma: PrismaService) {}

  async log(data: AuditLogData): Promise<void> {
    await this.prisma.auditLog.create({
      data: {
        userId: data.userId,
        action: data.action,
        target: data.target,
        details: (data.details ?? undefined) as Prisma.InputJsonValue,
        ipAddress: data.ipAddress,
      },
    });
  }
}
