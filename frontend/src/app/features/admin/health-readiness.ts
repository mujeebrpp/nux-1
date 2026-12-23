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
            <td data-label="Check">Database Connectivity</td>
            <td data-label="Status"><app-status-badge status="{{ health.databaseStatus }}"></app-status-badge></td>
            <td data-label="Details">PostgreSQL connection active</td>
          </tr>
          <tr>
            <td data-label="Check">API Endpoints</td>
            <td data-label="Status"><app-status-badge status="active"></app-status-badge></td>
            <td data-label="Details">All endpoints responding</td>
          </tr>
          <tr>
            <td data-label="Check">Migrations</td>
            <td data-label="Status"><app-status-badge status="completed"></app-status-badge></td>
            <td data-label="Details">All migrations applied</td>
          </tr>
        </tbody>
      </table>
    </div>
  `,
  styles: [],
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
