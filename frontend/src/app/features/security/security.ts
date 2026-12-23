import { inject, ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from '../../services/api.service';
import { Incident } from '../../models/api.models';

@Component({
  selector: 'app-security',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="page">
      <h1>Security Dashboard</h1>
      <p class="hint">Monitor security events, login history, and access control.</p>
      @if (loading) {
        <p class="loading">Loading security data…</p>
      } @else if (errorMsg) {
        <div class="error">{{ errorMsg }}</div>
      } @else {
        <div class="dashboard-grid">
          <div class="stat-card">
            <h3>Active Sessions</h3>
            <div class="stat-value">{{ activeSessions }}</div>
          </div>
          <div class="stat-card">
            <h3>Failed Logins (24h)</h3>
            <div class="stat-value">{{ failedLogins }}</div>
          </div>
          <div class="stat-card">
            <h3>Security Events</h3>
            <div class="stat-value">{{ incidents.length }}</div>
          </div>
          <div class="stat-card">
            <h3>Open Incidents</h3>
            <div class="stat-value">{{ openIncidents }}</div>
          </div>
        </div>

        <div class="dashboard-section">
          <h3>Recent Security Events</h3>
          <table class="table">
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
              @for (i of incidents; track i.id) {
                <tr>
                  <td>{{ i.title }}</td>
                  <td>{{ i.reportedBy }}</td>
                  <td>{{ i.locationId }}</td>
                  <td><span class="status {{ i.severity.toLowerCase() }}">{{ i.severity }}</span></td>
                  <td><span class="status {{ i.status.toLowerCase() }}">{{ i.status }}</span></td>
                  <td>{{ i.createdAt | date }}</td>
                </tr>
              }
              @if (incidents.length === 0) {
                <tr><td colspan="6" class="empty">No security events.</td></tr>
              }
            </tbody>
          </table>
        </div>
      }
    </div>
  `,
  styles: [
    `
      .page h1 { margin-top: 0; }
      .hint { color: #64748b; margin-bottom: 1rem; }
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
      }
      .dashboard-section {
        margin-bottom: 2rem;
      }
      .dashboard-section h3 {
        margin: 0 0 1rem;
        font-size: 1rem;
        color: #111827;
      }
      .table {
        width: 100%;
        border-collapse: collapse;
      }
      .table th, .table td {
        border: 1px solid #e2e8f0;
        padding: 0.6rem 0.8rem;
        text-align: left;
      }
      .table th {
        background: #f8fafc;
        font-size: 0.85rem;
        color: #475569;
      }
      .status {
        font-size: 0.8rem;
        padding: 0.15rem 0.4rem;
        border-radius: 0.25rem;
        text-transform: uppercase;
        font-weight: 600;
      }
      .status.high { background: #fecaca; color: #991b1b; }
      .status.medium { background: #fef3c7; color: #92400e; }
      .status.low { background: #d1fae5; color: #065f46; }
      .status.pending { background: #fef3c7; color: #92400e; }
      .status.resolved { background: #d1fae5; color: #065f46; }
      .error { color: #dc2626; margin-top: 0.5rem; }
      .loading { color: #64748b; }
      .empty { color: #94a3b8; font-style: italic; }
    `,
  ],
})
export class SecurityComponent implements OnInit {
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly api = inject(ApiService);
  incidents: Incident[] = [];
  loading = true;
  errorMsg = '';

  get activeSessions(): number {
    return this.incidents.filter(i => i.status === 'OPEN').length;
  }

  get failedLogins(): number {
    return this.incidents.filter(i => i.title.toLowerCase().includes('login')).length;
  }

  get openIncidents(): number {
    return this.incidents.filter(i => i.status === 'OPEN').length;
  }

  ngOnInit() {
    this.api.listIncidents().subscribe({
      next: (p) => {
        this.incidents = p.data;
        this.loading = false;
        this.cdr.markForCheck();
      },
      error: (e: any) => {
        this.errorMsg = e?.message ?? 'Failed to load security data';
        this.loading = false;
        this.cdr.markForCheck();
      },
    });
  }
}
