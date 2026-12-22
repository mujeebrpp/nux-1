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
import { LocationsService } from './locations.service';
import { CreateLocationDto, UpdateLocationDto, LocationQueryDto } from './dto/location.dto';

@ApiTags('Locations')
@ApiBearerAuth()
@Controller('locations')
export class LocationsController {
  constructor(private readonly locationsService: LocationsService) {}

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard, PermissionsGuard)
  @RequireRoles('SUPERADMIN', 'ADMIN')
  @RequirePermissions('LOCATION_CREATE')
  @ApiOperation({ summary: 'Create a location' })
  @ApiCreatedResponse({ description: 'Location created' })
  @ApiBadRequestResponse({ description: 'Validation error' })
  create(@Body() dto: CreateLocationDto) {
    return this.locationsService.create(dto);
  }

  @Get()
  @Public()
  @ApiOperation({ summary: 'List locations' })
  @ApiOkResponse({ description: 'Locations list' })
  @ApiQuery({ name: 'code', required: false, type: String })
  @ApiQuery({ name: 'isActive', required: false, type: Boolean })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  findAll(@Query() query: LocationQueryDto) {
    return this.locationsService.findAll(query);
  }

  @Get(':id')
  @Public()
  @ApiOperation({ summary: 'Get a location by id' })
  @ApiOkResponse({ description: 'Location details' })
  @ApiNotFoundResponse({ description: 'Location not found' })
  @ApiParam({ name: 'id', type: String })
  findOne(@Param('id') id: string) {
    return this.locationsService.findOne(id);
  }

  @Put(':id')
  @UseGuards(JwtAuthGuard, RolesGuard, PermissionsGuard, LocationScopeGuard)
  @RequireRoles('SUPERADMIN', 'ADMIN')
  @RequirePermissions('LOCATION_UPDATE')
  @RequireLocation()
  @ApiOperation({ summary: 'Update a location' })
  @ApiOkResponse({ description: 'Location updated' })
  @ApiNotFoundResponse({ description: 'Location not found' })
  @ApiParam({ name: 'id', type: String })
  update(@Param('id') id: string, @Body() dto: UpdateLocationDto) {
    return this.locationsService.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @UseGuards(JwtAuthGuard, RolesGuard, PermissionsGuard)
  @RequireRoles('SUPERADMIN')
  @RequirePermissions('LOCATION_DELETE')
  @ApiOperation({ summary: 'Delete a location' })
  @ApiParam({ name: 'id', type: String })
  remove(@Param('id') id: string) {
    return this.locationsService.remove(id);
  }
}
