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
      <h1>Profile</h1>
      <div class="card">
        <p><strong>Name:</strong> {{ user?.name }}</p>
        <p><strong>Email:</strong> {{ user?.email }}</p>
        <p><strong>Role:</strong> {{ user?.role }}</p>
      </div>
      <button (click)="logout()" class="btn danger">Logout</button>
    </div>
  `,
  styles: [
    `
      .page h1 { margin-top: 0; }
      .card { border: 1px solid #e2e8f0; border-radius: 0.5rem; padding: 1.5rem; background: #fff; max-width: 400px; }
      .card p { margin: 0.5rem 0; color: #334155; }
      button { padding: 0.55rem 1.2rem; border: none; border-radius: 0.35rem; cursor: pointer; margin-top: 1rem; font-size: 1rem; }
      .danger { background: #dc2626; color: #fff; }
      .danger:hover { background: #b91c1c; }
    `,
  ],
})
export class ProfileComponent {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  readonly user = this.auth.getCurrentUser();
  logout() { this.auth.logout(); this.router.navigateByUrl('/login'); }
}
