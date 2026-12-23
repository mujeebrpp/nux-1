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
                <td data-label="Code">{{ g.code }}</td>
                <td data-label="Name">{{ g.name }}</td>
                <td data-label="Members">{{ g.members.length }}</td>
                <td data-label="Actions" class="actions">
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
  styles: [],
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
