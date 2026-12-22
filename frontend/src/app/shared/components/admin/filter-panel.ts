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
        <h3>Filters</h3>
        <button class="filter-toggle" (click)="toggle()">
          {{ collapsed ? 'expand' : 'collapse' }}
        </button>
      </div>
      <div class="filter-body" [class.collapsed]="collapsed">
        <div class="filter-row">
          <div class="filter-field" *ngFor="let f of fields">
            <label>{{ f.label }}</label>
            <input
              *ngIf="f.type === 'text'"
              [(ngModel)]="values[f.key]"
              [placeholder]="f.placeholder"
              class="filter-input"
            />
            <select
              *ngIf="f.type === 'select'"
              [(ngModel)]="values[f.key]"
              class="filter-input"
            >
              <option value="">{{ f.placeholder || 'Any' }}</option>
              <option *ngFor="let o of f.options" [value]="o.value">{{ o.label }}</option>
            </select>
            <input
              *ngIf="f.type === 'date'"
              [(ngModel)]="values[f.key]"
              type="date"
              class="filter-input"
            />
          </div>
        </div>
        <div class="filter-actions">
          <button class="btn-reset" (click)="reset()">Reset</button>
          <button class="btn-apply" (click)="apply()">Apply</button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .filter-panel {
      border: 1px solid #e2e8f0;
      border-radius: 0.5rem;
      background: #fff;
      margin-bottom: 1rem;
    }
    .filter-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 0.75rem 1rem;
      border-bottom: 1px solid #e2e8f0;
    }
    .filter-header h3 {
      margin: 0;
      font-size: 0.9rem;
      color: #111827;
    }
    .filter-toggle {
      background: none;
      border: none;
      color: #2563eb;
      cursor: pointer;
      font-size: 0.8rem;
      text-decoration: underline;
    }
    .filter-body {
      padding: 1rem;
    }
    .filter-body.collapsed {
      display: none;
    }
    .filter-row {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 1rem;
      margin-bottom: 1rem;
    }
    .filter-field {
      display: flex;
      flex-direction: column;
      gap: 0.25rem;
    }
    .filter-field label {
      font-size: 0.8rem;
      color: #475569;
      font-weight: 500;
    }
    .filter-input {
      padding: 0.4rem 0.5rem;
      border: 1px solid #cbd5e1;
      border-radius: 0.35rem;
      font-size: 0.9rem;
    }
    .filter-actions {
      display: flex;
      gap: 0.5rem;
      justify-content: flex-end;
    }
    .btn-reset {
      background: none;
      border: 1px solid #cbd5e1;
      border-radius: 0.35rem;
      padding: 0.4rem 0.8rem;
      font-size: 0.9rem;
      cursor: pointer;
      color: #475569;
    }
    .btn-reset:hover {
      background: #f8fafc;
    }
    .btn-apply {
      background: #1f2937;
      color: #fff;
      border: none;
      border-radius: 0.35rem;
      padding: 0.4rem 1rem;
      font-size: 0.9rem;
      cursor: pointer;
    }
    .btn-apply:hover {
      background: #374151;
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
