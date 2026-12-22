import {
  Controller,
  Get,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiOkResponse,
  ApiBearerAuth,
  ApiQuery,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { PermissionsGuard } from '../common/guards/permissions.guard';
import { RequirePermissions } from '../common/decorators/auth.decorators';
import { AnalyticsService } from './analytics.service';
import {
  AnalyticsQueryDto,
  BookingAnalyticsResponse,
  CapacityAnalyticsResponse,
  RevenueAnalyticsResponse,
  MemberAnalyticsResponse,
  CafeAnalyticsResponse,
  FarmAnalyticsResponse,
  ShopAnalyticsResponse,
} from './dto/analytics.dto';

@ApiTags('Analytics')
@ApiBearerAuth()
@Controller('analytics')
export class AnalyticsController {
  constructor(private readonly analytics: AnalyticsService) {}

  @Get('bookings')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('REPORT_READ')
  @ApiOperation({ summary: 'Booking analytics' })
  @ApiOkResponse({ description: 'Booking analytics', type: BookingAnalyticsResponse })
  @ApiQuery({ name: 'startDate', required: false, type: String })
  @ApiQuery({ name: 'endDate', required: false, type: String })
  @ApiQuery({ name: 'locationId', required: false, type: String })
  @ApiQuery({ name: 'businessArea', required: false, type: String })
  @ApiQuery({ name: 'facilityId', required: false, type: String })
  @ApiQuery({ name: 'bookingType', required: false, type: String })
  @ApiQuery({ name: 'bookingStatus', required: false, type: String })
  @ApiQuery({ name: 'paymentStatus', required: false, type: String })
  @ApiQuery({ name: 'staffId', required: false, type: String })
  bookingAnalytics(@Query() query: AnalyticsQueryDto): Promise<BookingAnalyticsResponse> {
    return this.analytics.bookingAnalytics(query);
  }

  @Get('capacity')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('REPORT_READ')
  @ApiOperation({ summary: 'Capacity analytics' })
  @ApiOkResponse({ description: 'Capacity analytics', type: CapacityAnalyticsResponse })
  @ApiQuery({ name: 'startDate', required: false, type: String })
  @ApiQuery({ name: 'endDate', required: false, type: String })
  @ApiQuery({ name: 'locationId', required: false, type: String })
  capacityAnalytics(@Query() query: AnalyticsQueryDto): Promise<CapacityAnalyticsResponse> {
    return this.analytics.capacityAnalytics(query);
  }

  @Get('revenue')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('REPORT_READ')
  @ApiOperation({ summary: 'Revenue analytics' })
  @ApiOkResponse({ description: 'Revenue analytics', type: RevenueAnalyticsResponse })
  @ApiQuery({ name: 'startDate', required: false, type: String })
  @ApiQuery({ name: 'endDate', required: false, type: String })
  @ApiQuery({ name: 'locationId', required: false, type: String })
  revenueAnalytics(@Query() query: AnalyticsQueryDto): Promise<RevenueAnalyticsResponse> {
    return this.analytics.revenueAnalytics(query);
  }

  @Get('members')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('REPORT_READ')
  @ApiOperation({ summary: 'Member analytics' })
  @ApiOkResponse({ description: 'Member analytics', type: MemberAnalyticsResponse })
  @ApiQuery({ name: 'startDate', required: false, type: String })
  @ApiQuery({ name: 'endDate', required: false, type: String })
  @ApiQuery({ name: 'locationId', required: false, type: String })
  memberAnalytics(@Query() query: AnalyticsQueryDto): Promise<MemberAnalyticsResponse> {
    return this.analytics.memberAnalytics(query);
  }

  @Get('cafe')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('REPORT_READ')
  @ApiOperation({ summary: 'Cafe analytics' })
  @ApiOkResponse({ description: 'Cafe analytics', type: CafeAnalyticsResponse })
  @ApiQuery({ name: 'startDate', required: false, type: String })
  @ApiQuery({ name: 'endDate', required: false, type: String })
  @ApiQuery({ name: 'locationId', required: false, type: String })
  cafeAnalytics(@Query() query: AnalyticsQueryDto): Promise<CafeAnalyticsResponse> {
    return this.analytics.cafeAnalytics(query);
  }

  @Get('farm')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('REPORT_READ')
  @ApiOperation({ summary: 'Farm analytics' })
  @ApiOkResponse({ description: 'Farm analytics', type: FarmAnalyticsResponse })
  @ApiQuery({ name: 'startDate', required: false, type: String })
  @ApiQuery({ name: 'endDate', required: false, type: String })
  @ApiQuery({ name: 'locationId', required: false, type: String })
  farmAnalytics(@Query() query: AnalyticsQueryDto): Promise<FarmAnalyticsResponse> {
    return this.analytics.farmAnalytics(query);
  }

  @Get('shop')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions('REPORT_READ')
  @ApiOperation({ summary: 'Shop analytics' })
  @ApiOkResponse({ description: 'Shop analytics', type: ShopAnalyticsResponse })
  @ApiQuery({ name: 'startDate', required: false, type: String })
  @ApiQuery({ name: 'endDate', required: false, type: String })
  @ApiQuery({ name: 'locationId', required: false, type: String })
  shopAnalytics(@Query() query: AnalyticsQueryDto): Promise<ShopAnalyticsResponse> {
    return this.analytics.shopAnalytics(query);
  }
}
