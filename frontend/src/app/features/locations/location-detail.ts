import { inject, ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, ActivatedRoute } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { Location, Facility } from '../../models/api.models';

@Component({
  selector: 'app-location-detail',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="page">
      <a class="back-link" routerLink="/locations">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H6M11 6l-6 6 6 6" /></svg>
        Back to locations
      </a>

      @if (loading) {
        <p class="loading">Loading…</p>
      } @else if (errorMsg) {
        <div class="notice notice-error" role="alert">{{ errorMsg }}</div>
      } @else if (location) {
        <header class="page-head">
          <div>
            <h1 class="page-title">{{ location.name }}</h1>
            <p class="page-sub">{{ location.address }}, {{ location.city }}, {{ location.state }} {{ location.postalCode ?? '' }}</p>
          </div>
          <div class="page-actions">
            <a class="btn btn-primary btn-sm" [routerLink]="['/availability']" [queryParams]="{ locationId: location?.id }">
              View Availability
            </a>
          </div>
        </header>

        <h2 class="section-title">Facilities</h2>
        @if (facilities.length === 0) {
          <div class="empty-state"><p>No facilities configured.</p></div>
        } @else {
          <div class="grid-auto">
            @for (f of facilities; track f.id) {
              <a class="facility-card" [routerLink]="['/availability']" [queryParams]="{ locationId: location?.id }">
                <span class="facility-icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24">
                    <path d="M4 20V9l8-5 8 5v11" />
                    <path d="M9 20v-6h6v6" />
                  </svg>
                </span>
                <span class="facility-text">
                  <span class="facility-name">{{ f.name }}</span>
                  <span class="facility-cat">{{ f.category }}</span>
                </span>
                <span class="facility-go" aria-hidden="true">
                  <svg viewBox="0 0 24 24"><path d="M5 12h13M13 6l6 6-6 6" /></svg>
                </span>
              </a>
            }
          </div>
        }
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

    .facility-card {
      display: flex;
      align-items: center;
      gap: var(--s-3);
      padding: var(--s-3) var(--s-4);
      border: 1px solid var(--border);
      border-radius: var(--r-lg);
      background: var(--bg-surface);
      box-shadow: var(--shadow-xs);
      color: inherit;
      text-decoration: none;
      transition: border-color 0.18s ease, box-shadow 0.18s ease, transform 0.18s ease;
    }

    .facility-card:hover {
      border-color: var(--accent-line);
      box-shadow: var(--shadow-md);
      text-decoration: none;
      transform: translateY(-1px);
    }

    .facility-icon {
      display: grid;
      place-items: center;
      width: 38px;
      height: 38px;
      flex-shrink: 0;
      border-radius: var(--r-md);
      background: var(--accent-soft);
      color: var(--accent-strong);
    }

    .facility-icon svg {
      width: 19px;
      height: 19px;
      fill: none;
      stroke: currentColor;
      stroke-width: 1.6;
      stroke-linecap: round;
      stroke-linejoin: round;
    }

    .facility-text {
      display: flex;
      flex-direction: column;
      flex: 1;
      min-width: 0;
    }

    .facility-name {
      font-family: var(--font-display);
      font-weight: 600;
      font-size: var(--fs-base);
    }

    .facility-cat {
      color: var(--text-lo);
      font-family: var(--font-mono);
      font-size: 0.62rem;
      letter-spacing: 0.1em;
      text-transform: uppercase;
    }

    .facility-go svg {
      width: 16px;
      height: 16px;
      flex-shrink: 0;
      fill: none;
      stroke: var(--text-lo);
      stroke-width: 1.8;
      stroke-linecap: round;
      stroke-linejoin: round;
    }
  `],
})
export class LocationDetailComponent implements OnInit {
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly api = inject(ApiService);
  private readonly route = inject(ActivatedRoute);
  location?: Location;
  facilities: Facility[] = [];
  loading = true;
  errorMsg = '';

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) return;
    this.api.getLocation(id).subscribe({
      next: (loc) => {
        this.location = loc;
        this.api.listFacilities({ locationId: id }).subscribe({
          next: (p) => {
            this.facilities = p.data;
            this.loading = false;
            this.cdr.markForCheck();
          },
          error: (e: any) => {
            this.errorMsg = e?.message ?? 'Failed to load facilities';
            this.loading = false;
            this.cdr.markForCheck();
          },
        });
        this.cdr.markForCheck();
      },
      error: (e: any) => {
        this.errorMsg = e?.message ?? 'Location not found';
        this.loading = false;
      },
    });
  }
}
