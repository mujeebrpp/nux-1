import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';
import { User } from '../../models/api.models';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="page">
      <header class="page-head">
        <div>
          <h1 class="page-title">Profile</h1>
          <p class="page-sub">Your account details and permissions on this platform.</p>
        </div>
      </header>

      <div class="card profile-card">
        <div class="card-body">
          <div class="avatar" aria-hidden="true">{{ initials }}</div>
          <dl class="kv profile-kv">
            <dt>Name</dt>
            <dd>{{ user?.name }}</dd>
            <dt>Email</dt>
            <dd>{{ user?.email }}</dd>
            <dt>Role</dt>
            <dd><span class="badge" data-status="confirmed">{{ user?.role }}</span></dd>
          </dl>
        </div>
        <div class="card-foot">
          <button class="btn btn-danger" type="button" (click)="logout()">Sign out</button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .profile-card {
      max-width: 560px;
    }

    .profile-card .card-body {
      display: flex;
      flex-direction: column;
      gap: var(--s-4);
    }

    @media (min-width: 560px) {
      .profile-card .card-body {
        flex-direction: row;
        align-items: flex-start;
        gap: var(--s-5);
      }
    }

    .avatar {
      display: grid;
      place-items: center;
      width: 56px;
      height: 56px;
      flex-shrink: 0;
      border-radius: var(--r-lg);
      background: linear-gradient(140deg, var(--mint) 0%, var(--mint-deep) 60%, #0ea5a4 100%);
      color: #04211b;
      font-family: var(--font-display);
      font-weight: 700;
      font-size: 1.3rem;
    }

    .profile-kv {
      flex: 1;
      min-width: 0;
    }
  `],
})
export class ProfileComponent {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  readonly user = this.auth.getCurrentUser() as User | null;

  get initials(): string {
    const name = this.user?.name ?? '?';
    return name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0].toUpperCase())
      .join('');
  }

  logout() {
    this.auth.logout();
    this.router.navigateByUrl('/login');
  }
}
