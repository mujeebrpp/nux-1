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
      <a class="back" routerLink="/locations">&larr; Back to locations</a>
      <h1>Availability</h1>
      @if (!locationId) {
        <p class="empty">Select a location to check availability.</p>
      } @else if (loading) {
        <p class="loading">Loading availability…</p>
      } @else if (errorMsg) {
        <div class="error">{{ errorMsg }}</div>
      } @else {
        <div class="filters">
          <label>Location</label>
          <span class="location-name">{{ locationName ?? locationId }}</span>
          <label>Date</label>
          <input type="date" [(ngModel)]="date" />
          <label>Participants</label>
          <input type="number" [(ngModel)]="participants" min="1" />
          <button (click)="load()">Check availability</button>
        </div>
        @if (slots.length === 0) {
          <p class="empty">No slots available for the selected date.</p>
        } @else {
          <h3>Available Slots</h3>
          <div class="grid">
            @for (s of slots; track s.slotId) {
              <div class="slot-card" [class.full]="s.status === 'full'" [class.limited]="s.status === 'limited'">
                <div class="slot-time">{{ s.startTime }} &mdash; {{ s.endTime }}</div>
                <div class="slot-status">{{ s.status }} &middot; {{ s.remainingCapacity }} / {{ s.maxParticipants }} left</div>
                @if (s.reason) { <div class="slot-reason">{{ s.reason }}</div> }
                <button (click)="select(s)" [disabled]="s.status === 'unavailable' || s.status === 'full'">Book</button>
              </div>
            }
          </div>
        }
      }
    </div>
  `,
  styles: [
    `
      .page h1 { margin-top: 0; }
      .back { display: inline-block; margin-bottom: 0.75rem; color: #2563eb; text-decoration: none; }
      .filters { display: flex; gap: 0.75rem; align-items: end; margin: 1rem 0; flex-wrap: wrap; }
      .filters label { font-size: 0.85rem; color: #334155; }
      .location-name { font-size: 0.9rem; font-weight: 600; color: #1f2937; }
      .filters input { padding: 0.4rem; border: 1px solid #cbd5e1; border-radius: 0.35rem; }
      .filters button { padding: 0.45rem 0.9rem; background: #1f2937; color: #fff; border: none; border-radius: 0.35rem; cursor: pointer; }
      .filters button:hover { background: #111827; }
      .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 0.75rem; margin-top: 1rem; }
      .slot-card { border: 1px solid #e2e8f0; border-radius: 0.5rem; padding: 0.85rem; background: #fff; }
      .slot-card.full { border-color: #fca5a5; background: #fef2f2; }
      .slot-card.limited { border-color: #fcd34d; background: #fefce8; }
      .slot-time { font-weight: 700; font-size: 1.1rem; margin-bottom: 0.25rem; }
      .slot-status { font-size: 0.85rem; color: #475569; margin-bottom: 0.25rem; }
      .slot-reason { font-size: 0.8rem; color: #dc2626; margin-bottom: 0.5rem; }
      button { width: 100%; padding: 0.45rem; background: #2563eb; color: #fff; border: none; border-radius: 0.35rem; cursor: pointer; font-size: 0.9rem; }
      button:disabled { background: #9ca3af; cursor: not-allowed; }
      button:hover:not(:disabled) { background: #1d4ed8; }
      .error { color: #dc2626; }
      .loading { color: #64748b; }
      .empty { color: #64748b; }
    `,
  ],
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
    this.api.availability({ locationId: this.locationId, date: this.date, participants: this.participants }).subscribe({
      next: (s) => { this.slots = s; this.loading = false;   this.cdr.markForCheck();
      },
      error: (e: any) => { this.errorMsg = e?.message ?? 'Failed to load availability'; this.loading = false;   this.cdr.markForCheck();
      },
    });
  }

  select(s: AvailabilitySlot) {
    this.router.navigateByUrl(`/bookings/new?slotId=${s.slotId}&date=${s.date}&startTime=${s.startTime}&endTime=${s.endTime}&locationId=${this.locationId}&participants=${this.participants}`);
  }
}
