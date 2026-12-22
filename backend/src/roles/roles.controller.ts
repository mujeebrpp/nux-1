import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Param,
  Body,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiNotFoundResponse,
  ApiBadRequestResponse,
  ApiNoContentResponse,
  ApiBearerAuth,
  ApiParam,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { PermissionsGuard } from '../common/guards/permissions.guard';
import { RequirePermissions } from '../common/decorators/auth.decorators';
import { RolesService } from './roles.service';
import {
  CreateRoleDto,
  UpdateRoleDto,
  RoleResponse,
  AssignRolePermissionDto,
} from './dto/role.dto';

@ApiTags('Roles')
@ApiBearerAuth()
@Controller('roles')
export class RolesController {
  constructor(private readonly roles: RolesService) {}

  @Post()
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('ROLE_CREATE')
  @ApiOperation({ summary: 'Create a role' })
  @ApiCreatedResponse({ description: 'Role created', type: RoleResponse })
  @ApiBadRequestResponse({ description: 'Validation error' })
  create(@Body() dto: CreateRoleDto): Promise<RoleResponse> {
    return this.roles.create(dto);
  }

  @Get()
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('ROLE_READ')
  @ApiOperation({ summary: 'List all roles' })
  @ApiOkResponse({ description: 'Roles list', type: [RoleResponse] })
  findAll(): Promise<RoleResponse[]> {
    return this.roles.findAll();
  }

  @Get(':name')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('ROLE_READ')
  @ApiOperation({ summary: 'Get a role by name' })
  @ApiParam({ name: 'name', type: String })
  @ApiOkResponse({ description: 'Role', type: RoleResponse })
  @ApiNotFoundResponse({ description: 'Role not found' })
  findOne(@Param('name') name: string): Promise<RoleResponse> {
    return this.roles.findOne(name);
  }

  @Post(':name/permissions')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('ROLE_ASSIGN')
  @ApiOperation({ summary: 'Assign a permission to a role' })
  @ApiParam({ name: 'name', type: String })
  @ApiCreatedResponse({ description: 'Permission assigned' })
  @ApiBadRequestResponse({ description: 'Validation error' })
  assignPermission(
    @Param('name') name: string,
    @Body() dto: AssignRolePermissionDto,
  ): Promise<void> {
    return this.roles.assignPermission(name, dto);
  }

  @Delete(':name/permissions/:permissionId')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('ROLE_ASSIGN')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Remove a permission from a role' })
  @ApiParam({ name: 'name', type: String })
  @ApiParam({ name: 'permissionId', type: String, format: 'uuid' })
  @ApiNoContentResponse({ description: 'Permission removed' })
  removePermission(
    @Param('name') name: string,
    @Param('permissionId') permissionId: string,
  ): Promise<void> {
    return this.roles.removePermission(name, permissionId);
  }

  @Delete(':name')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('ROLE_DELETE')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete a role' })
  @ApiParam({ name: 'name', type: String })
  @ApiNoContentResponse({ description: 'Role deleted' })
  @ApiNotFoundResponse({ description: 'Role not found' })
  remove(@Param('name') name: string): Promise<void> {
    return this.roles.remove(name);
  }
}
