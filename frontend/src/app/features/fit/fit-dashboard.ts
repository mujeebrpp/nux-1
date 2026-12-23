import { inject, ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { Trainer, CreateTrainerDto, FitnessProgram, CreateFitnessProgramDto, WorkoutSession, CreateWorkoutSessionDto } from '../../models/api.models';

@Component({
  selector: 'app-fit-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="page">
      <h1>Fit Management</h1>
      <p class="hint">Manage trainers, fitness programs, and workout sessions.</p>
      @if (loading) {
        <p class="loading">Loading fit data…</p>
      } @else if (errorMsg) {
        <div class="error">{{ errorMsg }}</div>
      } @else {
        <div class="section">
          <h3>Trainers</h3>
          <table class="table">
            <thead>
              <tr>
                <th>Code</th>
                <th>Name</th>
                <th>Specializations</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              @for (t of trainers; track t.id) {
                <tr>
                  <td>{{ t.code }}</td>
                  <td>{{ t.name }}</td>
                  <td>{{ specializations(t) }}</td>
                  <td><span class="status {{ t.isActive ? 'active' : 'inactive' }}">{{ t.isActive ? 'Active' : 'Inactive' }}</span></td>
                </tr>
              }
              @if (trainers.length === 0) {
                <tr><td colspan="4" class="empty">No trainers configured.</td></tr>
              }
            </tbody>
          </table>
        </div>

        <div class="form-card">
          <h3>Add Trainer</h3>
          <div class="form-grid">
            <div class="field">
              <label>Code</label>
              <input [(ngModel)]="trainerDto.code" placeholder="e.g. TR-001" />
            </div>
            <div class="field">
              <label>Name</label>
              <input [(ngModel)]="trainerDto.name" placeholder="Trainer name" />
            </div>
            <div class="field">
              <label>Location</label>
              <select [(ngModel)]="trainerDto.locationId">
                <option *ngFor="let loc of locations" [value]="loc.id">{{ loc.name }}</option>
              </select>
            </div>
            <div class="field actions">
              <button class="btn" (click)="createTrainer()">Create Trainer</button>
            </div>
          </div>
          @if (trainerError) {
            <div class="error">{{ trainerError }}</div>
          }
        </div>

        <div class="section">
          <h3>Fitness Programs</h3>
          <table class="table">
            <thead>
              <tr>
                <th>Code</th>
                <th>Name</th>
                <th>Category</th>
                <th>Level</th>
                <th>Price (₹)</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              @for (p of programs; track p.id) {
                <tr>
                  <td>{{ p.code }}</td>
                  <td>{{ p.name }}</td>
                  <td>{{ p.category }}</td>
                  <td>{{ p.level }}</td>
                  <td>{{ p.pricePerSession }}</td>
                  <td><span class="status {{ p.isActive ? 'active' : 'inactive' }}">{{ p.isActive ? 'Active' : 'Inactive' }}</span></td>
                </tr>
              }
              @if (programs.length === 0) {
                <tr><td colspan="6" class="empty">No programs configured.</td></tr>
              }
            </tbody>
          </table>
        </div>

        <div class="form-card">
          <h3>Add Program</h3>
          <div class="form-grid">
            <div class="field">
              <label>Code</label>
              <input [(ngModel)]="programDto.code" placeholder="e.g. FP-001" />
            </div>
            <div class="field">
              <label>Name</label>
              <input [(ngModel)]="programDto.name" placeholder="Program name" />
            </div>
            <div class="field">
              <label>Trainer</label>
              <select [(ngModel)]="programDto.trainerId">
                <option *ngFor="let t of trainers" [value]="t.id">{{ t.name }}</option>
              </select>
            </div>
            <div class="field">
              <label>Location</label>
              <select [(ngModel)]="programDto.locationId">
                <option *ngFor="let loc of locations" [value]="loc.id">{{ loc.name }}</option>
              </select>
            </div>
            <div class="field">
              <label>Category</label>
              <input [(ngModel)]="programDto.category" placeholder="e.g. strength" />
            </div>
            <div class="field">
              <label>Level</label>
              <input [(ngModel)]="programDto.level" placeholder="e.g. beginner" />
            </div>
            <div class="field">
              <label>Duration (min)</label>
              <input [(ngModel)]="programDto.durationMin" type="number" />
            </div>
            <div class="field">
              <label>Price (₹)</label>
              <input [(ngModel)]="programDto.pricePerSession" type="number" step="0.01" />
            </div>
            <div class="field actions">
              <button class="btn" (click)="createProgram()">Create Program</button>
            </div>
          </div>
          @if (programError) {
            <div class="error">{{ programError }}</div>
          }
        </div>

        <div class="section">
          <h3>Workout Sessions</h3>
          <table class="table">
            <thead>
              <tr>
                <th>Code</th>
                <th>Program</th>
                <th>Trainer</th>
                <th>Start</th>
                <th>End</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              @for (s of sessions; track s.id) {
                <tr>
                  <td>{{ s.code }}</td>
                  <td>{{ s.programId }}</td>
                  <td>{{ s.trainerId }}</td>
                  <td>{{ s.startTime | date }}</td>
                  <td>{{ s.endTime | date }}</td>
                  <td><span class="status {{ s.status.toLowerCase() }}">{{ s.status }}</span></td>
                </tr>
              }
              @if (sessions.length === 0) {
                <tr><td colspan="6" class="empty">No sessions scheduled.</td></tr>
              }
            </tbody>
          </table>
        </div>

        <div class="form-card">
          <h3>Schedule Session</h3>
          <div class="form-grid">
            <div class="field">
              <label>Program</label>
              <select [(ngModel)]="sessionDto.programId">
                <option *ngFor="let p of programs" [value]="p.id">{{ p.name }}</option>
              </select>
            </div>
            <div class="field">
              <label>Trainer</label>
              <select [(ngModel)]="sessionDto.trainerId">
                <option *ngFor="let t of trainers" [value]="t.id">{{ t.name }}</option>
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
              <input [(ngModel)]="sessionDto.capacity" type="number" />
            </div>
            <div class="field actions">
              <button class="btn" (click)="createSession()">Schedule Session</button>
            </div>
          </div>
          @if (sessionError) {
            <div class="error">{{ sessionError }}</div>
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
      .form-card { border: 1px solid #e2e8f0; border-radius: 0.5rem; padding: 1rem; margin-top: 1.5rem; background: #fff; }
      .form-card h3 { margin-top: 0; }
      .form-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); gap: 0.75rem; margin-top: 0.75rem; align-items: end; }
      .field { display: flex; flex-direction: column; gap: 0.35rem; }
      .field label { font-size: 0.8rem; color: #475569; }
      .field input, .field select { padding: 0.4rem 0.5rem; border: 1px solid #cbd5e1; border-radius: 0.35rem; font-size: 0.9rem; }
      .status { font-size: 0.8rem; padding: 0.15rem 0.4rem; border-radius: 0.25rem; text-transform: uppercase; font-weight: 600; }
      .status.active { background: #d1fae5; color: #065f46; }
      .status.inactive { background: #fecaca; color: #991b1b; }
      .status.scheduled { background: #dbeafe; color: #1e3a8a; }
      .status.completed { background: #d1fae5; color: #065f46; }
      .status.cancelled { background: #fecaca; color: #991b1b; }
      .error { color: #dc2626; margin-top: 0.5rem; font-size: 0.9rem; }
      .loading { color: #64748b; }
    `,
  ],
})
export class FitDashboardComponent implements OnInit {
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly api = inject(ApiService);
  trainers: Trainer[] = [];
  programs: FitnessProgram[] = [];
  sessions: WorkoutSession[] = [];
  locations: any[] = [];
  loading = true;
  errorMsg = '';
  trainerError = '';
  programError = '';
  sessionError = '';

  trainerDto: CreateTrainerDto = { code: '', name: '', locationId: '' };
  programDto: CreateFitnessProgramDto = { code: '', name: '', trainerId: '', locationId: '', category: '', level: '', durationMin: 60, pricePerSession: '0' };
  sessionDto: CreateWorkoutSessionDto = { programId: '', trainerId: '', locationId: '', startTime: '', endTime: '' };

  ngOnInit() {
    this.api.listTrainers().subscribe({
      next: (p) => { this.trainers = p.data;   this.cdr.markForCheck();
      },
      error: () => {  this.cdr.markForCheck();
      },
    });
    this.api.listPrograms().subscribe({
      next: (p) => { this.programs = p.data;   this.cdr.markForCheck();
      },
      error: () => {  this.cdr.markForCheck();
      },
    });
    this.api.listSessions().subscribe({
      next: (p) => { this.sessions = p.data; this.loading = false;   this.cdr.markForCheck();
      },
      error: (e: any) => { this.errorMsg = e?.message ?? 'Failed to load fit data'; this.loading = false;   this.cdr.markForCheck();
      },
    });
    this.api.listLocations().subscribe({
      next: (p) => { this.locations = p.data;   this.cdr.markForCheck();
      },
      error: () => {  this.cdr.markForCheck();
      },
    });
  }

  createTrainer() {
    this.trainerError = '';
    this.api.createTrainer(this.trainerDto).subscribe({
      next: () => {
        this.trainerDto = { code: '', name: '', locationId: '' };
        this.api.listTrainers().subscribe({ next: (p) => { this.trainers = p.data;   this.cdr.markForCheck();
 } });
        this.cdr.markForCheck();
      },
      error: (e: any) => (this.trainerError = e?.message ?? 'Failed to create trainer'),
    });
  }

  createProgram() {
    this.programError = '';
    this.api.createProgram(this.programDto).subscribe({
      next: () => {
        this.programDto = { code: '', name: '', trainerId: '', locationId: '', category: '', level: '', durationMin: 60, pricePerSession: '0' };
        this.api.listPrograms().subscribe({ next: (p) => { this.programs = p.data;   this.cdr.markForCheck();
 } });
        this.cdr.markForCheck();
      },
      error: (e: any) => (this.programError = e?.message ?? 'Failed to create program'),
    });
  }

  createSession() {
    this.sessionError = '';
    this.api.createSession(this.sessionDto).subscribe({
      next: () => {
        this.sessionDto = { programId: '', trainerId: '', locationId: '', startTime: '', endTime: '' };
        this.api.listSessions().subscribe({ next: (p) => { this.sessions = p.data;   this.cdr.markForCheck();
 } });
        this.cdr.markForCheck();
      },
      error: (e: any) => (this.sessionError = e?.message ?? 'Failed to create session'),
    });
  }

  specializations(t: Trainer): string {
    return (t.specializations as any[] ?? []).join(', ');
  }
}
