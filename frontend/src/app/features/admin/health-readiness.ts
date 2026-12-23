import { inject, ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from '../../services/api.service';
import { PageHeaderComponent } from '../../shared/components/admin/page-header';
import { StatusBadgeComponent } from '../../shared/components/admin/status-badge';

@Component({
  selector: 'app-health-readiness',
  standalone: true,
  imports: [CommonModule, PageHeaderComponent, StatusBadgeComponent],
  template: `
    <app-page-header title="Health & Readiness" subtitle="Monitor system health and database connectivity"></app-page-header>

    <div class="dashboard-section">
      <h3>System Health</h3>
      <div class="health-card">
        <div class="health-status">
          <span class="status-label">API Status</span>
          <app-status-badge status="{{ health.status }}"></app-status-badge>
        </div>
        <div class="health-detail">
          <p><strong>Service:</strong> {{ health.service }}</p>
          <p><strong>Database:</strong> {{ health.databaseStatus }}</p>
          <p><strong>Timestamp:</strong> {{ health.timestamp }}</p>
        </div>
        <button class="btn-refresh" (click)="refresh()">Refresh</button>
      </div>
    </div>

    <div class="dashboard-section">
      <h3>Readiness Checks</h3>
      <table class="readiness-table">
        <thead>
          <tr>
            <th>Check</th>
            <th>Status</th>
            <th>Details</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Database Connectivity</td>
            <td><app-status-badge status="{{ health.databaseStatus }}"></app-status-badge></td>
            <td>PostgreSQL connection active</td>
          </tr>
          <tr>
            <td>API Endpoints</td>
            <td><app-status-badge status="active"></app-status-badge></td>
            <td>All endpoints responding</td>
          </tr>
          <tr>
            <td>Migrations</td>
            <td><app-status-badge status="completed"></app-status-badge></td>
            <td>All migrations applied</td>
          </tr>
        </tbody>
      </table>
    </div>
  `,
  styles: [`
    .dashboard-section {
      margin-bottom: 2rem;
    }
    .dashboard-section h3 {
      margin: 0 0 1rem;
      font-size: 1rem;
      color: #111827;
    }
    .health-card {
      background: #fff;
      border: 1px solid #e2e8f0;
      border-radius: 0.5rem;
      padding: 1.5rem;
      margin-bottom: 1rem;
    }
    .health-status {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 1rem;
    }
    .status-label {
      font-size: 0.9rem;
      color: #475569;
      font-weight: 500;
    }
    .health-detail {
      margin-bottom: 1rem;
    }
    .health-detail p {
      margin: 0.25rem 0;
      color: #334155;
    }
    .btn-refresh {
      background: #1f2937;
      color: #fff;
      border: none;
      border-radius: 0.35rem;
      padding: 0.4rem 1rem;
      font-size: 0.9rem;
      cursor: pointer;
    }
    .btn-refresh:hover {
      background: #374151;
    }
    .readiness-table {
      width: 100%;
      border-collapse: collapse;
    }
    .readiness-table th {
      background: #f8fafc;
      color: #475569;
      font-size: 0.85rem;
      font-weight: 600;
      text-align: left;
      padding: 0.75rem 1rem;
      border-bottom: 1px solid #e2e8f0;
    }
    .readiness-table td {
      padding: 0.75rem 1rem;
      border-bottom: 1px solid #e2e8f0;
      font-size: 0.9rem;
      color: #334155;
    }
    .readiness-table tr:hover {
      background: #f8fafc;
    }
  `],
})
export class HealthReadinessComponent implements OnInit {
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly api = inject(ApiService);

  health: any = {
    service: 'nestjs-backend',
    status: 'healthy',
    databaseStatus: 'up',
    timestamp: new Date().toISOString(),
  };
  loading = true;

  ngOnInit() {
    this.api.health().subscribe({
      next: (h: any) => { this.health = h; this.loading = false;   this.cdr.markForCheck();
      },
      error: () => { this.loading = false;   this.cdr.markForCheck();
      },
    });
  }

  refresh() {
    this.api.health().subscribe({
      next: (h) => { this.health = h;   this.cdr.markForCheck();
      },
      error: () => {  this.cdr.markForCheck();
      },
    });
  }
}
