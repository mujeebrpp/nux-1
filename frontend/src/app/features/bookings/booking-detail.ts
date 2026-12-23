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
      <a class="back" routerLink="/my-bookings">&larr; Back to bookings</a>
      @if (loading) {
        <p class="loading">Loading booking…</p>
      } @else if (errorMsg) {
        <div class="error">{{ errorMsg }}</div>
      } @else if (booking) {
        <h1>Booking {{ booking.reference }}</h1>
        <div class="grid">
          <div class="card">
            <h3>Details</h3>
            <p><strong>Location:</strong> {{ booking.location?.name ?? booking.locationId }}</p>
            <p><strong>Category:</strong> {{ booking.category?.name ?? booking.categoryId }}</p>
            @if (booking.package) {
              <p><strong>Package:</strong> {{ booking.package.name }}</p>
            }
            <p><strong>Date:</strong> {{ booking.slotDate | date }}</p>
            <p><strong>Time:</strong> {{ booking.startTime }} &mdash; {{ booking.endTime }}</p>
            <p><strong>Participants:</strong> {{ booking.participantCount }}</p>
            <p><strong>Status:</strong> <span class="badge">{{ booking.status }}</span></p>
            <p><strong>Payment:</strong> <span class="badge">{{ booking.paymentStatus }}</span></p>
            <p><strong>Total:</strong> ₹{{ booking.totalAmount }}</p>
          </div>
          <div class="card">
            <h3>Actions</h3>
            @if (booking.status === 'PENDING') {
              <button (click)="confirm()" class="btn">Confirm Booking</button>
            }
            @if (booking.status === 'CONFIRMED') {
              <button (click)="cancel()" class="btn danger">Cancel Booking</button>
              <button (click)="showReschedule = true" class="btn">Reschedule</button>
            }
            @if (booking.status === 'CONFIRMED') {
              <button (click)="generateQr()" class="btn">Get QR Code</button>
            }
            @if (showReschedule) {
              <div class="reschedule">
                <label>New start time</label><input [(ngModel)]="rescheduleStart" placeholder="HH:MM" />
                <label>New end time</label><input [(ngModel)]="rescheduleEnd" placeholder="HH:MM" />
                <label>Reason</label><input [(ngModel)]="rescheduleReason" />
                <button (click)="doReschedule()" class="btn">Confirm Reschedule</button>
                <button (click)="showReschedule = false" class="btn ghost">Cancel</button>
              </div>
            }
          </div>
        </div>
      }
    </div>
  `,
  styles: [
    `
      .page h1 { margin-top: 0; }
      .back { display: inline-block; margin-bottom: 0.75rem; color: #2563eb; text-decoration: none; }
      .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; margin-top: 1rem; }
      .card { border: 1px solid #e2e8f0; border-radius: 0.5rem; padding: 1rem; background: #fff; }
      .card h3 { margin-top: 0; }
      .badge { font-size: 0.8rem; padding: 0.15rem 0.5rem; border-radius: 0.3rem; background: #e2e8f0; color: #334155; }
      button { padding: 0.5rem 1rem; border: none; border-radius: 0.35rem; cursor: pointer; margin-right: 0.5rem; margin-top: 0.4rem; font-size: 0.9rem; }
      .btn { background: #1f2937; color: #fff; }
      .btn:hover { background: #111827; }
      .danger { background: #dc2626; color: #fff; }
      .danger:hover { background: #b91c1c; }
      .ghost { background: #e2e8f0; color: #334155; }
      .ghost:hover { background: #cbd5e1; }
      .reschedule { margin-top: 1rem; padding: 1rem; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 0.5rem; }
      .reschedule label { display: block; font-size: 0.85rem; color: #334155; margin-bottom: 0.25rem; }
      .reschedule input { width: 100%; padding: 0.4rem; border: 1px solid #cbd5e1; border-radius: 0.35rem; margin-bottom: 0.5rem; box-sizing: border-box; }
      .error { color: #dc2626; margin-top: 0.5rem; }
      .loading { color: #64748b; }
    `,
  ],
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
      next: (b) => { this.booking = b; this.loading = false;   this.cdr.markForCheck();
      },
      error: (e: any) => { this.errorMsg = e?.message ?? 'Booking not found'; this.loading = false;   this.cdr.markForCheck();
      },
    });
  }

  confirm() {
    if (!this.booking?.id) return;
    this.api.confirmBooking(this.booking.id).subscribe({
      next: (b) => { this.booking = b;   this.cdr.markForCheck();
      },
      error: (e: any) => { this.errorMsg = e?.message ?? 'Confirm failed';   this.cdr.markForCheck();
      },
    });
  }

  cancel() {
    if (!this.booking?.id) return;
    const reason = prompt('Cancellation reason:');
    if (!reason) return;
    this.api.cancelBooking(this.booking.id, { reason }).subscribe({
      next: (b) => { this.booking = b;   this.cdr.markForCheck();
      },
      error: (e: any) => { this.errorMsg = e?.message ?? 'Cancel failed';   this.cdr.markForCheck();
      },
    });
  }

  generateQr() {
    if (!this.booking?.id) return;
    this.api.generateQr(this.booking.id).subscribe({
      next: () => { this.errorMsg = 'QR code generated. Check your notifications.';   this.cdr.markForCheck();
      },
      error: (e: any) => { this.errorMsg = e?.message ?? 'QR generation failed';   this.cdr.markForCheck();
      },
    });
  }

  doReschedule() {
    if (!this.booking?.id) return;
    this.api.rescheduleBooking(this.booking.id, {
      slotId: '', startTime: this.rescheduleStart, endTime: this.rescheduleEnd, reason: this.rescheduleReason,
    }).subscribe({
      next: (b) => { this.booking = b; this.showReschedule = false;   this.cdr.markForCheck();
      },
      error: (e: any) => { this.errorMsg = e?.message ?? 'Reschedule failed';   this.cdr.markForCheck();
      },
    });
  }
}
