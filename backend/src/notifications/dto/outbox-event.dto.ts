import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsUUID,
} from 'class-validator';

export class CreateOutboxEventDto {
  @ApiProperty({ example: 'BOOKING' })
  @IsString()
  @IsNotEmpty()
  aggregateType: string;

  @ApiProperty({ example: 'booking-uuid' })
  @IsString()
  @IsNotEmpty()
  aggregateId: string;

  @ApiProperty({ example: 'BOOKING_CREATED' })
  @IsString()
  @IsNotEmpty()
  eventType: string;

  @ApiProperty()
  payload: any;

  @ApiPropertyOptional({ default: 'PENDING' })
  @IsOptional()
  @IsString()
  status?: string;
}

export class OutboxEventResponse {
  id: string;
  aggregateType: string;
  aggregateId: string;
  eventType: string;
  payload: any;
  status: string;
  publishedAt?: Date | null;
  errorMessage?: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export class OutboxEventQueryDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  aggregateType?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  aggregateId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  eventType?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  status?: string;

  @ApiPropertyOptional({ default: 1 })
  @IsOptional()
  @IsNumber()
  @Min(1)
  page?: number;

  @ApiPropertyOptional({ default: 10 })
  @IsOptional()
  @IsNumber()
  @Min(1)
  limit?: number;
}

import { IsNumber, Min } from 'class-validator';
