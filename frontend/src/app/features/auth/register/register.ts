import { inject, ChangeDetectorRef, Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink, Router } from '@angular/router';
import { AuthService } from '../../../core/auth/auth.service';
import { RegisterDto } from '../../../models/api.models';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="auth-page">
      <section class="auth-brand">
        <a class="brand" routerLink="/">
          <span class="brand-mark">N</span>
          <span class="brand-name">NuxWell</span>
        </a>
        <h1 class="brand-title">Join your<br />home club.</h1>
        <p class="brand-copy">
          Create an account to book facilities, follow your sessions and manage your membership.
        </p>
      </section>

      <section class="auth-panel">
        <div class="auth-card">
          <h2 class="auth-title">Create account</h2>
          <p class="auth-sub">Register a NuxWell member account</p>

          @if (errorMsg) {
            <div class="notice notice-error" role="alert">{{ errorMsg }}</div>
          }

          <form #f="ngForm" (ngSubmit)="submit()" novalidate>
            <div class="field">
              <label for="name">Name</label>
              <input id="name" type="text" name="name" autocomplete="name" [(ngModel)]="model.name" required />
            </div>
            <div class="field">
              <label for="email">Email</label>
              <input
                id="email"
                type="email"
                name="email"
                inputmode="email"
                autocomplete="email"
                [(ngModel)]="model.email"
                required
                email
              />
            </div>
            <div class="field">
              <label for="password">Password</label>
              <input
                id="password"
                type="password"
                name="password"
                autocomplete="new-password"
                [(ngModel)]="model.password"
                required
                minlength="8"
              />
              <span class="field-hint">At least 8 characters.</span>
            </div>
            <button class="btn btn-primary btn-block btn-lg" type="submit" [disabled]="f.invalid || loading">
              {{ loading ? 'Creating account…' : 'Create account' }}
            </button>
          </form>

          <p class="switch">
            Already have an account? <a routerLink="/login">Sign in</a>
          </p>
        </div>
      </section>
    </div>
  `,
  styles: [`
    .auth-page {
      display: grid;
      grid-template-columns: 1fr;
      min-height: 100vh;
      background: var(--bg-app);
    }

    .auth-brand {
      display: none;
    }

    @media (min-width: 900px) {
      .auth-page {
        grid-template-columns: 1.05fr 1fr;
      }

      .auth-brand {
        display: flex;
        flex-direction: column;
        justify-content: center;
        gap: var(--s-4);
        padding: var(--s-8) var(--s-7);
        background: linear-gradient(170deg, var(--ink-900) 0%, var(--ink-800) 60%, #0d1521 100%);
        color: var(--text-inverse);
      }

      .brand {
        display: inline-flex;
        align-items: center;
        gap: var(--s-2);
        color: inherit;
        text-decoration: none;
      }

      .brand:hover {
        text-decoration: none;
      }

      .brand-mark {
        display: grid;
        place-items: center;
        width: 38px;
        height: 38px;
        border-radius: 11px;
        background: linear-gradient(140deg, var(--mint) 0%, var(--mint-deep) 60%, #0ea5a4 100%);
        color: #04211b;
        font-family: var(--font-display);
        font-weight: 700;
        font-size: 1.15rem;
      }

      .brand-name {
        font-family: var(--font-display);
        font-weight: 600;
        font-size: 1.05rem;
        letter-spacing: -0.01em;
      }

      .brand-title {
        margin: var(--s-5) 0 0;
        font-family: var(--font-display);
        font-size: clamp(2rem, 3.4vw, 2.9rem);
        line-height: 1.08;
        letter-spacing: -0.035em;
        color: #f4f9fb;
      }

      .brand-copy {
        max-width: 44ch;
        margin: 0;
        color: rgba(226, 236, 244, 0.62);
        font-size: var(--fs-md);
        line-height: 1.6;
      }
    }

    .auth-panel {
      display: flex;
      align-items: center;
      justify-content: center;
      padding: var(--s-5) var(--s-4) var(--s-8);
    }

    @media (min-width: 640px) {
      .auth-panel {
        padding: var(--s-7) var(--s-6);
      }
    }

    .auth-card {
      width: 100%;
      max-width: 400px;
      padding: var(--s-5);
      border: 1px solid var(--border);
      border-radius: var(--r-xl);
      background: var(--bg-surface);
      box-shadow: var(--shadow-md);
    }

    @media (min-width: 640px) {
      .auth-card {
        padding: var(--s-6);
      }
    }

    .auth-title {
      margin: 0;
      font-size: var(--fs-xl);
    }

    .auth-sub {
      margin: var(--s-1) 0 var(--s-5);
      color: var(--text-mid);
      font-size: var(--fs-base);
    }

    .field-hint {
      color: var(--text-lo);
      font-size: var(--fs-xs);
    }

    .btn-lg {
      min-height: 44px;
      font-size: var(--fs-md);
      margin-top: var(--s-2);
    }

    .switch {
      margin: var(--s-5) 0 0;
      color: var(--text-mid);
      font-size: var(--fs-base);
      text-align: center;
    }

    .switch a {
      color: var(--accent-strong);
      font-weight: 500;
    }
  `],
})
export class RegisterComponent {
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  readonly model: RegisterDto = { name: '', email: '', password: '' };
  loading = false;
  errorMsg = '';

  submit() {
    this.loading = true;
    this.errorMsg = '';
    this.auth.register(this.model).subscribe({
      next: () => this.router.navigateByUrl('/login'),
      error: (e: any) => {
        this.errorMsg = e?.message ?? 'Registration failed';
        this.loading = false;
        this.cdr.markForCheck();
      },
      complete: () => (this.loading = false),
    });
  }
}
