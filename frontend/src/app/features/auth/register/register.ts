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
      <div class="auth-card">
        <h2>Register</h2>
        <p class="hint">Create a NuxWell account</p>
        @if (errorMsg) {
          <div class="error">{{ errorMsg }}</div>
        }
        <form #f="ngForm" (ngSubmit)="submit()">
          <div class="field">
            <label>Name</label>
            <input type="text" name="name" [(ngModel)]="model.name" required />
          </div>
          <div class="field">
            <label>Email</label>
            <input type="email" name="email" [(ngModel)]="model.email" required email />
          </div>
          <div class="field">
            <label>Password</label>
            <input type="password" name="password" [(ngModel)]="model.password" required minlength="8" />
          </div>
          <button type="submit" [disabled]="f.invalid || loading">Create account</button>
        </form>
        <p class="switch">Already have an account? <a routerLink="/login">Sign in</a></p>
      </div>
    </div>
  `,
  styles: [
    `
      .auth-page { display: flex; align-items: center; justify-content: center; min-height: 60vh; padding: 1.5rem; }
      .auth-card { width: 100%; max-width: 400px; padding: 1.5rem; border: 1px solid #e2e8f0; border-radius: 0.5rem; background: #fff; }
      .auth-card h2 { margin-top: 0; font-size: 1.5rem; }
      .hint { color: #64748b; font-size: 0.9rem; margin-bottom: 1rem; }
      .error { color: #dc2626; font-size: 0.9rem; margin-bottom: 1rem; }
      .field { margin-bottom: 0.85rem; }
      .field label { display: block; font-size: 0.9rem; color: #334155; margin-bottom: 0.25rem; }
      .field input { width: 100%; padding: 0.5rem; border: 1px solid #cbd5e1; border-radius: 0.35rem; box-sizing: border-box; }
      button { width: 100%; padding: 0.6rem; background: #1f2937; color: #fff; border: none; border-radius: 0.35rem; cursor: pointer; font-size: 1rem; }
      button:disabled { background: #9ca3af; }
      .switch { margin-top: 1rem; text-align: center; font-size: 0.9rem; }
      .switch a { color: #2563eb; text-decoration: none; }
    `,
  ],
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
