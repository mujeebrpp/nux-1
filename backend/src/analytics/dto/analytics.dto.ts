import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsOptional,
  IsDateString,
  IsUUID,
  IsArray,
} from 'class-validator';

export class AnalyticsQueryDto {
  @ApiPropertyOptional({ description: 'Start date (YYYY-MM-DD)' })
  @IsOptional()
  @IsDateString()
  startDate?: string;

  @ApiPropertyOptional({ description: 'End date (YYYY-MM-DD)' })
  @IsOptional()
  @IsDateString()
  endDate?: string;

  @ApiPropertyOptional({ description: 'Location id' })
  @IsOptional()
  @IsUUID()
  locationId?: string;

  @ApiPropertyOptional({ description: 'Business area (fit, cafe, farm, shop)' })
  @IsOptional()
  @IsString()
  businessArea?: string;

  @ApiPropertyOptional({ description: 'Facility id' })
  @IsOptional()
  @IsUUID()
  facilityId?: string;

  @ApiPropertyOptional({ description: 'Booking type' })
  @IsOptional()
  @IsString()
  bookingType?: string;

  @ApiPropertyOptional({ description: 'Booking status' })
  @IsOptional()
  @IsString()
  bookingStatus?: string;

  @ApiPropertyOptional({ description: 'Payment status' })
  @IsOptional()
  @IsString()
  paymentStatus?: string;

  @ApiPropertyOptional({ description: 'Staff member id' })
  @IsOptional()
  @IsUUID()
  staffId?: string;
}

export class BookingAnalyticsResponse {
  totalBookings: number;
  confirmedBookings: number;
  cancelledBookings: number;
  completedBookings: number;
  noShowBookings: number;
  totalRevenue: string;
  totalRefunded: string;
  netRevenue: string;
  averageBookingValue: string;
  occupancyRate: string;
  byStatus: { status: string; count: number }[];
  byType: { type: string; count: number }[];
  byDay: { date: string; count: number; revenue: string }[];
}

export class CapacityAnalyticsResponse {
  totalCapacity: number;
  consumedCapacity: number;
  remainingCapacity: number;
  utilizationRate: string;
  bySlot: { slotId: string; startTime: string; endTime: string; capacity: number; consumed: number; remaining: number }[];
  byResource: { resourceId: string; name: string; capacity: number; consumed: number; utilization: string }[];
}

export class RevenueAnalyticsResponse {
  totalRevenue: string;
  totalRefunded: string;
  netRevenue: string;
  byPaymentMethod: { method: string; amount: string; count: number }[];
  byPaymentStatus: { status: string; amount: string; count: number }[];
  byDay: { date: string; revenue: string; refunded: string; net: string }[];
  byLocation: { locationId: string; name: string; revenue: string }[];
}

export class MemberAnalyticsResponse {
  totalMembers: number;
  activeMembers: number;
  expiredMembers: number;
  expiringSoon: number;
  byPlan: { planId: string; planName: string; count: number }[];
  usageByDay: { date: string; count: number }[];
}

export class CafeAnalyticsResponse {
  totalOrders: number;
  totalRevenue: string;
  averageOrderValue: string;
  byStatus: { status: string; count: number }[];
  byDay: { date: string; count: number; revenue: string }[];
  topItems: { itemId: string; name: string; quantity: number; revenue: string }[];
}

export class FarmAnalyticsResponse {
  totalVisits: number;
  totalParticipants: number;
  totalTrainingSessions: number;
  totalTrainingAttendees: number;
  byStatus: { status: string; count: number }[];
  byZone: { zoneId: string; name: string; visits: number }[];
  byDay: { date: string; visits: number }[];
}

export class ShopAnalyticsResponse {
  totalOrders: number;
  totalRevenue: string;
  totalRefunded: string;
  netRevenue: string;
  byStatus: { status: string; count: number }[];
  byPaymentStatus: { status: string; amount: string; count: number }[];
  topProducts: { productId: string; name: string; quantity: number; revenue: string }[];
  lowStock: { productId: string; name: string; sku: string; stock: number; minStock: number }[];
}

export interface Paged<T> {
  data: T[];
  meta: { page: number; limit: number; total: number };
}
