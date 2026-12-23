import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsBoolean,
  IsUUID,
  IsNumber,
  Min,
  IsInt,
} from 'class-validator';

export class CreateSystemSettingDto {
  @ApiProperty({ example: 'booking.advanceDays' })
  @IsString()
  @IsNotEmpty()
  key: string;

  @ApiProperty({ example: '30' })
  @IsString()
  @IsNotEmpty()
  value: string;

  @ApiPropertyOptional({ example: 'Maximum advance booking days' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ example: 'booking' })
  @IsString()
  @IsNotEmpty()
  category: string;

  @ApiPropertyOptional({ default: false })
  @IsOptional()
  @IsBoolean()
  isPublic?: boolean;
}

export class UpdateSystemSettingDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  value?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  category?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  isPublic?: boolean;
}

export class SystemSettingResponse {
  id: string;
  key: string;
  value: string;
  description?: string | null;
  category: string;
  isPublic: boolean;
  updatedBy?: string | null;
  updatedAt: Date;
  createdAt: Date;
}

export class SystemSettingQueryDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  category?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  isPublic?: boolean;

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

export interface Paged<T> {
  data: T[];
  meta: { page: number; limit: number; total: number };
}
