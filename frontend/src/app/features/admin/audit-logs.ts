import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { PageHeaderComponent } from '../../shared/components/admin/page-header';
import { DataTableComponent } from '../../shared/components/admin/data-table';
import { FilterPanelComponent } from '../../shared/components/admin/filter-panel';

@Component({
  selector: 'app-audit-logs',
  standalone: true,
  imports: [CommonModule, FormsModule, PageHeaderComponent, DataTableComponent, FilterPanelComponent],
  template: `
    <app-page-header title="Audit Logs" subtitle="View audit history for important operations"></app-page-header>

    <app-filter-panel
      [fields]="filterFields"
      (filterChange)="onFilterChange($event)"
    ></app-filter-panel>

    <div class="dashboard-section">
      <h3>Audit Events</h3>
      <app-data-table
        [columns]="auditColumns"
        [data]="auditLogs"
      ></app-data-table>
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
  `],
})
export class AuditLogsComponent implements OnInit {
  private readonly api = inject(ApiService);

  filterFields: any[] = [
    { key: 'action', label: 'Action', type: 'text', placeholder: 'Filter by action' },
    { key: 'target', label: 'Target', type: 'text', placeholder: 'Filter by target' },
    { key: 'userId', label: 'User ID', type: 'text', placeholder: 'Filter by user' },
  ];
  auditColumns: any[] = [
    { key: 'id', label: 'ID' },
    { key: 'action', label: 'Action' },
    { key: 'target', label: 'Target' },
    { key: 'userId', label: 'User' },
    { key: 'createdAt', label: 'Timestamp' },
  ];
  auditLogs: any[] = [];

  ngOnInit() {}

  onFilterChange(values: any) {
    console.log('Filter changed:', values);
  }
}
