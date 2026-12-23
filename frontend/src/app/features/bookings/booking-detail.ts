import { inject, ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, Router, ActivatedRoute } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { Booking, CancelBookingDto, RescheduleBookingDto } from '../../models/api.models';

@Component({
  selector: 'app-booking-detail',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="page">
      <a class="back-link" routerLink="/my-bookings">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H6M11 6l-6 6 6 6" /></svg>
        Back to bookings
      </a>

      @if (loading) {
        <p class="loading">Loading booking…</p>
      } @else if (errorMsg && !booking) {
        <div class="notice notice-error" role="alert">{{ errorMsg }}</div>
      } @else if (booking) {
        <header class="page-head">
          <div>
            <h1 class="page-title">Booking {{ booking.reference }}</h1>
            <p class="page-sub">
              Placed {{ booking.bookedAt | date }} · {{ booking.participantCount }} participant(s)
            </p>
          </div>
          <div class="page-actions">
            <span class="badge" [attr.data-status]="booking.status.toLowerCase()">{{ booking.status }}</span>
            <span class="badge" [attr.data-status]="booking.paymentStatus.toLowerCase()">{{ booking.paymentStatus }}</span>
          </div>
        </header>

        @if (errorMsg) {
          <div class="notice notice-error" role="alert">{{ errorMsg }}</div>
        }

        <div class="detail-grid">
          <div class="card">
            <div class="card-head"><h2 class="card-title">Details</h2></div>
            <div class="card-body">
              <dl class="kv">
                <dt>Location</dt>
                <dd>{{ booking.location?.name ?? booking.locationId }}</dd>
                <dt>Category</dt>
                <dd>{{ booking.category?.name ?? booking.categoryId }}</dd>
                @if (booking.package) {
                  <dt>Package</dt>
                  <dd>{{ booking.package.name }}</dd>
                }
                <dt>Date</dt>
                <dd>{{ booking.slotDate | date }}</dd>
                <dt>Time</dt>
                <dd>{{ booking.startTime }} — {{ booking.endTime }}</dd>
                <dt>Participants</dt>
                <dd>{{ booking.participantCount }}</dd>
                <dt>Total</dt>
                <dd>₹{{ booking.totalAmount }}</dd>
              </dl>
            </div>
          </div>

          <div class="card">
            <div class="card-head"><h2 class="card-title">Actions</h2></div>
            <div class="card-body">
              <div class="actions">
                @if (booking.status === 'PENDING') {
                  <button class="btn btn-primary btn-block" type="button" (click)="confirm()">Confirm Booking</button>
                }
                @if (booking.status === 'CONFIRMED') {
                  <button class="btn btn-danger btn-block" type="button" (click)="cancel()">Cancel Booking</button>
                  <button class="btn btn-block" type="button" (click)="showReschedule = true">Reschedule</button>
                  <button class="btn btn-block" type="button" (click)="generateQr()">Get QR Code</button>
                }
                @if (booking.status !== 'PENDING' && booking.status !== 'CONFIRMED') {
                  <p class="muted">No actions available for a {{ booking.status }} booking.</p>
                }
              </div>

              @if (showReschedule) {
                <div class="reschedule">
                  <h3 class="reschedule-title">Reschedule</h3>
                  <div class="field">
                    <label for="rs-start">New start time</label>
                    <input id="rs-start" [(ngModel)]="rescheduleStart" placeholder="HH:MM" />
                  </div>
                  <div class="field">
                    <label for="rs-end">New end time</label>
                    <input id="rs-end" [(ngModel)]="rescheduleEnd" placeholder="HH:MM" />
                  </div>
                  <div class="field">
                    <label for="rs-reason">Reason</label>
                    <input id="rs-reason" [(ngModel)]="rescheduleReason" />
                  </div>
                  <div class="reschedule-actions">
                    <button class="btn btn-primary btn-sm" type="button" (click)="doReschedule()">Confirm Reschedule</button>
                    <button class="btn btn-sm" type="button" (click)="showReschedule = false">Close</button>
                  </div>
                </div>
              }
            </div>
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    .loading {
      color: var(--text-mid);
    }

    .back-link svg {
      width: 15px;
      height: 15px;
      fill: none;
      stroke: currentColor;
      stroke-width: 1.8;
      stroke-linecap: round;
      stroke-linejoin: round;
    }

    .detail-grid {
      display: grid;
      gap: var(--s-4);
      grid-template-columns: 1fr;
      align-items: start;
    }

    @media (min-width: 900px) {
      .detail-grid {
        grid-template-columns: 1.4fr 1fr;
      }
    }

    .actions {
      display: flex;
      flex-direction: column;
      gap: var(--s-2);
    }

    .reschedule {
      margin-top: var(--s-4);
      padding: var(--s-4);
      border: 1px solid var(--border);
      border-radius: var(--r-md);
      background: var(--bg-subtle);
    }

    .reschedule-title {
      margin: 0 0 var(--s-3);
      font-size: var(--fs-md);
    }

    .reschedule-actions {
      display: flex;
      flex-wrap: wrap;
      gap: var(--s-2);
    }
  `],
})
export class BookingDetailComponent implements OnInit {
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly api = inject(ApiService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  booking?: Booking;
  loading = true;
  errorMsg = '';
  showReschedule = false;
  rescheduleStart = '';
  rescheduleEnd = '';
  rescheduleReason = '';

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) return;
    this.api.getBooking(id).subscribe({
      next: (b) => {
        this.booking = b;
        this.loading = false;
        this.cdr.markForCheck();
      },
      error: (e: any) => {
        this.errorMsg = e?.message ?? 'Booking not found';
        this.loading = false;
        this.cdr.markForCheck();
      },
    });
  }

  confirm() {
    if (!this.booking?.id) return;
    this.api.confirmBooking(this.booking.id).subscribe({
      next: (b) => {
        this.booking = b;
        this.cdr.markForCheck();
      },
      error: (e: any) => {
        this.errorMsg = e?.message ?? 'Confirm failed';
        this.cdr.markForCheck();
      },
    });
  }

  cancel() {
    if (!this.booking?.id) return;
    const reason = prompt('Cancellation reason:');
    if (!reason) return;
    this.api.cancelBooking(this.booking.id, { reason }).subscribe({
      next: (b) => {
        this.booking = b;
        this.cdr.markForCheck();
      },
      error: (e: any) => {
        this.errorMsg = e?.message ?? 'Cancel failed';
        this.cdr.markForCheck();
      },
    });
  }

  generateQr() {
    if (!this.booking?.id) return;
    this.api.generateQr(this.booking.id).subscribe({
      next: () => {
        this.errorMsg = 'QR code generated. Check your notifications.';
        this.cdr.markForCheck();
      },
      error: (e: any) => {
        this.errorMsg = e?.message ?? 'QR generation failed';
        this.cdr.markForCheck();
      },
    });
  }

  doReschedule() {
    if (!this.booking?.id) return;
    this.api.rescheduleBooking(this.booking.id, {
      slotId: '',
      startTime: this.rescheduleStart,
      endTime: this.rescheduleEnd,
      reason: this.rescheduleReason,
    }).subscribe({
      next: (b) => {
        this.booking = b;
        this.showReschedule = false;
        this.cdr.markForCheck();
      },
      error: (e: any) => {
        this.errorMsg = e?.message ?? 'Reschedule failed';
        this.cdr.markForCheck();
      },
    });
  }
}
