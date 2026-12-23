import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsInt,
  Min,
  Max,
  IsBoolean,
} from 'class-validator';

export class CreateOperatingHoursDto {
  @ApiProperty({ example: 'LOC-01', description: 'Location id' })
  @IsString()
  @IsNotEmpty()
  locationId: string;

  @ApiPropertyOptional({ description: 'Facility id' })
  @IsOptional()
  @IsString()
  facilityId?: string;

  @ApiPropertyOptional({ description: 'Resource id' })
  @IsOptional()
  @IsString()
  resourceId?: string;

  @ApiProperty({ example: 1, description: '0=Sunday .. 6=Saturday' })
  @IsInt()
  @Min(0)
  @Max(6)
  dayOfWeek: number;

  @ApiProperty({ example: '06:00', description: 'HH:MM' })
  @IsString()
  @IsNotEmpty()
  openTime: string;

  @ApiProperty({ example: '22:00', description: 'HH:MM' })
  @IsString()
  @IsNotEmpty()
  closeTime: string;

  @ApiPropertyOptional({ default: false })
  @IsOptional()
  @IsBoolean()
  isClosed?: boolean;

  @ApiPropertyOptional({ example: '13:00', description: 'HH:MM' })
  @IsOptional()
  @IsString()
  breakStart?: string;

  @ApiPropertyOptional({ example: '14:00', description: 'HH:MM' })
  @IsOptional()
  @IsString()
  breakEnd?: string;
}

export class UpdateOperatingHoursDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  facilityId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  resourceId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(6)
  dayOfWeek?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  openTime?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  closeTime?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  isClosed?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  breakStart?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  breakEnd?: string;
}

export class OperatingHoursResponse {
  id: string;
  locationId?: string | null;
  facilityId?: string | null;
  resourceId?: string | null;
  dayOfWeek: number;
  openTime: string;
  closeTime: string;
  isClosed: boolean;
  breakStart?: string | null;
  breakEnd?: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export class OperatingHoursQueryDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  locationId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  facilityId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  resourceId?: string;

  @ApiPropertyOptional({ default: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number;

  @ApiPropertyOptional({ default: 10 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  limit?: number;
}
