import { inject, ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, ActivatedRoute, Router } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { Location, Facility } from '../../models/api.models';

@Component({
  selector: 'app-location-detail',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="page">
      <a class="back" routerLink="/locations">&larr; Back to locations</a>
      @if (loading) {
        <p class="loading">Loading…</p>
      } @else if (errorMsg) {
        <div class="error">{{ errorMsg }}</div>
      } @else if (location) {
        <h1>{{ location.name }}</h1>
        <p class="addr">{{ location.city }}, {{ location.state }} {{ location.postalCode }}</p>
        <h2>Facilities</h2>
        @if (facilities.length === 0) {
          <p class="empty">No facilities configured.</p>
        } @else {
          <div class="grid">
            @for (f of facilities; track f.id) {
              <div class="card">
                <h3>{{ f.name }}</h3>
                <p class="cat">{{ f.category }}</p>
                <a class="btn" [routerLink]="['/availability']" [queryParams]="{ locationId: location?.id }">View Availability</a>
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
      .addr { color: #64748b; }
      .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(240px, 1fr)); gap: 1rem; margin-top: 1rem; }
      .card { border: 1px solid #e2e8f0; border-radius: 0.5rem; padding: 1rem; background: #fff; }
      .card h3 { margin: 0 0 0.25rem 0; }
      .cat { font-size: 0.8rem; color: #64748b; text-transform: uppercase; letter-spacing: 0.05em; }
      .btn { display: inline-block; margin-top: 0.5rem; padding: 0.45rem 0.9rem; background: #1f2937; color: #fff; text-decoration: none; border-radius: 0.35rem; font-size: 0.9rem; }
      .btn:hover { background: #111827; }
      .error { color: #dc2626; }
      .loading { color: #64748b; }
      .empty { color: #64748b; }
    `,
  ],
})
export class LocationDetailComponent implements OnInit {
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly api = inject(ApiService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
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
          next: (p) => { this.facilities = p.data; this.loading = false;   this.cdr.markForCheck();
          },
          error: (e: any) => { this.errorMsg = e?.message ?? 'Failed to load facilities'; this.loading = false;   this.cdr.markForCheck();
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
