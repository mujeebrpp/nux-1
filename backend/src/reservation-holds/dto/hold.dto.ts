import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsInt,
  Min,
  IsDateString,
  IsArray,
} from 'class-validator';

export class CreateReservationHoldDto {
  @ApiProperty({ description: 'Location id' })
  @IsString()
  @IsNotEmpty()
  locationId: string;

  @ApiProperty({ description: 'Slot id' })
  @IsString()
  @IsNotEmpty()
  slotId: string;

  @ApiProperty({ default: 1 })
  @IsOptional()
  @IsInt()
  @Min(1)
  participantCount?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  resourceIds?: string[];

  @ApiPropertyOptional({ description: 'ISO expiry timestamp' })
  @IsOptional()
  @IsDateString()
  expiresAt?: string;
}

export class ConfirmHoldDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  bookingReference?: string;
}

export class ReleaseHoldDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  reason?: string;
}
