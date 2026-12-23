import { inject, ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { OperatingHours, CreateOperatingHoursDto } from '../../models/api.models';

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

@Component({
  selector: 'app-operating-hours',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="page">
      <h1>Operating Hours</h1>
      <p class="hint">Configure opening hours per location, facility, or resource.</p>
      @if (loading) {
        <p class="loading">Loading operating hours…</p>
      } @else if (errorMsg) {
        <div class="error">{{ errorMsg }}</div>
      } @else {
        <table class="table">
          <thead>
            <tr>
              <th>Scope</th>
              <th>Day</th>
              <th>Open</th>
              <th>Close</th>
              <th class="actions">Actions</th>
            </tr>
          </thead>
          <tbody>
            @for (oh of hours; track oh.id) {
              <tr>
                <td>{{ scopeLabel(oh) }}</td>
                <td>{{ DAYS[oh.dayOfWeek] }}</td>
                <td>{{ oh.openTime }}</td>
                <td>{{ oh.closeTime }}</td>
                <td class="actions">
                  <button class="btn-danger" (click)="remove(oh.id)">Delete</button>
                </td>
              </tr>
            }
          </tbody>
        </table>

        <div class="form-card">
          <h3>Add Operating Hours</h3>
          <div class="form-grid">
            <div class="field">
              <label>Location</label>
              <select [(ngModel)]="dto.locationId">
                <option *ngFor="let loc of locations" [value]="loc.id">{{ loc.name }}</option>
              </select>
            </div>
            <div class="field">
              <label>Day</label>
              <select [(ngModel)]="dto.dayOfWeek">
                <option *ngFor="let d of DAYS; let i = index" [value]="i">{{ d }}</option>
              </select>
            </div>
            <div class="field">
              <label>Open</label>
              <input type="time" [(ngModel)]="dto.openTime" />
            </div>
            <div class="field">
              <label>Close</label>
              <input type="time" [(ngModel)]="dto.closeTime" />
            </div>
            <div class="field">
              <label>Closed</label>
              <input type="checkbox" [(ngModel)]="dto.isClosed" />
            </div>
            <div class="field actions">
              <button class="btn" (click)="create()">Create</button>
            </div>
          </div>
          @if (createError) {
            <div class="error">{{ createError }}</div>
          }
        </div>
      }
    </div>
  `,
  styles: [
    `
      .page h1 { margin-top: 0; }
      .hint { color: #64748b; margin-bottom: 1rem; }
      .table { width: 100%; border-collapse: collapse; margin-top: 1rem; }
      .table th, .table td { border: 1px solid #e2e8f0; padding: 0.6rem 0.8rem; text-align: left; }
      .table th { background: #f8fafc; font-size: 0.85rem; color: #475569; }
      .actions { display: flex; gap: 0.4rem; }
      .btn { padding: 0.35rem 0.8rem; background: #1f2937; color: #fff; border: none; border-radius: 0.35rem; cursor: pointer; font-size: 0.9rem; }
      .btn:hover { background: #374151; }
      .btn-danger { background: #dc2626; }
      .btn-danger:hover { background: #b91c1c; }
      .form-card { border: 1px solid #e2e8f0; border-radius: 0.5rem; padding: 1rem; margin-top: 1.5rem; background: #fff; }
      .form-card h3 { margin-top: 0; }
      .form-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); gap: 0.75rem; margin-top: 0.75rem; align-items: end; }
      .field { display: flex; flex-direction: column; gap: 0.35rem; }
      .field label { font-size: 0.8rem; color: #475569; }
      .field input, .field select { padding: 0.4rem 0.5rem; border: 1px solid #cbd5e1; border-radius: 0.35rem; font-size: 0.9rem; }
      .error { color: #dc2626; margin-top: 0.5rem; font-size: 0.9rem; }
      .loading { color: #64748b; }
    `,
  ],
})
export class OperatingHoursComponent implements OnInit {
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly api = inject(ApiService);
  private readonly router = inject(Router);
  hours: OperatingHours[] = [];
  locations: any[] = [];
  loading = true;
  errorMsg = '';
  createError = '';
  dto: CreateOperatingHoursDto = {
    locationId: '',
    dayOfWeek: 1,
    openTime: '06:00',
    closeTime: '22:00',
    isClosed: false,
  };

  ngOnInit() {
    this.api.listOperatingHours().subscribe({
      next: (p) => {
        this.hours = p.data;
        this.loading = false;
        this.cdr.markForCheck();
      },
      error: (e: any) => {
        this.errorMsg = e?.message ?? 'Failed to load operating hours';
        this.loading = false;
        this.cdr.markForCheck();
      },
    });
    this.api.listLocations().subscribe({
      next: (p) => {
        this.locations = p.data;
        if (this.locations.length) this.dto.locationId = this.locations[0].id;
        this.cdr.markForCheck();
      },
      error: () => {  this.cdr.markForCheck();
      },
    });
  }

  scopeLabel(oh: OperatingHours): string {
    if (oh.resourceId) return 'Resource';
    if (oh.facilityId) return 'Facility';
    return 'Location';
  }

  create() {
    this.createError = '';
    this.api.createOperatingHours(this.dto).subscribe({
      next: () => {
        this.dto = {
          locationId: this.dto.locationId,
          dayOfWeek: this.dto.dayOfWeek,
          openTime: this.dto.openTime,
          closeTime: this.dto.closeTime,
          isClosed: false,
        };
        window.location.reload();
        this.cdr.markForCheck();
      },
      error: (e: any) => {
        this.createError = e?.message ?? 'Failed to create operating hours';
        this.cdr.markForCheck();
      },
    });
  }

  remove(id: string) {
    if (!confirm('Delete this operating hours entry?')) return;
    this.api.deleteOperatingHours(id).subscribe({
      next: () => window.location.reload(),
      error: (e: any) => (this.errorMsg = e?.message ?? 'Failed to delete'),
    });
  }

  readonly DAYS = DAYS;
}
