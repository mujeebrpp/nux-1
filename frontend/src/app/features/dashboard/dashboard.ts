import { inject, ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { AuthService } from '../../core/auth/auth.service';
import { Booking } from '../../models/api.models';

const ROLE_LABELS: Record<string, string> = {
  SUPERADMIN: 'Super Admin',
  ADMIN: 'Admin',
  LOCATION_ADMIN: 'Location Admin',
  TRAINER: 'Trainer',
  CARETAKER: 'Caretaker',
  STAFF: 'Staff',
  CUSTOMER: 'Customer',
  FAMILY_LEADER: 'Family Leader',
  USER: 'Customer',
};

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="page">
      <header class="page-head">
        <div>
          <h1 class="page-title">{{ heading }}</h1>
          <p class="page-sub">Welcome back. Manage your bookings below.</p>
        </div>
      </header>

      @if (loading) {
        <p class="loading">Loading…</p>
      } @else if (errorMsg) {
        <div class="notice notice-error" role="alert">{{ errorMsg }}</div>
      } @else {
        <div class="quick-actions">
          <a class="action-card" routerLink="/locations">
            <span class="action-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24"><path d="M12 21s7-5.5 7-11a7 7 0 1 0-14 0c0 5.5 7 11 7 11z" /><path d="M12 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z" /></svg>
            </span>
            <span class="action-text">
              <span class="action-title">Browse Locations</span>
              <span class="action-sub">Facilities, timings and availability</span>
            </span>
          </a>
          <a class="action-card" routerLink="/bookings/new">
            <span class="action-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14" /></svg>
            </span>
            <span class="action-text">
              <span class="action-title">Make a Booking</span>
              <span class="action-sub">Reserve a slot at your club</span>
            </span>
          </a>
        </div>

        <section class="card">
          <div class="card-head">
            <h2 class="card-title">My Recent Bookings</h2>
            @if (bookings.length > 0) {
              <a class="btn btn-sm" routerLink="/my-bookings">View all</a>
            }
          </div>
          <div class="card-body card-body-flush">
            @if (bookings.length === 0) {
              <div class="empty-state">
                <p>No bookings yet.</p>
                <a class="btn btn-primary btn-sm" routerLink="/bookings/new">Make a Booking</a>
              </div>
            } @else {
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
                        <td data-label="Status"><span class="badge" [attr.data-status]="b.status.toLowerCase()">{{ b.status }}</span></td>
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
            }
          </div>
        </section>
      }
    </div>
  `,
  styles: [`
    .quick-actions {
      display: grid;
      gap: var(--s-3);
      grid-template-columns: 1fr;
      margin-bottom: var(--s-5);
    }

    @media (min-width: 640px) {
      .quick-actions {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }
    }

    .action-card {
      display: flex;
      align-items: center;
      gap: var(--s-3);
      padding: var(--s-4);
      border: 1px solid var(--border);
      border-radius: var(--r-lg);
      background: var(--bg-surface);
      box-shadow: var(--shadow-xs);
      color: inherit;
      text-decoration: none;
      transition: border-color 0.18s ease, box-shadow 0.18s ease, transform 0.18s ease;
    }

    .action-card:hover {
      border-color: var(--accent-line);
      box-shadow: var(--shadow-md);
      text-decoration: none;
      transform: translateY(-1px);
    }

    .action-icon {
      display: grid;
      place-items: center;
      width: 42px;
      height: 42px;
      flex-shrink: 0;
      border-radius: var(--r-md);
      background: var(--accent-soft);
      color: var(--accent-strong);
    }

    .action-icon svg {
      width: 20px;
      height: 20px;
      fill: none;
      stroke: currentColor;
      stroke-width: 1.7;
      stroke-linecap: round;
      stroke-linejoin: round;
    }

    .action-text {
      display: flex;
      flex-direction: column;
      min-width: 0;
    }

    .action-title {
      font-family: var(--font-display);
      font-weight: 600;
      font-size: var(--fs-md);
    }

    .action-sub {
      color: var(--text-mid);
      font-size: var(--fs-sm);
    }

    .link-strong {
      font-weight: 600;
      font-family: var(--font-mono);
      font-size: var(--fs-sm);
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
export class DashboardComponent implements OnInit {
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly api = inject(ApiService);
  private readonly auth = inject(AuthService);
  bookings: Booking[] = [];
  loading = true;
  errorMsg = '';

  /** The dashboard is shared by every role, so the title follows the signed-in account. */
  get heading(): string {
    const role = this.auth.getCurrentUser()?.role ?? '';
    const label = ROLE_LABELS[role];
    return label ? `${label} Dashboard` : 'Dashboard';
  }

  ngOnInit() {
    this.api.listBookings({ page: 1, limit: 10 }).subscribe({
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
