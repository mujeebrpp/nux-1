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
  styles: [],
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
