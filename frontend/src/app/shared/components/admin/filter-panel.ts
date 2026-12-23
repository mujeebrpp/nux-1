import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-filter-panel',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="filter-panel">
      <div class="filter-header">
        <h3 class="filter-title">Filters</h3>
        <button class="filter-toggle" type="button" (click)="toggle()">
          {{ collapsed ? 'Show filters' : 'Hide filters' }}
        </button>
      </div>
      <div class="filter-body" [class.collapsed]="collapsed">
        <div class="filter-row">
          <div class="filter-field" *ngFor="let f of fields">
            <label [attr.for]="'filter-' + f.key">{{ f.label }}</label>
            <input
              *ngIf="f.type === 'text'"
              [id]="'filter-' + f.key"
              [(ngModel)]="values[f.key]"
              [placeholder]="f.placeholder"
              class="filter-input"
            />
            <select
              *ngIf="f.type === 'select'"
              [id]="'filter-' + f.key"
              [(ngModel)]="values[f.key]"
              class="filter-input"
            >
              <option value="">{{ f.placeholder || 'Any' }}</option>
              <option *ngFor="let o of f.options" [value]="o.value">{{ o.label }}</option>
            </select>
            <input
              *ngIf="f.type === 'date'"
              [id]="'filter-' + f.key"
              [(ngModel)]="values[f.key]"
              type="date"
              class="filter-input"
            />
          </div>
        </div>
        <div class="filter-actions">
          <button class="btn btn-sm" type="button" (click)="reset()">Reset</button>
          <button class="btn btn-sm btn-primary" type="button" (click)="apply()">Apply</button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .filter-panel {
      margin-bottom: var(--s-4);
      border: 1px solid var(--border);
      border-radius: var(--r-lg);
      background: var(--bg-surface);
      box-shadow: var(--shadow-xs);
    }

    .filter-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: var(--s-3);
      padding: var(--s-3) var(--s-4);
      border-bottom: 1px solid var(--border-soft);
    }

    .filter-title {
      margin: 0;
      font-size: var(--fs-md);
    }

    .filter-toggle {
      padding: 0.2rem 0;
      border: none;
      background: none;
      color: var(--accent-strong);
      font-size: var(--fs-sm);
      font-weight: 500;
      cursor: pointer;
    }

    .filter-toggle:hover {
      text-decoration: underline;
    }

    .filter-body {
      padding: var(--s-4);
    }

    .filter-body.collapsed {
      display: none;
    }

    .filter-row {
      display: grid;
      gap: var(--s-3);
      grid-template-columns: 1fr;
      margin-bottom: var(--s-4);
    }

    @media (min-width: 640px) {
      .filter-row {
        grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
      }
    }

    .filter-field {
      display: flex;
      flex-direction: column;
      gap: var(--s-1);
      min-width: 0;
    }

    .filter-field label {
      font-size: var(--fs-sm);
      font-weight: 500;
      color: var(--text-mid);
    }

    .filter-input {
      width: 100%;
      min-height: 40px;
      padding: 0.5rem 0.7rem;
      border: 1px solid var(--border-strong);
      border-radius: var(--r-sm);
      background: var(--bg-surface);
      color: var(--text-hi);
      font-size: var(--fs-base);
      appearance: none;
    }

    .filter-input:focus {
      outline: none;
      border-color: var(--accent);
      box-shadow: 0 0 0 3px var(--accent-soft);
    }

    .filter-actions {
      display: flex;
      justify-content: flex-end;
      gap: var(--s-2);
    }
  `],
})
export class FilterPanelComponent {
  @Input() fields: { key: string; label: string; type: string; placeholder?: string; options?: { value: any; label: string }[] }[] = [];
  @Input() collapsed = false;
  @Output() filterChange = new EventEmitter<any>();

  values: { [key: string]: any } = {};

  toggle() {
    this.collapsed = !this.collapsed;
  }

  reset() {
    this.values = {};
    this.filterChange.emit(this.values);
  }

  apply() {
    this.filterChange.emit(this.values);
  }
}
