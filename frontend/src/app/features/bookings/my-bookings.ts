import { inject, ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { Booking } from '../../models/api.models';

@Component({
  selector: 'app-my-bookings',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="page">
      <header class="page-head">
        <div>
          <h1 class="page-title">My Bookings</h1>
          <p class="page-sub">Every booking you have placed across all NuxWell locations.</p>
        </div>
        <div class="page-actions">
          <a class="btn btn-primary btn-sm" routerLink="/bookings/new">New Booking</a>
        </div>
      </header>

      @if (loading) {
        <p class="loading">Loading bookings…</p>
      } @else if (errorMsg) {
        <div class="notice notice-error" role="alert">{{ errorMsg }}</div>
      } @else if (bookings.length === 0) {
        <div class="empty-state">
          <p>You have not placed any bookings yet.</p>
          <a class="btn btn-primary" routerLink="/bookings/new">Make a Booking</a>
        </div>
      } @else {
        <div class="card">
          <div class="card-body card-body-flush">
            <div class="table-wrap">
              <table class="data-table">
                <thead>
                  <tr>
                    <th scope="col">Reference</th>
                    <th scope="col">Status</th>
                    <th scope="col">Date</th>
                    <th scope="col">Total</th>
                    <th scope="col"></th>
                  </tr>
                </thead>
                <tbody>
                  @for (b of bookings; track b.id) {
                    <tr>
                      <td data-label="Reference">
                        <a class="link-strong" routerLink="/bookings/{{ b.id }}">{{ b.reference }}</a>
                      </td>
                      <td data-label="Status">
                        <span class="badge" [attr.data-status]="b.status.toLowerCase()">{{ b.status }}</span>
                      </td>
                      <td data-label="Date">{{ b.slotDate | date }}</td>
                      <td data-label="Total">₹{{ b.totalAmount }}</td>
                      <td data-label="" class="actions-cell">
                        <a class="btn btn-sm" routerLink="/bookings/{{ b.id }}">View</a>
                      </td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    .link-strong {
      font-family: var(--font-mono);
      font-size: var(--fs-sm);
      font-weight: 600;
    }

    .loading {
      color: var(--text-mid);
    }

    @media (max-width: 699px) {
      .data-table td[data-label='']::before {
        content: '';
      }
    }
  `],
})
export class MyBookingsComponent implements OnInit {
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly api = inject(ApiService);
  bookings: Booking[] = [];
  loading = true;
  errorMsg = '';

  ngOnInit() {
    this.api.listBookings({ page: 1, limit: 50 }).subscribe({
      next: (p) => {
        this.bookings = p.data;
        this.loading = false;
        this.cdr.markForCheck();
      },
      error: (e: any) => {
        this.errorMsg = e?.message ?? 'Failed to load bookings';
        this.loading = false;
        this.cdr.markForCheck();
      },
    });
  }
}
