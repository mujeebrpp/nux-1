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
  IsUUID,
  IsBoolean,
  IsDecimal,
} from 'class-validator';

export class CreateTrainerDto {
  @ApiProperty({ example: 'TR-001' })
  @IsString()
  @IsNotEmpty()
  code: string;

  @ApiProperty({ example: 'John Doe' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  email?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  phone?: string;

  @ApiPropertyOptional({ example: ['strength', 'cardio'] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  specializations?: string[];

  @ApiPropertyOptional({ example: 'ACE, NASM' })
  @IsOptional()
  @IsString()
  certifications?: string;

  @ApiProperty({ description: 'Location id' })
  @IsString()
  @IsNotEmpty()
  locationId: string;

  @ApiPropertyOptional({ example: '2024-01-15' })
  @IsOptional()
  @IsDateString()
  hireDate?: string;

  @ApiPropertyOptional({ example: 500 })
  @IsOptional()
  @IsDecimal()
  hourlyRate?: string;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class UpdateTrainerDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  email?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  phone?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class TrainerResponse {
  id: string;
  code: string;
  name: string;
  email?: string | null;
  phone?: string | null;
  specializations?: any;
  certifications?: string | null;
  locationId: string;
  userId?: string | null;
  hireDate?: Date | null;
  hourlyRate?: string | null;
  currency: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Public view of a coach. Contact details, hire date and pay rate are
 * internal, so they are left out of the public programme pages.
 */
export class PublicTrainerResponse {
  id: string;
  code: string;
  name: string;
  specializations?: any;
  certifications?: string | null;
  locationId: string;
  isActive: boolean;
}

export class CreateFitnessProgramDto {
  @ApiProperty({ example: 'FP-001' })
  @IsString()
  @IsNotEmpty()
  code: string;

  @ApiProperty({ example: 'Morning Strength' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ description: 'Trainer id' })
  @IsString()
  @IsNotEmpty()
  trainerId: string;

  @ApiProperty({ description: 'Location id' })
  @IsString()
  @IsNotEmpty()
  locationId: string;

  @ApiProperty({ example: 'strength' })
  @IsString()
  @IsNotEmpty()
  category: string;

  @ApiProperty({ example: 'beginner' })
  @IsString()
  @IsNotEmpty()
  level: string;

  @ApiProperty({ example: 60 })
  @IsInt()
  @Min(1)
  durationMin: number;

  @ApiPropertyOptional({ default: 10 })
  @IsOptional()
  @IsInt()
  @Min(1)
  maxParticipants?: number;

  @ApiProperty({ example: 500 })
  @IsDecimal()
  pricePerSession: string;

  @ApiPropertyOptional({ default: 'INR' })
  @IsOptional()
  @IsString()
  currency?: string;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class FitnessProgramResponse {
  id: string;
  code: string;
  name: string;
  description?: string | null;
  trainerId: string;
  locationId: string;
  category: string;
  level: string;
  durationMin: number;
  maxParticipants: number;
  pricePerSession: string;
  currency: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export class CreateWorkoutSessionDto {
  @ApiProperty({ description: 'Program id' })
  @IsString()
  @IsNotEmpty()
  programId: string;

  @ApiProperty({ description: 'Trainer id' })
  @IsString()
  @IsNotEmpty()
  trainerId: string;

  @ApiProperty({ description: 'Location id' })
  @IsString()
  @IsNotEmpty()
  locationId: string;

  @ApiPropertyOptional({ description: 'Slot id' })
  @IsOptional()
  @IsString()
  slotId?: string;

  @ApiProperty({ description: 'Start time (ISO)' })
  @IsDateString()
  startTime: string;

  @ApiProperty({ description: 'End time (ISO)' })
  @IsDateString()
  endTime: string;

  @ApiPropertyOptional({ default: 10 })
  @IsOptional()
  @IsInt()
  @Min(1)
  capacity?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDecimal()
  priceOverride?: string;
}

export class WorkoutSessionResponse {
  id: string;
  code: string;
  programId: string;
  trainerId: string;
  locationId: string;
  slotId?: string | null;
  bookingId?: string | null;
  startTime: Date;
  endTime: Date;
  capacity: number;
  bookedCount: number;
  status: string;
  priceOverride?: string | null;
  currency: string;
  createdAt: Date;
  updatedAt: Date;
}

export class MarkAttendanceDto {
  @ApiProperty({ description: 'User id' })
  @IsUUID()
  userId: string;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  attended?: boolean;
}

export class WorkoutSessionAttendeeResponse {
  id: string;
  sessionId: string;
  userId: string;
  attended: boolean;
  checkInTime?: Date | null;
  createdAt: Date;
}

export class CreateExerciseDto {
  @ApiProperty({ example: 'EX-001' })
  @IsString()
  @IsNotEmpty()
  code: string;

  @ApiProperty({ example: 'Push-ups' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ example: 'strength' })
  @IsString()
  @IsNotEmpty()
  category: string;

  @ApiPropertyOptional({ example: 'Mat' })
  @IsOptional()
  @IsString()
  equipment?: string;
}

export class ExerciseResponse {
  id: string;
  code: string;
  name: string;
  description?: string | null;
  category: string;
  equipment?: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export class CreateExerciseInstructionDto {
  @ApiProperty({ description: 'Exercise id' })
  @IsUUID()
  exerciseId: string;

  @ApiProperty({ example: 1 })
  @IsInt()
  @Min(1)
  stepNumber: number;

  @ApiProperty({ example: 'Get into plank position' })
  @IsString()
  @IsNotEmpty()
  instruction: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  imageUrl?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  videoUrl?: string;
}

export class ExerciseInstructionResponse {
  id: string;
  exerciseId: string;
  stepNumber: number;
  instruction: string;
  imageUrl?: string | null;
  videoUrl?: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export class FitQueryDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  locationId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  trainerId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  programId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  category?: string;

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
