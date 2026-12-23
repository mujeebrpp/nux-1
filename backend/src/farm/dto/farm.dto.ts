import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsInt,
  Min,
  IsDecimal,
  IsBoolean,
  IsUUID,
  IsArray,
  IsDateString,
} from 'class-validator';

export class CreateFarmZoneDto {
  @ApiProperty({ example: 'FZ-001' })
  @IsString()
  @IsNotEmpty()
  code: string;

  @ApiProperty({ example: 'Ginger Cultivation Zone' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ description: 'Location id' })
  @IsString()
  @IsNotEmpty()
  locationId: string;

  @ApiProperty({ example: 'ginger' })
  @IsString()
  @IsNotEmpty()
  category: string;

  @ApiPropertyOptional({ default: 50 })
  @IsOptional()
  @IsInt()
  @Min(1)
  capacity?: number;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class FarmZoneResponse {
  id: string;
  code: string;
  name: string;
  description?: string | null;
  locationId: string;
  category: string;
  capacity: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export class UpdateFarmZoneDto {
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
  @IsString()
  category?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsInt()
  @Min(1)
  capacity?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class CreateFarmExperienceDto {
  @ApiProperty({ example: 'FE-001' })
  @IsString()
  @IsNotEmpty()
  code: string;

  @ApiProperty({ example: 'Ginger Farm Tour' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ description: 'Location id' })
  @IsString()
  @IsNotEmpty()
  locationId: string;

  @ApiPropertyOptional({ description: 'Zone id' })
  @IsOptional()
  @IsString()
  zoneId?: string;

  @ApiPropertyOptional({ default: 60 })
  @IsOptional()
  @IsInt()
  @Min(1)
  durationMin?: number;

  @ApiPropertyOptional({ default: 20 })
  @IsOptional()
  @IsInt()
  @Min(1)
  maxParticipants?: number;

  @ApiProperty({ example: 250 })
  @IsDecimal()
  pricePerPerson: string;

  @ApiPropertyOptional({ default: 'INR' })
  @IsOptional()
  @IsString()
  currency?: string;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class FarmExperienceResponse {
  id: string;
  code: string;
  name: string;
  description?: string | null;
  locationId: string;
  zoneId?: string | null;
  durationMin: number;
  maxParticipants: number;
  pricePerPerson: string;
  currency: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export class CreateTrainingProgramDto {
  @ApiProperty({ example: 'TP-001' })
  @IsString()
  @IsNotEmpty()
  code: string;

  @ApiProperty({ example: 'Organic Farming Training' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ description: 'Location id' })
  @IsString()
  @IsNotEmpty()
  locationId: string;

  @ApiProperty({ example: 'organic_farming' })
  @IsString()
  @IsNotEmpty()
  category: string;

  @ApiPropertyOptional({ default: 120 })
  @IsOptional()
  @IsInt()
  @Min(1)
  durationMin?: number;

  @ApiPropertyOptional({ default: 15 })
  @IsOptional()
  @IsInt()
  @Min(1)
  maxParticipants?: number;

  @ApiProperty({ example: 500 })
  @IsDecimal()
  pricePerPerson: string;

  @ApiPropertyOptional({ default: 'INR' })
  @IsOptional()
  @IsString()
  currency?: string;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class TrainingProgramResponse {
  id: string;
  code: string;
  name: string;
  description?: string | null;
  locationId: string;
  category: string;
  durationMin: number;
  maxParticipants: number;
  pricePerPerson: string;
  currency: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export class CreateFarmVisitDto {
  @ApiProperty({ description: 'Location id' })
  @IsString()
  @IsNotEmpty()
  locationId: string;

  @ApiPropertyOptional({ description: 'Zone id' })
  @IsOptional()
  @IsString()
  zoneId?: string;

  @ApiPropertyOptional({ description: 'Experience id' })
  @IsOptional()
  @IsString()
  experienceId?: string;

  @ApiPropertyOptional({ description: 'Customer id' })
  @IsOptional()
  @IsUUID()
  customerId?: string;

  @ApiPropertyOptional({ description: 'Family id' })
  @IsOptional()
  @IsUUID()
  familyId?: string;

  @ApiProperty({ description: 'Visit date (YYYY-MM-DD)' })
  @IsDateString()
  visitDate: string;

  @ApiProperty({ description: 'Start time (ISO)' })
  @IsDateString()
  startTime: string;

  @ApiProperty({ description: 'End time (ISO)' })
  @IsDateString()
  endTime: string;

  @ApiPropertyOptional({ default: 1 })
  @IsOptional()
  @IsInt()
  @Min(1)
  participantCount?: number;
}

export class FarmVisitResponse {
  id: string;
  code: string;
  locationId: string;
  zoneId?: string | null;
  experienceId?: string | null;
  customerId?: string | null;
  familyId?: string | null;
  visitDate: Date;
  startTime: Date;
  endTime: Date;
  participantCount: number;
  status: string;
  totalAmount: string;
  currency: string;
  paymentStatus: string;
  createdAt: Date;
  updatedAt: Date;
}

export class UpdateFarmVisitDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  status?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  paymentStatus?: string;
}

export class CreateFarmTrainingSessionDto {
  @ApiProperty({ description: 'Program id' })
  @IsString()
  @IsNotEmpty()
  programId: string;

  @ApiPropertyOptional({ description: 'Experience id' })
  @IsOptional()
  @IsString()
  experienceId?: string;

  @ApiProperty({ description: 'Location id' })
  @IsString()
  @IsNotEmpty()
  locationId: string;

  @ApiProperty({ description: 'Start time (ISO)' })
  @IsDateString()
  startTime: string;

  @ApiProperty({ description: 'End time (ISO)' })
  @IsDateString()
  endTime: string;

  @ApiPropertyOptional({ default: 20 })
  @IsOptional()
  @IsInt()
  @Min(1)
  capacity?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDecimal()
  pricePerPerson?: string;
}

export class FarmTrainingSessionResponse {
  id: string;
  code: string;
  programId: string;
  experienceId?: string | null;
  locationId: string;
  startTime: Date;
  endTime: Date;
  capacity: number;
  bookedCount: number;
  status: string;
  pricePerPerson?: string | null;
  currency: string;
  createdAt: Date;
  updatedAt: Date;
}

export class MarkFarmTrainingAttendanceDto {
  @ApiProperty({ description: 'User id' })
  @IsUUID()
  userId: string;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  attended?: boolean;
}

export class FarmTrainingAttendeeResponse {
  id: string;
  sessionId: string;
  userId: string;
  attended: boolean;
  checkInTime?: Date | null;
  createdAt: Date;
}

export class FarmQueryDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  locationId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  zoneId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  category?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  status?: string;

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

export interface Paged<T> {
  data: T[];
  meta: { page: number; limit: number; total: number };
}
