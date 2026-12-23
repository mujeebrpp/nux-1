import { Type } from 'class-transformer';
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

export class AvailabilityQueryDto {
  @ApiProperty({ description: 'Location id' })
  @IsString()
  @IsNotEmpty()
  locationId: string;

  @ApiProperty({ description: 'Date (YYYY-MM-DD)' })
  @IsDateString()
  date: string;

  @ApiPropertyOptional({ default: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  participants?: number;

  @ApiPropertyOptional({ example: 'INDIVIDUAL' })
  @IsOptional()
  @IsString()
  category?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  resourceId?: string;
}

export class AvailabilityValidateDto {
  @ApiProperty({ description: 'Slot id' })
  @IsString()
  @IsNotEmpty()
  slotId: string;

  @ApiPropertyOptional({ default: 1 })
  @IsOptional()
  @IsInt()
  @Min(1)
  participants?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  resourceIds?: string[];
}

export class AvailabilitySlot {
  slotId: string;
  date: string;
  startTime: string;
  endTime: string;
  status: 'available' | 'limited' | 'full' | 'unavailable';
  remainingCapacity: number;
  maxParticipants: number;
  availableResources: any[];
  restrictions: string[];
  reason?: string;
}
