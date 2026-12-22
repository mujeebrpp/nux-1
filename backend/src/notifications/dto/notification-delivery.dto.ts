import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsBoolean,
  IsUUID,
} from 'class-validator';

export class CreateNotificationDeliveryDto {
  @ApiProperty({ description: 'Notification id' })
  @IsUUID()
  notificationId: string;

  @ApiPropertyOptional({ description: 'User id' })
  @IsOptional()
  @IsUUID()
  userId?: string;

  @ApiProperty({ example: 'EMAIL' })
  @IsString()
  @IsNotEmpty()
  channel: string;

  @ApiProperty({ example: 'user@example.com' })
  @IsString()
  @IsNotEmpty()
  recipient: string;

  @ApiPropertyOptional({ default: 'PENDING' })
  @IsOptional()
  @IsString()
  status?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  providerRef?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  errorMessage?: string;

  @ApiPropertyOptional()
  @IsOptional()
  sentAt?: Date;
}

export class NotificationDeliveryResponse {
  id: string;
  notificationId: string;
  userId?: string | null;
  channel: string;
  recipient: string;
  status: string;
  providerRef?: string | null;
  errorMessage?: string | null;
  sentAt?: Date | null;
  createdAt: Date;
}
