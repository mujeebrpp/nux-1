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
      <header class="page-head">
        <div>
          <h1 class="page-title">My Family</h1>
          <p class="page-sub">Manage your family members and view family bookings.</p>
        </div>
      </header>

      @if (loading) {
        <p class="loading">Loading family…</p>
      } @else if (errorMsg) {
        <div class="notice notice-error" role="alert">{{ errorMsg }}</div>
      } @else {
        @if (family) {
          <div class="card">
            <div class="card-head">
              <div>
                <h2 class="card-title">{{ family.name }}</h2>
                <p class="card-sub">{{ family.code }} · {{ family.memberCount }} member(s)</p>
              </div>
              <span class="chip">{{ family.maxMembers }} max</span>
            </div>
            <div class="card-body card-body-flush">
              <h3 class="members-title">Members</h3>
              <ul class="members">
                @for (m of family.members; track m.id) {
                  <li class="member">
                    <span class="member-name">{{ m.user?.name }}</span>
                    <span class="member-meta">
                      <span class="chip">{{ m.relationship }}</span>
                      @if (m.isGuardian) {
                        <span class="badge" data-status="confirmed">Guardian</span>
                      }
                    </span>
                  </li>
                } @empty {
                  <li class="member member-empty">No members yet.</li>
                }
              </ul>
            </div>
          </div>

          <div class="card">
            <div class="card-head">
              <h2 class="card-title">Add Family Member</h2>
            </div>
            <div class="card-body">
              @if (addError) {
                <div class="notice notice-error" role="alert">{{ addError }}</div>
              }
              <div class="form-grid">
                <div class="field">
                  <label for="member-email">User email</label>
                  <input id="member-email" [(ngModel)]="memberDto.email" type="email" placeholder="email@example.com" />
                </div>
                <div class="field">
                  <label for="member-rel">Relationship</label>
                  <input id="member-rel" [(ngModel)]="memberDto.relationship" placeholder="e.g. spouse, child" />
                </div>
                <div class="field field-action">
                  <button class="btn btn-primary" type="button" (click)="addMember()">Add Member</button>
                </div>
              </div>
            </div>
          </div>
        } @else {
          <div class="card">
            <div class="card-head">
              <h2 class="card-title">Create Family</h2>
            </div>
            <div class="card-body">
              @if (createError) {
                <div class="notice notice-error" role="alert">{{ createError }}</div>
              }
              <div class="form-grid">
                <div class="field">
                  <label for="family-code">Family code</label>
                  <input id="family-code" [(ngModel)]="familyDto.code" placeholder="e.g. FAM-001" />
                </div>
                <div class="field field-action">
                  <button class="btn btn-primary" type="button" (click)="createFamily()">Create Family</button>
                </div>
              </div>
            </div>
          </div>
        }
      }
    </div>
  `,
  styles: [`
    .loading {
      color: var(--text-mid);
    }

    .card-sub {
      margin: 0.15rem 0 0;
      color: var(--text-mid);
      font-family: var(--font-mono);
      font-size: var(--fs-xs);
    }

    .members-title {
      margin: 0;
      padding: var(--s-3) var(--s-4) var(--s-2);
      color: var(--text-mid);
      font-family: var(--font-mono);
      font-size: var(--fs-xs);
      font-weight: 500;
      letter-spacing: 0.1em;
      text-transform: uppercase;
    }

    .members {
      list-style: none;
      margin: 0;
      padding: 0 var(--s-4) var(--s-2);
    }

    .member {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: var(--s-2);
      padding: var(--s-3) 0;
      border-bottom: 1px solid var(--border-soft);
    }

    .member:last-child {
      border-bottom: none;
    }

    .member-empty {
      color: var(--text-lo);
      font-style: italic;
    }

    .member-name {
      font-weight: 500;
    }

    .member-meta {
      display: inline-flex;
      align-items: center;
      gap: var(--s-2);
    }

    .form-grid {
      display: grid;
      gap: var(--s-3);
      grid-template-columns: 1fr;
      align-items: end;
    }

    @media (min-width: 640px) {
      .form-grid {
        grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      }
    }

    .field-action {
      justify-content: flex-end;
    }

    @media (max-width: 639px) {
      .field-action .btn {
        width: 100%;
      }
    }
  `],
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
