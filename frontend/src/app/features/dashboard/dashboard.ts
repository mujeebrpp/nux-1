import { inject, ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, Router } from '@angular/router';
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
      <h1>{{ heading }}</h1>
      <p class="hint">Welcome back. Manage your bookings below.</p>
      @if (loading) {
        <p class="loading">Loading…</p>
      } @else if (errorMsg) {
        <div class="error">{{ errorMsg }}</div>
      } @else {
        <div class="actions">
          <a class="btn" routerLink="/locations">Browse Locations</a>
          <a class="btn" routerLink="/bookings/new">Make a Booking</a>
        </div>
        <h2>My Recent Bookings</h2>
        @if (bookings.length === 0) {
          <p class="empty">No bookings yet.</p>
        } @else {
          <table>
            <thead><tr><th>Reference</th><th>Status</th><th>Date</th><th>Total</th><th></th></tr></thead>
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
      }
    </div>
  `,
  styles: [
    `
      .page h1 { margin-top: 0; }
      .hint { color: #64748b; }
      .actions { display: flex; gap: 0.75rem; margin: 1rem 0; }
      .btn { display: inline-block; padding: 0.55rem 1rem; background: #1f2937; color: #fff; text-decoration: none; border-radius: 0.35rem; }
      .btn:hover { background: #111827; }
      table { width: 100%; border-collapse: collapse; margin-top: 0.75rem; }
      th, td { border: 1px solid #e2e8f0; padding: 0.5rem; text-align: left; }
      .badge { font-size: 0.8rem; padding: 0.15rem 0.5rem; border-radius: 0.3rem; background: #e2e8f0; color: #334155; }
      .empty { color: #64748b; }
      .error { color: #dc2626; }
      .loading { color: #64748b; }
    `,
  ],
})
export class DashboardComponent implements OnInit {
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly api = inject(ApiService);
  private readonly router = inject(Router);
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
