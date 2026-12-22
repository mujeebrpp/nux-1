import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-data-table',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="data-table-container">
      <table class="data-table">
        <thead>
          <tr>
            <th *ngFor="let col of columns">
              {{ col.label }}
              <span *ngIf="col.sortable" class="sort-indicator">▾</span>
            </th>
            <th *ngIf="actions" class="actions-col">Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr *ngFor="let row of data; let i = index">
            <td *ngFor="let col of columns">
              <ng-container *ngIf="col.cell; else defaultCell">
                <ng-container [ngTemplateOutlet]="col.cell" [ngTemplateOutletContext]="{ $implicit: row, index: i }"></ng-container>
              </ng-container>
              <ng-template #defaultCell>{{ row[col.key] }}</ng-template>
            </td>
            <td *ngIf="actions" class="actions-cell">
              <ng-container *ngTemplateOutlet="actions"></ng-container>
            </td>
          </tr>
          <tr *ngIf="data.length === 0">
            <td colspan="999" class="empty">No data available</td>
          </tr>
        </tbody>
      </table>
    </div>
  `,
  styles: [`
    .data-table-container {
      overflow-x: auto;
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
    .empty {
      color: #94a3b8;
      font-style: italic;
      text-align: center;
    }
    .actions-cell {
      white-space: nowrap;
    }
    .sort-indicator {
      font-size: 0.7rem;
      color: #94a3b8;
      margin-left: 0.25rem;
    }
  `],
})
export class DataTableComponent {
  @Input() columns: { key: string; label: string; sortable?: boolean; cell?: any }[] = [];
  @Input() data: any[] = [];
  @Input() actions: any = null;

  @Output() rowClick = new EventEmitter<any>();
}
