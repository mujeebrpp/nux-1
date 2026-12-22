import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsOptional, IsEnum } from 'class-validator';

export class CreateNotificationDto {
  @ApiPropertyOptional({ description: 'User id' })
  @IsOptional()
  @IsString()
  userId?: string;

  @ApiPropertyOptional({ description: 'Booking id' })
  @IsOptional()
  @IsString()
  bookingId?: string;

  @ApiProperty({ example: 'BOOKING_CONFIRMED' })
  @IsString()
  @IsNotEmpty()
  type: string;

  @ApiProperty({ example: 'EMAIL' })
  @IsString()
  @IsNotEmpty()
  channel: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  recipient?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  subject?: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  content: string;

  @ApiPropertyOptional({ default: 'PENDING' })
  @IsOptional()
  @IsString()
  status?: string;
}
