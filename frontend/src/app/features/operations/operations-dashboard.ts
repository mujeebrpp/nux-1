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
                  <td data-label="User">{{ a.userId }}</td>
                  <td data-label="Location">{{ a.locationId }}</td>
                  <td data-label="Role">{{ a.role }}</td>
                  <td data-label="Primary">{{ a.isPrimary ? 'Yes' : 'No' }}</td>
                  <td data-label="Status"><span class="status {{ a.isActive ? 'active' : 'inactive' }}">{{ a.isActive ? 'Active' : 'Inactive' }}</span></td>
                  <td data-label="Actions" class="actions">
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
                  <td data-label="Code">{{ i.code }}</td>
                  <td data-label="Title">{{ i.title }}</td>
                  <td data-label="Location">{{ i.locationId }}</td>
                  <td data-label="Severity">{{ i.severity }}</td>
                  <td data-label="Status"><span class="status {{ i.status.toLowerCase() }}">{{ i.status }}</span></td>
                  <td data-label="Actions" class="actions">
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
  styles: [],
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
