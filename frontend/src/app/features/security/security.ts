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
                  <td data-label="Event">{{ i.title }}</td>
                  <td data-label="User">{{ i.reportedBy }}</td>
                  <td data-label="Location">{{ i.locationId }}</td>
                  <td data-label="Severity"><span class="status {{ i.severity.toLowerCase() }}">{{ i.severity }}</span></td>
                  <td data-label="Status"><span class="status {{ i.status.toLowerCase() }}">{{ i.status }}</span></td>
                  <td data-label="Time">{{ i.createdAt | date }}</td>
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
  styles: [],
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
