import { inject, ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import {
  FarmZone,
  CreateFarmZoneDto,
  FarmExperience,
  CreateFarmExperienceDto,
  TrainingProgram,
  CreateTrainingProgramDto,
  FarmVisit,
  CreateFarmVisitDto,
  UpdateFarmVisitDto,
  FarmTrainingSession,
  CreateFarmTrainingSessionDto,
} from '../../models/api.models';

@Component({
  selector: 'app-farm-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="page">
      <h1>Farm Management</h1>
      <p class="hint">Manage farm zones, experiences, training programs, visits, and training sessions.</p>
      @if (loading) {
        <p class="loading">Loading farm data…</p>
      } @else if (errorMsg) {
        <div class="error">{{ errorMsg }}</div>
      } @else {
        <div class="section">
          <h3>Farm Zones</h3>
          <table class="table">
            <thead>
              <tr>
                <th>Code</th>
                <th>Name</th>
                <th>Category</th>
                <th>Capacity</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              @for (z of zones; track z.id) {
                <tr>
                  <td data-label="Code">{{ z.code }}</td>
                  <td data-label="Name">{{ z.name }}</td>
                  <td data-label="Category">{{ z.category }}</td>
                  <td data-label="Capacity">{{ z.capacity }}</td>
                  <td data-label="Status"><span class="status {{ z.isActive ? 'active' : 'inactive' }}">{{ z.isActive ? 'Active' : 'Inactive' }}</span></td>
                </tr>
              }
              @if (zones.length === 0) {
                <tr><td colspan="5" class="empty">No zones configured.</td></tr>
              }
            </tbody>
          </table>
        </div>

        <div class="form-card">
          <h3>Add Farm Zone</h3>
          <div class="form-grid">
            <div class="field">
              <label>Code</label>
              <input [(ngModel)]="zoneDto.code" placeholder="e.g. FZ-001" />
            </div>
            <div class="field">
              <label>Name</label>
              <input [(ngModel)]="zoneDto.name" placeholder="Zone name" />
            </div>
            <div class="field">
              <label>Category</label>
              <input [(ngModel)]="zoneDto.category" placeholder="e.g. ginger" />
            </div>
            <div class="field">
              <label>Capacity</label>
              <input [(ngModel)]="zoneDto.capacity" type="number" value="50" />
            </div>
            <div class="field actions">
              <button class="btn" (click)="createZone()">Create Zone</button>
            </div>
          </div>
          @if (zoneError) {
            <div class="error">{{ zoneError }}</div>
          }
        </div>

        <div class="section">
          <h3>Farm Experiences</h3>
          <table class="table">
            <thead>
              <tr>
                <th>Code</th>
                <th>Name</th>
                <th>Duration (min)</th>
                <th>Max Participants</th>
                <th>Price (₹)</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              @for (e of experiences; track e.id) {
                <tr>
                  <td data-label="Code">{{ e.code }}</td>
                  <td data-label="Name">{{ e.name }}</td>
                  <td data-label="Duration (min)">{{ e.durationMin }}</td>
                  <td data-label="Max Participants">{{ e.maxParticipants }}</td>
                  <td data-label="Price (₹)">{{ e.pricePerPerson }}</td>
                  <td data-label="Status"><span class="status {{ e.isActive ? 'active' : 'inactive' }}">{{ e.isActive ? 'Active' : 'Inactive' }}</span></td>
                </tr>
              }
              @if (experiences.length === 0) {
                <tr><td colspan="6" class="empty">No experiences configured.</td></tr>
              }
            </tbody>
          </table>
        </div>

        <div class="form-card">
          <h3>Add Farm Experience</h3>
          <div class="form-grid">
            <div class="field">
              <label>Code</label>
              <input [(ngModel)]="experienceDto.code" placeholder="e.g. FE-001" />
            </div>
            <div class="field">
              <label>Name</label>
              <input [(ngModel)]="experienceDto.name" placeholder="Experience name" />
            </div>
            <div class="field">
              <label>Price (₹)</label>
              <input [(ngModel)]="experienceDto.pricePerPerson" type="number" step="0.01" />
            </div>
            <div class="field actions">
              <button class="btn" (click)="createExperience()">Create Experience</button>
            </div>
          </div>
          @if (experienceError) {
            <div class="error">{{ experienceError }}</div>
          }
        </div>

        <div class="section">
          <h3>Training Programs</h3>
          <table class="table">
            <thead>
              <tr>
                <th>Code</th>
                <th>Name</th>
                <th>Category</th>
                <th>Duration (min)</th>
                <th>Price (₹)</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              @for (p of programs; track p.id) {
                <tr>
                  <td data-label="Code">{{ p.code }}</td>
                  <td data-label="Name">{{ p.name }}</td>
                  <td data-label="Category">{{ p.category }}</td>
                  <td data-label="Duration (min)">{{ p.durationMin }}</td>
                  <td data-label="Price (₹)">{{ p.pricePerPerson }}</td>
                  <td data-label="Status"><span class="status {{ p.isActive ? 'active' : 'inactive' }}">{{ p.isActive ? 'Active' : 'Inactive' }}</span></td>
                </tr>
              }
              @if (programs.length === 0) {
                <tr><td colspan="6" class="empty">No programs configured.</td></tr>
              }
            </tbody>
          </table>
        </div>

        <div class="form-card">
          <h3>Add Training Program</h3>
          <div class="form-grid">
            <div class="field">
              <label>Code</label>
              <input [(ngModel)]="programDto.code" placeholder="e.g. TP-001" />
            </div>
            <div class="field">
              <label>Name</label>
              <input [(ngModel)]="programDto.name" placeholder="Program name" />
            </div>
            <div class="field">
              <label>Category</label>
              <input [(ngModel)]="programDto.category" placeholder="e.g. organic_farming" />
            </div>
            <div class="field">
              <label>Price (₹)</label>
              <input [(ngModel)]="programDto.pricePerPerson" type="number" step="0.01" />
            </div>
            <div class="field actions">
              <button class="btn" (click)="createTrainingProgram()">Create Program</button>
            </div>
          </div>
          @if (programError) {
            <div class="error">{{ programError }}</div>
          }
        </div>

        <div class="section">
          <h3>Farm Visits</h3>
          <table class="table">
            <thead>
              <tr>
                <th>Code</th>
                <th>Zone</th>
                <th>Visit Date</th>
                <th>Participants</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              @for (v of visits; track v.id) {
                <tr>
                  <td data-label="Code">{{ v.code }}</td>
                  <td data-label="Zone">{{ v.zoneId || '-' }}</td>
                  <td data-label="Visit Date">{{ v.visitDate | date }}</td>
                  <td data-label="Participants">{{ v.participantCount }}</td>
                  <td data-label="Status"><span class="status {{ v.status.toLowerCase() }}">{{ v.status }}</span></td>
                </tr>
              }
              @if (visits.length === 0) {
                <tr><td colspan="5" class="empty">No visits scheduled.</td></tr>
              }
            </tbody>
          </table>
        </div>

        <div class="form-card">
          <h3>Schedule Visit</h3>
          <div class="form-grid">
            <div class="field">
              <label>Location</label>
              <select [(ngModel)]="visitDto.locationId">
                <option *ngFor="let loc of locations" [value]="loc.id">{{ loc.name }}</option>
              </select>
            </div>
            <div class="field">
              <label>Zone</label>
              <input [(ngModel)]="visitDto.zoneId" placeholder="Zone ID (optional)" />
            </div>
            <div class="field">
              <label>Visit Date</label>
              <input [(ngModel)]="visitDto.visitDate" type="date" />
            </div>
            <div class="field">
              <label>Start Time</label>
              <input [(ngModel)]="visitDto.startTime" type="datetime-local" />
            </div>
            <div class="field">
              <label>End Time</label>
              <input [(ngModel)]="visitDto.endTime" type="datetime-local" />
            </div>
            <div class="field">
              <label>Participants</label>
              <input [(ngModel)]="visitDto.participantCount" type="number" value="1" />
            </div>
            <div class="field actions">
              <button class="btn" (click)="createVisit()">Schedule Visit</button>
            </div>
          </div>
          @if (visitError) {
            <div class="error">{{ visitError }}</div>
          }
        </div>

        <div class="section">
          <h3>Training Sessions</h3>
          <table class="table">
            <thead>
              <tr>
                <th>Code</th>
                <th>Program</th>
                <th>Start</th>
                <th>End</th>
                <th>Capacity</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              @for (s of sessions; track s.id) {
                <tr>
                  <td data-label="Code">{{ s.code }}</td>
                  <td data-label="Program">{{ s.programId }}</td>
                  <td data-label="Start">{{ s.startTime | date }}</td>
                  <td data-label="End">{{ s.endTime | date }}</td>
                  <td data-label="Capacity">{{ s.capacity }}</td>
                  <td data-label="Status"><span class="status {{ s.status.toLowerCase() }}">{{ s.status }}</span></td>
                </tr>
              }
              @if (sessions.length === 0) {
                <tr><td colspan="6" class="empty">No sessions scheduled.</td></tr>
              }
            </tbody>
          </table>
        </div>

        <div class="form-card">
          <h3>Schedule Training Session</h3>
          <div class="form-grid">
            <div class="field">
              <label>Program</label>
              <select [(ngModel)]="sessionDto.programId">
                <option *ngFor="let p of programs" [value]="p.id">{{ p.name }}</option>
              </select>
            </div>
            <div class="field">
              <label>Location</label>
              <select [(ngModel)]="sessionDto.locationId">
                <option *ngFor="let loc of locations" [value]="loc.id">{{ loc.name }}</option>
              </select>
            </div>
            <div class="field">
              <label>Start Time</label>
              <input [(ngModel)]="sessionDto.startTime" type="datetime-local" />
            </div>
            <div class="field">
              <label>End Time</label>
              <input [(ngModel)]="sessionDto.endTime" type="datetime-local" />
            </div>
            <div class="field">
              <label>Capacity</label>
              <input [(ngModel)]="sessionDto.capacity" type="number" value="20" />
            </div>
            <div class="field actions">
              <button class="btn" (click)="createTrainingSession()">Schedule Session</button>
            </div>
          </div>
          @if (sessionError) {
            <div class="error">{{ sessionError }}</div>
          }
        </div>
      }
    </div>
  `,
  styles: [],
})
export class FarmDashboardComponent implements OnInit {
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly api = inject(ApiService);
  zones: FarmZone[] = [];
  experiences: FarmExperience[] = [];
  programs: TrainingProgram[] = [];
  visits: FarmVisit[] = [];
  sessions: FarmTrainingSession[] = [];
  locations: any[] = [];
  loading = true;
  errorMsg = '';
  zoneError = '';
  experienceError = '';
  programError = '';
  visitError = '';
  sessionError = '';

  zoneDto: CreateFarmZoneDto = { code: '', name: '', locationId: '', category: 'general', capacity: 50 };
  experienceDto: CreateFarmExperienceDto = { code: '', name: '', locationId: '', pricePerPerson: '0' };
  programDto: CreateTrainingProgramDto = { code: '', name: '', locationId: '', category: '', pricePerPerson: '0' };
  visitDto: CreateFarmVisitDto = { locationId: '', visitDate: '', startTime: '', endTime: '' };
  sessionDto: CreateFarmTrainingSessionDto = { programId: '', locationId: '', startTime: '', endTime: '' };

  ngOnInit() {
    this.api.listZones().subscribe({
      next: (p) => { this.zones = p.data;   this.cdr.markForCheck();
      },
      error: () => {  this.cdr.markForCheck();
      },
    });
    this.api.listExperiences().subscribe({
      next: (p) => { this.experiences = p.data;   this.cdr.markForCheck();
      },
      error: () => {  this.cdr.markForCheck();
      },
    });
    this.api.listTrainingPrograms().subscribe({
      next: (p) => { this.programs = p.data;   this.cdr.markForCheck();
      },
      error: () => {  this.cdr.markForCheck();
      },
    });
    this.api.listVisits().subscribe({
      next: (p) => { this.visits = p.data;   this.cdr.markForCheck();
      },
      error: () => {  this.cdr.markForCheck();
      },
    });
    this.api.listTrainingSessions().subscribe({
      next: (p) => { this.sessions = p.data; this.loading = false;   this.cdr.markForCheck();
      },
      error: (e: any) => { this.errorMsg = e?.message ?? 'Failed to load farm data'; this.loading = false;   this.cdr.markForCheck();
      },
    });
    this.api.listLocations().subscribe({
      next: (p) => {
        this.locations = p.data;
        if (p.data.length) {
          this.zoneDto.locationId = p.data[0].id;
          this.experienceDto.locationId = p.data[0].id;
          this.programDto.locationId = p.data[0].id;
          this.visitDto.locationId = p.data[0].id;
          this.sessionDto.locationId = p.data[0].id;
        }
        this.cdr.markForCheck();
      },
      error: () => {  this.cdr.markForCheck();
      },
    });
  }

  createZone() {
    this.zoneError = '';
    this.api.createZone(this.zoneDto).subscribe({
      next: () => {
        this.zoneDto = { code: '', name: '', locationId: this.zoneDto.locationId, category: 'general', capacity: 50 };
        this.api.listZones().subscribe({ next: (p) => { this.zones = p.data;   this.cdr.markForCheck();
 } });
        this.cdr.markForCheck();
      },
      error: (e: any) => (this.zoneError = e?.message ?? 'Failed to create zone'),
    });
  }

  createExperience() {
    this.experienceError = '';
    this.api.createExperience(this.experienceDto).subscribe({
      next: () => {
        this.experienceDto = { code: '', name: '', locationId: this.experienceDto.locationId, pricePerPerson: '0' };
        this.api.listExperiences().subscribe({ next: (p) => { this.experiences = p.data;   this.cdr.markForCheck();
 } });
        this.cdr.markForCheck();
      },
      error: (e: any) => (this.experienceError = e?.message ?? 'Failed to create experience'),
    });
  }

  createTrainingProgram() {
    this.programError = '';
    this.api.createTrainingProgram(this.programDto).subscribe({
      next: () => {
        this.programDto = { code: '', name: '', locationId: this.programDto.locationId, category: '', pricePerPerson: '0' };
        this.api.listTrainingPrograms().subscribe({ next: (p) => { this.programs = p.data;   this.cdr.markForCheck();
 } });
        this.cdr.markForCheck();
      },
      error: (e: any) => (this.programError = e?.message ?? 'Failed to create program'),
    });
  }

  createVisit() {
    this.visitError = '';
    this.api.createVisit(this.visitDto).subscribe({
      next: () => {
        this.visitDto = { locationId: this.visitDto.locationId, visitDate: '', startTime: '', endTime: '' };
        this.api.listVisits().subscribe({ next: (p) => { this.visits = p.data;   this.cdr.markForCheck();
 } });
        this.cdr.markForCheck();
      },
      error: (e: any) => (this.visitError = e?.message ?? 'Failed to create visit'),
    });
  }

  createTrainingSession() {
    this.sessionError = '';
    this.api.createTrainingSession(this.sessionDto).subscribe({
      next: () => {
        this.sessionDto = { programId: '', locationId: this.sessionDto.locationId, startTime: '', endTime: '' };
        this.api.listTrainingSessions().subscribe({ next: (p) => { this.sessions = p.data;   this.cdr.markForCheck();
 } });
        this.cdr.markForCheck();
      },
      error: (e: any) => (this.sessionError = e?.message ?? 'Failed to create session'),
    });
  }
}
