import { inject, ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { PageHeaderComponent } from '../../shared/components/admin/page-header';
import { StatusBadgeComponent } from '../../shared/components/admin/status-badge';
import { DataTableComponent } from '../../shared/components/admin/data-table';
import { Incident } from '../../models/api.models';

@Component({
  selector: 'app-security-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, PageHeaderComponent, StatusBadgeComponent, DataTableComponent],
  template: `
    <app-page-header title="Security Dashboard" subtitle="Monitor users, sessions, and security events"></app-page-header>

    <div class="dashboard-grid">
      <div class="stat-card">
        <h3>Active Sessions</h3>
        <div class="stat-value">{{ activeSessions }}</div>
        <div class="stat-change neutral">Within last 24h</div>
      </div>
      <div class="stat-card">
        <h3>Failed Logins</h3>
        <div class="stat-value">{{ failedLogins }}</div>
        <div class="stat-change negative">Last 24h</div>
      </div>
      <div class="stat-card">
        <h3>Security Events</h3>
        <div class="stat-value">{{ incidents.length }}</div>
        <div class="stat-change negative">Requires attention</div>
      </div>
      <div class="stat-card">
        <h3>Open Incidents</h3>
        <div class="stat-value">{{ openIncidents }}</div>
      </div>
    </div>

    <div class="dashboard-section">
      <h3>Recent Security Events</h3>
      <app-data-table
        [columns]="securityColumns"
        [data]="incidents"
      ></app-data-table>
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
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly api = inject(ApiService);

  securityColumns: any[] = [
    { key: 'title', label: 'Event' },
    { key: 'reportedBy', label: 'User' },
    { key: 'locationId', label: 'Location' },
    { key: 'severity', label: 'Severity' },
    { key: 'status', label: 'Status' },
  ];
  sessionColumns: any[] = [
    { key: 'sessionId', label: 'Session ID' },
    { key: 'userId', label: 'User' },
    { key: 'locationId', label: 'Location' },
    { key: 'status', label: 'Status' },
    { key: 'createdAt', label: 'Created At' },
  ];
  incidents: Incident[] = [];
  sessions: any[] = [];

  get activeSessions(): number {
    return this.sessions.length;
  }

  get failedLogins(): number {
    return this.incidents.filter(i => i.title.toLowerCase().includes('login')).length;
  }

  get openIncidents(): number {
    return this.incidents.filter(i => i.status === 'OPEN').length;
  }

  ngOnInit() {
    this.api.listIncidents().subscribe({
      next: (p) => { this.incidents = p.data;   this.cdr.markForCheck();
      },
      error: () => {  this.cdr.markForCheck();
      },
    });
    this.api.listSessions().subscribe({
      next: (p) => { this.sessions = p.data;   this.cdr.markForCheck();
      },
      error: () => {  this.cdr.markForCheck();
      },
    });
  }
}
