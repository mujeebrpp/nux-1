import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsArray,
  IsUUID,
  IsInt,
  Min,
} from 'class-validator';

export class CreateResourceGroupDto {
  @ApiProperty({ example: 'RG-FIT-01' })
  @IsString()
  @IsNotEmpty()
  code: string;

  @ApiProperty({ example: 'Fit Centre Resources' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ description: 'Location id' })
  @IsString()
  @IsNotEmpty()
  locationId: string;

  @ApiPropertyOptional({ type: [String], example: ['res-uuid-1', 'res-uuid-2'] })
  @IsOptional()
  @IsArray()
  @IsUUID('4', { each: true })
  resourceIds?: string[];
}

export class UpdateResourceGroupDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  locationId?: string;
}

export class AddGroupResourceDto {
  @ApiProperty({ example: 'res-uuid', format: 'uuid' })
  @IsUUID()
  resourceId: string;
}

export class ResourceGroupResponse {
  id: string;
  code: string;
  name: string;
  locationId: string;
  members: { id: string; resourceId: string }[];
}

export class ResourceGroupQueryDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  locationId?: string;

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
