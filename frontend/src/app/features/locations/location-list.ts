import { inject, ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { Location } from '../../models/api.models';

@Component({
  selector: 'app-location-list',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="page">
      <h1>Locations</h1>
      <p class="hint">Choose a location to browse facilities and book.</p>
      @if (loading) {
        <p class="loading">Loading locations…</p>
      } @else if (errorMsg) {
        <div class="error">{{ errorMsg }}</div>
      } @else if (locations.length === 0) {
        <p class="empty">No locations available.</p>
      } @else {
        <div class="grid">
          @for (loc of locations; track loc.id) {
            <div class="card" (click)="go(loc.id)">
              <h3>{{ loc.name }}</h3>
              <p>{{ loc.city }}, {{ loc.state }}</p>
              <p class="code">{{ loc.code }} &middot; capacity {{ loc.maxCapacity }}</p>
            </div>
          }
        </div>
      }
    </div>
  `,
  styles: [
    `
      .page h1 { margin-top: 0; }
      .hint { color: #64748b; }
      .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 1rem; margin-top: 1rem; }
      .card { border: 1px solid #e2e8f0; border-radius: 0.5rem; padding: 1rem; cursor: pointer; background: #fff; }
      .card:hover { border-color: #2563eb; }
      .card h3 { margin: 0 0 0.25rem 0; }
      .card p { margin: 0.2rem 0; color: #475569; font-size: 0.9rem; }
      .code { font-size: 0.8rem; color: #64748b; }
      .error { color: #dc2626; }
      .loading { color: #64748b; }
      .empty { color: #64748b; }
    `,
  ],
})
export class LocationListComponent implements OnInit {
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly api = inject(ApiService);
  private readonly router = inject(Router);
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

  go(id: string) {
    this.router.navigateByUrl(`/locations/${id}`);
  }
}
