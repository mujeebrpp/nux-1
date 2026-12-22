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
  ApiBearerAuth,
  ApiParam,
  ApiQuery,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { PermissionsGuard } from '../common/guards/permissions.guard';
import { RequirePermissions } from '../common/decorators/auth.decorators';
import { HolidaysService } from './holidays.service';
import { CreateHolidayDto, UpdateHolidayDto } from './dto/holiday.dto';

@ApiTags('Holidays')
@ApiBearerAuth()
@Controller('holidays')
export class HolidaysController {
  constructor(private readonly holidays: HolidaysService) {}

  @Post()
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('HOLIDAY_CREATE')
  @ApiOperation({ summary: 'Create a holiday' })
  @ApiCreatedResponse({ description: 'Holiday created' })
  create(@Body() dto: CreateHolidayDto) {
    return this.holidays.create(dto);
  }

  @Get()
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'List holidays' })
  @ApiQuery({ name: 'locationId', required: false, type: String })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  list(@Query('page') page?: string, @Query('limit') limit?: string, @Query('locationId') locationId?: string) {
    return this.holidays.list(page ? parseInt(page, 10) : 1, limit ? parseInt(limit, 10) : 10, locationId);
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Get a holiday' })
  @ApiParam({ name: 'id', type: String })
  get(@Param('id') id: string) {
    return this.holidays.get(id);
  }

  @Put(':id')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('HOLIDAY_UPDATE')
  @ApiOperation({ summary: 'Update a holiday' })
  @ApiParam({ name: 'id', type: String })
  update(@Param('id') id: string, @Body() dto: UpdateHolidayDto) {
    return this.holidays.update(id, dto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('HOLIDAY_DELETE')
  @ApiOperation({ summary: 'Delete a holiday' })
  @ApiParam({ name: 'id', type: String })
  remove(@Param('id') id: string) {
    return this.holidays.remove(id);
  }
}
