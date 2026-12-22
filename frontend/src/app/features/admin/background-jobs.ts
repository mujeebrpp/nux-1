import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from '../../services/api.service';
import { PageHeaderComponent } from '../../shared/components/admin/page-header';
import { DataTableComponent } from '../../shared/components/admin/data-table';

@Component({
  selector: 'app-background-jobs',
  standalone: true,
  imports: [CommonModule, PageHeaderComponent, DataTableComponent],
  template: `
    <app-page-header title="Background Jobs" subtitle="Monitor background job status and schedules"></app-page-header>

    <div class="dashboard-section">
      <h3>Background Jobs</h3>
      <app-data-table
        [columns]="jobColumns"
        [data]="jobs"
      ></app-data-table>
    </div>

    <div class="dashboard-section">
      <h3>Job Details</h3>
      <div class="job-detail">
        <p><strong>Hold Expiry Scheduler</strong></p>
        <p>Expires reservation holds and releases capacity every minute.</p>
        <p><strong>Last run:</strong> Just now</p>
        <p><strong>Status:</strong> Active</p>
      </div>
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
    .job-detail {
      background: #fff;
      border: 1px solid #e2e8f0;
      border-radius: 0.5rem;
      padding: 1.5rem;
    }
    .job-detail p {
      margin: 0.5rem 0;
      color: #334155;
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
export class BackgroundJobsComponent implements OnInit {
  private readonly api = inject(ApiService);

  jobColumns: any[] = [
    { key: 'name', label: 'Job Name' },
    { key: 'description', label: 'Description' },
    { key: 'schedule', label: 'Schedule' },
    { key: 'status', label: 'Status' },
    { key: 'lastRun', label: 'Last Run' },
  ];
  jobs: any[] = [];

  ngOnInit() {}
}
