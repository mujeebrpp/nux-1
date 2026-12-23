import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import type { Prisma } from '@prisma/client';
import {
  AnalyticsQueryDto,
  BookingAnalyticsResponse,
  CapacityAnalyticsResponse,
  RevenueAnalyticsResponse,
  MemberAnalyticsResponse,
  CafeAnalyticsResponse,
  FarmAnalyticsResponse,
  ShopAnalyticsResponse,
  Paged,
} from './dto/analytics.dto';

const BK = (prisma: PrismaService) => (prisma as any).booking;
const PAY = (prisma: PrismaService) => (prisma as any).payment;
const REF = (prisma: PrismaService) => (prisma as any).refund;
const CAP = (prisma: PrismaService) => (prisma as any).capacityAllocation;
const SLOT = (prisma: PrismaService) => (prisma as any).slot;
const MEM = (prisma: PrismaService) => (prisma as any).membership;
const CAFE_ORDER = (prisma: PrismaService) => (prisma as any).cafeOrder;
const CAFE_ITEM = (prisma: PrismaService) => (prisma as any).cafeOrderItem;
const FARM_VISIT = (prisma: PrismaService) => (prisma as any).farmVisit;
const FARM_SESSION = (prisma: PrismaService) => (prisma as any).farmTrainingSession;
const FARM_ATTENDEE = (prisma: PrismaService) => (prisma as any).farmTrainingAttendee;
const SHOP_ORDER = (prisma: PrismaService) => (prisma as any).salesOrder;
const SHOP_ITEM = (prisma: PrismaService) => (prisma as any).salesOrderItem;
const SHOP_PROD = (prisma: PrismaService) => (prisma as any).product;
const SHOP_RETURN = (prisma: PrismaService) => (prisma as any).productReturn;

function baseDateFilter(query: AnalyticsQueryDto): any {
  const where: any = {};
  if (query.startDate) where.createdAt = { gte: new Date(query.startDate) };
  if (query.endDate) {
    where.createdAt = where.createdAt
      ? { ...where.createdAt, lte: new Date(query.endDate) }
      : { lte: new Date(query.endDate) };
  }
  if (query.locationId) where.locationId = query.locationId;
  return where;
}

function toDecimal(value: any): number {
  return value === null || value === undefined ? 0 : Number(value);
}

@Injectable()
export class AnalyticsService {
  constructor(private readonly prisma: PrismaService) {}

  // ---- Booking Analytics ----

  async bookingAnalytics(query: AnalyticsQueryDto): Promise<BookingAnalyticsResponse> {
    const where = baseDateFilter(query);
    if (query.bookingType) where.bookingType = query.bookingType;
    if (query.bookingStatus) where.status = query.bookingStatus;

    const [
      totalBookings,
      confirmedBookings,
      cancelledBookings,
      completedBookings,
      noShowBookings,
      byStatus,
      byType,
      byDay,
    ] = await Promise.all([
      BK(this.prisma).count({ where }),
      BK(this.prisma).count({ where: { ...where, status: 'CONFIRMED' } }),
      BK(this.prisma).count({ where: { ...where, status: 'CANCELLED' } }),
      BK(this.prisma).count({ where: { ...where, status: 'COMPLETED' } }),
      BK(this.prisma).count({ where: { ...where, status: 'NO_SHOW' } }),
      BK(this.prisma).groupBy({
        by: ['status'],
        where,
        _count: { status: true },
        orderBy: { _count: { status: 'desc' } },
      }),
      BK(this.prisma).groupBy({
        by: ['bookingType'],
        where,
        _count: { bookingType: true },
        orderBy: { _count: { bookingType: 'desc' } },
      }),
      BK(this.prisma).groupBy({
        by: ['slotDate'],
        where,
        _count: { slotDate: true },
        orderBy: { slotDate: 'asc' },
        take: 30,
      }),
    ]);

    const payments = await PAY(this.prisma).findMany({
      where: { ...where, status: 'PAID' },
      select: { amount: true },
    });
    const totalPaid = payments.reduce((sum, p) => sum + toDecimal(p.amount), 0);

    const refunds = await REF(this.prisma).findMany({
      where: { ...baseDateFilter(query), status: 'COMPLETED' },
      select: { amount: true },
    });
    const totalRefunded = refunds.reduce((sum, r) => sum + toDecimal(r.amount), 0);

    return {
      totalBookings,
      confirmedBookings,
      cancelledBookings,
      completedBookings,
      noShowBookings,
      totalRevenue: totalPaid.toFixed(2),
      totalRefunded: totalRefunded.toFixed(2),
      netRevenue: (totalPaid - totalRefunded).toFixed(2),
      averageBookingValue: totalBookings > 0 ? (totalPaid / totalBookings).toFixed(2) : '0',
      occupancyRate: '0',
      byStatus: byStatus.map((b: any) => ({ status: b.status, count: b._count.status })),
      byType: byType.map((b: any) => ({ type: b.bookingType, count: b._count.bookingType })),
      byDay: byDay.map((b: any) => ({ date: b.slotDate, count: b._count.slotDate, revenue: '0' })),
    };
  }

  // ---- Capacity Analytics ----

  async capacityAnalytics(query: AnalyticsQueryDto): Promise<CapacityAnalyticsResponse> {
    // CapacityAllocation has no `createdAt`/`locationId` columns: it carries
    // `allocatedAt`, and location scope lives on the related slot.
    const where: any = { releasedAt: null };
    if (query.startDate) where.allocatedAt = { gte: new Date(query.startDate) };
    if (query.endDate) {
      where.allocatedAt = where.allocatedAt
        ? { ...where.allocatedAt, lte: new Date(query.endDate) }
        : { lte: new Date(query.endDate) };
    }
    if (query.locationId) where.slot = { locationId: query.locationId };

    const allocations = await CAP(this.prisma).findMany({
      where,
      include: { slot: true, resource: true },
    });

    let consumed = 0;
    const bySlotMap = new Map<string, { capacity: number; consumed: number; startTime: string; endTime: string }>();
    const byResourceMap = new Map<string, { name: string; capacity: number; consumed: number }>();

    for (const alloc of allocations) {
      consumed += toDecimal(alloc.quantity);
      const slot = alloc.slot;
      if (slot) {
        if (!bySlotMap.has(slot.id)) {
          bySlotMap.set(slot.id, { capacity: toDecimal(slot.capacity), consumed: 0, startTime: slot.startTime, endTime: slot.endTime });
        }
        bySlotMap.get(slot.id)!.consumed += toDecimal(alloc.quantity);
      }
      if (alloc.resourceId) {
        const res = alloc.resource;
        if (res) {
          if (!byResourceMap.has(alloc.resourceId)) {
            byResourceMap.set(alloc.resourceId, { name: res.name, capacity: toDecimal(res.capacity), consumed: 0 });
          }
          byResourceMap.get(alloc.resourceId)!.consumed += toDecimal(alloc.quantity);
        }
      }
    }

    const totalCapacity = Array.from(bySlotMap.values()).reduce((sum, s) => sum + s.capacity, 0);
    const remainingCapacity = Math.max(totalCapacity - consumed, 0);

    return {
      totalCapacity,
      consumedCapacity: consumed,
      remainingCapacity,
      utilizationRate: totalCapacity > 0 ? ((consumed / totalCapacity) * 100).toFixed(2) : '0',
      bySlot: Array.from(bySlotMap.entries()).map(([id, v]) => ({
        slotId: id,
        startTime: v.startTime,
        endTime: v.endTime,
        capacity: v.capacity,
        consumed: v.consumed,
        remaining: Math.max(v.capacity - v.consumed, 0),
      })),
      byResource: Array.from(byResourceMap.entries()).map(([id, v]) => ({
        resourceId: id,
        name: v.name,
        capacity: v.capacity,
        consumed: v.consumed,
        utilization: v.capacity > 0 ? ((v.consumed / v.capacity) * 100).toFixed(2) : '0',
      })),
    };
  }

  // ---- Revenue Analytics ----

  async revenueAnalytics(query: AnalyticsQueryDto): Promise<RevenueAnalyticsResponse> {
    const where = baseDateFilter(query);
    const payments = await PAY(this.prisma).findMany({ where: { ...where, status: 'PAID' } });
    const totalRevenue = payments.reduce((sum, p) => sum + toDecimal(p.amount), 0);

    const refunds = await REF(this.prisma).findMany({ where: { ...baseDateFilter(query), status: 'COMPLETED' } });
    const totalRefunded = refunds.reduce((sum, r) => sum + toDecimal(r.amount), 0);

    const byPaymentMethod = payments.reduce((acc: any, p) => {
      const key = p.method;
      if (!acc[key]) acc[key] = { method: key, amount: 0, count: 0 };
      acc[key].amount += toDecimal(p.amount);
      acc[key].count += 1;
      return acc;
    }, {});

    const byPaymentStatus = await PAY(this.prisma).groupBy({
      by: ['status'],
      where,
      _sum: { amount: true },
      _count: { status: true },
    });

    const byDayMap = new Map<string, { revenue: number; refunded: number }>();
    for (const p of payments) {
      const d = p.createdAt!.toISOString().split('T')[0];
      if (!byDayMap.has(d)) byDayMap.set(d, { revenue: 0, refunded: 0 });
      byDayMap.get(d)!.revenue += toDecimal(p.amount);
    }
    for (const r of refunds) {
      const d = r.createdAt!.toISOString().split('T')[0];
      if (!byDayMap.has(d)) byDayMap.set(d, { revenue: 0, refunded: 0 });
      byDayMap.get(d)!.refunded += toDecimal(r.amount);
    }

    return {
      totalRevenue: totalRevenue.toFixed(2),
      totalRefunded: totalRefunded.toFixed(2),
      netRevenue: (totalRevenue - totalRefunded).toFixed(2),
      byPaymentMethod: Object.values(byPaymentMethod).map((m: any) => ({ method: m.method, amount: m.amount.toFixed(2), count: m.count })),
      byPaymentStatus: byPaymentStatus.map((b: any) => ({ status: b.status, amount: toDecimal(b._sum.amount).toFixed(2), count: b._count.status })),
      byDay: Array.from(byDayMap.entries()).map(([date, v]) => ({ date, revenue: v.revenue.toFixed(2), refunded: v.refunded.toFixed(2), net: (v.revenue - v.refunded).toFixed(2) })),
      byLocation: [],
    };
  }

  // ---- Member Analytics ----

  async memberAnalytics(query: AnalyticsQueryDto): Promise<MemberAnalyticsResponse> {
    const where = baseDateFilter(query);
    const memberships = await MEM(this.prisma).findMany({ where });
    const totalMembers = memberships.length;
    const activeMembers = memberships.filter((m: any) => m.isActive && new Date(m.endDate) > new Date()).length;
    const expiredMembers = totalMembers - activeMembers;

    const byPlanMap = new Map<string, { planName: string; count: number }>();
    for (const m of memberships) {
      const key = m.planId;
      if (!byPlanMap.has(key)) byPlanMap.set(key, { planName: `Plan ${key}`, count: 0 });
      byPlanMap.get(key)!.count += 1;
    }

    return {
      totalMembers,
      activeMembers,
      expiredMembers,
      expiringSoon: 0,
      byPlan: Array.from(byPlanMap.entries()).map(([id, v]) => ({ planId: id, planName: v.planName, count: v.count })),
      usageByDay: [],
    };
  }

  // ---- Cafe Analytics ----

  async cafeAnalytics(query: AnalyticsQueryDto): Promise<CafeAnalyticsResponse> {
    const where = baseDateFilter(query);
    const orders = await CAFE_ORDER(this.prisma).findMany({
      where,
      include: { items: true },
    });
    const totalOrders = orders.length;
    const totalRevenue = orders.reduce((sum, o) => sum + toDecimal(o.totalAmount), 0);

    const byStatus = await CAFE_ORDER(this.prisma).groupBy({
      by: ['status'],
      where,
      _count: { status: true },
    });

    const byDayMap = new Map<string, { count: number; revenue: number }>();
    for (const o of orders) {
      const d = o.createdAt!.toISOString().split('T')[0];
      if (!byDayMap.has(d)) byDayMap.set(d, { count: 0, revenue: 0 });
      byDayMap.get(d)!.count += 1;
      byDayMap.get(d)!.revenue += toDecimal(o.totalAmount);
    }

    const itemQtyMap = new Map<string, { name: string; quantity: number; revenue: number }>();
    for (const o of orders) {
      for (const item of o.items) {
        if (!itemQtyMap.has(item.menuItemId)) {
          itemQtyMap.set(item.menuItemId, { name: `Item ${item.menuItemId}`, quantity: 0, revenue: 0 });
        }
        itemQtyMap.get(item.menuItemId)!.quantity += toDecimal(item.quantity);
        itemQtyMap.get(item.menuItemId)!.revenue += toDecimal(item.totalPrice);
      }
    }

    return {
      totalOrders,
      totalRevenue: totalRevenue.toFixed(2),
      averageOrderValue: totalOrders > 0 ? (totalRevenue / totalOrders).toFixed(2) : '0',
      byStatus: byStatus.map((b: any) => ({ status: b.status, count: b._count.status })),
      byDay: Array.from(byDayMap.entries()).map(([date, v]) => ({ date, count: v.count, revenue: v.revenue.toFixed(2) })),
      topItems: Array.from(itemQtyMap.entries()).map(([id, v]) => ({ itemId: id, name: v.name, quantity: v.quantity, revenue: v.revenue.toFixed(2) })),
    };
  }

  // ---- Farm Analytics ----

  async farmAnalytics(query: AnalyticsQueryDto): Promise<FarmAnalyticsResponse> {
    const where = baseDateFilter(query);
    const visits = await FARM_VISIT(this.prisma).findMany({ where });
    const totalVisits = visits.length;
    const totalParticipants = visits.reduce((sum, v) => sum + toDecimal(v.participantCount), 0);

    const sessions = await FARM_SESSION(this.prisma).findMany({ where });
    const totalTrainingSessions = sessions.length;
    const totalTrainingAttendees = await FARM_ATTENDEE(this.prisma).count({ where: { sessionId: { in: sessions.map((s: any) => s.id) } } });

    const byStatus = await FARM_VISIT(this.prisma).groupBy({
      by: ['status'],
      where,
      _count: { status: true },
    });

    const byZoneMap = new Map<string, { name: string; visits: number }>();
    for (const v of visits) {
      if (v.zoneId) {
        if (!byZoneMap.has(v.zoneId)) byZoneMap.set(v.zoneId, { name: `Zone ${v.zoneId}`, visits: 0 });
        byZoneMap.get(v.zoneId)!.visits += 1;
      }
    }

    const byDayMap = new Map<string, number>();
    for (const v of visits) {
      const d = v.visitDate!.toISOString().split('T')[0];
      byDayMap.set(d, (byDayMap.get(d) || 0) + 1);
    }

    return {
      totalVisits,
      totalParticipants,
      totalTrainingSessions,
      totalTrainingAttendees,
      byStatus: byStatus.map((b: any) => ({ status: b.status, count: b._count.status })),
      byZone: Array.from(byZoneMap.entries()).map(([id, v]) => ({ zoneId: id, name: v.name, visits: v.visits })),
      byDay: Array.from(byDayMap.entries()).map(([date, count]) => ({ date, visits: count })),
    };
  }

  // ---- Shop Analytics ----

  async shopAnalytics(query: AnalyticsQueryDto): Promise<ShopAnalyticsResponse> {
    const where = baseDateFilter(query);
    const orders = await SHOP_ORDER(this.prisma).findMany({ where, include: { items: true } });
    const totalOrders = orders.length;
    const totalRevenue = orders.reduce((sum, o) => sum + toDecimal(o.totalAmount), 0);

    const refunds = await SHOP_RETURN(this.prisma).findMany({ where: { ...baseDateFilter(query), status: 'COMPLETED' } });
    const totalRefunded = refunds.reduce((sum, r) => sum + toDecimal(r.refundAmount), 0);

    const byStatus = await SHOP_ORDER(this.prisma).groupBy({
      by: ['status'],
      where,
      _count: { status: true },
    });

    const byPaymentStatus = await SHOP_ORDER(this.prisma).groupBy({
      by: ['paymentStatus'],
      where,
      _sum: { totalAmount: true },
      _count: { paymentStatus: true },
    });

    const itemQtyMap = new Map<string, { name: string; quantity: number; revenue: number }>();
    for (const o of orders) {
      for (const item of o.items) {
        if (!itemQtyMap.has(item.productId)) {
          itemQtyMap.set(item.productId, { name: `Product ${item.productId}`, quantity: 0, revenue: 0 });
        }
        itemQtyMap.get(item.productId)!.quantity += toDecimal(item.quantity);
        itemQtyMap.get(item.productId)!.revenue += toDecimal(item.totalPrice);
      }
    }

    const lowStock = await SHOP_PROD(this.prisma).findMany({
      where: { stockQuantity: { lt: 10 }, isActive: true },
      take: 10,
    });

    return {
      totalOrders,
      totalRevenue: totalRevenue.toFixed(2),
      totalRefunded: totalRefunded.toFixed(2),
      netRevenue: (totalRevenue - totalRefunded).toFixed(2),
      byStatus: byStatus.map((b: any) => ({ status: b.status, count: b._count.status })),
      byPaymentStatus: byPaymentStatus.map((b: any) => ({ status: b.paymentStatus, amount: toDecimal(b._sum.totalAmount).toFixed(2), count: b._count.paymentStatus })),
      topProducts: Array.from(itemQtyMap.entries()).map(([id, v]) => ({ productId: id, name: v.name, quantity: v.quantity, revenue: v.revenue.toFixed(2) })),
      lowStock: lowStock.map((p: any) => ({ productId: p.id, name: p.name, sku: p.sku, stock: p.stockQuantity, minStock: p.minStockLevel })),
    };
  }
}
