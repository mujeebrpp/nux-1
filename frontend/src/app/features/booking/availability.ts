import { inject, ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink, ActivatedRoute, Router } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { AvailabilitySlot } from '../../models/api.models';

@Component({
  selector: 'app-availability',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="page">
      <a class="back-link" routerLink="/locations">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H6M11 6l-6 6 6 6" /></svg>
        Back to locations
      </a>

      <header class="page-head">
        <div>
          <h1 class="page-title">Availability</h1>
          <p class="page-sub">Pick a date and see which slots are still open.</p>
        </div>
      </header>

      @if (!locationId) {
        <div class="empty-state">
          <p>Select a location to check availability.</p>
          <a class="btn btn-primary btn-sm" routerLink="/locations">Browse locations</a>
        </div>
      } @else if (loading) {
        <p class="loading">Loading availability…</p>
      } @else if (errorMsg) {
        <div class="notice notice-error" role="alert">{{ errorMsg }}</div>
      } @else {
        <div class="filters">
          <div class="field">
            <label for="av-location">Location</label>
            <input id="av-location" class="input" [value]="locationName ?? locationId" readonly />
          </div>
          <div class="field">
            <label for="av-date">Date</label>
            <input id="av-date" type="date" [(ngModel)]="date" />
          </div>
          <div class="field">
            <label for="av-participants">Participants</label>
            <input id="av-participants" type="number" [(ngModel)]="participants" min="1" />
          </div>
          <button class="btn btn-primary" type="button" (click)="load()">Check availability</button>
        </div>

        <h2 class="section-title">Available Slots</h2>
        @if (slots.length === 0) {
          <div class="empty-state">
            <p>No slots available for the selected date.</p>
          </div>
        } @else {
          <div class="slot-grid">
            @for (s of slots; track s.slotId) {
              <div class="slot" [class.full]="s.status === 'full'" [class.limited]="s.status === 'limited'">
                <div class="slot-time">{{ s.startTime }} — {{ s.endTime }}</div>
                <div class="slot-status">
                  <span class="status" [attr.data-status]="s.status">{{ s.status }}</span>
                  <span class="slot-count">{{ s.remainingCapacity }} / {{ s.maxParticipants }} left</span>
                </div>
                @if (s.reason) {
                  <div class="slot-reason">{{ s.reason }}</div>
                }
                <button
                  class="btn btn-sm btn-block"
                  type="button"
                  [disabled]="s.status === 'unavailable' || s.status === 'full'"
                  (click)="select(s)"
                >
                  Book
                </button>
              </div>
            }
          </div>
        }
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

    .filters {
      display: grid;
      gap: var(--s-3);
      grid-template-columns: 1fr;
      margin-bottom: var(--s-5);
      padding: var(--s-4);
      border: 1px solid var(--border);
      border-radius: var(--r-lg);
      background: var(--bg-surface);
      box-shadow: var(--shadow-xs);
    }

    @media (min-width: 640px) {
      .filters {
        grid-template-columns: 1.4fr 1fr 1fr auto;
        align-items: end;
      }
    }

    .filters .field {
      margin-bottom: 0;
    }

    .filters .btn {
      min-height: 40px;
    }

    .slot-grid {
      display: grid;
      gap: var(--s-3);
      grid-template-columns: 1fr;
    }

    @media (min-width: 560px) {
      .slot-grid {
        grid-template-columns: repeat(auto-fill, minmax(min(100%, 210px), 1fr));
      }
    }

    .slot {
      display: flex;
      flex-direction: column;
      gap: var(--s-2);
      padding: var(--s-4);
      border: 1px solid var(--border);
      border-radius: var(--r-lg);
      background: var(--bg-surface);
      box-shadow: var(--shadow-xs);
    }

    .slot.full {
      border-color: var(--danger-line);
      background: var(--danger-soft);
    }

    .slot.limited {
      border-color: var(--warning-line);
      background: var(--warning-soft);
    }

    .slot-time {
      font-family: var(--font-display);
      font-weight: 600;
      font-size: var(--fs-md);
      letter-spacing: -0.01em;
    }

    .slot-status {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: var(--s-2);
    }

    .slot-count {
      color: var(--text-mid);
      font-family: var(--font-mono);
      font-size: var(--fs-xs);
    }

    .slot-reason {
      color: var(--danger);
      font-size: var(--fs-sm);
    }
  `],
})
export class AvailabilityComponent implements OnInit {
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly api = inject(ApiService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  slots: AvailabilitySlot[] = [];
  loading = true;
  errorMsg = '';
  date = new Date().toISOString().split('T')[0];
  participants = 1;
  locationId?: string;
  locationName?: string;

  ngOnInit() {
    this.locationId = this.route.snapshot.queryParamMap.get('locationId') ?? undefined;
    if (this.locationId) {
      // Resolve the location name so the page does not show a raw id.
      this.api.getLocation(this.locationId).subscribe({
        next: (loc) => {
          this.locationName = loc.name;
          this.cdr.markForCheck();
        },
        error: () => {
          this.cdr.markForCheck();
        },
      });
    }
    this.load();
  }

  load() {
    if (!this.locationId) {
      this.loading = false;
      return;
    }
    this.loading = true;
    this.errorMsg = '';
    this.api
      .availability({ locationId: this.locationId, date: this.date, participants: this.participants })
      .subscribe({
        next: (s) => {
          this.slots = s;
          this.loading = false;
          this.cdr.markForCheck();
        },
        error: (e: any) => {
          this.errorMsg = e?.message ?? 'Failed to load availability';
          this.loading = false;
          this.cdr.markForCheck();
        },
      });
  }

  select(s: AvailabilitySlot) {
    this.router.navigateByUrl(
      `/bookings/new?slotId=${s.slotId}&date=${s.date}&startTime=${s.startTime}&endTime=${s.endTime}&locationId=${this.locationId}&participants=${this.participants}`,
    );
  }
}
