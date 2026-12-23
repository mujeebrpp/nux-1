import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsDateString,
  IsInt,
  Min,
  IsUUID,
  IsArray,
  IsBoolean,
  IsDecimal,
} from 'class-validator';

export class CreateMembershipPlanDto {
  @ApiProperty({ example: 'ANNUAL-2026' })
  @IsString()
  @IsNotEmpty()
  code: string;

  @ApiProperty({ example: 'Annual Family Membership' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ example: 5000, description: 'Price in INR' })
  @IsDecimal()
  price: string;

  @ApiPropertyOptional({ default: 'INR' })
  @IsOptional()
  @IsString()
  currency?: string;

  @ApiProperty({ example: 12 })
  @IsInt()
  @Min(1)
  durationMonths: number;

  @ApiPropertyOptional({ example: { discount: 10, priorityBooking: true } })
  @IsOptional()
  benefits?: any;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class UpdateMembershipPlanDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDecimal()
  price?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  currency?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsInt()
  @Min(1)
  durationMonths?: number;

  @ApiPropertyOptional()
  @IsOptional()
  benefits?: any;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class MembershipPlanResponse {
  id: string;
  code: string;
  name: string;
  description?: string | null;
  price: string;
  currency: string;
  durationMonths: number;
  benefits?: any;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export class AssignMembershipDto {
  @ApiProperty({ description: 'User id' })
  @IsUUID()
  userId: string;

  @ApiProperty({ description: 'Membership plan id' })
  @IsUUID()
  planId: string;

  @ApiPropertyOptional({ description: 'Family id' })
  @IsOptional()
  @IsUUID()
  familyId?: string;

  @ApiProperty({ description: 'Start date (YYYY-MM-DD)' })
  @IsDateString()
  startDate: string;

  @ApiProperty({ description: 'End date (YYYY-MM-DD)' })
  @IsDateString()
  endDate: string;
}

export class MembershipResponse {
  id: string;
  planId: string;
  userId: string;
  familyId?: string | null;
  startDate: Date;
  endDate: Date;
  isActive: boolean;
  usageCount: number;
  createdAt: Date;
  updatedAt: Date;
}

export class RecordMembershipUsageDto {
  @ApiProperty({ description: 'Booking id' })
  @IsUUID()
  bookingId: string;

  @ApiPropertyOptional({ example: 'discount' })
  @IsOptional()
  @IsString()
  benefitType?: string;

  @ApiPropertyOptional({ description: 'Amount saved in INR' })
  @IsOptional()
  @IsDecimal()
  amountSaved?: string;
}

export class MembershipUsageResponse {
  id: string;
  membershipId: string;
  bookingId?: string | null;
  usedAt: Date;
  benefitType?: string | null;
  amountSaved?: string | null;
}

export class MembershipQueryDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  userId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  familyId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  planId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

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
