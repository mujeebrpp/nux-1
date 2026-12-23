import { inject, ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { AuthService } from '../../core/auth/auth.service';
import { MembershipPlan, Membership, AssignMembershipDto } from '../../models/api.models';

@Component({
  selector: 'app-membership',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="page">
      <header class="page-head">
        <div>
          <h1 class="page-title">Membership</h1>
          <p class="page-sub">View and manage your membership plans and benefits.</p>
        </div>
      </header>

      @if (loading) {
        <p class="loading">Loading membership…</p>
      } @else if (errorMsg) {
        <div class="notice notice-error" role="alert">{{ errorMsg }}</div>
      } @else {
        @if (myMembership) {
          <div class="card membership-card">
            <div class="card-head">
              <div>
                <h2 class="card-title">{{ myMembership.plan?.name }}</h2>
                <p class="card-sub">
                  {{ myMembership.plan?.code }} · {{ myMembership.plan?.currency }} {{ myMembership.plan?.price }}
                </p>
              </div>
              <span class="badge" data-status="confirmed">Active</span>
            </div>
            <div class="card-body">
              <dl class="kv">
                <dt>Valid from</dt>
                <dd>{{ myMembership.startDate | date }}</dd>
                <dt>Valid until</dt>
                <dd>{{ myMembership.endDate | date }}</dd>
                <dt>Usage count</dt>
                <dd>{{ myMembership.usageCount }}</dd>
              </dl>
            </div>
          </div>
        } @else {
          <h2 class="section-title">Available Membership Plans</h2>
          <div class="grid-auto">
            @for (plan of plans; track plan.id) {
              <div class="plan-card">
                <h3 class="plan-name">{{ plan.name }}</h3>
                <p class="plan-price">{{ plan.currency }} {{ plan.price }}</p>
                <p class="plan-duration">{{ plan.durationMonths }} month validity</p>
                <button class="btn btn-primary btn-block" type="button" (click)="assignPlan(plan.id)">
                  Assign to me
                </button>
              </div>
            } @empty {
              <div class="empty-state"><p>No membership plans available.</p></div>
            }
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

    .membership-card {
      max-width: 640px;
    }

    .plan-card {
      display: flex;
      flex-direction: column;
      gap: var(--s-1);
      padding: var(--s-4);
      border: 1px solid var(--border);
      border-radius: var(--r-lg);
      background: var(--bg-surface);
      box-shadow: var(--shadow-xs);
    }

    .plan-name {
      margin: 0;
      font-size: var(--fs-md);
    }

    .plan-price {
      margin: var(--s-2) 0 0;
      font-family: var(--font-display);
      font-size: var(--fs-xl);
      font-weight: 600;
      color: var(--accent-strong);
    }

    .plan-duration {
      margin: 0 0 var(--s-4);
      color: var(--text-mid);
      font-size: var(--fs-sm);
    }
  `],
})
export class MembershipComponent implements OnInit {
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly api = inject(ApiService);
  private readonly auth = inject(AuthService);
  plans: MembershipPlan[] = [];
  myMembership: Membership | null = null;
  loading = true;
  errorMsg = '';

  ngOnInit() {
    this.api.listMembershipPlans().subscribe({
      next: (plans) => {
        this.plans = plans;
        this.loading = false;
        this.cdr.markForCheck();
      },
      error: (e: any) => {
        this.errorMsg = e?.message ?? 'Failed to load plans';
        this.loading = false;
        this.cdr.markForCheck();
      },
    });

    this.api.getMyMembership().subscribe({
      next: (membership) => {
        this.myMembership = membership;
        this.cdr.markForCheck();
      },
      error: () => {
        // No active membership is not an error
        this.cdr.markForCheck();
      },
    });
  }

  assignPlan(planId: string) {
    const user = this.auth.getCurrentUser();
    const dto: AssignMembershipDto = {
      userId: user?.id ?? '',
      planId,
      startDate: new Date().toISOString().split('T')[0],
      endDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    };
    this.api.assignMembership(dto).subscribe({
      next: () => window.location.reload(),
      error: (e: any) => (this.errorMsg = e?.message ?? 'Failed to assign membership'),
    });
  }
}
