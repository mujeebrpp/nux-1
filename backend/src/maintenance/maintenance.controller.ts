import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Patch,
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
  ApiBearerAuth,
  ApiParam,
  ApiQuery,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { PermissionsGuard } from '../common/guards/permissions.guard';
import { RequirePermissions } from '../common/decorators/auth.decorators';
import { MaintenanceService } from './maintenance.service';
import { CreateMaintenanceDto, UpdateMaintenanceDto } from './dto/maintenance.dto';

@ApiTags('Maintenance')
@ApiBearerAuth()
@Controller('maintenance')
export class MaintenanceController {
  constructor(private readonly maintenance: MaintenanceService) {}

  @Post()
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('MAINTENANCE_CREATE')
  @ApiOperation({ summary: 'Create a maintenance record' })
  @ApiCreatedResponse({ description: 'Maintenance created' })
  create(@Body() dto: CreateMaintenanceDto) {
    return this.maintenance.create(dto);
  }

  @Get()
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'List maintenance records' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  list(@Query('page') page?: string, @Query('limit') limit?: string) {
    return this.maintenance.list(page ? parseInt(page, 10) : 1, limit ? parseInt(limit, 10) : 10);
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Get a maintenance record' })
  @ApiParam({ name: 'id', type: String })
  get(@Param('id') id: string) {
    return this.maintenance.get(id);
  }

  @Put(':id')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('MAINTENANCE_UPDATE')
  @ApiOperation({ summary: 'Update a maintenance record' })
  @ApiParam({ name: 'id', type: String })
  update(@Param('id') id: string, @Body() dto: UpdateMaintenanceDto) {
    return this.maintenance.update(id, dto);
  }

  @Patch(':id/complete')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('MAINTENANCE_UPDATE')
  @ApiOperation({ summary: 'Complete a maintenance record' })
  @ApiParam({ name: 'id', type: String })
  complete(@Param('id') id: string) {
    return this.maintenance.complete(id);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('MAINTENANCE_DELETE')
  @ApiOperation({ summary: 'Delete a maintenance record' })
  @ApiParam({ name: 'id', type: String })
  remove(@Param('id') id: string) {
    return this.maintenance.remove(id);
  }
}
