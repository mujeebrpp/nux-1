import {
  Controller,
  Get,
  Post,
  Put,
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
import { FarmService } from './farm.service';
import {
  CreateFarmZoneDto,
  UpdateFarmZoneDto,
  FarmZoneResponse,
  CreateFarmExperienceDto,
  FarmExperienceResponse,
  CreateTrainingProgramDto,
  TrainingProgramResponse,
  CreateFarmVisitDto,
  FarmVisitResponse,
  UpdateFarmVisitDto,
  CreateFarmTrainingSessionDto,
  FarmTrainingSessionResponse,
  MarkFarmTrainingAttendanceDto,
  FarmTrainingAttendeeResponse,
  FarmQueryDto,
} from './dto/farm.dto';

@ApiTags('Farm')
@ApiBearerAuth()
@Controller('farm')
export class FarmController {
  constructor(private readonly farm: FarmService) {}

  // ---- Farm Zones ----

  @Post('zones')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('FARM_ZONE_CREATE')
  @ApiOperation({ summary: 'Create a farm zone' })
  @ApiCreatedResponse({ description: 'Zone created', type: FarmZoneResponse })
  @ApiBadRequestResponse({ description: 'Validation error' })
  createZone(@Body() dto: CreateFarmZoneDto): Promise<FarmZoneResponse> {
    return this.farm.createZone(dto);
  }

  @Get('zones')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'List farm zones' })
  @ApiQuery({ name: 'locationId', required: false, type: String })
  @ApiQuery({ name: 'category', required: false, type: String })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  listZones(
    @Query() query: FarmQueryDto,
  ): Promise<{ data: FarmZoneResponse[]; meta: { page: number; limit: number; total: number } }> {
    return this.farm.listZones(query);
  }

  @Get('zones/:id')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Get a farm zone' })
  @ApiParam({ name: 'id', type: String })
  @ApiOkResponse({ description: 'Zone', type: FarmZoneResponse })
  @ApiNotFoundResponse({ description: 'Zone not found' })
  getZone(@Param('id') id: string): Promise<FarmZoneResponse> {
    return this.farm.getZone(id);
  }

  @Put('zones/:id')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('FARM_ZONE_UPDATE')
  @ApiOperation({ summary: 'Update a farm zone' })
  @ApiParam({ name: 'id', type: String })
  @ApiOkResponse({ description: 'Zone updated', type: FarmZoneResponse })
  updateZone(
    @Param('id') id: string,
    @Body() dto: UpdateFarmZoneDto,
  ): Promise<FarmZoneResponse> {
    return this.farm.updateZone(id, dto);
  }

  // ---- Farm Experiences ----

  @Post('experiences')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('FARM_EXPERIENCE_CREATE')
  @ApiOperation({ summary: 'Create a farm experience' })
  @ApiCreatedResponse({ description: 'Experience created', type: FarmExperienceResponse })
  @ApiBadRequestResponse({ description: 'Validation error' })
  createExperience(@Body() dto: CreateFarmExperienceDto): Promise<FarmExperienceResponse> {
    return this.farm.createExperience(dto);
  }

  @Get('experiences')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'List farm experiences' })
  @ApiQuery({ name: 'locationId', required: false, type: String })
  @ApiQuery({ name: 'zoneId', required: false, type: String })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  listExperiences(
    @Query() query: FarmQueryDto,
  ): Promise<{ data: FarmExperienceResponse[]; meta: { page: number; limit: number; total: number } }> {
    return this.farm.listExperiences(query);
  }

  @Get('experiences/:id')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Get a farm experience' })
  @ApiParam({ name: 'id', type: String })
  @ApiOkResponse({ description: 'Experience', type: FarmExperienceResponse })
  @ApiNotFoundResponse({ description: 'Experience not found' })
  getExperience(@Param('id') id: string): Promise<FarmExperienceResponse> {
    return this.farm.getExperience(id);
  }

  // ---- Training Programs ----

  @Post('programs')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('FARM_TRAINING_CREATE')
  @ApiOperation({ summary: 'Create a training program' })
  @ApiCreatedResponse({ description: 'Program created', type: TrainingProgramResponse })
  @ApiBadRequestResponse({ description: 'Validation error' })
  createProgram(@Body() dto: CreateTrainingProgramDto): Promise<TrainingProgramResponse> {
    return this.farm.createProgram(dto);
  }

  @Get('programs')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'List training programs' })
  @ApiQuery({ name: 'locationId', required: false, type: String })
  @ApiQuery({ name: 'category', required: false, type: String })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  listPrograms(
    @Query() query: FarmQueryDto,
  ): Promise<{ data: TrainingProgramResponse[]; meta: { page: number; limit: number; total: number } }> {
    return this.farm.listPrograms(query);
  }

  @Get('programs/:id')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Get a training program' })
  @ApiParam({ name: 'id', type: String })
  @ApiOkResponse({ description: 'Program', type: TrainingProgramResponse })
  @ApiNotFoundResponse({ description: 'Program not found' })
  getProgram(@Param('id') id: string): Promise<TrainingProgramResponse> {
    return this.farm.getProgram(id);
  }

  // ---- Farm Visits ----

  @Post('visits')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('FARM_VISIT_CREATE')
  @ApiOperation({ summary: 'Create a farm visit' })
  @ApiCreatedResponse({ description: 'Visit created', type: FarmVisitResponse })
  @ApiBadRequestResponse({ description: 'Validation error' })
  createVisit(
    @Body() dto: CreateFarmVisitDto,
    @CurrentUser() actor: AuthUser,
  ): Promise<FarmVisitResponse> {
    return this.farm.createVisit(dto, actor);
  }

  @Get('visits')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'List farm visits' })
  @ApiQuery({ name: 'locationId', required: false, type: String })
  @ApiQuery({ name: 'zoneId', required: false, type: String })
  @ApiQuery({ name: 'status', required: false, type: String })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  listVisits(
    @Query() query: FarmQueryDto,
  ): Promise<{ data: FarmVisitResponse[]; meta: { page: number; limit: number; total: number } }> {
    return this.farm.listVisits(query);
  }

  @Get('visits/:id')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Get a farm visit' })
  @ApiParam({ name: 'id', type: String })
  @ApiOkResponse({ description: 'Visit', type: FarmVisitResponse })
  @ApiNotFoundResponse({ description: 'Visit not found' })
  getVisit(@Param('id') id: string): Promise<FarmVisitResponse> {
    return this.farm.getVisit(id);
  }

  @Put('visits/:id')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('FARM_VISIT_UPDATE')
  @ApiOperation({ summary: 'Update a farm visit' })
  @ApiParam({ name: 'id', type: String })
  @ApiOkResponse({ description: 'Visit updated', type: FarmVisitResponse })
  updateVisit(
    @Param('id') id: string,
    @Body() dto: UpdateFarmVisitDto,
  ): Promise<FarmVisitResponse> {
    return this.farm.updateVisit(id, dto);
  }

  // ---- Farm Training Sessions ----

  @Post('training-sessions')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('FARM_TRAINING_CREATE')
  @ApiOperation({ summary: 'Create a farm training session' })
  @ApiCreatedResponse({ description: 'Session created', type: FarmTrainingSessionResponse })
  @ApiBadRequestResponse({ description: 'Validation error' })
  createSession(
    @Body() dto: CreateFarmTrainingSessionDto,
    @CurrentUser() actor: AuthUser,
  ): Promise<FarmTrainingSessionResponse> {
    return this.farm.createSession(dto, actor);
  }

  @Get('training-sessions')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'List farm training sessions' })
  @ApiQuery({ name: 'locationId', required: false, type: String })
  @ApiQuery({ name: 'status', required: false, type: String })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  listSessions(
    @Query() query: FarmQueryDto,
  ): Promise<{ data: FarmTrainingSessionResponse[]; meta: { page: number; limit: number; total: number } }> {
    return this.farm.listSessions(query);
  }

  @Get('training-sessions/:id')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Get a farm training session' })
  @ApiParam({ name: 'id', type: String })
  @ApiOkResponse({ description: 'Session', type: FarmTrainingSessionResponse })
  @ApiNotFoundResponse({ description: 'Session not found' })
  getSession(@Param('id') id: string): Promise<FarmTrainingSessionResponse> {
    return this.farm.getSession(id);
  }

  @Post('training-sessions/:id/attendance')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('FARM_ATTENDANCE')
  @ApiOperation({ summary: 'Mark attendance for a training session' })
  @ApiParam({ name: 'id', type: String })
  @ApiCreatedResponse({ description: 'Attendance marked', type: FarmTrainingAttendeeResponse })
  markAttendance(
    @Param('id') sessionId: string,
    @Body() dto: MarkFarmTrainingAttendanceDto,
    @CurrentUser() actor: AuthUser,
  ): Promise<FarmTrainingAttendeeResponse> {
    return this.farm.markAttendance(sessionId, dto, actor);
  }

  @Get('training-sessions/:id/attendees')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'List training session attendees' })
  @ApiParam({ name: 'id', type: String })
  @ApiOkResponse({ description: 'Attendees', type: [FarmTrainingAttendeeResponse] })
  listAttendees(@Param('id') sessionId: string): Promise<FarmTrainingAttendeeResponse[]> {
    return this.farm.listAttendees(sessionId);
  }
}
