import { inject, ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { Family, CreateFamilyDto, AddFamilyMemberDto } from '../../models/api.models';

@Component({
  selector: 'app-family-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="page">
      <h1>My Family</h1>
      <p class="hint">Manage your family members and view family bookings.</p>
      @if (loading) {
        <p class="loading">Loading family…</p>
      } @else if (errorMsg) {
        <div class="error">{{ errorMsg }}</div>
      } @else {
        @if (family) {
          <div class="family-card">
            <h3>{{ family.name }}</h3>
            <p class="code">{{ family.code }} &middot; {{ family.memberCount }} member(s)</p>
            <div class="members">
              <h4>Members</h4>
              @for (m of family.members; track m.id) {
                <div class="member">
                  <span>{{ m.user?.name }} ({{ m.relationship }})</span>
                  @if (m.isGuardian) {
                    <span class="badge guardian">Guardian</span>
                  }
                </div>
              }
            </div>
          </div>

          <div class="form-card">
            <h3>Add Family Member</h3>
            <div class="form-grid">
              <div class="field">
                <label>User email</label>
                <input [(ngModel)]="memberDto.email" type="email" placeholder="email@example.com" />
              </div>
              <div class="field">
                <label>Relationship</label>
                <input [(ngModel)]="memberDto.relationship" placeholder="e.g. spouse, child" />
              </div>
              <div class="field actions">
                <button class="btn" (click)="addMember()">Add Member</button>
              </div>
            </div>
            @if (addError) {
              <div class="error">{{ addError }}</div>
            }
          </div>
        } @else {
          <div class="form-card">
            <h3>Create Family</h3>
            <div class="form-grid">
              <div class="field">
                <label>Family code</label>
                <input [(ngModel)]="familyDto.code" placeholder="e.g. FAM-001" />
              </div>
              <div class="field actions">
                <button class="btn" (click)="createFamily()">Create Family</button>
              </div>
            </div>
            @if (createError) {
              <div class="error">{{ createError }}</div>
            }
          </div>
        }
      }
    </div>
  `,
  styles: [
    `
      .page h1 { margin-top: 0; }
      .hint { color: #64748b; margin-bottom: 1rem; }
      .family-card { border: 1px solid #e2e8f0; border-radius: 0.5rem; padding: 1rem; margin-bottom: 1rem; background: #fff; }
      .family-card h3 { margin-top: 0; }
      .code { color: #64748b; font-size: 0.85rem; }
      .members { margin-top: 0.75rem; }
      .members h4 { font-size: 0.9rem; color: #475569; margin-bottom: 0.5rem; }
      .member { display: flex; justify-content: space-between; padding: 0.4rem 0; border-bottom: 1px solid #f1f5f9; }
      .badge { font-size: 0.75rem; padding: 0.1rem 0.4rem; border-radius: 0.25rem; background: #e0e7ff; color: #3730a3; }
      .form-card { border: 1px solid #e2e8f0; border-radius: 0.5rem; padding: 1rem; margin-top: 1.5rem; background: #fff; }
      .form-card h3 { margin-top: 0; }
      .form-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); gap: 0.75rem; margin-top: 0.75rem; align-items: end; }
      .field { display: flex; flex-direction: column; gap: 0.35rem; }
      .field label { font-size: 0.8rem; color: #475569; }
      .field input { padding: 0.4rem 0.5rem; border: 1px solid #cbd5e1; border-radius: 0.35rem; font-size: 0.9rem; }
      .btn { padding: 0.35rem 0.8rem; background: #1f2937; color: #fff; border: none; border-radius: 0.35rem; cursor: pointer; font-size: 0.9rem; }
      .btn:hover { background: #374151; }
      .error { color: #dc2626; margin-top: 0.5rem; font-size: 0.9rem; }
      .loading { color: #64748b; }
    `,
  ],
})
export class FamilyListComponent implements OnInit {
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly api = inject(ApiService);
  private readonly router = inject(Router);
  family: any = null;
  loading = true;
  errorMsg = '';
  createError = '';
  addError = '';
  familyDto = { code: '' };
  memberDto = { email: '', relationship: '' };

  ngOnInit() {
    this.loadFamily();
  }

  loadFamily() {
    this.loading = true;
    this.api.listFamilies().subscribe({
      next: (p) => {
        this.family = p.data.length > 0 ? p.data[0] : null;
        this.loading = false;
        this.cdr.markForCheck();
      },
      error: (e: any) => {
        this.errorMsg = e?.message ?? 'Failed to load family';
        this.loading = false;
        this.cdr.markForCheck();
      },
    });
  }

  createFamily() {
    this.createError = '';
    this.api.createFamily(this.familyDto).subscribe({
      next: (f) => {
        this.family = f;
        this.familyDto = { code: '' };
        this.loadFamily();
        this.cdr.markForCheck();
      },
      error: (e: any) => (this.createError = e?.message ?? 'Failed to create family'),
    });
  }

  addMember() {
    this.addError = '';
    if (!this.family?.id) {
      this.addError = 'No family selected';
      return;
    }
    const dto: AddFamilyMemberDto = {
      userId: this.memberDto.email,
      relationship: this.memberDto.relationship,
    };
    this.api.addFamilyMember(this.family.id, dto).subscribe({
      next: () => {
        this.memberDto = { email: '', relationship: '' };
        this.loadFamily();
        this.cdr.markForCheck();
      },
      error: (e: any) => (this.addError = e?.message ?? 'Failed to add member'),
    });
  }
}
