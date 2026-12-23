import { inject, ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { Payment, CreatePaymentDto, RefundPaymentDto, Receipt } from '../../models/api.models';

@Component({
  selector: 'app-finance-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="page">
      <h1>Finance</h1>
      <p class="hint">Record payments, view refunds, and generate receipts.</p>
      @if (loading) {
        <p class="loading">Loading payments…</p>
      } @else if (errorMsg) {
        <div class="error">{{ errorMsg }}</div>
      } @else {
        <div class="section">
          <h3>Payments</h3>
          <table class="table">
            <thead>
              <tr>
                <th>Reference</th>
                <th>Amount</th>
                <th>Method</th>
                <th>Status</th>
                <th>Verified</th>
              </tr>
            </thead>
            <tbody>
              @for (p of payments; track p.id) {
                <tr>
                  <td>{{ p.reference }}</td>
                  <td>₹{{ p.amount }}</td>
                  <td>{{ p.method }}</td>
                  <td><span class="status {{ p.status.toLowerCase() }}">{{ p.status }}</span></td>
                  <td>{{ p.verifiedAt ? (p.verifiedAt | date) : '-' }}</td>
                </tr>
              }
            </tbody>
          </table>
        </div>

        <div class="form-card">
          <h3>Record Payment</h3>
          <div class="form-grid">
            <div class="field">
              <label>Booking ID</label>
              <input [(ngModel)]="paymentDto.bookingId" placeholder="Booking ID" />
            </div>
            <div class="field">
              <label>Amount (₹)</label>
              <input [(ngModel)]="paymentDto.amount" type="number" step="0.01" />
            </div>
            <div class="field">
              <label>Method</label>
              <select [(ngModel)]="paymentDto.method">
                <option value="CASH">Cash</option>
                <option value="UPI">UPI</option>
                <option value="BANK_TRANSFER">Bank Transfer</option>
              </select>
            </div>
            <div class="field">
              <label>Transaction ID</label>
              <input [(ngModel)]="paymentDto.transactionId" placeholder="Optional" />
            </div>
            <div class="field actions">
              <button class="btn" (click)="recordPayment()">Record Payment</button>
            </div>
          </div>
          @if (paymentError) {
            <div class="error">{{ paymentError }}</div>
          }
        </div>

        <div class="section">
          <h3>Refunds</h3>
          <p class="hint">Refunds require staff verification. Use the receipt/booking view to manage refunds per payment.</p>
        </div>

        <div class="form-card">
          <h3>Request Refund</h3>
          <div class="form-grid">
            <div class="field">
              <label>Payment ID</label>
              <input [(ngModel)]="refundPaymentId" placeholder="Payment ID" />
            </div>
            <div class="field">
              <label>Amount (₹)</label>
              <input [(ngModel)]="refundAmount" type="number" step="0.01" />
            </div>
            <div class="field">
              <label>Reason</label>
              <input [(ngModel)]="refundReason" placeholder="Optional" />
            </div>
            <div class="field actions">
              <button class="btn" (click)="requestRefund()">Request Refund</button>
            </div>
          </div>
          @if (refundError) {
            <div class="error">{{ refundError }}</div>
          }
        </div>

        <div class="section">
          <h3>Receipts</h3>
          <div class="field actions">
            <label>Booking ID</label>
            <input [(ngModel)]="receiptBookingId" placeholder="Booking ID" />
            <button class="btn" (click)="generateReceipt()">Generate Receipt</button>
          </div>
          @if (receipts.length > 0) {
            <table class="table">
              <thead>
                <tr>
                  <th>Receipt Number</th>
                  <th>Amount</th>
                  <th>Issued At</th>
                </tr>
              </thead>
              <tbody>
                @for (r of receipts; track r.id) {
                  <tr>
                    <td>{{ r.receiptNumber }}</td>
                    <td>₹{{ r.amount }}</td>
                    <td>{{ r.issuedAt | date }}</td>
                  </tr>
                }
              </tbody>
            </table>
          } @else if (receiptBookingId) {
            <p class="hint">No receipts for this booking.</p>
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
      .status.pending { background: #fef3c7; color: #92400e; }
      .status.approved { background: #d1fae5; color: #065f46; }
      .status.completed { background: #d1fae5; color: #065f46; }
      .status.paid { background: #d1fae5; color: #065f46; }
      .status.partial { background: #fef3c7; color: #92400e; }
      .status.refunded { background: #fecaca; color: #991b1b; }
      .error { color: #dc2626; margin-top: 0.5rem; font-size: 0.9rem; }
      .loading { color: #64748b; }
    `,
  ],
})
export class FinanceDashboardComponent implements OnInit {
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly api = inject(ApiService);
  payments: Payment[] = [];
  receipts: Receipt[] = [];
  loading = true;
  errorMsg = '';
  paymentError = '';
  refundError = '';

  paymentDto: CreatePaymentDto = { bookingId: '', amount: 0, method: 'CASH' };
  refundPaymentId = '';
  refundAmount = 0;
  refundReason = '';
  receiptBookingId = '';

  ngOnInit() {
    this.loadPayments();
  }

  loadPayments() {
    this.api.listPayments().subscribe({
      next: (p) => {
        this.payments = p.data;
        this.loading = false;
        this.cdr.markForCheck();
      },
      error: (e: any) => {
        this.errorMsg = e?.message ?? 'Failed to load payments';
        this.loading = false;
        this.cdr.markForCheck();
      },
    });
  }

  recordPayment() {
    this.paymentError = '';
    this.api.createPayment(this.paymentDto).subscribe({
      next: () => {
        this.paymentDto = { bookingId: '', amount: 0, method: 'CASH' };
        this.loadPayments();
        this.cdr.markForCheck();
      },
      error: (e: any) => (this.paymentError = e?.message ?? 'Failed to record payment'),
    });
  }

  requestRefund() {
    this.refundError = '';
    if (!this.refundPaymentId) {
      this.refundError = 'Payment ID is required';
      return;
    }
    const dto: RefundPaymentDto = { amount: this.refundAmount, reason: this.refundReason || undefined };
    this.api.refundPayment(this.refundPaymentId, dto).subscribe({
      next: () => {
        this.refundPaymentId = '';
        this.refundAmount = 0;
        this.refundReason = '';
        this.loadPayments();
        this.cdr.markForCheck();
      },
      error: (e: any) => (this.refundError = e?.message ?? 'Failed to request refund'),
    });
  }

  generateReceipt() {
    if (!this.receiptBookingId) return;
    this.api.generateReceipt(this.receiptBookingId).subscribe({
      next: () => {
        this.receiptBookingId = '';
        this.loadReceipts();
        this.cdr.markForCheck();
      },
      error: (e: any) => alert(e?.message ?? 'Failed to generate receipt'),
    });
  }

  loadReceipts() {
    if (!this.receiptBookingId) return;
    this.api.getReceipts(this.receiptBookingId).subscribe({
      next: (r) => (this.receipts = r),
      error: () => {  this.cdr.markForCheck();
      },
    });
  }
}
