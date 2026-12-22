import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsEnum,
  IsBoolean,
} from 'class-validator';
import { CheckInMethod, AttendanceStatus } from '@prisma/client';

export class ScanQrDto {
  @ApiProperty({ description: 'QR token (opaque)' })
  @IsString()
  @IsNotEmpty()
  token: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  actorId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  locationId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  participantId?: string;
}

export class ManualCheckInDto {
  @ApiProperty({ description: 'Booking reference' })
  @IsString()
  @IsNotEmpty()
  bookingReference: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  participantId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  actorId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  locationId?: string;
}

export class AttendanceUpdateDto {
  @ApiProperty({ enum: AttendanceStatus, example: 'CHECKED_IN' })
  @IsEnum(AttendanceStatus)
  status: AttendanceStatus;
}

export class CompleteBookingDto {
  @ApiPropertyOptional({ default: false })
  @IsOptional()
  @IsBoolean()
  noShow?: boolean;
}
