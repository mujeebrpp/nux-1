import { Component, inject } from '@angular/core';
import { RouterOutlet, RouterLink, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from './core/auth/auth.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, CommonModule],
  template: `
    <nav class="topbar">
      <div class="brand"><a routerLink="/">NuxWell Booking</a></div>
      <div class="nav-links">
        <a routerLink="/dashboard" *ngIf="auth.isAuthenticated()">Dashboard</a>
        <a routerLink="/locations" *ngIf="auth.isAuthenticated()">Locations</a>
        <a routerLink="/my-bookings" *ngIf="auth.isAuthenticated()">My Bookings</a>
        <a routerLink="/profile" *ngIf="auth.isAuthenticated()">Profile</a>
        <a routerLink="/login" *ngIf="!auth.isAuthenticated()">Login</a>
        <a routerLink="/register" *ngIf="!auth.isAuthenticated()">Register</a>
        <button (click)="logout()" *ngIf="auth.isAuthenticated()">Logout</button>
      </div>
    </nav>
    <div class="page">
      <router-outlet></router-outlet>
    </div>
  `,
  styles: [
    `
      .topbar {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 0.75rem 1.5rem;
        background: #1f2937;
        color: #fff;
        position: sticky;
        top: 0;
        z-index: 1000;
      }
      .brand a {
        color: #fff;
        font-weight: 700;
        font-size: 1.25rem;
        text-decoration: none;
      }
      .nav-links {
        display: flex;
        align-items: center;
        gap: 0.75rem;
      }
      .nav-links a {
        color: #cbd5e1;
        text-decoration: none;
        font-size: 0.95rem;
      }
      .nav-links a:hover, .nav-links a.router-link-active {
        color: #fff;
      }
      .page {
        padding: 1.5rem;
        max-width: 1000px;
        margin: 0 auto;
      }
      button {
        background: #ef4444;
        color: #fff;
        border: none;
        padding: 0.4rem 0.8rem;
        border-radius: 0.35rem;
        cursor: pointer;
      }
      button:hover {
        background: #dc2626;
      }
    `,
  ],
})
export class AppComponent {
  readonly auth = inject(AuthService);
  readonly router = inject(Router);

  logout(): void {
    this.auth.logout();
    this.router.navigateByUrl('/login');
  }
}
