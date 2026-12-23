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
      <h1>Membership</h1>
      <p class="hint">View and manage your membership plans and benefits.</p>
      @if (loading) {
        <p class="loading">Loading membership…</p>
      } @else if (errorMsg) {
        <div class="error">{{ errorMsg }}</div>
      } @else {
        @if (myMembership) {
          <div class="membership-card">
            <h3>{{ myMembership.plan?.name }}</h3>
            <p class="code">{{ myMembership.plan?.code }} &middot; {{ myMembership.plan?.currency }} {{ myMembership.plan?.price }}</p>
            <p>Valid: {{ myMembership.startDate | date }} to {{ myMembership.endDate | date }}</p>
            <p class="usage">Usage count: {{ myMembership.usageCount }}</p>
          </div>
        } @else {
          <div class="form-card">
            <h3>Available Membership Plans</h3>
            <div class="plans">
              @for (plan of plans; track plan.id) {
                <div class="plan-card">
                  <h4>{{ plan.name }}</h4>
                  <p class="price">{{ plan.currency }} {{ plan.price }}</p>
                  <p class="duration">{{ plan.durationMonths }} months</p>
                  <button class="btn" (click)="assignPlan(plan.id)">Assign to me</button>
                </div>
              }
            </div>
          </div>
        }
      }
    </div>
  `,
  styles: [
    `
      .page h1 { margin-top: 0; }
      .hint { color: #64748b; margin-bottom: 1rem; }
      .membership-card { border: 1px solid #e2e8f0; border-radius: 0.5rem; padding: 1rem; margin-bottom: 1rem; background: #fff; }
      .membership-card h3 { margin-top: 0; }
      .code { color: #64748b; font-size: 0.85rem; }
      .usage { margin-top: 0.5rem; color: #475569; }
      .form-card { border: 1px solid #e2e8f0; border-radius: 0.5rem; padding: 1rem; margin-top: 1.5rem; background: #fff; }
      .form-card h3 { margin-top: 0; }
      .plans { display: grid; grid-template-columns: repeat(auto-fill, minmax(240px, 1fr)); gap: 1rem; margin-top: 1rem; }
      .plan-card { border: 1px solid #e2e8f0; border-radius: 0.5rem; padding: 1rem; background: #fff; }
      .plan-card h4 { margin-top: 0; }
      .price { font-size: 1.1rem; font-weight: 600; color: #16a34a; }
      .duration { font-size: 0.85rem; color: #64748b; }
      .btn { padding: 0.35rem 0.8rem; background: #1f2937; color: #fff; border: none; border-radius: 0.35rem; cursor: pointer; font-size: 0.9rem; width: 100%; }
      .btn:hover { background: #374151; }
      .error { color: #dc2626; margin-top: 0.5rem; font-size: 0.9rem; }
      .loading { color: #64748b; }
    `,
  ],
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
