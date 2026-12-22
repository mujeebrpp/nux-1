import {
  Controller,
  Get,
  Post,
  Patch,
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
import { LocationScopeGuard } from '../common/guards/location-scope.guard';
import { RequirePermissions, Public, RequireLocation } from '../common/decorators/auth.decorators';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import type { AuthUser } from '../common/decorators/auth.decorators';
import { BookingsService } from './bookings.service';
import { PaymentsService } from '../payments/payments.service';
import {
  CreateBookingDto,
  ConfirmBookingDto,
  CancelBookingDto,
  RescheduleBookingDto,
  BookingQueryDto,
} from './dto/booking.dto';

@ApiTags('Bookings')
@ApiBearerAuth()
@Controller('bookings')
export class BookingsController {
  constructor(private readonly bookings: BookingsService, private readonly payments: PaymentsService) {}

  @Post()
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('BOOKING_CREATE')
  @ApiOperation({ summary: 'Create a booking' })
  @ApiCreatedResponse({ description: 'Booking created' })
  create(@Body() dto: CreateBookingDto, @CurrentUser() user: AuthUser) {
    return this.bookings.createBooking(dto, user.sub);
  }

  @Get()
  @UseGuards(JwtAuthGuard)
  @Public()
  @ApiOperation({ summary: 'List bookings' })
  @ApiQuery({ name: 'locationId', required: false, type: String })
  @ApiQuery({ name: 'customerId', required: false, type: String })
  @ApiQuery({ name: 'status', required: false, type: String })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  list(@Query() query: BookingQueryDto) {
    return this.bookings.listBookings(query);
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard, LocationScopeGuard)
  @RequirePermissions('BOOKING_READ')
  @ApiOperation({ summary: 'Get a booking by id' })
  @ApiParam({ name: 'id', type: String })
  get(@Param('id') id: string) {
    return this.bookings.getBooking(id);
  }

  @Post(':id/confirm')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('BOOKING_CONFIRM')
  @ApiOperation({ summary: 'Confirm a booking' })
  @ApiParam({ name: 'id', type: String })
  confirm(
    @Param('id') id: string,
    @Body() dto: ConfirmBookingDto,
    @CurrentUser() user: AuthUser,
  ) {
    return this.bookings.confirmBooking(id, user.sub, dto);
  }

  @Post(':id/cancel')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('BOOKING_CANCEL')
  @ApiOperation({ summary: 'Cancel a booking' })
  @ApiParam({ name: 'id', type: String })
  cancel(
    @Param('id') id: string,
    @Body() dto: CancelBookingDto,
    @CurrentUser() user: AuthUser,
  ) {
    return this.bookings.cancelBooking(id, dto, user.sub);
  }

  @Post(':id/reschedule')
  @UseGuards(JwtAuthGuard, PermissionsGuard, LocationScopeGuard)
  @RequirePermissions('BOOKING_RESCHEDULE')
  @RequireLocation()
  @ApiOperation({ summary: 'Reschedule a booking' })
  @ApiParam({ name: 'id', type: String })
  reschedule(
    @Param('id') id: string,
    @Body() dto: RescheduleBookingDto,
    @CurrentUser() user: AuthUser,
  ) {
    return this.bookings.rescheduleBooking(id, dto, user.sub);
  }

  @Get(':id/receipts')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'List receipts for a booking' })
  @ApiParam({ name: 'id', type: String })
  receipts(@Param('id') id: string) {
    return this.payments.getReceipts(id);
  }

  @Post(':id/receipts')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('RECEIPT_GENERATE')
  @ApiOperation({ summary: 'Generate a receipt for a booking' })
  @ApiParam({ name: 'id', type: String })
  generateReceipt(@Param('id') id: string, @CurrentUser() user: AuthUser) {
    return this.payments.generateReceipt(id, user.sub);
  }
}
