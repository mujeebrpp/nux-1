import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-data-table',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="table-wrap">
      <table class="data-table">
        <thead>
          <tr>
            <th *ngFor="let col of columns" scope="col">
              {{ col.label }}
              <span *ngIf="col.sortable" class="sort-indicator" aria-hidden="true">▾</span>
            </th>
            <th *ngIf="actions" class="actions-col" scope="col">Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr *ngFor="let row of data; let i = index">
            <td *ngFor="let col of columns" [attr.data-label]="col.label">
              <ng-container *ngIf="col.cell; else defaultCell">
                <ng-container
                  [ngTemplateOutlet]="col.cell"
                  [ngTemplateOutletContext]="{ $implicit: row, index: i }"
                ></ng-container>
              </ng-container>
              <ng-template #defaultCell>{{ row[col.key] }}</ng-template>
            </td>
            <td *ngIf="actions" class="actions-cell" data-label="Actions">
              <ng-container [ngTemplateOutlet]="actions" [ngTemplateOutletContext]="{ $implicit: row, index: i }"></ng-container>
            </td>
          </tr>
          <tr *ngIf="data.length === 0">
            <td colspan="999" class="table-empty">No data available</td>
          </tr>
        </tbody>
      </table>
    </div>
  `,
  styles: [`
    /* ── Desktop / tablet: a plain table ─────────────────── */
    .sort-indicator {
      margin-left: 0.25rem;
      color: var(--text-lo);
      font-size: 0.7rem;
    }

    .actions-cell {
      white-space: nowrap;
    }

    /* ── Mobile: each row becomes a card ─────────────────── */
    @media (max-width: 699px) {
      .table-wrap {
        overflow-x: visible;
      }

      .data-table,
      .data-table tbody,
      .data-table tr,
      .data-table td {
        display: block;
        width: 100%;
        min-width: 0;
      }

      .data-table thead {
        position: absolute;
        width: 1px;
        height: 1px;
        overflow: hidden;
        clip: rect(0, 0, 0, 0);
        white-space: nowrap;
      }

      .data-table tr {
        margin-bottom: var(--s-3);
        border: 1px solid var(--border);
        border-radius: var(--r-md);
        background: var(--bg-surface);
        box-shadow: var(--shadow-xs);
        overflow: hidden;
      }

      .data-table tr:hover td {
        background: transparent;
      }

      .data-table td {
        display: flex;
        align-items: baseline;
        justify-content: space-between;
        gap: var(--s-4);
        padding: 0.55rem 0.85rem;
        border-bottom: 1px solid var(--border-soft);
        text-align: right;
      }

      .data-table td:last-child {
        border-bottom: none;
      }

      .data-table td::before {
        content: attr(data-label);
        flex-shrink: 0;
        color: var(--text-mid);
        font-family: var(--font-mono);
        font-size: var(--fs-xs);
        letter-spacing: 0.06em;
        text-transform: uppercase;
        text-align: left;
      }

      .data-table .actions-cell {
        justify-content: flex-end;
      }

      .data-table .actions-cell::before {
        margin-right: auto;
      }

      .data-table .table-empty {
        display: block;
        text-align: center;
      }

      .data-table .table-empty::before {
        content: '';
      }
    }
  `],
})
export class DataTableComponent {
  @Input() columns: { key: string; label: string; sortable?: boolean; cell?: any }[] = [];
  @Input() data: any[] = [];
  @Input() actions: any = null;

  @Output() rowClick = new EventEmitter<any>();
}
