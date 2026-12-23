import { inject, ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import {
  Product,
  CreateProductDto,
  Inventory,
  CreateInventoryDto,
  StockMovement,
  CreateStockMovementDto,
  Supplier,
  CreateSupplierDto,
  PurchaseOrder,
  CreatePurchaseOrderDto,
  SalesOrder,
  CreateSalesOrderDto,
  ProductReturn,
  CreateProductReturnDto,
} from '../../models/api.models';

@Component({
  selector: 'app-shop-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="page">
      <h1>Shop Management</h1>
      <p class="hint">Manage products, inventory, suppliers, purchase orders, and sales.</p>
      @if (loading) {
        <p class="loading">Loading shop data…</p>
      } @else if (errorMsg) {
        <div class="error">{{ errorMsg }}</div>
      } @else {
        <div class="section">
          <h3>Products</h3>
          <table class="table">
            <thead>
              <tr>
                <th>SKU</th>
                <th>Name</th>
                <th>Category</th>
                <th>Price (₹)</th>
                <th>Stock</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              @for (p of products; track p.id) {
                <tr>
                  <td data-label="SKU">{{ p.sku }}</td>
                  <td data-label="Name">{{ p.name }}</td>
                  <td data-label="Category">{{ p.categoryId }}</td>
                  <td data-label="Price (₹)">{{ p.price }}</td>
                  <td data-label="Stock">{{ p.stockQuantity }}</td>
                  <td data-label="Status"><span class="status {{ p.isActive ? 'active' : 'inactive' }}">{{ p.isActive ? 'Active' : 'Inactive' }}</span></td>
                </tr>
              }
              @if (products.length === 0) {
                <tr><td colspan="6" class="empty">No products configured.</td></tr>
              }
            </tbody>
          </table>
        </div>

        <div class="form-card">
          <h3>Add Product</h3>
          <div class="form-grid">
            <div class="field">
              <label>SKU</label>
              <input [(ngModel)]="productDto.sku" placeholder="e.g. SKU-001" />
            </div>
            <div class="field">
              <label>Name</label>
              <input [(ngModel)]="productDto.name" placeholder="Product name" />
            </div>
            <div class="field">
              <label>Category ID</label>
              <input [(ngModel)]="productDto.categoryId" placeholder="Category ID" />
            </div>
            <div class="field">
              <label>Location ID</label>
              <select [(ngModel)]="productDto.locationId">
                <option *ngFor="let loc of locations" [value]="loc.id">{{ loc.name }}</option>
              </select>
            </div>
            <div class="field">
              <label>Price (₹)</label>
              <input [(ngModel)]="productDto.price" type="number" step="0.01" />
            </div>
            <div class="field">
              <label>Stock Qty</label>
              <input [(ngModel)]="productDto.stockQuantity" type="number" value="0" />
            </div>
            <div class="field actions">
              <button class="btn" (click)="createProduct()">Create Product</button>
            </div>
          </div>
          @if (productError) {
            <div class="error">{{ productError }}</div>
          }
        </div>

        <div class="section">
          <h3>Suppliers</h3>
          <table class="table">
            <thead>
              <tr>
                <th>Code</th>
                <th>Name</th>
                <th>Contact</th>
                <th>Phone</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              @for (s of suppliers; track s.id) {
                <tr>
                  <td data-label="Code">{{ s.code }}</td>
                  <td data-label="Name">{{ s.name }}</td>
                  <td data-label="Contact">{{ s.contactPerson || '-' }}</td>
                  <td data-label="Phone">{{ s.phone || '-' }}</td>
                  <td data-label="Status"><span class="status {{ s.isActive ? 'active' : 'inactive' }}">{{ s.isActive ? 'Active' : 'Inactive' }}</span></td>
                </tr>
              }
              @if (suppliers.length === 0) {
                <tr><td colspan="5" class="empty">No suppliers configured.</td></tr>
              }
            </tbody>
          </table>
        </div>

        <div class="form-card">
          <h3>Add Supplier</h3>
          <div class="form-grid">
            <div class="field">
              <label>Code</label>
              <input [(ngModel)]="supplierDto.code" placeholder="e.g. SUP-001" />
            </div>
            <div class="field">
              <label>Name</label>
              <input [(ngModel)]="supplierDto.name" placeholder="Supplier name" />
            </div>
            <div class="field">
              <label>Contact Person</label>
              <input [(ngModel)]="supplierDto.contactPerson" placeholder="Contact" />
            </div>
            <div class="field">
              <label>Phone</label>
              <input [(ngModel)]="supplierDto.phone" placeholder="Phone" />
            </div>
            <div class="field">
              <label>Location ID</label>
              <select [(ngModel)]="supplierDto.locationId">
                <option *ngFor="let loc of locations" [value]="loc.id">{{ loc.name }}</option>
              </select>
            </div>
            <div class="field actions">
              <button class="btn" (click)="createSupplier()">Create Supplier</button>
            </div>
          </div>
          @if (supplierError) {
            <div class="error">{{ supplierError }}</div>
          }
        </div>

        <div class="section">
          <h3>Purchase Orders</h3>
          <table class="table">
            <thead>
              <tr>
                <th>PO Number</th>
                <th>Supplier</th>
                <th>Status</th>
                <th>Total (₹)</th>
              </tr>
            </thead>
            <tbody>
              @for (po of purchaseOrders; track po.id) {
                <tr>
                  <td data-label="PO Number">{{ po.poNumber }}</td>
                  <td data-label="Supplier">{{ po.supplierId }}</td>
                  <td data-label="Status"><span class="status {{ po.status.toLowerCase() }}">{{ po.status }}</span></td>
                  <td data-label="Total (₹)">{{ po.totalAmount }}</td>
                </tr>
              }
              @if (purchaseOrders.length === 0) {
                <tr><td colspan="4" class="empty">No purchase orders.</td></tr>
              }
            </tbody>
          </table>
        </div>

        <div class="form-card">
          <h3>Create Purchase Order</h3>
          <div class="form-grid">
            <div class="field">
              <label>Supplier ID</label>
              <select [(ngModel)]="poDto.supplierId">
                <option *ngFor="let s of suppliers" [value]="s.id">{{ s.name }}</option>
              </select>
            </div>
            <div class="field">
              <label>Location ID</label>
              <select [(ngModel)]="poDto.locationId">
                <option *ngFor="let loc of locations" [value]="loc.id">{{ loc.name }}</option>
              </select>
            </div>
            <div class="field">
              <label>Order Date</label>
              <input [(ngModel)]="poDto.orderDate" type="date" />
            </div>
            <div class="field actions">
              <button class="btn" (click)="createPurchaseOrder()">Create PO</button>
            </div>
          </div>
          @if (poError) {
            <div class="error">{{ poError }}</div>
          }
        </div>

        <div class="section">
          <h3>Sales Orders</h3>
          <table class="table">
            <thead>
              <tr>
                <th>Order Number</th>
                <th>Status</th>
                <th>Payment</th>
                <th>Total (₹)</th>
              </tr>
            </thead>
            <tbody>
              @for (so of salesOrders; track so.id) {
                <tr>
                  <td data-label="Order Number">{{ so.orderNumber }}</td>
                  <td data-label="Status"><span class="status {{ so.status.toLowerCase() }}">{{ so.status }}</span></td>
                  <td data-label="Payment"><span class="status {{ so.paymentStatus.toLowerCase() }}">{{ so.paymentStatus }}</span></td>
                  <td data-label="Total (₹)">{{ so.totalAmount }}</td>
                </tr>
              }
              @if (salesOrders.length === 0) {
                <tr><td colspan="4" class="empty">No sales orders.</td></tr>
              }
            </tbody>
          </table>
        </div>

        <div class="form-card">
          <h3>Create Sales Order</h3>
          <div class="form-grid">
            <div class="field">
              <label>Customer ID (optional)</label>
              <input [(ngModel)]="salesOrderDto.customerId" placeholder="Customer ID" />
            </div>
            <div class="field">
              <label>Location ID</label>
              <select [(ngModel)]="salesOrderDto.locationId">
                <option *ngFor="let loc of locations" [value]="loc.id">{{ loc.name }}</option>
              </select>
            </div>
            <div class="field actions">
              <button class="btn" (click)="createSalesOrder()">Create Order</button>
            </div>
          </div>
          @if (salesOrderError) {
            <div class="error">{{ salesOrderError }}</div>
          }
        </div>

        <div class="section">
          <h3>Inventory</h3>
          <table class="table">
            <thead>
              <tr>
                <th>Product ID</th>
                <th>Quantity</th>
                <th>Reserved</th>
              </tr>
            </thead>
            <tbody>
              @for (inv of inventory; track inv.id) {
                <tr>
                  <td data-label="Product ID">{{ inv.productId }}</td>
                  <td data-label="Quantity">{{ inv.quantity }}</td>
                  <td data-label="Reserved">{{ inv.reservedQty }}</td>
                </tr>
              }
              @if (inventory.length === 0) {
                <tr><td colspan="3" class="empty">No inventory records.</td></tr>
              }
            </tbody>
          </table>
        </div>
      }
    </div>
  `,
  styles: [],
})
export class ShopDashboardComponent implements OnInit {
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly api = inject(ApiService);
  products: Product[] = [];
  inventory: Inventory[] = [];
  suppliers: Supplier[] = [];
  purchaseOrders: PurchaseOrder[] = [];
  salesOrders: SalesOrder[] = [];
  locations: any[] = [];
  loading = true;
  errorMsg = '';
  productError = '';
  supplierError = '';
  poError = '';
  salesOrderError = '';

  productDto: CreateProductDto = { sku: '', name: '', categoryId: '', locationId: '', price: '0' };
  supplierDto: CreateSupplierDto = { code: '', name: '', locationId: '' };
  poDto: CreatePurchaseOrderDto = { supplierId: '', locationId: '', orderDate: '' };
  salesOrderDto: CreateSalesOrderDto = { locationId: '' };

  ngOnInit() {
    this.api.listProducts().subscribe({
      next: (p) => { this.products = p.data;   this.cdr.markForCheck();
      },
      error: () => {  this.cdr.markForCheck();
      },
    });
    this.api.listInventory().subscribe({
      next: (p) => { this.inventory = p.data;   this.cdr.markForCheck();
      },
      error: () => {  this.cdr.markForCheck();
      },
    });
    this.api.listSuppliers().subscribe({
      next: (p) => { this.suppliers = p.data;   this.cdr.markForCheck();
      },
      error: () => {  this.cdr.markForCheck();
      },
    });
    this.api.listPurchaseOrders().subscribe({
      next: (p) => { this.purchaseOrders = p.data;   this.cdr.markForCheck();
      },
      error: () => {  this.cdr.markForCheck();
      },
    });
    this.api.listSalesOrders().subscribe({
      next: (p) => { this.salesOrders = p.data; this.loading = false;   this.cdr.markForCheck();
      },
      error: (e: any) => { this.errorMsg = e?.message ?? 'Failed to load shop data'; this.loading = false;   this.cdr.markForCheck();
      },
    });
    this.api.listLocations().subscribe({
      next: (p) => {
        this.locations = p.data;
        if (p.data.length) {
          this.productDto.locationId = p.data[0].id;
          this.supplierDto.locationId = p.data[0].id;
          this.poDto.locationId = p.data[0].id;
          this.salesOrderDto.locationId = p.data[0].id;
        }
        this.cdr.markForCheck();
      },
      error: () => {  this.cdr.markForCheck();
      },
    });
  }

  createProduct() {
    this.productError = '';
    this.api.createProduct(this.productDto).subscribe({
      next: () => {
        this.productDto = { sku: '', name: '', categoryId: '', locationId: this.productDto.locationId, price: '0' };
        this.api.listProducts().subscribe({ next: (p) => { this.products = p.data;   this.cdr.markForCheck();
 } });
        this.cdr.markForCheck();
      },
      error: (e: any) => (this.productError = e?.message ?? 'Failed to create product'),
    });
  }

  createSupplier() {
    this.supplierError = '';
    this.api.createSupplier(this.supplierDto).subscribe({
      next: () => {
        this.supplierDto = { code: '', name: '', locationId: this.supplierDto.locationId };
        this.api.listSuppliers().subscribe({ next: (p) => { this.suppliers = p.data;   this.cdr.markForCheck();
 } });
        this.cdr.markForCheck();
      },
      error: (e: any) => (this.supplierError = e?.message ?? 'Failed to create supplier'),
    });
  }

  createPurchaseOrder() {
    this.poError = '';
    const today = new Date().toISOString().split('T')[0];
    this.poDto.orderDate = today;
    this.api.createPurchaseOrder(this.poDto).subscribe({
      next: () => {
        this.poDto = { supplierId: '', locationId: this.poDto.locationId, orderDate: today };
        this.api.listPurchaseOrders().subscribe({ next: (p) => { this.purchaseOrders = p.data;   this.cdr.markForCheck();
 } });
        this.cdr.markForCheck();
      },
      error: (e: any) => (this.poError = e?.message ?? 'Failed to create purchase order'),
    });
  }

  createSalesOrder() {
    this.salesOrderError = '';
    this.api.createSalesOrder(this.salesOrderDto).subscribe({
      next: () => {
        this.salesOrderDto = { locationId: this.salesOrderDto.locationId };
        this.api.listSalesOrders().subscribe({ next: (p) => { this.salesOrders = p.data;   this.cdr.markForCheck();
 } });
        this.cdr.markForCheck();
      },
      error: (e: any) => (this.salesOrderError = e?.message ?? 'Failed to create sales order'),
    });
  }
}
