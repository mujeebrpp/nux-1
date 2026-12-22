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
import { StaffService } from './staff.service';
import {
  CreateStaffAssignmentDto,
  UpdateStaffAssignmentDto,
  StaffAssignmentResponse,
  StaffAssignmentQueryDto,
} from './dto/staff.dto';
import {
  CreateIncidentDto,
  UpdateIncidentDto,
  IncidentResponse,
  ResolveIncidentDto,
  IncidentQueryDto,
} from './dto/incident.dto';

@ApiTags('Staff')
@ApiBearerAuth()
@Controller('staff')
export class StaffController {
  constructor(private readonly staff: StaffService) {}

  // ---- Staff Assignments ----

  @Post('assignments')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('STAFF_ASSIGNMENT_CREATE')
  @ApiOperation({ summary: 'Create a staff assignment' })
  @ApiCreatedResponse({ description: 'Assignment created', type: StaffAssignmentResponse })
  @ApiBadRequestResponse({ description: 'Validation error' })
  createAssignment(
    @Body() dto: CreateStaffAssignmentDto,
    @CurrentUser() actor: AuthUser,
  ): Promise<StaffAssignmentResponse> {
    return this.staff.createAssignment(dto, actor);
  }

  @Get('assignments')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'List staff assignments' })
  @ApiQuery({ name: 'locationId', required: false, type: String })
  @ApiQuery({ name: 'userId', required: false, type: String })
  @ApiQuery({ name: 'role', required: false, type: String })
  @ApiQuery({ name: 'isActive', required: false, type: Boolean })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  listAssignments(
    @Query() query: StaffAssignmentQueryDto,
  ): Promise<{ data: StaffAssignmentResponse[]; meta: { page: number; limit: number; total: number } }> {
    return this.staff.listAssignments(query);
  }

  @Get('assignments/:id')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Get a staff assignment' })
  @ApiParam({ name: 'id', type: String })
  @ApiOkResponse({ description: 'Assignment', type: StaffAssignmentResponse })
  @ApiNotFoundResponse({ description: 'Assignment not found' })
  getAssignment(@Param('id') id: string): Promise<StaffAssignmentResponse> {
    return this.staff.getAssignment(id);
  }

  @Put('assignments/:id')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('STAFF_ASSIGNMENT_UPDATE')
  @ApiOperation({ summary: 'Update a staff assignment' })
  @ApiParam({ name: 'id', type: String })
  @ApiOkResponse({ description: 'Assignment updated', type: StaffAssignmentResponse })
  updateAssignment(
    @Param('id') id: string,
    @Body() dto: UpdateStaffAssignmentDto,
  ): Promise<StaffAssignmentResponse> {
    return this.staff.updateAssignment(id, dto);
  }

  @Delete('assignments/:id')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('STAFF_ASSIGNMENT_DELETE')
  @ApiOperation({ summary: 'Delete a staff assignment' })
  @ApiParam({ name: 'id', type: String })
  @ApiOkResponse({ description: 'Assignment deleted' })
  removeAssignment(@Param('id') id: string): Promise<void> {
    return this.staff.removeAssignment(id);
  }

  // ---- Incidents ----

  @Post('incidents')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('INCIDENT_CREATE')
  @ApiOperation({ summary: 'Create an incident' })
  @ApiCreatedResponse({ description: 'Incident created', type: IncidentResponse })
  @ApiBadRequestResponse({ description: 'Validation error' })
  createIncident(
    @Body() dto: CreateIncidentDto,
    @CurrentUser() actor: AuthUser,
  ): Promise<IncidentResponse> {
    return this.staff.createIncident(dto, actor);
  }

  @Get('incidents')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'List incidents' })
  @ApiQuery({ name: 'locationId', required: false, type: String })
  @ApiQuery({ name: 'facilityId', required: false, type: String })
  @ApiQuery({ name: 'status', required: false, type: String })
  @ApiQuery({ name: 'severity', required: false, type: String })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  listIncidents(
    @Query() query: IncidentQueryDto,
  ): Promise<{ data: IncidentResponse[]; meta: { page: number; limit: number; total: number } }> {
    return this.staff.listIncidents(query);
  }

  @Get('incidents/:id')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Get an incident' })
  @ApiParam({ name: 'id', type: String })
  @ApiOkResponse({ description: 'Incident', type: IncidentResponse })
  @ApiNotFoundResponse({ description: 'Incident not found' })
  getIncident(@Param('id') id: string): Promise<IncidentResponse> {
    return this.staff.getIncident(id);
  }

  @Put('incidents/:id')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('INCIDENT_UPDATE')
  @ApiOperation({ summary: 'Update an incident' })
  @ApiParam({ name: 'id', type: String })
  @ApiOkResponse({ description: 'Incident updated', type: IncidentResponse })
  updateIncident(
    @Param('id') id: string,
    @Body() dto: UpdateIncidentDto,
  ): Promise<IncidentResponse> {
    return this.staff.updateIncident(id, dto);
  }

  @Post('incidents/:id/resolve')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('INCIDENT_RESOLVE')
  @ApiOperation({ summary: 'Resolve an incident' })
  @ApiParam({ name: 'id', type: String })
  @ApiOkResponse({ description: 'Incident resolved', type: IncidentResponse })
  resolveIncident(
    @Param('id') id: string,
    @Body() dto: ResolveIncidentDto,
    @CurrentUser() actor: AuthUser,
  ): Promise<IncidentResponse> {
    return this.staff.resolveIncident(id, dto, actor);
  }

  @Delete('incidents/:id')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('INCIDENT_DELETE')
  @ApiOperation({ summary: 'Delete an incident' })
  @ApiParam({ name: 'id', type: String })
  @ApiOkResponse({ description: 'Incident deleted' })
  removeIncident(@Param('id') id: string): Promise<void> {
    return this.staff.removeIncident(id);
  }
}
