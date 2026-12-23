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
import { RequirePermissions, Public } from '../common/decorators/auth.decorators';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import type { AuthUser } from '../common/decorators/auth.decorators';
import { FitService } from './fit.service';
import {
  CreateTrainerDto,
  UpdateTrainerDto,
  TrainerResponse,
  PublicTrainerResponse,
  CreateFitnessProgramDto,
  FitnessProgramResponse,
  CreateWorkoutSessionDto,
  WorkoutSessionResponse,
  MarkAttendanceDto,
  WorkoutSessionAttendeeResponse,
  CreateExerciseDto,
  ExerciseResponse,
  CreateExerciseInstructionDto,
  ExerciseInstructionResponse,
  FitQueryDto,
} from './dto/fit.dto';

@ApiTags('Fit')
@ApiBearerAuth()
@Controller('fit')
export class FitController {
  constructor(private readonly fit: FitService) {}

  // ---- Trainers ----

  @Post('trainers')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('FIT_CREATE')
  @ApiOperation({ summary: 'Create a trainer' })
  @ApiCreatedResponse({ description: 'Trainer created', type: TrainerResponse })
  @ApiBadRequestResponse({ description: 'Validation error' })
  createTrainer(@Body() dto: CreateTrainerDto): Promise<TrainerResponse> {
    return this.fit.createTrainer(dto);
  }

  @Get('coaches')
  @Public()
  @ApiOperation({ summary: 'Public coach roster (no session required)' })
  @ApiQuery({ name: 'locationId', required: false, type: String })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  listCoaches(
    @Query() query: FitQueryDto,
  ): Promise<{ data: PublicTrainerResponse[]; meta: { page: number; limit: number; total: number } }> {
    return this.fit.listPublicCoaches(query);
  }

  @Get('trainers')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'List trainers' })
  @ApiQuery({ name: 'locationId', required: false, type: String })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  listTrainers(
    @Query() query: FitQueryDto,
  ): Promise<{ data: TrainerResponse[]; meta: { page: number; limit: number; total: number } }> {
    return this.fit.listTrainers(query);
  }

  @Get('trainers/:id')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Get a trainer' })
  @ApiParam({ name: 'id', type: String })
  @ApiOkResponse({ description: 'Trainer', type: TrainerResponse })
  @ApiNotFoundResponse({ description: 'Trainer not found' })
  getTrainer(@Param('id') id: string): Promise<TrainerResponse> {
    return this.fit.getTrainer(id);
  }

  @Put('trainers/:id')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('FIT_UPDATE')
  @ApiOperation({ summary: 'Update a trainer' })
  @ApiParam({ name: 'id', type: String })
  @ApiOkResponse({ description: 'Trainer updated', type: TrainerResponse })
  updateTrainer(
    @Param('id') id: string,
    @Body() dto: UpdateTrainerDto,
  ): Promise<TrainerResponse> {
    return this.fit.updateTrainer(id, dto);
  }

  // ---- Fitness Programs ----

  @Post('programs')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('FIT_CREATE')
  @ApiOperation({ summary: 'Create a fitness program' })
  @ApiCreatedResponse({ description: 'Program created', type: FitnessProgramResponse })
  @ApiBadRequestResponse({ description: 'Validation error' })
  createProgram(@Body() dto: CreateFitnessProgramDto): Promise<FitnessProgramResponse> {
    return this.fit.createProgram(dto);
  }

  @Get('programs')
  @Public()
  @ApiOperation({ summary: 'List fitness programs' })
  @ApiQuery({ name: 'locationId', required: false, type: String })
  @ApiQuery({ name: 'trainerId', required: false, type: String })
  @ApiQuery({ name: 'category', required: false, type: String })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  listPrograms(
    @Query() query: FitQueryDto,
  ): Promise<{ data: FitnessProgramResponse[]; meta: { page: number; limit: number; total: number } }> {
    return this.fit.listPrograms(query);
  }

  @Get('programs/:id')
  @Public()
  @ApiOperation({ summary: 'Get a fitness program' })
  @ApiParam({ name: 'id', type: String })
  @ApiOkResponse({ description: 'Program', type: FitnessProgramResponse })
  @ApiNotFoundResponse({ description: 'Program not found' })
  getProgram(@Param('id') id: string): Promise<FitnessProgramResponse> {
    return this.fit.getProgram(id);
  }

  // ---- Workout Sessions ----

  @Post('sessions')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('FIT_CREATE')
  @ApiOperation({ summary: 'Create a workout session' })
  @ApiCreatedResponse({ description: 'Session created', type: WorkoutSessionResponse })
  @ApiBadRequestResponse({ description: 'Validation error' })
  createSession(
    @Body() dto: CreateWorkoutSessionDto,
    @CurrentUser() actor: AuthUser,
  ): Promise<WorkoutSessionResponse> {
    return this.fit.createSession(dto, actor);
  }

  @Get('sessions')
  @Public()
  @ApiOperation({ summary: 'List workout sessions' })
  @ApiQuery({ name: 'locationId', required: false, type: String })
  @ApiQuery({ name: 'trainerId', required: false, type: String })
  @ApiQuery({ name: 'programId', required: false, type: String })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  listSessions(
    @Query() query: FitQueryDto,
  ): Promise<{ data: WorkoutSessionResponse[]; meta: { page: number; limit: number; total: number } }> {
    return this.fit.listSessions(query);
  }

  @Get('sessions/:id')
  @Public()
  @ApiOperation({ summary: 'Get a workout session' })
  @ApiParam({ name: 'id', type: String })
  @ApiOkResponse({ description: 'Session', type: WorkoutSessionResponse })
  @ApiNotFoundResponse({ description: 'Session not found' })
  getSession(@Param('id') id: string): Promise<WorkoutSessionResponse> {
    return this.fit.getSession(id);
  }

  @Post('sessions/:id/attendance')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('FIT_ATTENDANCE')
  @ApiOperation({ summary: 'Mark attendance for a session' })
  @ApiParam({ name: 'id', type: String })
  @ApiCreatedResponse({ description: 'Attendance marked', type: WorkoutSessionAttendeeResponse })
  markAttendance(
    @Param('id') sessionId: string,
    @Body() dto: MarkAttendanceDto,
    @CurrentUser() actor: AuthUser,
  ): Promise<WorkoutSessionAttendeeResponse> {
    return this.fit.markAttendance(sessionId, dto, actor);
  }

  @Get('sessions/:id/attendees')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'List session attendees' })
  @ApiParam({ name: 'id', type: String })
  @ApiOkResponse({ description: 'Attendees', type: [WorkoutSessionAttendeeResponse] })
  listAttendees(@Param('id') sessionId: string): Promise<WorkoutSessionAttendeeResponse[]> {
    return this.fit.listAttendees(sessionId);
  }

  // ---- Exercises ----

  @Post('exercises')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('FIT_CREATE')
  @ApiOperation({ summary: 'Create an exercise' })
  @ApiCreatedResponse({ description: 'Exercise created', type: ExerciseResponse })
  @ApiBadRequestResponse({ description: 'Validation error' })
  createExercise(@Body() dto: CreateExerciseDto): Promise<ExerciseResponse> {
    return this.fit.createExercise(dto);
  }

  @Get('exercises')
  @Public()
  @ApiOperation({ summary: 'List exercises' })
  @ApiOkResponse({ description: 'Exercises', type: [ExerciseResponse] })
  listExercises(): Promise<ExerciseResponse[]> {
    return this.fit.listExercises();
  }

  // ---- Exercise Instructions ----

  @Post('exercises/:exerciseId/instructions')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('FIT_CREATE')
  @ApiOperation({ summary: 'Create an exercise instruction' })
  @ApiParam({ name: 'exerciseId', type: String })
  @ApiCreatedResponse({ description: 'Instruction created', type: ExerciseInstructionResponse })
  createInstruction(
    @Param('exerciseId') exerciseId: string,
    @Body() dto: CreateExerciseInstructionDto,
  ): Promise<ExerciseInstructionResponse> {
    return this.fit.createInstruction({ ...dto, exerciseId });
  }

  @Get('exercises/:exerciseId/instructions')
  @Public()
  @ApiOperation({ summary: 'List exercise instructions' })
  @ApiParam({ name: 'exerciseId', type: String })
  @ApiOkResponse({ description: 'Instructions', type: [ExerciseInstructionResponse] })
  listInstructions(
    @Param('exerciseId') exerciseId: string,
  ): Promise<ExerciseInstructionResponse[]> {
    return this.fit.listInstructions(exerciseId);
  }
}
