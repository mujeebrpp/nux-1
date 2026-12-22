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
import { MembershipsService } from './memberships.service';
import {
  CreateMembershipPlanDto,
  UpdateMembershipPlanDto,
  MembershipPlanResponse,
  AssignMembershipDto,
  MembershipResponse,
  RecordMembershipUsageDto,
  MembershipUsageResponse,
  MembershipQueryDto,
} from './dto/membership.dto';

@ApiTags('Memberships')
@ApiBearerAuth()
@Controller('memberships')
export class MembershipsController {
  constructor(private readonly memberships: MembershipsService) {}

  // ---- Membership Plans ----

  @Post('plans')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('MEMBERSHIP_CREATE')
  @ApiOperation({ summary: 'Create a membership plan' })
  @ApiCreatedResponse({ description: 'Plan created', type: MembershipPlanResponse })
  @ApiBadRequestResponse({ description: 'Validation error' })
  createPlan(@Body() dto: CreateMembershipPlanDto): Promise<MembershipPlanResponse> {
    return this.memberships.createPlan(dto);
  }

  @Get('plans')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'List active membership plans' })
  @ApiOkResponse({ description: 'Plans list', type: [MembershipPlanResponse] })
  findAllPlans(): Promise<MembershipPlanResponse[]> {
    return this.memberships.findAllPlans();
  }

  @Get('plans/:id')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Get a membership plan' })
  @ApiParam({ name: 'id', type: String, format: 'uuid' })
  @ApiOkResponse({ description: 'Plan', type: MembershipPlanResponse })
  @ApiNotFoundResponse({ description: 'Plan not found' })
  getPlan(@Param('id') id: string): Promise<MembershipPlanResponse> {
    return this.memberships.getPlan(id);
  }

  @Put('plans/:id')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('MEMBERSHIP_UPDATE')
  @ApiOperation({ summary: 'Update a membership plan' })
  @ApiParam({ name: 'id', type: String, format: 'uuid' })
  @ApiOkResponse({ description: 'Plan updated', type: MembershipPlanResponse })
  updatePlan(
    @Param('id') id: string,
    @Body() dto: UpdateMembershipPlanDto,
  ): Promise<MembershipPlanResponse> {
    return this.memberships.updatePlan(id, dto);
  }

  // ---- Membership Assignment ----

  @Post()
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('MEMBERSHIP_ASSIGN')
  @ApiOperation({ summary: 'Assign a membership to a user' })
  @ApiCreatedResponse({ description: 'Membership assigned', type: MembershipResponse })
  @ApiBadRequestResponse({ description: 'Validation error' })
  assignMembership(@Body() dto: AssignMembershipDto): Promise<MembershipResponse> {
    return this.memberships.assignMembership(dto);
  }

  @Get()
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('MEMBERSHIP_READ')
  @ApiOperation({ summary: 'List memberships' })
  @ApiQuery({ name: 'userId', required: false, type: String })
  @ApiQuery({ name: 'familyId', required: false, type: String })
  @ApiQuery({ name: 'planId', required: false, type: String })
  @ApiQuery({ name: 'isActive', required: false, type: Boolean })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  listMemberships(
    @Query() query: MembershipQueryDto,
  ): Promise<{ data: MembershipResponse[]; meta: { page: number; limit: number; total: number } }> {
    return this.memberships.listMemberships(query);
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Get current user active membership' })
  @ApiOkResponse({ description: 'Membership', type: MembershipResponse })
  getMyMembership(@CurrentUser() user: AuthUser): Promise<MembershipResponse | null> {
    return this.memberships.getMembershipByUser(user.sub);
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('MEMBERSHIP_READ')
  @ApiOperation({ summary: 'Get a membership by id' })
  @ApiParam({ name: 'id', type: String, format: 'uuid' })
  @ApiOkResponse({ description: 'Membership', type: MembershipResponse })
  @ApiNotFoundResponse({ description: 'Membership not found' })
  getMembership(@Param('id') id: string): Promise<MembershipResponse> {
    return this.memberships.getMembership(id);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('MEMBERSHIP_UPDATE')
  @ApiOperation({ summary: 'Deactivate a membership' })
  @ApiParam({ name: 'id', type: String, format: 'uuid' })
  @ApiOkResponse({ description: 'Membership deactivated' })
  deactivateMembership(@Param('id') id: string): Promise<void> {
    return this.memberships.deactivateMembership(id);
  }

  // ---- Membership Usage ----

  @Post(':id/usage')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('MEMBERSHIP_UPDATE')
  @ApiOperation({ summary: 'Record membership usage' })
  @ApiParam({ name: 'id', type: String, format: 'uuid' })
  @ApiCreatedResponse({ description: 'Usage recorded', type: MembershipUsageResponse })
  recordUsage(
    @Param('id') membershipId: string,
    @Body() dto: RecordMembershipUsageDto,
  ): Promise<MembershipUsageResponse> {
    return this.memberships.recordUsage(membershipId, dto);
  }

  @Get(':id/usage')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('MEMBERSHIP_READ')
  @ApiOperation({ summary: 'List membership usage' })
  @ApiParam({ name: 'id', type: String, format: 'uuid' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  listUsage(
    @Param('id') membershipId: string,
    @Query() query: MembershipQueryDto,
  ): Promise<{ data: MembershipUsageResponse[]; meta: { page: number; limit: number; total: number } }> {
    return this.memberships.listUsage(membershipId, query);
  }
}
