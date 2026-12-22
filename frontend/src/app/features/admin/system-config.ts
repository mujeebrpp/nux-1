import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { PageHeaderComponent } from '../../shared/components/admin/page-header';
import { DataTableComponent } from '../../shared/components/admin/data-table';
import { FilterPanelComponent } from '../../shared/components/admin/filter-panel';

@Component({
  selector: 'app-system-config',
  standalone: true,
  imports: [CommonModule, FormsModule, PageHeaderComponent, DataTableComponent, FilterPanelComponent],
  template: `
    <app-page-header title="System Configuration" subtitle="Manage platform-wide settings and configuration"></app-page-header>

    <app-filter-panel
      [fields]="filterFields"
      (filterChange)="onFilterChange($event)"
    ></app-filter-panel>

    <div class="dashboard-section">
      <h3>System Settings</h3>
      <app-data-table
        [columns]="settingColumns"
        [data]="settings"
      ></app-data-table>
    </div>

    <div class="dashboard-section">
      <h3>Create Setting</h3>
      <div class="form-card">
        <div class="form-grid">
          <div class="field">
            <label>Key</label>
            <input [(ngModel)]="newSetting.key" placeholder="e.g. booking.advanceDays" />
          </div>
          <div class="field">
            <label>Value</label>
            <input [(ngModel)]="newSetting.value" placeholder="Setting value" />
          </div>
          <div class="field">
            <label>Category</label>
            <input [(ngModel)]="newSetting.category" placeholder="e.g. booking" />
          </div>
          <div class="field">
            <label>Description</label>
            <input [(ngModel)]="newSetting.description" placeholder="Description" />
          </div>
          <div class="field actions">
            <button class="btn" (click)="createSetting()">Create Setting</button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .dashboard-section {
      margin-bottom: 2rem;
    }
    .dashboard-section h3 {
      margin: 0 0 1rem;
      font-size: 1rem;
      color: #111827;
    }
    .form-card {
      border: 1px solid #e2e8f0;
      border-radius: 0.5rem;
      padding: 1.5rem;
      background: #fff;
    }
    .form-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 1rem;
    }
    .field {
      display: flex;
      flex-direction: column;
      gap: 0.25rem;
    }
    .field label {
      font-size: 0.8rem;
      color: #475569;
      font-weight: 500;
    }
    .field input {
      padding: 0.4rem 0.5rem;
      border: 1px solid #cbd5e1;
      border-radius: 0.35rem;
      font-size: 0.9rem;
    }
    .field.actions {
      align-items: flex-end;
    }
    .btn {
      background: #1f2937;
      color: #fff;
      border: none;
      border-radius: 0.35rem;
      padding: 0.4rem 1rem;
      font-size: 0.9rem;
      cursor: pointer;
    }
    .btn:hover {
      background: #374151;
    }
    .data-table {
      width: 100%;
      border-collapse: collapse;
    }
    .data-table th {
      background: #f8fafc;
      color: #475569;
      font-size: 0.85rem;
      font-weight: 600;
      text-align: left;
      padding: 0.75rem 1rem;
      border-bottom: 1px solid #e2e8f0;
    }
    .data-table td {
      padding: 0.75rem 1rem;
      border-bottom: 1px solid #e2e8f0;
      font-size: 0.9rem;
      color: #334155;
    }
    .data-table tr:hover {
      background: #f8fafc;
    }
  `],
})
export class SystemConfigComponent implements OnInit {
  private readonly api = inject(ApiService);

  filterFields: any[] = [
    { key: 'key', label: 'Key', type: 'text', placeholder: 'Filter by key' },
    { key: 'category', label: 'Category', type: 'text', placeholder: 'Filter by category' },
  ];
  settingColumns: any[] = [
    { key: 'key', label: 'Key' },
    { key: 'value', label: 'Value' },
    { key: 'category', label: 'Category' },
    { key: 'isPublic', label: 'Public' },
    { key: 'updatedAt', label: 'Updated' },
  ];
  settings: any[] = [];
  newSetting: any = { key: '', value: '', category: '', description: '', isPublic: false };

  ngOnInit() {}

  onFilterChange(values: any) {
    console.log('Filter changed:', values);
  }

  createSetting() {
    console.log('Create setting:', this.newSetting);
    this.newSetting = { key: '', value: '', category: '', description: '', isPublic: false };
  }
}
