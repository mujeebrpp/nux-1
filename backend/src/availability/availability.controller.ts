import {
  Controller,
  Get,
  Post,
  Query,
  Body,
  UseGuards,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiOkResponse,
  ApiBadRequestResponse,
  ApiNotFoundResponse,
  ApiBearerAuth,
  ApiQuery,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Public } from '../common/decorators/auth.decorators';
import { AvailabilityService } from './availability.service';
import { AvailabilityQueryDto, AvailabilityValidateDto } from './dto/availability.dto';

@ApiTags('Availability')
@ApiBearerAuth()
@Controller('availability')
export class AvailabilityController {
  constructor(private readonly availability: AvailabilityService) {}

  @Get()
  @Public()
  @ApiOperation({ summary: 'Check availability for a location and date' })
  @ApiQuery({ name: 'locationId', type: String })
  @ApiQuery({ name: 'date', type: String })
  @ApiQuery({ name: 'participants', required: false, type: Number })
  @ApiQuery({ name: 'category', required: false, type: String })
  getAvailability(@Query() query: AvailabilityQueryDto) {
    return this.availability.availability(query);
  }

  @Get('calendar')
  @Public()
  @ApiOperation({ summary: 'Availability calendar summary' })
  @ApiQuery({ name: 'locationId', type: String })
  @ApiQuery({ name: 'date', type: String })
  @ApiQuery({ name: 'participants', required: false, type: Number })
  calendar(@Query() query: AvailabilityQueryDto) {
    return this.availability.calendar(query);
  }

  @Get('slots')
  @Public()
  @ApiOperation({ summary: 'List available slots' })
  @ApiQuery({ name: 'locationId', type: String })
  @ApiQuery({ name: 'date', type: String })
  @ApiQuery({ name: 'participants', required: false, type: Number })
  slots(@Query() query: AvailabilityQueryDto) {
    return this.availability.slots(query);
  }

  @Get('resources')
  @Public()
  @ApiOperation({ summary: 'List resources for a location' })
  @ApiQuery({ name: 'locationId', type: String })
  resources(@Query() query: AvailabilityQueryDto) {
    return this.availability.resources(query);
  }

  @Post('validate')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Validate slot availability before booking' })
  @ApiOkResponse({ description: 'Validation result' })
  validate(@Body() dto: AvailabilityValidateDto) {
    return this.availability.validate(dto);
  }
}
