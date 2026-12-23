import { inject, ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { Location } from '../../models/api.models';

@Component({
  selector: 'app-location-list',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="page">
      <header class="page-head">
        <div>
          <h1 class="page-title">Locations</h1>
          <p class="page-sub">Choose a location to browse facilities and book.</p>
        </div>
      </header>

      @if (loading) {
        <p class="loading">Loading locations…</p>
      } @else if (errorMsg) {
        <div class="notice notice-error" role="alert">{{ errorMsg }}</div>
      } @else if (locations.length === 0) {
        <div class="empty-state">
          <p>No locations available.</p>
        </div>
      } @else {
        <div class="grid-auto">
          @for (loc of locations; track loc.id) {
            <a class="location-card" [routerLink]="['/locations', loc.id]">
              <div class="location-head">
                <h2 class="location-name">{{ loc.name }}</h2>
                <span class="chip">{{ loc.code }}</span>
              </div>
              <p class="location-address">{{ loc.city }}, {{ loc.state }} {{ loc.postalCode ?? '' }}</p>
              <div class="location-foot">
                <span class="chip">Capacity {{ loc.maxCapacity }}</span>
                <span class="location-go" aria-hidden="true">
                  View
                  <svg viewBox="0 0 24 24"><path d="M5 12h13M13 6l6 6-6 6" /></svg>
                </span>
              </div>
            </a>
          }
        </div>
      }
    </div>
  `,
  styles: [`
    .loading {
      color: var(--text-mid);
    }

    .location-card {
      display: flex;
      flex-direction: column;
      gap: var(--s-2);
      padding: var(--s-4);
      border: 1px solid var(--border);
      border-radius: var(--r-lg);
      background: var(--bg-surface);
      box-shadow: var(--shadow-xs);
      color: inherit;
      text-decoration: none;
      transition: border-color 0.18s ease, box-shadow 0.18s ease, transform 0.18s ease;
    }

    .location-card:hover {
      border-color: var(--accent-line);
      box-shadow: var(--shadow-md);
      text-decoration: none;
      transform: translateY(-2px);
    }

    .location-head {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: var(--s-3);
    }

    .location-name {
      margin: 0;
      font-size: var(--fs-md);
      line-height: 1.25;
    }

    .location-address {
      margin: 0;
      color: var(--text-mid);
      font-size: var(--fs-sm);
    }

    .location-foot {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: var(--s-3);
      margin-top: var(--s-2);
      padding-top: var(--s-3);
      border-top: 1px solid var(--border-soft);
    }

    .location-go {
      display: inline-flex;
      align-items: center;
      gap: 0.3rem;
      color: var(--accent-strong);
      font-size: var(--fs-sm);
      font-weight: 600;
    }

    .location-go svg {
      width: 15px;
      height: 15px;
      fill: none;
      stroke: currentColor;
      stroke-width: 1.8;
      stroke-linecap: round;
      stroke-linejoin: round;
      transition: transform 0.18s ease;
    }

    .location-card:hover .location-go svg {
      transform: translateX(3px);
    }
  `],
})
export class LocationListComponent implements OnInit {
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly api = inject(ApiService);
  locations: Location[] = [];
  loading = true;
  errorMsg = '';

  ngOnInit() {
    this.api.listLocations().subscribe({
      next: (p) => {
        this.locations = p.data;
        this.loading = false;
        this.cdr.markForCheck();
      },
      error: (e: any) => {
        this.errorMsg = e?.message ?? 'Failed to load locations';
        this.loading = false;
        this.cdr.markForCheck();
      },
    });
  }
}
