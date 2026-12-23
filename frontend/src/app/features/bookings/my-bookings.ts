import { inject, ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, Router } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { Booking } from '../../models/api.models';

@Component({
  selector: 'app-my-bookings',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="page">
      <h1>My Bookings</h1>
      @if (loading) {
        <p class="loading">Loading bookings…</p>
      } @else if (errorMsg) {
        <div class="error">{{ errorMsg }}</div>
      } @else if (bookings.length === 0) {
        <p class="empty">No bookings yet.</p>
      } @else {
        <table>
          <thead><tr><th>Reference</th><th>Status</th><th>Date</th><th>Total</th><th>Actions</th></tr></thead>
          <tbody>
            @for (b of bookings; track b.id) {
              <tr>
                <td><a routerLink="/bookings/{{ b.id }}">{{ b.reference }}</a></td>
                <td><span class="badge">{{ b.status }}</span></td>
                <td>{{ b.slotDate | date }}</td>
                <td>₹{{ b.totalAmount }}</td>
                <td><a routerLink="/bookings/{{ b.id }}">View</a></td>
              </tr>
            }
          </tbody>
        </table>
      }
    </div>
  `,
  styles: [
    `
      .page h1 { margin-top: 0; }
      table { width: 100%; border-collapse: collapse; margin-top: 0.75rem; }
      th, td { border: 1px solid #e2e8f0; padding: 0.5rem; text-align: left; }
      .badge { font-size: 0.8rem; padding: 0.15rem 0.5rem; border-radius: 0.3rem; background: #e2e8f0; color: #334155; }
      .empty { color: #64748b; }
      .error { color: #dc2626; }
      .loading { color: #64748b; }
    `,
  ],
})
export class MyBookingsComponent implements OnInit {
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly api = inject(ApiService);
  bookings: Booking[] = [];
  loading = true;
  errorMsg = '';

  ngOnInit() {
    this.api.listBookings({ page: 1, limit: 50 }).subscribe({
      next: (p) => { this.bookings = p.data; this.loading = false;   this.cdr.markForCheck();
      },
      error: (e: any) => { this.errorMsg = e?.message ?? 'Failed to load bookings'; this.loading = false;   this.cdr.markForCheck();
      },
    });
  }
}
