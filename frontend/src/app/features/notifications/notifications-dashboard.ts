import { inject, ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { AuthService } from '../../core/auth/auth.service';
import {
  Notification,
  CreateNotificationDto,
  NotificationPreference,
  CreateNotificationPreferenceDto,
  NotificationDelivery,
  OutboxEvent,
} from '../../models/api.models';

@Component({
  selector: 'app-notifications-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="page">
      <h1>Notifications</h1>
      <p class="hint">Manage notifications, delivery status, preferences, and outbox events.</p>
      @if (loading) {
        <p class="loading">Loading notification data…</p>
      } @else if (errorMsg) {
        <div class="error">{{ errorMsg }}</div>
      } @else {
        <div class="section">
          <h3>Notifications</h3>
          <table class="table">
            <thead>
              <tr>
                <th>Type</th>
                <th>Channel</th>
                <th>Recipient</th>
                <th>Status</th>
                <th>Created</th>
              </tr>
            </thead>
            <tbody>
              @for (n of notifications; track n.id) {
                <tr>
                  <td data-label="Type">{{ n.type }}</td>
                  <td data-label="Channel">{{ n.channel }}</td>
                  <td data-label="Recipient">{{ n.recipient || '-' }}</td>
                  <td data-label="Status"><span class="status {{ n.status.toLowerCase() }}">{{ n.status }}</span></td>
                  <td data-label="Created">{{ n.createdAt | date }}</td>
                </tr>
              }
              @if (notifications.length === 0) {
                <tr><td colspan="5" class="empty">No notifications.</td></tr>
              }
            </tbody>
          </table>
        </div>

        <div class="form-card">
          <h3>Create Notification</h3>
          <div class="form-grid">
            <div class="field">
              <label>Type</label>
              <input [(ngModel)]="notificationDto.type" placeholder="e.g. BOOKING_CONFIRMED" />
            </div>
            <div class="field">
              <label>Channel</label>
              <select [(ngModel)]="notificationDto.channel">
                <option value="EMAIL">Email</option>
                <option value="SMS">SMS</option>
                <option value="WHATSAPP">WhatsApp</option>
                <option value="IN_APP">In-App</option>
              </select>
            </div>
            <div class="field">
              <label>Recipient</label>
              <input [(ngModel)]="notificationDto.recipient" placeholder="Recipient" />
            </div>
            <div class="field">
              <label>Subject</label>
              <input [(ngModel)]="notificationDto.subject" placeholder="Subject" />
            </div>
            <div class="field">
              <label>Content</label>
              <input [(ngModel)]="notificationDto.content" placeholder="Content" />
            </div>
            <div class="field actions">
              <button class="btn" (click)="createNotification()">Create</button>
            </div>
          </div>
          @if (notificationError) {
            <div class="error">{{ notificationError }}</div>
          }
        </div>

        <div class="section">
          <h3>Notification Preferences</h3>
          <table class="table">
            <thead>
              <tr>
                <th>User</th>
                <th>Email</th>
                <th>SMS</th>
                <th>WhatsApp</th>
                <th>In-App</th>
              </tr>
            </thead>
            <tbody>
              @for (p of preferences; track p.userId) {
                <tr>
                  <td data-label="User">{{ p.userId }}</td>
                  <td data-label="Email">{{ p.email }}</td>
                  <td data-label="SMS">{{ p.sms }}</td>
                  <td data-label="WhatsApp">{{ p.whatsapp }}</td>
                  <td data-label="In-App">{{ p.inApp }}</td>
                </tr>
              }
              @if (preferences.length === 0) {
                <tr><td colspan="5" class="empty">No preferences.</td></tr>
              }
            </tbody>
          </table>
        </div>

        <div class="form-card">
          <h3>Set Notification Preference</h3>
          <div class="form-grid">
            <div class="field">
              <label>User ID</label>
              <input [(ngModel)]="prefDto.userId" placeholder="User ID" />
            </div>
            <div class="field">
              <label>Email</label>
              <input [(ngModel)]="prefDto.email" type="checkbox" />
            </div>
            <div class="field">
              <label>SMS</label>
              <input [(ngModel)]="prefDto.sms" type="checkbox" />
            </div>
            <div class="field">
              <label>WhatsApp</label>
              <input [(ngModel)]="prefDto.whatsapp" type="checkbox" />
            </div>
            <div class="field actions">
              <button class="btn" (click)="updatePreference()">Update</button>
            </div>
          </div>
          @if (prefError) {
            <div class="error">{{ prefError }}</div>
          }
        </div>

        <div class="section">
          <h3>Delivery History</h3>
          <table class="table">
            <thead>
              <tr>
                <th>Notification</th>
                <th>Channel</th>
                <th>Recipient</th>
                <th>Status</th>
                <th>Created</th>
              </tr>
            </thead>
            <tbody>
              @for (d of deliveries; track d.id) {
                <tr>
                  <td data-label="Notification">{{ d.notificationId }}</td>
                  <td data-label="Channel">{{ d.channel }}</td>
                  <td data-label="Recipient">{{ d.recipient }}</td>
                  <td data-label="Status"><span class="status {{ d.status.toLowerCase() }}">{{ d.status }}</span></td>
                  <td data-label="Created">{{ d.createdAt | date }}</td>
                </tr>
              }
              @if (deliveries.length === 0) {
                <tr><td colspan="5" class="empty">No deliveries.</td></tr>
              }
            </tbody>
          </table>
        </div>

        <div class="section">
          <h3>Outbox Events</h3>
          <table class="table">
            <thead>
              <tr>
                <th>Aggregate Type</th>
                <th>Aggregate Id</th>
                <th>Event Type</th>
                <th>Status</th>
                <th>Created</th>
              </tr>
            </thead>
            <tbody>
              @for (e of outboxEvents; track e.id) {
                <tr>
                  <td data-label="Aggregate Type">{{ e.aggregateType }}</td>
                  <td data-label="Aggregate Id">{{ e.aggregateId }}</td>
                  <td data-label="Event Type">{{ e.eventType }}</td>
                  <td data-label="Status"><span class="status {{ e.status.toLowerCase() }}">{{ e.status }}</span></td>
                  <td data-label="Created">{{ e.createdAt | date }}</td>
                </tr>
              }
              @if (outboxEvents.length === 0) {
                <tr><td colspan="5" class="empty">No outbox events.</td></tr>
              }
            </tbody>
          </table>
        </div>
      }
    </div>
  `,
  styles: [],
})
export class NotificationsDashboardComponent implements OnInit {
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly api = inject(ApiService);
  private readonly auth = inject(AuthService);
  notifications: Notification[] = [];
  preferences: NotificationPreference[] = [];
  deliveries: NotificationDelivery[] = [];
  outboxEvents: OutboxEvent[] = [];
  loading = true;
  errorMsg = '';
  notificationError = '';
  prefError = '';

  notificationDto: CreateNotificationDto = { type: '', channel: 'EMAIL', content: '' };
  prefDto: CreateNotificationPreferenceDto = { userId: '', email: true, sms: true, whatsapp: true, inApp: true };

  ngOnInit() {
    const user = this.auth.getCurrentUser();
    if (user) {
      this.prefDto.userId = user.id;
    }
    this.api.listNotifications().subscribe({
      next: (p) => { this.notifications = p.data;   this.cdr.markForCheck();
      },
      error: () => {  this.cdr.markForCheck();
      },
    });
    this.api.listNotificationDeliveries().subscribe({
      next: (p) => { this.deliveries = p.data;   this.cdr.markForCheck();
      },
      error: () => {  this.cdr.markForCheck();
      },
    });
    this.api.listOutboxEvents().subscribe({
      next: (p) => { this.outboxEvents = p.data; this.loading = false;   this.cdr.markForCheck();
      },
      error: (e: any) => { this.errorMsg = e?.message ?? 'Failed to load notification data'; this.loading = false;   this.cdr.markForCheck();
      },
    });
  }

  createNotification() {
    this.notificationError = '';
    this.api.createNotification(this.notificationDto).subscribe({
      next: () => {
        this.notificationDto = { type: '', channel: 'EMAIL', content: '' };
        this.api.listNotifications().subscribe({ next: (p) => { this.notifications = p.data;   this.cdr.markForCheck();
 } });
        this.cdr.markForCheck();
      },
      error: (e: any) => (this.notificationError = e?.message ?? 'Failed to create notification'),
    });
  }

  updatePreference() {
    this.prefError = '';
    this.api.updateNotificationPreference(this.prefDto.userId, this.prefDto).subscribe({
      next: () => {
        this.prefDto = { userId: '', email: true, sms: true, whatsapp: true, inApp: true };
        this.cdr.markForCheck();
      },
      error: (e: any) => (this.prefError = e?.message ?? 'Failed to update preference'),
    });
  }
}
