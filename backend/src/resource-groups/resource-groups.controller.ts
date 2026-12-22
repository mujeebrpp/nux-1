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
import { ResourceGroupsService } from './resource-groups.service';
import {
  CreateResourceGroupDto,
  UpdateResourceGroupDto,
  AddGroupResourceDto,
  ResourceGroupResponse,
  ResourceGroupQueryDto,
} from './dto/resource-group.dto';

@ApiTags('Resource Groups')
@ApiBearerAuth()
@Controller('resource-groups')
export class ResourceGroupsController {
  constructor(private readonly resourceGroups: ResourceGroupsService) {}

  @Post()
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('RESOURCE_GROUP_CREATE')
  @ApiOperation({ summary: 'Create a resource group' })
  @ApiCreatedResponse({ description: 'Resource group created', type: ResourceGroupResponse })
  @ApiBadRequestResponse({ description: 'Validation error' })
  create(@Body() dto: CreateResourceGroupDto): Promise<ResourceGroupResponse> {
    return this.resourceGroups.create(dto);
  }

  @Get()
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'List resource groups' })
  @ApiQuery({ name: 'locationId', required: false, type: String })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  list(@Query() query: ResourceGroupQueryDto): Promise<{ data: ResourceGroupResponse[]; meta: { page: number; limit: number; total: number } }> {
    return this.resourceGroups.list(query);
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Get a resource group' })
  @ApiParam({ name: 'id', type: String })
  @ApiOkResponse({ description: 'Resource group', type: ResourceGroupResponse })
  @ApiNotFoundResponse({ description: 'Resource group not found' })
  get(@Param('id') id: string): Promise<ResourceGroupResponse> {
    return this.resourceGroups.get(id);
  }

  @Put(':id')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('RESOURCE_GROUP_UPDATE')
  @ApiOperation({ summary: 'Update a resource group' })
  @ApiParam({ name: 'id', type: String })
  @ApiOkResponse({ description: 'Resource group updated', type: ResourceGroupResponse })
  @ApiNotFoundResponse({ description: 'Resource group not found' })
  update(
    @Param('id') id: string,
    @Body() dto: UpdateResourceGroupDto,
  ): Promise<ResourceGroupResponse> {
    return this.resourceGroups.update(id, dto);
  }

  @Post(':id/resources')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('RESOURCE_GROUP_UPDATE')
  @ApiOperation({ summary: 'Add a resource to a group' })
  @ApiParam({ name: 'id', type: String })
  @ApiCreatedResponse({ description: 'Resource added', type: ResourceGroupResponse })
  @ApiBadRequestResponse({ description: 'Validation error' })
  addResource(
    @Param('id') id: string,
    @Body() dto: AddGroupResourceDto,
  ): Promise<ResourceGroupResponse> {
    return this.resourceGroups.addResource(id, dto);
  }

  @Delete(':id/resources/:resourceId')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('RESOURCE_GROUP_UPDATE')
  @ApiOperation({ summary: 'Remove a resource from a group' })
  @ApiParam({ name: 'id', type: String })
  @ApiParam({ name: 'resourceId', type: String, format: 'uuid' })
  @ApiOkResponse({ description: 'Resource removed' })
  @ApiNotFoundResponse({ description: 'Resource group or resource not found' })
  removeResource(
    @Param('id') id: string,
    @Param('resourceId') resourceId: string,
  ): Promise<void> {
    return this.resourceGroups.removeResource(id, resourceId);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('RESOURCE_GROUP_UPDATE')
  @ApiOperation({ summary: 'Delete a resource group' })
  @ApiParam({ name: 'id', type: String })
  @ApiOkResponse({ description: 'Resource group deleted' })
  @ApiNotFoundResponse({ description: 'Resource group not found' })
  remove(@Param('id') id: string): Promise<void> {
    return this.resourceGroups.remove(id);
  }
}
