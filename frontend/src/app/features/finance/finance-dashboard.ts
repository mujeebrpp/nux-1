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
                  <td data-label="Reference">{{ p.reference }}</td>
                  <td data-label="Amount">₹{{ p.amount }}</td>
                  <td data-label="Method">{{ p.method }}</td>
                  <td data-label="Status"><span class="status {{ p.status.toLowerCase() }}">{{ p.status }}</span></td>
                  <td data-label="Verified">{{ p.verifiedAt ? (p.verifiedAt | date) : '-' }}</td>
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
                    <td data-label="Receipt Number">{{ r.receiptNumber }}</td>
                    <td data-label="Amount">₹{{ r.amount }}</td>
                    <td data-label="Issued At">{{ r.issuedAt | date }}</td>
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
  styles: [],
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
