import { inject, ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import {
  BookingAnalyticsResponse,
  CapacityAnalyticsResponse,
  RevenueAnalyticsResponse,
  MemberAnalyticsResponse,
  CafeAnalyticsResponse,
  FarmAnalyticsResponse,
  ShopAnalyticsResponse,
  AnalyticsQueryDto,
} from '../../models/api.models';

@Component({
  selector: 'app-analytics-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="page">
      <h1>Analytics</h1>
      <p class="hint">View platform analytics across bookings, capacity, revenue, members, cafe, farm, and shop.</p>
      @if (loading) {
        <p class="loading">Loading analytics data…</p>
      } @else if (errorMsg) {
        <div class="error">{{ errorMsg }}</div>
      } @else {
        <div class="filter-bar">
          <label>Date From</label>
          <input [(ngModel)]="query.startDate" type="date" />
          <label>Date To</label>
          <input [(ngModel)]="query.endDate" type="date" />
          <label>Location</label>
          <input [(ngModel)]="query.locationId" placeholder="Location ID" />
          <button class="btn" (click)="refresh()">Refresh</button>
        </div>

        <div class="grid grid-2">
          <div class="card">
            <h3>Bookings</h3>
            <div class="metric-row"><span>Total:</span> <strong>{{ bookings.totalBookings }}</strong></div>
            <div class="metric-row"><span>Confirmed:</span> <strong>{{ bookings.confirmedBookings }}</strong></div>
            <div class="metric-row"><span>Cancelled:</span> <strong>{{ bookings.cancelledBookings }}</strong></div>
            <div class="metric-row"><span>Completed:</span> <strong>{{ bookings.completedBookings }}</strong></div>
            <div class="metric-row"><span>No-Show:</span> <strong>{{ bookings.noShowBookings }}</strong></div>
            <div class="metric-row"><span>Revenue:</span> <strong>₹{{ bookings.totalRevenue }}</strong></div>
            <div class="metric-row"><span>Net Revenue:</span> <strong>₹{{ bookings.netRevenue }}</strong></div>
          </div>

          <div class="card">
            <h3>Capacity</h3>
            <div class="metric-row"><span>Total Capacity:</span> <strong>{{ capacity.totalCapacity }}</strong></div>
            <div class="metric-row"><span>Consumed:</span> <strong>{{ capacity.consumedCapacity }}</strong></div>
            <div class="metric-row"><span>Remaining:</span> <strong>{{ capacity.remainingCapacity }}</strong></div>
            <div class="metric-row"><span>Utilization:</span> <strong>{{ capacity.utilizationRate }}%</strong></div>
          </div>

          <div class="card">
            <h3>Revenue</h3>
            <div class="metric-row"><span>Total:</span> <strong>₹{{ revenue.totalRevenue }}</strong></div>
            <div class="metric-row"><span>Refunded:</span> <strong>₹{{ revenue.totalRefunded }}</strong></div>
            <div class="metric-row"><span>Net:</span> <strong>₹{{ revenue.netRevenue }}</strong></div>
          </div>

          <div class="card">
            <h3>Members</h3>
            <div class="metric-row"><span>Total:</span> <strong>{{ members.totalMembers }}</strong></div>
            <div class="metric-row"><span>Active:</span> <strong>{{ members.activeMembers }}</strong></div>
            <div class="metric-row"><span>Expired:</span> <strong>{{ members.expiredMembers }}</strong></div>
          </div>

          <div class="card">
            <h3>Cafe</h3>
            <div class="metric-row"><span>Orders:</span> <strong>{{ cafe.totalOrders }}</strong></div>
            <div class="metric-row"><span>Revenue:</span> <strong>₹{{ cafe.totalRevenue }}</strong></div>
            <div class="metric-row"><span>Avg Order:</span> <strong>₹{{ cafe.averageOrderValue }}</strong></div>
          </div>

          <div class="card">
            <h3>Farm</h3>
            <div class="metric-row"><span>Visits:</span> <strong>{{ farm.totalVisits }}</strong></div>
            <div class="metric-row"><span>Participants:</span> <strong>{{ farm.totalParticipants }}</strong></div>
            <div class="metric-row"><span>Training:</span> <strong>{{ farm.totalTrainingSessions }}</strong></div>
          </div>

          <div class="card">
            <h3>Shop</h3>
            <div class="metric-row"><span>Orders:</span> <strong>{{ shop.totalOrders }}</strong></div>
            <div class="metric-row"><span>Revenue:</span> <strong>₹{{ shop.totalRevenue }}</strong></div>
            <div class="metric-row"><span>Refunded:</span> <strong>₹{{ shop.totalRefunded }}</strong></div>
            <div class="metric-row"><span>Net:</span> <strong>₹{{ shop.netRevenue }}</strong></div>
          </div>
        </div>

        <div class="section">
          <h3>Booking Status</h3>
          <table class="table">
            <thead>
              <tr>
                <th>Status</th>
                <th>Count</th>
              </tr>
            </thead>
            <tbody>
              @for (b of bookings.byStatus; track b.status) {
                <tr>
                  <td data-label="Status">{{ b.status }}</td>
                  <td data-label="Count">{{ b.count }}</td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      }
    </div>
  `,
  styles: [],
})
export class AnalyticsDashboardComponent implements OnInit {
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly api = inject(ApiService);
  bookings: BookingAnalyticsResponse = {
    totalBookings: 0, confirmedBookings: 0, cancelledBookings: 0,
    completedBookings: 0, noShowBookings: 0, totalRevenue: '0',
    totalRefunded: '0', netRevenue: '0', averageBookingValue: '0',
    occupancyRate: '0', byStatus: [], byType: [], byDay: [],
  };
  capacity: CapacityAnalyticsResponse = {
    totalCapacity: 0, consumedCapacity: 0, remainingCapacity: 0,
    utilizationRate: '0', bySlot: [], byResource: [],
  };
  revenue: RevenueAnalyticsResponse = {
    totalRevenue: '0', totalRefunded: '0', netRevenue: '0',
    byPaymentMethod: [], byPaymentStatus: [], byDay: [], byLocation: [],
  };
  members: MemberAnalyticsResponse = {
    totalMembers: 0, activeMembers: 0, expiredMembers: 0, expiringSoon: 0,
    byPlan: [], usageByDay: [],
  };
  cafe: CafeAnalyticsResponse = {
    totalOrders: 0, totalRevenue: '0', averageOrderValue: '0',
    byStatus: [], byDay: [], topItems: [],
  };
  farm: FarmAnalyticsResponse = {
    totalVisits: 0, totalParticipants: 0, totalTrainingSessions: 0,
    totalTrainingAttendees: 0, byStatus: [], byZone: [], byDay: [],
  };
  shop: ShopAnalyticsResponse = {
    totalOrders: 0, totalRevenue: '0', totalRefunded: '0', netRevenue: '0',
    byStatus: [], byPaymentStatus: [], topProducts: [], lowStock: [],
  };
  query: AnalyticsQueryDto = {};
  loading = true;
  errorMsg = '';

  ngOnInit() {
    this.refreshAll();
  }

  refresh() {
    this.refreshAll();
  }

  refreshAll() {
    this.loading = true;
    this.api.bookingAnalytics(this.query).subscribe({
      next: (b) => { this.bookings = b;   this.cdr.markForCheck();
      },
      error: () => {  this.cdr.markForCheck();
      },
    });
    this.api.capacityAnalytics(this.query).subscribe({
      next: (c) => { this.capacity = c;   this.cdr.markForCheck();
      },
      error: () => {  this.cdr.markForCheck();
      },
    });
    this.api.revenueAnalytics(this.query).subscribe({
      next: (r) => { this.revenue = r;   this.cdr.markForCheck();
      },
      error: () => {  this.cdr.markForCheck();
      },
    });
    this.api.memberAnalytics(this.query).subscribe({
      next: (m) => { this.members = m;   this.cdr.markForCheck();
      },
      error: () => {  this.cdr.markForCheck();
      },
    });
    this.api.cafeAnalytics(this.query).subscribe({
      next: (c) => { this.cafe = c;   this.cdr.markForCheck();
      },
      error: () => {  this.cdr.markForCheck();
      },
    });
    this.api.farmAnalytics(this.query).subscribe({
      next: (f) => { this.farm = f;   this.cdr.markForCheck();
      },
      error: () => {  this.cdr.markForCheck();
      },
    });
    this.api.shopAnalytics(this.query).subscribe({
      next: (s) => { this.shop = s; this.loading = false;   this.cdr.markForCheck();
      },
      error: (e: any) => { this.errorMsg = e?.message ?? 'Failed to load analytics'; this.loading = false;   this.cdr.markForCheck();
      },
    });
  }
}
