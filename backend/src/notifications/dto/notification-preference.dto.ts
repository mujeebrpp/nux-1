import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsBoolean,
  IsUUID,
} from 'class-validator';

export class CreateNotificationPreferenceDto {
  @ApiProperty({ description: 'User id' })
  @IsUUID()
  userId: string;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  email?: boolean;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  sms?: boolean;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  whatsapp?: boolean;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  inApp?: boolean;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  bookingCreated?: boolean;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  holdExpiring?: boolean;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  bookingConfirmed?: boolean;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  paymentRecorded?: boolean;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  paymentVerified?: boolean;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  receiptGenerated?: boolean;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  bookingCancelled?: boolean;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  bookingRescheduled?: boolean;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  maintenanceClosure?: boolean;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  reminder?: boolean;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  checkIn?: boolean;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  membershipExpiry?: boolean;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  orderConfirmation?: boolean;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  orderStatus?: boolean;
}

export class UpdateNotificationPreferenceDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  email?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  sms?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  whatsapp?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  inApp?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  bookingCreated?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  holdExpiring?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  bookingConfirmed?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  paymentRecorded?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  paymentVerified?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  receiptGenerated?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  bookingCancelled?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  bookingRescheduled?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  maintenanceClosure?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  reminder?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  checkIn?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  membershipExpiry?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  orderConfirmation?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  orderStatus?: boolean;
}

export class NotificationPreferenceResponse {
  id: string;
  userId: string;
  email: boolean;
  sms: boolean;
  whatsapp: boolean;
  inApp: boolean;
  bookingCreated: boolean;
  holdExpiring: boolean;
  bookingConfirmed: boolean;
  paymentRecorded: boolean;
  paymentVerified: boolean;
  receiptGenerated: boolean;
  bookingCancelled: boolean;
  bookingRescheduled: boolean;
  maintenanceClosure: boolean;
  reminder: boolean;
  checkIn: boolean;
  membershipExpiry: boolean;
  orderConfirmation: boolean;
  orderStatus: boolean;
  createdAt: Date;
  updatedAt: Date;
}
