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
import { PermissionsService } from './permissions.service';
import {
  CreatePermissionDto,
  UpdatePermissionDto,
  PermissionResponse,
  AssignPermissionDto,
} from './dto/permission.dto';

@ApiTags('Permissions')
@ApiBearerAuth()
@Controller('permissions')
export class PermissionsController {
  constructor(private readonly permissions: PermissionsService) {}

  @Post()
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('PERMISSION_CREATE')
  @ApiOperation({ summary: 'Create a permission' })
  @ApiCreatedResponse({ description: 'Permission created', type: PermissionResponse })
  @ApiBadRequestResponse({ description: 'Validation error' })
  create(@Body() dto: CreatePermissionDto): Promise<PermissionResponse> {
    return this.permissions.create(dto);
  }

  @Get()
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('PERMISSION_READ')
  @ApiOperation({ summary: 'List all permissions' })
  @ApiOkResponse({ description: 'Permissions list', type: [PermissionResponse] })
  findAll(): Promise<PermissionResponse[]> {
    return this.permissions.findAll();
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('PERMISSION_READ')
  @ApiOperation({ summary: 'Get a permission by id' })
  @ApiParam({ name: 'id', type: String, format: 'uuid' })
  @ApiOkResponse({ description: 'Permission', type: PermissionResponse })
  @ApiNotFoundResponse({ description: 'Permission not found' })
  findOne(@Param('id') id: string): Promise<PermissionResponse> {
    return this.permissions.findOne(id);
  }

  @Put(':id')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('PERMISSION_UPDATE')
  @ApiOperation({ summary: 'Update a permission' })
  @ApiParam({ name: 'id', type: String, format: 'uuid' })
  @ApiOkResponse({ description: 'Permission updated', type: PermissionResponse })
  @ApiNotFoundResponse({ description: 'Permission not found' })
  update(
    @Param('id') id: string,
    @Body() dto: UpdatePermissionDto,
  ): Promise<PermissionResponse> {
    return this.permissions.update(id, dto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('PERMISSION_DELETE')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete a permission' })
  @ApiParam({ name: 'id', type: String, format: 'uuid' })
  @ApiNoContentResponse({ description: 'Permission deleted' })
  @ApiNotFoundResponse({ description: 'Permission not found' })
  remove(@Param('id') id: string): Promise<void> {
    return this.permissions.remove(id);
  }
}
