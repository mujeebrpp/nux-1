import { inject, ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink, ActivatedRoute, Router } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { BookingCategory, BookingPackage, Booking } from '../../models/api.models';

@Component({
  selector: 'app-booking-new',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="page">
      <a class="back" routerLink="/dashboard">&larr; Back to dashboard</a>
      @if (loading) {
        <p class="loading">Loading booking options…</p>
      } @else if (errorMsg) {
        <div class="error">{{ errorMsg }}</div>
      } @else if (!slot) {
        <div class="error">No slot specified.</div>
      } @else {
        <h1>New Booking</h1>
        <div class="summary">
          <p><strong>Location:</strong> {{ locationName ?? slot.locationId }}</p>
          <p><strong>Date:</strong> {{ slot.date }}</p>
          <p><strong>Time:</strong> {{ slot.startTime }} &mdash; {{ slot.endTime }}</p>
          <p><strong>Participants:</strong> {{ slot.participants }}</p>
        </div>
        <h3>Select Booking Category</h3>
        <div class="radio-group">
          @for (c of categories; track c.id) {
            <label class="radio">
              <input type="radio" name="category" [value]="c.id" [(ngModel)]="selectedCategoryId" (change)="onCategoryChange()" />
              {{ c.name }}
            </label>
          }
        </div>
        <h3 *ngIf="packages.length > 0">Select Package</h3>
        <div class="radio-group" *ngIf="packages.length > 0">
          @for (p of packages; track p.id) {
            <label class="radio">
              <input type="radio" name="package" [value]="p.id" [(ngModel)]="selectedPackageId" />
              {{ p.name }}
            </label>
          }
        </div>
        <button (click)="submit()" [disabled]="!selectedCategoryId || submitting">Create Booking</button>
      }
    </div>
  `,
  styles: [
    `
      .page h1 { margin-top: 0; }
      .back { display: inline-block; margin-bottom: 0.75rem; color: #2563eb; text-decoration: none; }
      .summary { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 0.5rem; padding: 1rem; margin-bottom: 1rem; }
      .summary p { margin: 0.25rem 0; color: #334155; }
      .radio-group { display: flex; flex-direction: column; gap: 0.4rem; margin: 1rem 0; }
      .radio { display: flex; align-items: center; gap: 0.5rem; padding: 0.5rem 0.75rem; border: 1px solid #cbd5e1; border-radius: 0.35rem; cursor: pointer; }
      .radio input:checked + span { } .radio { }
      .radio:hover { background: #f1f5f9; }
      button { padding: 0.55rem 1.2rem; background: #1f2937; color: #fff; border: none; border-radius: 0.35rem; cursor: pointer; font-size: 1rem; margin-top: 0.5rem; }
      button:disabled { background: #9ca3af; cursor: not-allowed; }
      .error { color: #dc2626; }
      .loading { color: #64748b; }
    `,
  ],
})
export class BookingNewComponent implements OnInit {
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly api = inject(ApiService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  categories: BookingCategory[] = [];
  packages: BookingPackage[] = [];
  selectedCategoryId?: string;
  selectedPackageId?: string;
  loading = true;
  submitting = false;
  errorMsg = '';
  slot: any = {};
  locationName?: string;

  ngOnInit() {
    this.slot = {
      locationId: this.route.snapshot.queryParamMap.get('locationId') ?? '',
      date: this.route.snapshot.queryParamMap.get('date') ?? '',
      startTime: this.route.snapshot.queryParamMap.get('startTime') ?? '',
      endTime: this.route.snapshot.queryParamMap.get('endTime') ?? '',
      participants: Number(this.route.snapshot.queryParamMap.get('participants') ?? '1'),
    };
    // Resolve the location name so the summary does not show a raw id.
    if (this.slot.locationId) {
      this.api.getLocation(this.slot.locationId).subscribe({
        next: (loc) => {
          this.locationName = loc.name;
          this.cdr.markForCheck();
        },
        error: () => {
          this.cdr.markForCheck();
        },
      });
    }
    this.api.listCategories().subscribe({
      next: (p) => {
        this.categories = p.data;
        this.loading = false;
        this.cdr.markForCheck();
      },
      error: (e: any) => { this.errorMsg = e?.message ?? 'Failed to load categories'; this.loading = false;   this.cdr.markForCheck();
      },
    });
  }

  onCategoryChange() {
    const cat = this.categories.find((c) => c.id === this.selectedCategoryId);
    this.packages = [];
    this.selectedPackageId = undefined;
    if (!cat) return;
    this.api.listPackages().subscribe({
      next: (p) => {
        this.packages = p.data.filter((pk) => pk.categoryId === cat.id);
        this.cdr.markForCheck();
      },
    });
  }

  submit() {
    if (!this.selectedCategoryId || !this.slot.locationId) return;
    this.submitting = true;
    this.errorMsg = '';
    const dto: any = {
      locationId: this.slot.locationId,
      categoryId: this.selectedCategoryId,
      packageId: this.selectedPackageId ?? null,
      bookingType: 'STANDARD',
      slotDate: this.slot.date,
      startTime: this.slot.startTime,
      endTime: this.slot.endTime,
      participantCount: this.slot.participants || 1,
    };
    this.api.createBooking(dto).subscribe({
      next: (b) => {
        this.router.navigateByUrl(`/bookings/${b.id}`);
        this.cdr.markForCheck();
      },
      error: (e: any) => {
        this.errorMsg = e?.message ?? 'Failed to create booking';
        this.submitting = false;
        this.cdr.markForCheck();
      },
    });
  }
}
