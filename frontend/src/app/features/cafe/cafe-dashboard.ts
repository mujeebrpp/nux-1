import { inject, ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import {
  CafeTable,
  CreateCafeTableDto,
  MenuCategory,
  CreateMenuCategoryDto,
  MenuItem,
  CreateMenuItemDto,
  CafeOrder,
  CreateCafeOrderDto,
  AddOrderItemDto,
} from '../../models/api.models';

@Component({
  selector: 'app-cafe-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="page">
      <h1>Cafe Management</h1>
      <p class="hint">Manage cafe tables, menu items, and orders.</p>
      @if (loading) {
        <p class="loading">Loading cafe data…</p>
      } @else if (errorMsg) {
        <div class="error">{{ errorMsg }}</div>
      } @else {
        <div class="section">
          <h3>Tables</h3>
          <table class="table">
            <thead>
              <tr>
                <th>Code</th>
                <th>Name</th>
                <th>Seats</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              @for (t of tables; track t.id) {
                <tr>
                  <td>{{ t.code }}</td>
                  <td>{{ t.name }}</td>
                  <td>{{ t.seats }}</td>
                  <td><span class="status {{ t.isActive ? 'active' : 'inactive' }}">{{ t.isActive ? 'Active' : 'Inactive' }}</span></td>
                </tr>
              }
              @if (tables.length === 0) {
                <tr><td colspan="4" class="empty">No tables configured.</td></tr>
              }
            </tbody>
          </table>
        </div>

        <div class="form-card">
          <h3>Add Table</h3>
          <div class="form-grid">
            <div class="field">
              <label>Code</label>
              <input [(ngModel)]="tableDto.code" placeholder="e.g. T-01" />
            </div>
            <div class="field">
              <label>Name</label>
              <input [(ngModel)]="tableDto.name" placeholder="Table name" />
            </div>
            <div class="field">
              <label>Seats</label>
              <input [(ngModel)]="tableDto.seats" type="number" value="6" />
            </div>
            <div class="field actions">
              <button class="btn" (click)="createTable()">Create Table</button>
            </div>
          </div>
          @if (tableError) {
            <div class="error">{{ tableError }}</div>
          }
        </div>

        <div class="section">
          <h3>Menu Items</h3>
          <table class="table">
            <thead>
              <tr>
                <th>Code</th>
                <th>Name</th>
                <th>Price (₹)</th>
                <th>Available</th>
              </tr>
            </thead>
            <tbody>
              @for (i of items; track i.id) {
                <tr>
                  <td>{{ i.code }}</td>
                  <td>{{ i.name }}</td>
                  <td>{{ i.price }}</td>
                  <td><span class="status {{ i.isAvailable ? 'available' : 'unavailable' }}">{{ i.isAvailable ? 'Available' : 'Unavailable' }}</span></td>
                </tr>
              }
              @if (items.length === 0) {
                <tr><td colspan="4" class="empty">No menu items configured.</td></tr>
              }
            </tbody>
          </table>
        </div>

        <div class="form-card">
          <h3>Add Menu Item</h3>
          <div class="form-grid">
            <div class="field">
              <label>Code</label>
              <input [(ngModel)]="itemDto.code" placeholder="e.g. MI-001" />
            </div>
            <div class="field">
              <label>Name</label>
              <input [(ngModel)]="itemDto.name" placeholder="Item name" />
            </div>
            <div class="field">
              <label>Category</label>
              <select [(ngModel)]="itemDto.categoryId">
                <option *ngFor="let c of categories" [value]="c.id">{{ c.name }}</option>
              </select>
            </div>
            <div class="field">
              <label>Price (₹)</label>
              <input [(ngModel)]="itemDto.price" type="number" step="0.01" />
            </div>
            <div class="field actions">
              <button class="btn" (click)="createItem()">Create Item</button>
            </div>
          </div>
          @if (itemError) {
            <div class="error">{{ itemError }}</div>
          }
        </div>

        <div class="section">
          <h3>Orders</h3>
          <table class="table">
            <thead>
              <tr>
                <th>Code</th>
                <th>Table</th>
                <th>Status</th>
                <th>Total (₹)</th>
              </tr>
            </thead>
            <tbody>
              @for (o of orders; track o.id) {
                <tr>
                  <td>{{ o.code }}</td>
                  <td>{{ o.tableId || '-' }}</td>
                  <td><span class="status {{ o.status.toLowerCase() }}">{{ o.status }}</span></td>
                  <td>{{ o.totalAmount }}</td>
                </tr>
              }
              @if (orders.length === 0) {
                <tr><td colspan="4" class="empty">No orders.</td></tr>
              }
            </tbody>
          </table>
        </div>

        <div class="form-card">
          <h3>Create Order</h3>
          <div class="form-grid">
            <div class="field">
              <label>Table</label>
              <select [(ngModel)]="orderDto.tableId">
                <option *ngFor="let t of tables" [value]="t.id">{{ t.name }}</option>
              </select>
            </div>
            <div class="field actions">
              <button class="btn" (click)="createOrder()">Create Order</button>
            </div>
          </div>
          @if (orderError) {
            <div class="error">{{ orderError }}</div>
          }
        </div>
      }
    </div>
  `,
  styles: [
    `
      .page h1 { margin-top: 0; }
      .hint { color: #64748b; margin-bottom: 1rem; }
      .section { margin-bottom: 2rem; }
      .section h3 { margin-top: 0; border-bottom: 1px solid #e2e8f0; padding-bottom: 0.5rem; }
      .table { width: 100%; border-collapse: collapse; margin-top: 0.75rem; }
      .table th, .table td { border: 1px solid #e2e8f0; padding: 0.6rem 0.8rem; text-align: left; }
      .table th { background: #f8fafc; font-size: 0.85rem; color: #475569; }
      .empty { color: #94a3b8; font-style: italic; }
      .actions { display: flex; gap: 0.4rem; align-items: center; }
      .btn { padding: 0.35rem 0.8rem; background: #1f2937; color: #fff; border: none; border-radius: 0.35rem; cursor: pointer; font-size: 0.9rem; }
      .btn:hover { background: #374151; }
      .form-card { border: 1px solid #e2e8f0; border-radius: 0.5rem; padding: 1rem; margin-top: 1.5rem; background: #fff; }
      .form-card h3 { margin-top: 0; }
      .form-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); gap: 0.75rem; margin-top: 0.75rem; align-items: end; }
      .field { display: flex; flex-direction: column; gap: 0.35rem; }
      .field label { font-size: 0.8rem; color: #475569; }
      .field input, .field select { padding: 0.4rem 0.5rem; border: 1px solid #cbd5e1; border-radius: 0.35rem; font-size: 0.9rem; }
      .status { font-size: 0.8rem; padding: 0.15rem 0.4rem; border-radius: 0.25rem; text-transform: uppercase; font-weight: 600; }
      .status.active { background: #d1fae5; color: #065f46; }
      .status.inactive { background: #fecaca; color: #991b1b; }
      .status.available { background: #d1fae5; color: #065f46; }
      .status.unavailable { background: #fecaca; color: #991b1b; }
      .status.pending { background: #fef3c7; color: #92400e; }
      .status.confirmed { background: #dbeafe; color: #1e3a8a; }
      .status.preparing { background: #fef3c7; color: #92400e; }
      .status.ready { background: #d1fae5; color: #065f46; }
      .status.served { background: #d1fae5; color: #065f46; }
      .status.completed { background: #e2e8f0; color: #334155; }
      .status.cancelled { background: #fecaca; color: #991b1b; }
      .error { color: #dc2626; margin-top: 0.5rem; font-size: 0.9rem; }
      .loading { color: #64748b; }
    `,
  ],
})
export class CafeDashboardComponent implements OnInit {
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly api = inject(ApiService);
  tables: CafeTable[] = [];
  categories: MenuCategory[] = [];
  items: MenuItem[] = [];
  orders: CafeOrder[] = [];
  loading = true;
  errorMsg = '';
  tableError = '';
  itemError = '';
  orderError = '';

  tableDto: CreateCafeTableDto = { code: '', name: '', locationId: '', seats: 6 };
  itemDto: CreateMenuItemDto = { code: '', name: '', categoryId: '', price: '0' };
  orderDto: CreateCafeOrderDto = { tableId: '', locationId: '' };

  ngOnInit() {
    this.api.listTables().subscribe({
      next: (p) => { this.tables = p.data;   this.cdr.markForCheck();
      },
      error: () => {  this.cdr.markForCheck();
      },
    });
    this.api.listMenuCategories().subscribe({
      next: (p) => { this.categories = p.data;   this.cdr.markForCheck();
      },
      error: () => {  this.cdr.markForCheck();
      },
    });
    this.api.listItems().subscribe({
      next: (p) => { this.items = p.data;   this.cdr.markForCheck();
      },
      error: () => {  this.cdr.markForCheck();
      },
    });
    this.api.listOrders().subscribe({
      next: (p) => { this.orders = p.data; this.loading = false;   this.cdr.markForCheck();
      },
      error: (e: any) => { this.errorMsg = e?.message ?? 'Failed to load cafe data'; this.loading = false;   this.cdr.markForCheck();
      },
    });
    this.api.listLocations().subscribe({
      next: (p) => {
        if (p.data.length) {
          this.tableDto.locationId = p.data[0].id;
          this.orderDto.locationId = p.data[0].id;
        }
        this.cdr.markForCheck();
      },
      error: () => {  this.cdr.markForCheck();
      },
    });
  }

  createTable() {
    this.tableError = '';
    this.api.createTable(this.tableDto).subscribe({
      next: () => {
        this.tableDto = { code: '', name: '', locationId: this.tableDto.locationId, seats: 6 };
        this.api.listTables().subscribe({ next: (p) => { this.tables = p.data;   this.cdr.markForCheck();
 } });
        this.cdr.markForCheck();
      },
      error: (e: any) => (this.tableError = e?.message ?? 'Failed to create table'),
    });
  }

  createItem() {
    this.itemError = '';
    this.api.createItem(this.itemDto).subscribe({
      next: () => {
        this.itemDto = { code: '', name: '', categoryId: this.itemDto.categoryId, price: '0' };
        this.api.listItems().subscribe({ next: (p) => { this.items = p.data;   this.cdr.markForCheck();
 } });
        this.cdr.markForCheck();
      },
      error: (e: any) => (this.itemError = e?.message ?? 'Failed to create item'),
    });
  }

  createOrder() {
    this.orderError = '';
    this.api.createOrder(this.orderDto).subscribe({
      next: () => {
        this.orderDto = { tableId: '', locationId: this.orderDto.locationId };
        this.api.listOrders().subscribe({ next: (p) => { this.orders = p.data;   this.cdr.markForCheck();
 } });
        this.cdr.markForCheck();
      },
      error: (e: any) => (this.orderError = e?.message ?? 'Failed to create order'),
    });
  }
}
