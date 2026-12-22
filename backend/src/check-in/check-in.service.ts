import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import * as crypto from 'crypto';
import {
  ScanQrDto,
  ManualCheckInDto,
  AttendanceUpdateDto,
  CompleteBookingDto,
} from './dto/checkin.dto';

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

  async scan(dto: ScanQrDto) {
    const tokenHash = this.hashToken(dto.token);
    const qr = await this.prisma.bookingQR.findUnique({ where: { tokenHash } });
    if (!qr) throw new BadRequestException('Invalid QR code');

    const booking = await this.prisma.booking.findUnique({
      where: { id: qr.bookingId },
      include: { location: true },
    });
    if (!booking) throw new NotFoundException('Booking not found');
    if (booking.status !== 'CONFIRMED') {
      throw new BadRequestException('Booking is not confirmed');
    }

    // Duplicate scan prevention: allow first scan, reject subsequent ones for the same booking
    const existingCheckIn = await this.prisma.checkIn.findFirst({
      where: { bookingId: booking.id },
      orderBy: { scannedAt: 'asc' } as any,
    });

    if (existingCheckIn) {
      await this.prisma.bookingQR.update({
        where: { id: qr.id },
        data: { scanCount: { increment: 1 }, scannedAt: new Date() },
      });
      throw new ConflictException('Booking already checked in');
    }

    const checkIn = await this.prisma.checkIn.create({
      data: {
        bookingId: booking.id,
        participantId: null,
        actorId: dto.actorId ?? null,
        method: 'QR',
        locationId: dto.locationId ?? booking.locationId,
      },
    });

    await this.prisma.bookingQR.update({
      where: { id: qr.id },
      data: { scanCount: { increment: 1 }, scannedAt: new Date() },
    });

    await this.prisma.attendance.create({
      data: {
        bookingId: booking.id,
        participantId: null,
        userId: dto.actorId ?? null,
        status: 'CHECKED_IN',
        checkedInAt: new Date(),
      },
    });

    await this.prisma.bookingEvent.create({
      data: {
        bookingId: booking.id,
        actorId: dto.actorId ?? null,
        action: 'CHECKED_IN',
        details: { method: 'QR', checkInId: checkIn.id },
      },
    });

    return { booking, checkIn, status: 'CHECKED_IN' };
  }

  async manual(dto: ManualCheckInDto) {
    const booking = await this.prisma.booking.findFirst({
      where: { reference: dto.bookingReference },
    });
    if (!booking) throw new NotFoundException('Booking not found');
    if (booking.status !== 'CONFIRMED') {
      throw new BadRequestException('Booking is not confirmed');
    }

    const existing = await this.prisma.checkIn.findFirst({
      where: { bookingId: booking.id },
    });
    if (existing) throw new ConflictException('Booking already checked in');

    const checkIn = await this.prisma.checkIn.create({
      data: {
        bookingId: booking.id,
        participantId: null,
        actorId: dto.actorId ?? null,
        method: 'MANUAL',
        locationId: dto.locationId ?? booking.locationId,
      },
    });

    await this.prisma.attendance.create({
      data: {
        bookingId: booking.id,
        participantId: dto.participantId ?? null,
        userId: dto.actorId ?? null,
        status: 'CHECKED_IN',
        checkedInAt: new Date(),
      },
    });

    await this.prisma.bookingEvent.create({
      data: {
        bookingId: booking.id,
        actorId: dto.actorId ?? null,
        action: 'CHECKED_IN',
        details: { method: 'MANUAL', checkInId: checkIn.id },
      },
    });

    return { booking, checkIn, status: 'CHECKED_IN' };
  }

  async attendance(bookingId: string) {
    const booking = await this.prisma.booking.findUnique({ where: { id: bookingId } });
    if (!booking) throw new NotFoundException('Booking not found');
    return this.prisma.attendance.findMany({
      where: { bookingId },
      orderBy: { createdAt: 'asc' } as any,
    });
  }

  async updateAttendance(id: string, dto: AttendanceUpdateDto, actorId: string) {
    const att = await this.prisma.attendance.findUnique({ where: { id } });
    if (!att) throw new NotFoundException('Attendance record not found');
    return this.prisma.attendance.update({
      where: { id },
      data: { status: dto.status, completedAt: dto.status === 'COMPLETED' ? new Date() : null },
    });
  }

  async completeBooking(id: string, dto: CompleteBookingDto, actorId: string) {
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
        actorId,
        action: dto.noShow ? 'NO_SHOW' : 'BOOKING_COMPLETED',
        details: { noShow: dto.noShow },
      },
    });

    return updated;
  }
}
