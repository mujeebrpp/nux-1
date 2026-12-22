import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Param,
  Body,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiNotFoundResponse,
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiParam,
  ApiQuery,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { PermissionsGuard } from '../common/guards/permissions.guard';
import { RequirePermissions } from '../common/decorators/auth.decorators';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import type { AuthUser } from '../common/decorators/auth.decorators';
import { AdminService } from './admin.service';
import {
  CreateSystemSettingDto,
  UpdateSystemSettingDto,
  SystemSettingResponse,
  SystemSettingQueryDto,
} from './dto/admin.dto';

@ApiTags('Admin')
@ApiBearerAuth()
@Controller('admin')
export class AdminController {
  constructor(private readonly admin: AdminService) {}

  // ---- System Settings ----

  @Post('settings')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('ADMIN_CONFIGURE')
  @ApiOperation({ summary: 'Create a system setting' })
  @ApiCreatedResponse({ description: 'Setting created', type: SystemSettingResponse })
  @ApiBadRequestResponse({ description: 'Validation error' })
  createSetting(
    @Body() dto: CreateSystemSettingDto,
    @CurrentUser() actor: AuthUser,
  ): Promise<SystemSettingResponse> {
    return this.admin.createSetting(dto, actor);
  }

  @Get('settings')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('ADMIN_READ')
  @ApiOperation({ summary: 'List system settings' })
  @ApiQuery({ name: 'category', required: false, type: String })
  @ApiQuery({ name: 'isPublic', required: false, type: Boolean })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  listSettings(
    @Query() query: SystemSettingQueryDto,
  ): Promise<{ data: SystemSettingResponse[]; meta: { page: number; limit: number; total: number } }> {
    return this.admin.listSettings(query);
  }

  @Get('settings/:id')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('ADMIN_READ')
  @ApiOperation({ summary: 'Get a system setting' })
  @ApiParam({ name: 'id', type: String })
  @ApiOkResponse({ description: 'Setting', type: SystemSettingResponse })
  @ApiNotFoundResponse({ description: 'Setting not found' })
  getSetting(@Param('id') id: string): Promise<SystemSettingResponse> {
    return this.admin.getSetting(id);
  }

  @Get('settings/key/:key')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('ADMIN_READ')
  @ApiOperation({ summary: 'Get a system setting by key' })
  @ApiParam({ name: 'key', type: String })
  @ApiOkResponse({ description: 'Setting', type: SystemSettingResponse })
  @ApiNotFoundResponse({ description: 'Setting not found' })
  getSettingByKey(@Param('key') key: string): Promise<SystemSettingResponse> {
    return this.admin.getSettingByKey(key);
  }

  @Put('settings/:id')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('ADMIN_CONFIGURE')
  @ApiOperation({ summary: 'Update a system setting' })
  @ApiParam({ name: 'id', type: String })
  @ApiOkResponse({ description: 'Setting updated', type: SystemSettingResponse })
  @ApiNotFoundResponse({ description: 'Setting not found' })
  updateSetting(
    @Param('id') id: string,
    @Body() dto: UpdateSystemSettingDto,
    @CurrentUser() actor: AuthUser,
  ): Promise<SystemSettingResponse> {
    return this.admin.updateSetting(id, dto, actor);
  }

  @Delete('settings/:id')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('ADMIN_CONFIGURE')
  @ApiOperation({ summary: 'Delete a system setting' })
  @ApiParam({ name: 'id', type: String })
  @ApiOkResponse({ description: 'Setting deleted' })
  @ApiNotFoundResponse({ description: 'Setting not found' })
  deleteSetting(@Param('id') id: string): Promise<void> {
    return this.admin.deleteSetting(id);
  }

  // ---- Health / Readiness ----

  @Get('health')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('HEALTH_READ')
  @ApiOperation({ summary: 'System health and readiness' })
  @ApiOkResponse({ description: 'Health status' })
  getHealth() {
    return this.admin.getHealth();
  }

  // ---- Background Jobs ----

  @Get('jobs')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('JOBS_READ')
  @ApiOperation({ summary: 'Background job status' })
  @ApiOkResponse({ description: 'Job status list' })
  getBackgroundJobs() {
    return this.admin.getBackgroundJobs();
  }
}
