import { inject, ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { PageHeaderComponent } from '../../shared/components/admin/page-header';
import { CapacityIndicatorComponent } from '../../shared/components/admin/capacity-indicator';
import { BookingCalendarComponent } from '../../shared/components/admin/booking-calendar';
import { StatusBadgeComponent } from '../../shared/components/admin/status-badge';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, DatePipe, FormsModule, PageHeaderComponent, CapacityIndicatorComponent, BookingCalendarComponent, StatusBadgeComponent],
  template: `
    <app-page-header title="Platform Dashboard" subtitle="Overview of platform operations and key metrics"></app-page-header>

    <div class="dashboard-grid">
      <div class="stat-card">
        <h3>Total Bookings</h3>
        <div class="stat-value">{{ analytics.totalBookings }}</div>
        <div class="stat-change positive">+12% from last period</div>
      </div>
      <div class="stat-card">
        <h3>Confirmed</h3>
        <div class="stat-value">{{ analytics.confirmedBookings }}</div>
        <div class="stat-change positive">+5% from last period</div>
      </div>
      <div class="stat-card">
        <h3>Revenue</h3>
        <div class="stat-value">₹{{ analytics.totalRevenue }}</div>
        <div class="stat-change positive">+8% from last period</div>
      </div>
      <div class="stat-card">
        <h3>Capacity Utilization</h3>
        <div class="stat-value">{{ capacity.utilizationRate }}%</div>
        <div class="stat-change neutral">Across all locations</div>
      </div>
    </div>

    <div class="dashboard-section">
      <app-capacity-indicator
        label="Platform Capacity"
        [used]="capacity.consumedCapacity"
        [total]="capacity.totalCapacity"
      ></app-capacity-indicator>
    </div>

    <div class="dashboard-section">
      <h3>Recent Activity</h3>
      <div class="activity-list">
        <div class="activity-item">
          <span class="activity-type">Booking</span>
          <span class="activity-desc">New booking confirmed</span>
          <span class="activity-time">2 min ago</span>
          <app-status-badge status="confirmed"></app-status-badge>
        </div>
        <div class="activity-item">
          <span class="activity-type">Payment</span>
          <span class="activity-desc">Payment verified</span>
          <span class="activity-time">15 min ago</span>
          <app-status-badge status="paid"></app-status-badge>
        </div>
        <div class="activity-item">
          <span class="activity-type">Check-in</span>
          <span class="activity-desc">Visitor checked in</span>
          <span class="activity-time">1 hour ago</span>
          <app-status-badge status="completed"></app-status-badge>
        </div>
      </div>
    </div>

    <div class="dashboard-section">
      <app-booking-calendar title="Upcoming Slots"></app-booking-calendar>
    </div>
  `,
  styles: [],
})
export class AdminDashboardComponent implements OnInit {
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly api = inject(ApiService);

  analytics: any = {
    totalBookings: 0,
    confirmedBookings: 0,
    cancelledBookings: 0,
    completedBookings: 0,
    noShowBookings: 0,
    totalRevenue: '0',
    totalRefunded: '0',
    netRevenue: '0',
    averageBookingValue: '0',
    occupancyRate: '0',
    byStatus: [],
    byType: [],
    byDay: [],
  };
  capacity: any = {
    totalCapacity: 0,
    consumedCapacity: 0,
    remainingCapacity: 0,
    utilizationRate: '0',
    bySlot: [],
    byResource: [],
  };
  loading = true;

  ngOnInit() {
    this.api.bookingAnalytics({}).subscribe({
      next: (b: any) => { this.analytics = b; this.loading = false;   this.cdr.markForCheck();
      },
      error: () => { this.loading = false;   this.cdr.markForCheck();
      },
    });
    this.api.capacityAnalytics({}).subscribe({
      next: (c: any) => { this.capacity = c;   this.cdr.markForCheck();
      },
      error: () => {  this.cdr.markForCheck();
      },
    });
  }
}
