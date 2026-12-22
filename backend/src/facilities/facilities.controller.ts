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
  ApiBearerAuth,
  ApiParam,
  ApiQuery,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { PermissionsGuard } from '../common/guards/permissions.guard';
import { LocationScopeGuard } from '../common/guards/location-scope.guard';
import { RequirePermissions, RequireRoles, Public, RequireLocation } from '../common/decorators/auth.decorators';
import { Roles } from '../auth/roles.decorator';
import { FacilitiesService } from './facilities.service';
import { CreateFacilityDto, UpdateFacilityDto, FacilityQueryDto } from './dto/facility.dto';

@ApiTags('Facilities')
@ApiBearerAuth()
@Controller('facilities')
export class FacilitiesController {
  constructor(private readonly facilitiesService: FacilitiesService) {}

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard, PermissionsGuard)
  @RequireRoles('SUPERADMIN', 'ADMIN')
  @RequirePermissions('FACILITY_CREATE')
  @ApiOperation({ summary: 'Create a facility' })
  @ApiCreatedResponse({ description: 'Facility created' })
  create(@Body() dto: CreateFacilityDto) {
    return this.facilitiesService.create(dto);
  }

  @Get()
  @Public()
  @ApiOperation({ summary: 'List facilities' })
  @ApiQuery({ name: 'locationId', required: false, type: String })
  @ApiQuery({ name: 'category', required: false, type: String })
  @ApiQuery({ name: 'isActive', required: false, type: Boolean })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  findAll(@Query() query: FacilityQueryDto) {
    return this.facilitiesService.findAll(query);
  }

  @Get(':id')
  @Public()
  @ApiOperation({ summary: 'Get a facility by id' })
  @ApiParam({ name: 'id', type: String })
  findOne(@Param('id') id: string) {
    return this.facilitiesService.findOne(id);
  }

  @Put(':id')
  @UseGuards(JwtAuthGuard, RolesGuard, PermissionsGuard, LocationScopeGuard)
  @RequireRoles('SUPERADMIN', 'ADMIN')
  @RequirePermissions('FACILITY_UPDATE')
  @RequireLocation()
  @ApiOperation({ summary: 'Update a facility' })
  @ApiParam({ name: 'id', type: String })
  update(@Param('id') id: string, @Body() dto: UpdateFacilityDto) {
    return this.facilitiesService.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @UseGuards(JwtAuthGuard, RolesGuard, PermissionsGuard)
  @RequireRoles('SUPERADMIN')
  @RequirePermissions('FACILITY_DELETE')
  @ApiOperation({ summary: 'Delete a facility' })
  @ApiParam({ name: 'id', type: String })
  remove(@Param('id') id: string) {
    return this.facilitiesService.remove(id);
  }
}
