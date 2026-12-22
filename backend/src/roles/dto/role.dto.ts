import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsOptional, IsUUID, IsArray } from 'class-validator';

export class CreateRoleDto {
  @ApiProperty({ example: 'LOCATION_ADMIN' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiPropertyOptional({ example: 'Administers a single location' })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiPropertyOptional({ example: ['perm-uuid-1', 'perm-uuid-2'], type: [String] })
  @IsOptional()
  @IsArray()
  @IsUUID('4', { each: true })
  permissionIds?: string[];
}

export class UpdateRoleDto {
  @ApiPropertyOptional({ example: 'LOCATION_ADMIN' })
  @IsString()
  @IsOptional()
  name?: string;

  @ApiPropertyOptional({ example: 'Administers a single location' })
  @IsString()
  @IsOptional()
  description?: string;
}

export class RolePermissionResponse {
  @ApiProperty()
  role: string;

  @ApiProperty({ example: 'BOOKING_CREATE' })
  permissionCode: string;
}

export class RoleResponse {
  @ApiProperty()
  id: string;

  @ApiProperty()
  name: string;

  @ApiPropertyOptional()
  description?: string;

  @ApiProperty({ type: [RolePermissionResponse] })
  permissions: RolePermissionResponse[];
}

export class AssignRolePermissionDto {
  @ApiProperty({ example: 'perm-uuid', format: 'uuid' })
  @IsUUID()
  permissionId: string;
}
