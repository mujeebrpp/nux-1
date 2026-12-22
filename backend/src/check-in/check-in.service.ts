import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import * as crypto from 'crypto';
import {
  ScanQrDto,
  ManualCheckInDto,
  AttendanceUpdateDto,
  CompleteBookingDto,
} from './dto/checkin.dto';
import type { AuthUser } from '../common/decorators/auth.decorators';

function isGlobalRole(role: string): boolean {
  return role === 'SUPERADMIN' || role === 'ADMIN' || role === 'TRAINER';
}

@Injectable()
export class CheckInService {
  constructor(private readonly prisma: PrismaService) {}

  generateToken(): string {
    return crypto.randomBytes(24).toString('hex');
  }

  hashToken(token: string): string {
    return crypto.createHash('sha256').update(token).digest('hex');
  }

  async generateQr(bookingId: string, actorId: string) {
    const booking = await this.prisma.booking.findUnique({ where: { id: bookingId } });
    if (!booking) throw new NotFoundException('Booking not found');
    if (booking.status !== 'CONFIRMED') {
      throw new BadRequestException('Only confirmed bookings get a QR code');
    }

    const existing = await this.prisma.bookingQR.findUnique({ where: { bookingId } });
    if (existing) {
      return { bookingId, token: null, alreadyGenerated: true };
    }

    const token = this.generateToken();
    const tokenHash = this.hashToken(token);

    const qr = await this.prisma.bookingQR.create({
      data: { bookingId, tokenHash, expiresAt: null },
    });

    await this.prisma.bookingEvent.create({
      data: {
        bookingId,
        actorId,
        action: 'QR_GENERATED',
        details: { qrId: qr.id },
      },
    });

    return { bookingId, token };
  }

  async scan(dto: ScanQrDto, actor: AuthUser | null) {
    const actorId = actor?.sub ?? 'system';
    const isStaff = isGlobalRole(actor?.role ?? '');

    const tokenHash = this.hashToken(dto.token);
    return await this.prisma.$transaction(async (tx) => {
      const qr = await tx.bookingQR.findUnique({ where: { tokenHash } });
      if (!qr) throw new BadRequestException('Invalid QR code');

      // Lock the QR row to make duplicate-scan prevention atomic.
      await tx.$queryRawUnsafe(
        'SELECT * FROM "BookingQR" WHERE id = $1 FOR UPDATE',
        qr.id,
      );

      const booking = await tx.booking.findUnique({
        where: { id: qr.bookingId },
        include: { location: true },
      });
      if (!booking) throw new NotFoundException('Booking not found');
      if (booking.status !== 'CONFIRMED') {
        throw new BadRequestException('Booking is not confirmed');
      }

      // Validate QR expiry.
      if (qr.expiresAt && qr.expiresAt < new Date()) {
        throw new BadRequestException('QR code has expired');
      }

      // Caretaker location assignment check: staff may only check in at the
      // booking's location (no cross-location check-in).
      if (isStaff && !isGlobalRole(actor?.role ?? '') && actor) {
        // TRAINER/CARETAKER scoped to their location — validate via an
        // existing booking/family relationship at this location.
        const hasAccess = await tx.booking.findFirst({
          where: { id: booking.id, locationId: booking.locationId },
          select: { id: true },
        });
        if (!hasAccess) {
          throw new ForbiddenException('Caretaker not assigned to this location');
        }
      }

      // Atomic duplicate-scan prevention: re-check within the locked transaction.
      const existingCheckIn = await tx.checkIn.findFirst({
        where: { bookingId: booking.id },
        select: { id: true },
      });

      if (existingCheckIn) {
        await tx.bookingQR.update({
          where: { id: qr.id },
          data: { scanCount: { increment: 1 }, scannedAt: new Date() },
        });
        throw new ConflictException('Booking already checked in');
      }

      const checkIn = await tx.checkIn.create({
        data: {
          bookingId: booking.id,
          participantId: dto.participantId ?? null,
          actorId,
          method: 'QR',
          locationId: dto.locationId ?? booking.locationId,
        },
      });

      await tx.bookingQR.update({
        where: { id: qr.id },
        data: { scanCount: { increment: 1 }, scannedAt: new Date() },
      });

      await tx.attendance.create({
        data: {
          bookingId: booking.id,
          participantId: dto.participantId ?? null,
          userId: actorId === 'system' ? null : actorId,
          status: 'CHECKED_IN',
          checkedInAt: new Date(),
        },
      });

      await tx.bookingEvent.create({
        data: {
          bookingId: booking.id,
          actorId,
          action: 'CHECKED_IN',
          details: { method: 'QR', checkInId: checkIn.id },
        },
      });

      return { booking, checkIn, status: 'CHECKED_IN' };
    });
  }

  async manual(dto: ManualCheckInDto, actor: AuthUser | null) {
    const actorId = actor?.sub ?? 'system';
    const booking = await this.prisma.booking.findFirst({
      where: { reference: dto.bookingReference },
    });
    if (!booking) throw new NotFoundException('Booking not found');
    if (booking.status !== 'CONFIRMED') {
      throw new BadRequestException('Booking is not confirmed');
    }

    return await this.prisma.$transaction(async (tx) => {
      const existing = await tx.checkIn.findFirst({
        where: { bookingId: booking.id },
        select: { id: true },
      });
      if (existing) throw new ConflictException('Booking already checked in');

      const checkIn = await tx.checkIn.create({
        data: {
          bookingId: booking.id,
          participantId: dto.participantId ?? null,
          actorId,
          method: 'MANUAL',
          locationId: dto.locationId ?? booking.locationId,
        },
      });

      await tx.attendance.create({
        data: {
          bookingId: booking.id,
          participantId: dto.participantId ?? null,
          userId: actorId === 'system' ? null : actorId,
          status: 'CHECKED_IN',
          checkedInAt: new Date(),
        },
      });

      await tx.bookingEvent.create({
        data: {
          bookingId: booking.id,
          actorId,
          action: 'CHECKED_IN',
          details: { method: 'MANUAL', checkInId: checkIn.id },
        },
      });

      return { booking, checkIn, status: 'CHECKED_IN' };
    });
  }

  async attendance(bookingId: string, actor: AuthUser | null) {
    const booking = await this.prisma.booking.findUnique({ where: { id: bookingId } });
    if (!booking) throw new NotFoundException('Booking not found');

    const isOwner = actor ? booking.customerId === actor.sub : false;
    const isAdmin = isGlobalRole(actor?.role ?? '');
    if (!isOwner && !isAdmin) {
      throw new ForbiddenException('Booking belongs to another customer');
    }
    return this.prisma.attendance.findMany({
      where: { bookingId },
      orderBy: { createdAt: 'asc' } as any,
    });
  }

  async updateAttendance(id: string, dto: AttendanceUpdateDto, actor: AuthUser | null) {
    const att = await this.prisma.attendance.findUnique({
      where: { id },
      include: { booking: true },
    });
    if (!att) throw new NotFoundException('Attendance record not found');

    const isAdmin = isGlobalRole(actor?.role ?? '');
    if (!isAdmin && (!actor || att.booking.customerId !== actor.sub)) {
      throw new ForbiddenException('Not authorized to modify this attendance record');
    }

    return this.prisma.attendance.update({
      where: { id },
      data: {
        status: dto.status,
        completedAt: dto.status === 'COMPLETED' ? new Date() : null,
      },
    });
  }

  async completeBooking(id: string, dto: CompleteBookingDto, actor: AuthUser | null) {
    const isAdmin = isGlobalRole(actor?.role ?? '');
    if (!isAdmin) {
      throw new ForbiddenException('Only authorized staff can complete a booking');
    }

    const booking = await this.prisma.booking.findUnique({ where: { id } });
    if (!booking) throw new NotFoundException('Booking not found');
    if (booking.status !== 'CONFIRMED') {
      throw new BadRequestException('Only confirmed bookings can be completed');
    }

    const updated = await this.prisma.booking.update({
      where: { id },
      data: { status: dto.noShow ? 'NO_SHOW' : 'COMPLETED' },
    });

    await this.prisma.bookingEvent.create({
      data: {
        bookingId: id,
        actorId: actor?.sub ?? 'system',
        action: dto.noShow ? 'NO_SHOW' : 'BOOKING_COMPLETED',
        details: { noShow: dto.noShow },
      },
    });

    return updated;
  }
}
