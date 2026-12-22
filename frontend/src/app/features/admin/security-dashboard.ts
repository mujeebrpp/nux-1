import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { PageHeaderComponent } from '../../shared/components/admin/page-header';
import { StatusBadgeComponent } from '../../shared/components/admin/status-badge';
import { DataTableComponent } from '../../shared/components/admin/data-table';

@Component({
  selector: 'app-security-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, PageHeaderComponent, StatusBadgeComponent, DataTableComponent],
  template: `
    <app-page-header title="Security Dashboard" subtitle="Monitor users, sessions, and security events"></app-page-header>

    <div class="dashboard-grid">
      <div class="stat-card">
        <h3>Active Users</h3>
        <div class="stat-value">1,234</div>
        <div class="stat-change neutral">All locations</div>
      </div>
      <div class="stat-card">
        <h3>Active Sessions</h3>
        <div class="stat-value">892</div>
        <div class="stat-change neutral">Within last 24h</div>
      </div>
      <div class="stat-card">
        <h3>Failed Logins</h3>
        <div class="stat-value">12</div>
        <div class="stat-change negative">Last 24h</div>
      </div>
      <div class="stat-card">
        <h3>Security Events</h3>
        <div class="stat-value">3</div>
        <div class="stat-change negative">Requires attention</div>
      </div>
    </div>

    <div class="dashboard-section">
      <h3>Recent Security Events</h3>
      <table class="data-table">
        <thead>
          <tr>
            <th>Event</th>
            <th>User</th>
            <th>Location</th>
            <th>Severity</th>
            <th>Status</th>
            <th>Time</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Failed login attempt</td>
            <td>user@example.com</td>
            <td>Main Campus</td>
            <td><app-status-badge status="high"></app-status-badge></td>
            <td><app-status-badge status="pending"></app-status-badge></td>
            <td>10 min ago</td>
          </tr>
          <tr>
            <td>Unauthorized access</td>
            <td>staff@example.com</td>
            <td>Coastal Facility</td>
            <td><app-status-badge status="medium"></app-status-badge></td>
            <td><app-status-badge status="resolved"></app-status-badge></td>
            <td>2 hours ago</td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="dashboard-section">
      <h3>Active Sessions</h3>
      <app-data-table
        [columns]="sessionColumns"
        [data]="sessions"
      ></app-data-table>
    </div>
  `,
  styles: [`
    .dashboard-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 1rem;
      margin-bottom: 2rem;
    }
    .stat-card {
      background: #fff;
      border: 1px solid #e2e8f0;
      border-radius: 0.5rem;
      padding: 1.5rem;
    }
    .stat-card h3 {
      margin: 0 0 0.5rem;
      font-size: 0.85rem;
      color: #64748b;
      text-transform: uppercase;
    }
    .stat-value {
      font-size: 2rem;
      font-weight: 700;
      color: #111827;
      margin-bottom: 0.25rem;
    }
    .stat-change {
      font-size: 0.85rem;
    }
    .stat-change.negative { color: #dc2626; }
    .stat-change.neutral { color: #64748b; }
    .dashboard-section {
      margin-bottom: 2rem;
    }
    .dashboard-section h3 {
      margin: 0 0 1rem;
      font-size: 1rem;
      color: #111827;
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
  `],
})
export class SecurityDashboardComponent implements OnInit {
  private readonly api = inject(ApiService);

  sessionColumns: any[] = [
    { key: 'sessionId', label: 'Session ID' },
    { key: 'userId', label: 'User' },
    { key: 'locationId', label: 'Location' },
    { key: 'status', label: 'Status' },
    { key: 'createdAt', label: 'Created At' },
  ];
  sessions: any[] = [];

  ngOnInit() {}
}
