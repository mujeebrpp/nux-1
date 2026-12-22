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
import { RequirePermissions, Public } from '../common/decorators/auth.decorators';
import { SchedulingService } from './scheduling.service';
import {
  CreateScheduleTemplateDto,
  UpdateScheduleTemplateDto,
  SlotQueryDto,
  GenerateSlotsDto,
} from './dto/scheduling.dto';

@ApiTags('Scheduling')
@ApiBearerAuth()
@Controller('scheduling')
export class SchedulingController {
  constructor(private readonly scheduling: SchedulingService) {}

  @Post('templates')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('SCHEDULE_CREATE')
  @ApiOperation({ summary: 'Create a schedule template' })
  @ApiCreatedResponse({ description: 'Template created' })
  createTemplate(@Body() dto: CreateScheduleTemplateDto) {
    return this.scheduling.createTemplate(dto);
  }

  @Get('templates')
  @Public()
  @ApiOperation({ summary: 'List schedule templates' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  listTemplates(@Query('page') page?: string, @Query('limit') limit?: string) {
    return this.scheduling.listTemplates(
      page ? parseInt(page, 10) : 1,
      limit ? parseInt(limit, 10) : 10,
    );
  }

  @Get('templates/:id')
  @Public()
  @ApiOperation({ summary: 'Get a schedule template' })
  @ApiParam({ name: 'id', type: String })
  getTemplate(@Param('id') id: string) {
    return this.scheduling.getTemplate(id);
  }

  @Put('templates/:id')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('SCHEDULE_UPDATE')
  @ApiOperation({ summary: 'Update a schedule template' })
  @ApiParam({ name: 'id', type: String })
  updateTemplate(@Param('id') id: string, @Body() dto: UpdateScheduleTemplateDto) {
    return this.scheduling.updateTemplate(id, dto);
  }

  @Delete('templates/:id')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('SCHEDULE_DELETE')
  @ApiOperation({ summary: 'Delete a schedule template' })
  @ApiParam({ name: 'id', type: String })
  deleteTemplate(@Param('id') id: string) {
    return this.scheduling.deleteTemplate(id);
  }

  @Get('slots')
  @Public()
  @ApiOperation({ summary: 'List slots' })
  @ApiQuery({ name: 'locationId', required: false, type: String })
  @ApiQuery({ name: 'date', required: false, type: String })
  @ApiQuery({ name: 'resourceId', required: false, type: String })
  @ApiQuery({ name: 'isAvailable', required: false, type: Boolean })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  listSlots(@Query() query: SlotQueryDto) {
    return this.scheduling.listSlots(query);
  }

  @Get('slots/:id')
  @UseGuards(JwtAuthGuard)
  @Public()
  @ApiOperation({ summary: 'Get a slot' })
  @ApiParam({ name: 'id', type: String })
  getSlot(@Param('id') id: string) {
    return this.scheduling.getSlot(id);
  }

  @Post('slots/generate')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('SCHEDULE_GENERATE')
  @ApiOperation({ summary: 'Generate slots from a template' })
  @ApiCreatedResponse({ description: 'Slots generated' })
  generateSlots(@Body() dto: GenerateSlotsDto) {
    return this.scheduling.generateSlots(dto);
  }
}
