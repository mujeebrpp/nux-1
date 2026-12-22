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
import { ResourcesService } from './resources.service';
import { CreateResourceDto, UpdateResourceDto, ResourceQueryDto } from './dto/resource.dto';

@ApiTags('Resources')
@ApiBearerAuth()
@Controller('resources')
export class ResourcesController {
  constructor(private readonly resourcesService: ResourcesService) {}

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard, PermissionsGuard)
  @RequireRoles('SUPERADMIN', 'ADMIN')
  @RequirePermissions('RESOURCE_CREATE')
  @ApiOperation({ summary: 'Create a resource' })
  @ApiCreatedResponse({ description: 'Resource created' })
  create(@Body() dto: CreateResourceDto) {
    return this.resourcesService.create(dto);
  }

  @Get()
  @Public()
  @ApiOperation({ summary: 'List resources' })
  @ApiQuery({ name: 'facilityId', required: false, type: String })
  @ApiQuery({ name: 'category', required: false, type: String })
  @ApiQuery({ name: 'isActive', required: false, type: Boolean })
  @ApiQuery({ name: 'underMaintenance', required: false, type: Boolean })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  findAll(@Query() query: ResourceQueryDto) {
    return this.resourcesService.findAll(query);
  }

  @Get(':id')
  @Public()
  @ApiOperation({ summary: 'Get a resource by id' })
  @ApiParam({ name: 'id', type: String })
  findOne(@Param('id') id: string) {
    return this.resourcesService.findOne(id);
  }

  @Put(':id')
  @UseGuards(JwtAuthGuard, RolesGuard, PermissionsGuard, LocationScopeGuard)
  @RequireRoles('SUPERADMIN', 'ADMIN')
  @RequirePermissions('RESOURCE_UPDATE')
  @RequireLocation()
  @ApiOperation({ summary: 'Update a resource' })
  @ApiParam({ name: 'id', type: String })
  update(@Param('id') id: string, @Body() dto: UpdateResourceDto) {
    return this.resourcesService.update(id, dto);
  }

  @Patch(':id/maintenance')
  @UseGuards(JwtAuthGuard, RolesGuard, PermissionsGuard, LocationScopeGuard)
  @RequireRoles('SUPERADMIN', 'ADMIN')
  @RequirePermissions('RESOURCE_UPDATE')
  @RequireLocation()
  @ApiOperation({ summary: 'Set resource maintenance status' })
  @ApiParam({ name: 'id', type: String })
  setMaintenance(
    @Param('id') id: string,
    @Body('underMaintenance') underMaintenance: boolean,
  ) {
    return this.resourcesService.setMaintenance(id, underMaintenance);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @UseGuards(JwtAuthGuard, RolesGuard, PermissionsGuard)
  @RequireRoles('SUPERADMIN')
  @RequirePermissions('RESOURCE_DELETE')
  @ApiOperation({ summary: 'Delete a resource' })
  @ApiParam({ name: 'id', type: String })
  remove(@Param('id') id: string) {
    return this.resourcesService.remove(id);
  }
}
