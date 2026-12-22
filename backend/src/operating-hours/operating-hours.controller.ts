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
import { OperatingHoursService } from './operating-hours.service';
import {
  CreateOperatingHoursDto,
  UpdateOperatingHoursDto,
  OperatingHoursResponse,
  OperatingHoursQueryDto,
} from './dto/operating-hours.dto';

@ApiTags('Operating Hours')
@ApiBearerAuth()
@Controller('operating-hours')
export class OperatingHoursController {
  constructor(private readonly operatingHours: OperatingHoursService) {}

  @Post()
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('OPERATING_HOURS_CREATE')
  @ApiOperation({ summary: 'Create operating hours' })
  @ApiCreatedResponse({ description: 'Operating hours created', type: OperatingHoursResponse })
  @ApiBadRequestResponse({ description: 'Validation error' })
  create(@Body() dto: CreateOperatingHoursDto): Promise<OperatingHoursResponse> {
    return this.operatingHours.create(dto);
  }

  @Get()
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'List operating hours' })
  @ApiQuery({ name: 'locationId', required: false, type: String })
  @ApiQuery({ name: 'facilityId', required: false, type: String })
  @ApiQuery({ name: 'resourceId', required: false, type: String })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  list(@Query() query: OperatingHoursQueryDto): Promise<{ data: OperatingHoursResponse[]; meta: { page: number; limit: number; total: number } }> {
    return this.operatingHours.list(query);
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Get operating hours by id' })
  @ApiParam({ name: 'id', type: String })
  @ApiOkResponse({ description: 'Operating hours', type: OperatingHoursResponse })
  @ApiNotFoundResponse({ description: 'Operating hours not found' })
  get(@Param('id') id: string): Promise<OperatingHoursResponse> {
    return this.operatingHours.get(id);
  }

  @Put(':id')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('OPERATING_HOURS_UPDATE')
  @ApiOperation({ summary: 'Update operating hours' })
  @ApiParam({ name: 'id', type: String })
  @ApiOkResponse({ description: 'Operating hours updated', type: OperatingHoursResponse })
  @ApiNotFoundResponse({ description: 'Operating hours not found' })
  update(
    @Param('id') id: string,
    @Body() dto: UpdateOperatingHoursDto,
  ): Promise<OperatingHoursResponse> {
    return this.operatingHours.update(id, dto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('OPERATING_HOURS_UPDATE')
  @ApiOperation({ summary: 'Delete operating hours' })
  @ApiParam({ name: 'id', type: String })
  @ApiOkResponse({ description: 'Operating hours deleted' })
  @ApiNotFoundResponse({ description: 'Operating hours not found' })
  remove(@Param('id') id: string): Promise<void> {
    return this.operatingHours.remove(id);
  }
}
