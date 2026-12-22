import {
  Controller,
  Get,
  Post,
  Patch,
  Param,
  Body,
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
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { PermissionsGuard } from '../common/guards/permissions.guard';
import { RequirePermissions } from '../common/decorators/auth.decorators';
import { CheckInService } from './check-in.service';
import { ScanQrDto, ManualCheckInDto, AttendanceUpdateDto, CompleteBookingDto } from './dto/checkin.dto';

@ApiTags('Check-in')
@ApiBearerAuth()
@Controller('check-in')
export class CheckInController {
  constructor(private readonly checkIn: CheckInService) {}

  @Post('qr/generate')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('QR_GENERATE')
  @ApiOperation({ summary: 'Generate a QR code for a confirmed booking' })
  @ApiCreatedResponse({ description: 'QR generated' })
  generateQr(@Body('bookingId') bookingId: string) {
    return this.checkIn.generateQr(bookingId, 'system');
  }

  @Post('scan')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('CHECK_IN')
  @ApiOperation({ summary: 'Scan a QR code to check in' })
  @ApiCreatedResponse({ description: 'Checked in' })
  scan(@Body() dto: ScanQrDto) {
    return this.checkIn.scan(dto);
  }

  @Post('manual')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('CHECK_IN')
  @ApiOperation({ summary: 'Manual check-in by booking reference' })
  @ApiCreatedResponse({ description: 'Checked in' })
  manual(@Body() dto: ManualCheckInDto) {
    return this.checkIn.manual(dto);
  }

  @Get('bookings/:id/attendance')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'List attendance for a booking' })
  @ApiParam({ name: 'id', type: String })
  attendance(@Param('id') id: string) {
    return this.checkIn.attendance(id);
  }

  @Patch('attendance/:id')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('ATTENDANCE_UPDATE')
  @ApiOperation({ summary: 'Update attendance status' })
  @ApiParam({ name: 'id', type: String })
  updateAttendance(@Param('id') id: string, @Body() dto: AttendanceUpdateDto) {
    return this.checkIn.updateAttendance(id, dto, 'system');
  }

  @Post('bookings/:id/complete')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('BOOKING_COMPLETE')
  @ApiOperation({ summary: 'Complete a booking session' })
  @ApiParam({ name: 'id', type: String })
  complete(@Param('id') id: string, @Body() dto: CompleteBookingDto) {
    return this.checkIn.completeBooking(id, dto, 'system');
  }
}
