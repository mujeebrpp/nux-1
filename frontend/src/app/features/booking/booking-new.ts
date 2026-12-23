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
      <a class="back-link" routerLink="/dashboard">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H6M11 6l-6 6 6 6" /></svg>
        Back to dashboard
      </a>

      @if (loading) {
        <p class="loading">Loading booking options…</p>
      } @else if (errorMsg) {
        <div class="notice notice-error" role="alert">{{ errorMsg }}</div>
      } @else if (!slot.locationId) {
        <div class="notice" role="status">
          Pick a location and a slot first — open <a routerLink="/locations">Locations</a> to see when
          something is free.
        </div>
      } @else {
        <header class="page-head">
          <div>
            <h1 class="page-title">New Booking</h1>
            <p class="page-sub">Choose a category, then confirm the slot.</p>
          </div>
        </header>

        <div class="card slot-card">
          <div class="card-head">
            <h2 class="card-title">Your slot</h2>
          </div>
          <div class="card-body">
            <dl class="kv">
              <dt>Location</dt>
              <dd>{{ locationName ?? slot.locationId }}</dd>
              <dt>Date</dt>
              <dd>{{ slot.date }}</dd>
              <dt>Time</dt>
              <dd>{{ slot.startTime }} — {{ slot.endTime }}</dd>
              <dt>Participants</dt>
              <dd>{{ slot.participants }}</dd>
            </dl>
          </div>
        </div>

        <section class="card">
          <div class="card-head">
            <h2 class="card-title">Select Booking Category</h2>
          </div>
          <div class="card-body">
            @if (categories.length === 0) {
              <div class="empty-state"><p>No booking categories are available yet.</p></div>
            } @else {
              <div class="options">
                @for (c of categories; track c.id) {
                  <label class="option" [class.selected]="selectedCategoryId === c.id">
                    <input
                      type="radio"
                      name="category"
                      [value]="c.id"
                      [(ngModel)]="selectedCategoryId"
                      (change)="onCategoryChange()"
                    />
                    <span class="option-body">
                      <span class="option-title">{{ c.name }}</span>
                      <span class="option-sub">{{ c.description }}</span>
                    </span>
                  </label>
                }
              </div>
            }
          </div>
        </section>

        @if (packages.length > 0) {
          <section class="card">
            <div class="card-head">
              <h2 class="card-title">Select Package</h2>
            </div>
            <div class="card-body">
              <div class="options">
                @for (p of packages; track p.id) {
                  <label class="option" [class.selected]="selectedPackageId === p.id">
                    <input type="radio" name="package" [value]="p.id" [(ngModel)]="selectedPackageId" />
                    <span class="option-body">
                      <span class="option-title">{{ p.name }}</span>
                      <span class="option-sub">{{ p.description }}</span>
                    </span>
                  </label>
                }
              </div>
            </div>
          </section>
        }

        <div class="submit-bar">
          <button class="btn btn-primary btn-lg btn-block" type="button" [disabled]="!selectedCategoryId || submitting" (click)="submit()">
            {{ submitting ? 'Creating…' : 'Create Booking' }}
          </button>
        </div>
      }
    </div>
  `,
  styles: [`
    .back-link svg {
      width: 15px;
      height: 15px;
      fill: none;
      stroke: currentColor;
      stroke-width: 1.8;
      stroke-linecap: round;
      stroke-linejoin: round;
    }

    .slot-card {
      max-width: 560px;
      margin-bottom: var(--s-4);
    }

    .options {
      display: grid;
      gap: var(--s-2);
      grid-template-columns: 1fr;
    }

    @media (min-width: 640px) {
      .options {
        grid-template-columns: repeat(auto-fit, minmax(min(100%, 260px), 1fr));
      }
    }

    .option {
      display: flex;
      align-items: flex-start;
      gap: var(--s-3);
      padding: var(--s-3);
      border: 1px solid var(--border-strong);
      border-radius: var(--r-md);
      background: var(--bg-surface);
      cursor: pointer;
      transition: border-color 0.16s ease, background 0.16s ease, box-shadow 0.16s ease;
    }

    .option:hover {
      border-color: var(--accent-line);
    }

    .option.selected {
      border-color: var(--accent);
      background: var(--accent-soft);
      box-shadow: 0 0 0 1px var(--accent);
    }

    .option input {
      margin-top: 0.2rem;
      accent-color: var(--accent);
    }

    .option-body {
      display: flex;
      flex-direction: column;
      gap: 0.15rem;
      min-width: 0;
    }

    .option-title {
      font-family: var(--font-display);
      font-weight: 600;
      font-size: var(--fs-base);
    }

    .option-sub {
      color: var(--text-mid);
      font-size: var(--fs-sm);
    }

    .submit-bar {
      position: sticky;
      bottom: 0;
      z-index: 5;
      margin-top: var(--s-4);
      padding: var(--s-3) 0;
      background: var(--bg-app);
      box-shadow: 0 -8px 16px -8px rgba(12, 20, 32, 0.12);
    }

    .btn-lg {
      min-height: 46px;
      font-size: var(--fs-md);
    }
  `],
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
      error: (e: any) => {
        this.errorMsg = e?.message ?? 'Failed to load categories';
        this.loading = false;
        this.cdr.markForCheck();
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
