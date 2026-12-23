import { inject, ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import {
  StaffAssignment,
  CreateStaffAssignmentDto,
  StaffAssignmentQueryDto,
  Incident,
  CreateIncidentDto,
  IncidentQueryDto,
  ResolveIncidentDto,
} from '../../models/api.models';

@Component({
  selector: 'app-operations-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="page">
      <h1>Operations</h1>
      <p class="hint">Staff assignments, check-in oversight, and incident management.</p>
      @if (loading) {
        <p class="loading">Loading operations data…</p>
      } @else if (errorMsg) {
        <div class="error">{{ errorMsg }}</div>
      } @else {
        <div class="section">
          <h3>Staff Assignments</h3>
          <table class="table">
            <thead>
              <tr>
                <th>User</th>
                <th>Location</th>
                <th>Role</th>
                <th>Primary</th>
                <th>Status</th>
                <th class="actions">Actions</th>
              </tr>
            </thead>
            <tbody>
              @for (a of assignments; track a.id) {
                <tr>
                  <td>{{ a.userId }}</td>
                  <td>{{ a.locationId }}</td>
                  <td>{{ a.role }}</td>
                  <td>{{ a.isPrimary ? 'Yes' : 'No' }}</td>
                  <td><span class="status {{ a.isActive ? 'active' : 'inactive' }}">{{ a.isActive ? 'Active' : 'Inactive' }}</span></td>
                  <td class="actions">
                    <button class="btn" (click)="deleteAssignment(a.id)">Delete</button>
                  </td>
                </tr>
              }
              @if (assignments.length === 0) {
                <tr><td colspan="6" class="empty">No staff assignments.</td></tr>
              }
            </tbody>
          </table>
        </div>

        <div class="form-card">
          <h3>Create Staff Assignment</h3>
          <div class="form-grid">
            <div class="field">
              <label>User ID</label>
              <input [(ngModel)]="assignmentDto.userId" placeholder="User ID" />
            </div>
            <div class="field">
              <label>Location ID</label>
              <input [(ngModel)]="assignmentDto.locationId" placeholder="Location ID" />
            </div>
            <div class="field">
              <label>Role</label>
              <input [(ngModel)]="assignmentDto.role" placeholder="e.g. TRAINER" />
            </div>
            <div class="field">
              <label>Primary</label>
              <input [(ngModel)]="assignmentDto.isPrimary" type="checkbox" />
            </div>
            <div class="field actions">
              <button class="btn" (click)="createAssignment()">Create Assignment</button>
            </div>
          </div>
          @if (assignmentError) {
            <div class="error">{{ assignmentError }}</div>
          }
        </div>

        <div class="section">
          <h3>Incidents</h3>
          <table class="table">
            <thead>
              <tr>
                <th>Code</th>
                <th>Title</th>
                <th>Location</th>
                <th>Severity</th>
                <th>Status</th>
                <th class="actions">Actions</th>
              </tr>
            </thead>
            <tbody>
              @for (i of incidents; track i.id) {
                <tr>
                  <td>{{ i.code }}</td>
                  <td>{{ i.title }}</td>
                  <td>{{ i.locationId }}</td>
                  <td>{{ i.severity }}</td>
                  <td><span class="status {{ i.status.toLowerCase() }}">{{ i.status }}</span></td>
                  <td class="actions">
                    @if (i.status === 'OPEN') {
                      <button class="btn" (click)="resolveIncident(i.id)">Resolve</button>
                    }
                    <button class="btn-danger" (click)="deleteIncident(i.id)">Delete</button>
                  </td>
                </tr>
              }
              @if (incidents.length === 0) {
                <tr><td colspan="6" class="empty">No incidents.</td></tr>
              }
            </tbody>
          </table>
        </div>

        <div class="form-card">
          <h3>Create Incident</h3>
          <div class="form-grid">
            <div class="field">
              <label>Code</label>
              <input [(ngModel)]="incidentDto.code" placeholder="e.g. INC-001" />
            </div>
            <div class="field">
              <label>Title</label>
              <input [(ngModel)]="incidentDto.title" placeholder="Incident title" />
            </div>
            <div class="field">
              <label>Location ID</label>
              <select [(ngModel)]="incidentDto.locationId">
                <option *ngFor="let loc of locations" [value]="loc.id">{{ loc.name }}</option>
              </select>
            </div>
            <div class="field">
              <label>Severity</label>
              <select [(ngModel)]="incidentDto.severity">
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
                <option value="CRITICAL">Critical</option>
              </select>
            </div>
            <div class="field actions">
              <button class="btn" (click)="createIncident()">Create Incident</button>
            </div>
          </div>
          @if (incidentError) {
            <div class="error">{{ incidentError }}</div>
          }
        </div>
      }
    </div>
  `,
  styles: [
    `
      .page h1 { margin-top: 0; }
      .hint { color: #64748b; margin-bottom: 1rem; }
      .section { margin-bottom: 2rem; }
      .section h3 { margin-top: 0; border-bottom: 1px solid #e2e8f0; padding-bottom: 0.5rem; }
      .table { width: 100%; border-collapse: collapse; margin-top: 0.75rem; }
      .table th, .table td { border: 1px solid #e2e8f0; padding: 0.6rem 0.8rem; text-align: left; }
      .table th { background: #f8fafc; font-size: 0.85rem; color: #475569; }
      .empty { color: #94a3b8; font-style: italic; }
      .actions { display: flex; gap: 0.4rem; align-items: center; }
      .btn { padding: 0.35rem 0.8rem; background: #1f2937; color: #fff; border: none; border-radius: 0.35rem; cursor: pointer; font-size: 0.9rem; }
      .btn:hover { background: #374151; }
      .btn-danger { background: #dc2626; }
      .btn-danger:hover { background: #b91c1c; }
      .form-card { border: 1px solid #e2e8f0; border-radius: 0.5rem; padding: 1rem; margin-top: 1.5rem; background: #fff; }
      .form-card h3 { margin-top: 0; }
      .form-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); gap: 0.75rem; margin-top: 0.75rem; align-items: end; }
      .field { display: flex; flex-direction: column; gap: 0.35rem; }
      .field label { font-size: 0.8rem; color: #475569; }
      .field input, .field select { padding: 0.4rem 0.5rem; border: 1px solid #cbd5e1; border-radius: 0.35rem; font-size: 0.9rem; }
      .status { font-size: 0.8rem; padding: 0.15rem 0.4rem; border-radius: 0.25rem; text-transform: uppercase; font-weight: 600; }
      .status.active { background: #d1fae5; color: #065f46; }
      .status.inactive { background: #fecaca; color: #991b1b; }
      .status.open { background: #fef3c7; color: #92400e; }
      .status.resolved { background: #d1fae5; color: #065f46; }
      .status.closed { background: #e2e8f0; color: #334155; }
      .error { color: #dc2626; margin-top: 0.5rem; font-size: 0.9rem; }
      .loading { color: #64748b; }
    `,
  ],
})
export class OperationsDashboardComponent implements OnInit {
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly api = inject(ApiService);
  assignments: StaffAssignment[] = [];
  incidents: Incident[] = [];
  locations: any[] = [];
  loading = true;
  errorMsg = '';
  assignmentError = '';
  incidentError = '';

  assignmentDto: CreateStaffAssignmentDto = { userId: '', locationId: '', role: 'STAFF' };
  incidentDto: CreateIncidentDto = { code: '', title: '', locationId: '', severity: 'MEDIUM' };

  ngOnInit() {
    this.api.listStaffAssignments().subscribe({
      next: (p) => { this.assignments = p.data;   this.cdr.markForCheck();
      },
      error: () => {  this.cdr.markForCheck();
      },
    });
    this.api.listIncidents().subscribe({
      next: (p) => { this.incidents = p.data;   this.cdr.markForCheck();
      },
      error: () => {  this.cdr.markForCheck();
      },
    });
    this.api.listLocations().subscribe({
      next: (p) => {
        this.locations = p.data;
        if (p.data.length) {
          this.assignmentDto.locationId = p.data[0].id;
          this.incidentDto.locationId = p.data[0].id;
        }
        this.loading = false;
        this.cdr.markForCheck();
      },
      error: (e: any) => { this.errorMsg = e?.message ?? 'Failed to load operations data'; this.loading = false;   this.cdr.markForCheck();
      },
    });
  }

  createAssignment() {
    this.assignmentError = '';
    this.api.createStaffAssignment(this.assignmentDto).subscribe({
      next: () => {
        this.assignmentDto = { userId: '', locationId: this.assignmentDto.locationId, role: 'STAFF' };
        this.api.listStaffAssignments().subscribe({ next: (p) => { this.assignments = p.data;   this.cdr.markForCheck();
 } });
        this.cdr.markForCheck();
      },
      error: (e: any) => (this.assignmentError = e?.message ?? 'Failed to create assignment'),
    });
  }

  deleteAssignment(id: string) {
    if (!confirm('Delete this staff assignment?')) return;
    this.api.deleteStaffAssignment(id).subscribe({
      next: () => this.api.listStaffAssignments().subscribe({ next: (p) => { this.assignments = p.data;   this.cdr.markForCheck();
 } }),
      error: (e: any) => alert(e?.message ?? 'Failed to delete assignment'),
    });
  }

  createIncident() {
    this.incidentError = '';
    this.api.createIncident(this.incidentDto).subscribe({
      next: () => {
        this.incidentDto = { code: '', title: '', locationId: this.incidentDto.locationId, severity: 'MEDIUM' };
        this.api.listIncidents().subscribe({ next: (p) => { this.incidents = p.data;   this.cdr.markForCheck();
 } });
        this.cdr.markForCheck();
      },
      error: (e: any) => (this.incidentError = e?.message ?? 'Failed to create incident'),
    });
  }

  deleteIncident(id: string) {
    if (!confirm('Delete this incident?')) return;
    this.api.deleteIncident(id).subscribe({
      next: () => this.api.listIncidents().subscribe({ next: (p) => { this.incidents = p.data;   this.cdr.markForCheck();
 } }),
      error: (e: any) => alert(e?.message ?? 'Failed to delete incident'),
    });
  }

  resolveIncident(id: string) {
    const dto: ResolveIncidentDto = { status: 'RESOLVED' };
    this.api.resolveIncident(id, dto).subscribe({
      next: () => this.api.listIncidents().subscribe({ next: (p) => { this.incidents = p.data;   this.cdr.markForCheck();
 } }),
      error: (e: any) => alert(e?.message ?? 'Failed to resolve incident'),
    });
  }
}
