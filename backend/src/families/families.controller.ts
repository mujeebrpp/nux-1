import {
  Controller,
  Get,
  Post,
  Put,
  Patch,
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
import { PermissionsGuard } from '../common/guards/permissions.guard';
import { LocationScopeGuard } from '../common/guards/location-scope.guard';
import { RequirePermissions, Public } from '../common/decorators/auth.decorators';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import type { AuthUser } from '../common/decorators/auth.decorators';
import { FamiliesService } from './families.service';
import {
  CreateFamilyDto,
  UpdateFamilyDto,
  AddFamilyMemberDto,
  UpdateFamilyMemberDto,
  FamilyQueryDto,
} from './dto/family.dto';

@ApiTags('Families')
@ApiBearerAuth()
@Controller('families')
export class FamiliesController {
  constructor(private readonly familiesService: FamiliesService) {}

  @Post()
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('FAMILY_CREATE')
  @ApiOperation({ summary: 'Create a family' })
  @ApiCreatedResponse({ description: 'Family created' })
  create(@Body() dto: CreateFamilyDto, @CurrentUser() user: AuthUser) {
    return this.familiesService.create(dto, user.sub);
  }

  @Get()
  @Public()
  @ApiOperation({ summary: 'List families' })
  @ApiQuery({ name: 'locationId', required: false, type: String })
  @ApiQuery({ name: 'isActive', required: false, type: Boolean })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  findAll(@Query() query: FamilyQueryDto) {
    return this.familiesService.findAll(query);
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Get a family by id' })
  @ApiParam({ name: 'id', type: String })
  findOne(@Param('id') id: string) {
    return this.familiesService.findOne(id);
  }

  @Put(':id')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('FAMILY_UPDATE')
  @ApiOperation({ summary: 'Update a family' })
  @ApiParam({ name: 'id', type: String })
  update(
    @Param('id') id: string,
    @Body() dto: UpdateFamilyDto,
    @CurrentUser() user: AuthUser,
  ) {
    return this.familiesService.update(id, dto, user);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('FAMILY_DELETE')
  @ApiOperation({ summary: 'Delete a family' })
  @ApiParam({ name: 'id', type: String })
  remove(@Param('id') id: string) {
    return this.familiesService.remove(id);
  }

  @Post(':id/members')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('FAMILY_UPDATE')
  @ApiOperation({ summary: 'Add a family member' })
  @ApiCreatedResponse({ description: 'Member added' })
  @ApiParam({ name: 'id', type: String })
  addMember(@Param('id') familyId: string, @Body() dto: AddFamilyMemberDto, @CurrentUser() user: AuthUser) {
    return this.familiesService.addMember(familyId, dto, user.sub);
  }

  @Patch(':id/members/:memberId')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('FAMILY_UPDATE')
  @ApiOperation({ summary: 'Update a family member' })
  @ApiParam({ name: 'id', type: String })
  @ApiParam({ name: 'memberId', type: String })
  updateMember(
    @Param('id') familyId: string,
    @Param('memberId') memberId: string,
    @Body() dto: UpdateFamilyMemberDto,
    @CurrentUser() user: AuthUser,
  ) {
    return this.familiesService.updateMember(familyId, memberId, dto, user.sub);
  }

  @Delete(':id/members/:memberId')
  @HttpCode(HttpStatus.NO_CONTENT)
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('FAMILY_UPDATE')
  @ApiOperation({ summary: 'Remove a family member' })
  @ApiParam({ name: 'id', type: String })
  @ApiParam({ name: 'memberId', type: String })
  removeMember(
    @Param('id') familyId: string,
    @Param('memberId') memberId: string,
    @CurrentUser() user: AuthUser,
  ) {
    return this.familiesService.removeMember(familyId, memberId, user.sub);
  }
}
