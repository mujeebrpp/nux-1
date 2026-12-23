import { inject, ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { ResourceGroup, CreateResourceGroupDto, AddGroupResourceDto } from '../../models/api.models';

@Component({
  selector: 'app-resource-groups',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="page">
      <h1>Resource Groups</h1>
      <p class="hint">Group resources (e.g. pool lanes, gym stations) by location.</p>
      @if (loading) {
        <p class="loading">Loading resource groups…</p>
      } @else if (errorMsg) {
        <div class="error">{{ errorMsg }}</div>
      } @else {
        <table class="table">
          <thead>
            <tr>
              <th>Code</th>
              <th>Name</th>
              <th>Members</th>
              <th class="actions">Actions</th>
            </tr>
          </thead>
          <tbody>
            @for (g of groups; track g.id) {
              <tr>
                <td>{{ g.code }}</td>
                <td>{{ g.name }}</td>
                <td>{{ g.members.length }}</td>
                <td class="actions">
                  <button class="btn" (click)="view(g.id)">View</button>
                  <button class="btn-danger" (click)="remove(g.id)">Delete</button>
                </td>
              </tr>
            }
          </tbody>
        </table>

        <div class="form-card">
          <h3>Create Resource Group</h3>
          <div class="form-grid">
            <div class="field">
              <label>Location</label>
              <select [(ngModel)]="dto.locationId">
                <option *ngFor="let loc of locations" [value]="loc.id">{{ loc.name }}</option>
              </select>
            </div>
            <div class="field">
              <label>Code</label>
              <input [(ngModel)]="dto.code" placeholder="e.g. RG-FIT-01" />
            </div>
            <div class="field">
              <label>Name</label>
              <input [(ngModel)]="dto.name" placeholder="e.g. Fit Centre Resources" />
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
export class ResourceGroupsComponent implements OnInit {
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly api = inject(ApiService);
  groups: ResourceGroup[] = [];
  locations: any[] = [];
  loading = true;
  errorMsg = '';
  createError = '';
  dto: CreateResourceGroupDto = { code: '', name: '', locationId: '' };

  ngOnInit() {
    this.api.listResourceGroups().subscribe({
      next: (p) => {
        this.groups = p.data;
        this.loading = false;
        this.cdr.markForCheck();
      },
      error: (e: any) => {
        this.errorMsg = e?.message ?? 'Failed to load resource groups';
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

  create() {
    this.createError = '';
    this.api.createResourceGroup(this.dto).subscribe({
      next: () => {
        this.dto = { code: '', name: '', locationId: this.dto.locationId };
        window.location.reload();
        this.cdr.markForCheck();
      },
      error: (e: any) => {
        this.createError = e?.message ?? 'Failed to create resource group';
        this.cdr.markForCheck();
      },
    });
  }

  remove(id: string) {
    if (!confirm('Delete this resource group?')) return;
    this.api.deleteResourceGroup(id).subscribe({
      next: () => window.location.reload(),
      error: (e: any) => (this.errorMsg = e?.message ?? 'Failed to delete'),
    });
  }

  view(id: string) {
    // Placeholder: detail view to be expanded in a later phase.
    alert(`Resource group ${id} detail view coming in a later phase.`);
  }
}
