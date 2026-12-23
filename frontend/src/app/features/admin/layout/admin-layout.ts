import { inject, ChangeDetectorRef, Component, HostListener, OnInit } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../../core/auth/auth.service';
import { ApiService } from '../../../services/api.service';
import { Location } from '../../../models/api.models';

@Component({
  selector: 'app-admin-layout',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <div class="admin-layout" [class.nav-open]="navOpen">
      <header class="appbar">
        <button
          class="icon-btn show-mobile"
          type="button"
          (click)="toggleNav()"
          [attr.aria-expanded]="navOpen"
          aria-label="Toggle navigation"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path [attr.d]="navOpen ? 'M6 6l12 12M18 6 6 18' : 'M4 7h16M4 12h16M4 17h16'" />
          </svg>
        </button>

        <a class="brand" routerLink="/admin" (click)="closeNav()">
          <span class="brand-mark">N</span>
          <span class="brand-text">
            <span class="brand-name">NuxWell Admin</span>
            <span class="brand-role">Control room</span>
          </span>
        </a>

        <div class="appbar-right">
          <label class="location-field hide-mobile" for="admin-location">
            <span class="sr-only">Location</span>
            <select
              id="admin-location"
              class="location-select"
              [(ngModel)]="selectedLocation"
              (change)="onLocationChange()"
            >
              <option *ngFor="let loc of locations" [value]="loc.id">{{ loc.name }}</option>
            </select>
          </label>
          <span class="user-chip hide-mobile" *ngIf="user">{{ user.name }} ({{ user.role }})</span>
          <button class="btn btn-sm btn-ghost" type="button" (click)="logout()">Sign out</button>
        </div>
      </header>

      <div class="admin-body">
        <div class="scrim" [class.visible]="navOpen" (click)="closeNav()"></div>

        <nav class="rail" [class.open]="navOpen" aria-label="Admin navigation">
          <div class="rail-head show-mobile">
            <span class="brand-mark">N</span>
            <button class="icon-btn" type="button" (click)="closeNav()" aria-label="Close navigation">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
            </button>
          </div>

          <ul class="nav">
            <li *ngFor="let item of navItems" [class.hidden]="!itemAllowed(item)" [class.active]="isActive(item.path)">
              <a [routerLink]="item.path" routerLinkActive="active" (click)="closeNav()">
                <span>{{ item.label }}</span>
              </a>
            </li>
          </ul>

          <div class="rail-foot show-mobile">
            <label class="location-field" for="rail-admin-location">
              <span class="location-label">Location</span>
              <select
                id="rail-admin-location"
                class="location-select"
                [(ngModel)]="selectedLocation"
                (change)="onLocationChange()"
              >
                <option *ngFor="let loc of locations" [value]="loc.id">{{ loc.name }}</option>
              </select>
            </label>
            <button class="btn btn-sm btn-inverse btn-block" type="button" (click)="logout()">Sign out</button>
          </div>
        </nav>

        <main class="content">
          <router-outlet></router-outlet>
        </main>
      </div>
    </div>
  `,
  styles: [`
    :host {
      display: block;
    }

    .sr-only {
      position: absolute;
      width: 1px;
      height: 1px;
      padding: 0;
      margin: -1px;
      overflow: hidden;
      clip: rect(0, 0, 0, 0);
      white-space: nowrap;
      border: 0;
    }

    .admin-layout {
      min-height: 100vh;
      background: var(--bg-app);
    }

    .appbar {
      position: sticky;
      top: 0;
      z-index: 60;
      display: flex;
      align-items: center;
      gap: var(--s-3);
      padding: var(--s-3) var(--s-4);
      background: var(--ink-900);
      color: var(--text-inverse);
      box-shadow: var(--shadow-sm);
    }

    @media (min-width: 900px) {
      .appbar {
        padding: var(--s-3) var(--s-6);
      }
    }

    .icon-btn {
      display: grid;
      place-items: center;
      width: var(--tap);
      height: var(--tap);
      flex-shrink: 0;
      padding: 0;
      border: 1px solid rgba(255, 255, 255, 0.16);
      border-radius: var(--r-sm);
      background: rgba(255, 255, 255, 0.06);
      color: inherit;
      cursor: pointer;
    }

    .icon-btn:hover {
      background: rgba(255, 255, 255, 0.14);
    }

    .icon-btn svg {
      width: 20px;
      height: 20px;
      fill: none;
      stroke: currentColor;
      stroke-width: 1.8;
      stroke-linecap: round;
      stroke-linejoin: round;
    }

    .brand {
      display: inline-flex;
      align-items: center;
      gap: var(--s-2);
      min-width: 0;
      color: inherit;
      text-decoration: none;
    }

    .brand:hover {
      text-decoration: none;
    }

    .brand-mark {
      display: grid;
      place-items: center;
      width: 34px;
      height: 34px;
      flex-shrink: 0;
      border-radius: 10px;
      background: linear-gradient(140deg, var(--mint) 0%, var(--mint-deep) 60%, #0ea5a4 100%);
      color: #04211b;
      font-family: var(--font-display);
      font-weight: 700;
      font-size: 1.05rem;
    }

    .brand-text {
      display: flex;
      flex-direction: column;
      min-width: 0;
      line-height: 1.15;
      overflow: hidden;
    }

    .brand-name {
      font-family: var(--font-display);
      font-weight: 600;
      font-size: 0.98rem;
      letter-spacing: -0.01em;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .brand-role {
      font-family: var(--font-mono);
      font-size: 0.6rem;
      letter-spacing: 0.12em;
      text-transform: uppercase;
      color: rgba(238, 244, 248, 0.45);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .appbar-right {
      display: flex;
      align-items: center;
      gap: var(--s-2);
      margin-left: auto;
    }

    .appbar-right .btn-ghost {
      color: rgba(238, 244, 248, 0.78);
    }

    .appbar-right .btn-ghost:hover {
      background: rgba(255, 255, 255, 0.12);
      color: #fff;
    }

    .user-chip {
      font-size: var(--fs-sm);
      color: rgba(238, 244, 248, 0.72);
    }

    .location-field {
      display: flex;
      flex-direction: column;
      gap: 2px;
      min-width: 0;
    }

    .location-label {
      font-family: var(--font-mono);
      font-size: 0.58rem;
      letter-spacing: 0.12em;
      text-transform: uppercase;
      color: rgba(238, 244, 248, 0.45);
    }

    .location-select {
      max-width: 210px;
      min-height: 34px;
      padding: 0.3rem 1.8rem 0.3rem 0.6rem;
      border: 1px solid rgba(255, 255, 255, 0.16);
      border-radius: var(--r-sm);
      background-color: rgba(255, 255, 255, 0.07);
      background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12'%3E%3Cpath d='M2.5 4.5 6 8l3.5-3.5' fill='none' stroke='%23cdd6e2' stroke-width='1.6' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E");
      background-repeat: no-repeat;
      background-position: right 0.5rem center;
      color: #eef4f8;
      font-size: var(--fs-sm);
      appearance: none;
    }

    .location-select option {
      color: var(--text-hi);
    }

    .admin-body {
      position: relative;
      display: flex;
      align-items: stretch;
    }

    .scrim {
      position: fixed;
      inset: 0;
      z-index: 70;
      background: rgba(7, 11, 18, 0.5);
      opacity: 0;
      pointer-events: none;
      transition: opacity 0.22s ease;
    }

    .scrim.visible {
      opacity: 1;
      pointer-events: auto;
    }

    .rail {
      position: fixed;
      z-index: 80;
      top: 0;
      bottom: 0;
      left: 0;
      display: flex;
      flex-direction: column;
      width: 272px;
      max-width: 84vw;
      padding: var(--s-3) 0;
      background: var(--ink-900);
      color: #e5e7eb;
      transform: translateX(-100%);
      transition: transform 0.24s cubic-bezier(0.22, 0.85, 0.3, 1);
      overflow-y: auto;
      overscroll-behavior: contain;
    }

    .rail.open {
      transform: translateX(0);
      box-shadow: var(--shadow-lg);
    }

    @media (min-width: 900px) {
      .rail {
        position: sticky;
        top: 0;
        width: var(--shell-rail);
        max-width: none;
        height: 100vh;
        flex-shrink: 0;
        transform: none;
      }
    }

    .rail-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 var(--s-3) var(--s-3);
    }

    .nav {
      flex: 1;
      list-style: none;
      margin: 0;
      padding: 0 var(--s-2);
    }

    .nav li {
      margin-bottom: 2px;
    }

    .nav li.hidden {
      display: none;
    }

    .nav a {
      display: flex;
      align-items: center;
      min-height: 40px;
      padding: 0.5rem 0.7rem;
      border-radius: var(--r-sm);
      color: rgba(229, 231, 235, 0.72);
      font-size: var(--fs-base);
      font-weight: 500;
      text-decoration: none;
      transition: background 0.16s ease, color 0.16s ease;
    }

    .nav a:hover {
      background: rgba(255, 255, 255, 0.07);
      color: #fff;
      text-decoration: none;
    }

    .nav a.active {
      background: rgba(52, 211, 153, 0.14);
      color: #fff;
      box-shadow: inset 3px 0 0 var(--mint);
    }

    .rail-foot {
      padding: var(--s-4) var(--s-3) var(--s-2);
      border-top: 1px solid rgba(255, 255, 255, 0.08);
      margin-top: var(--s-3);
    }

    .rail-foot .location-field {
      margin-bottom: var(--s-3);
    }

    .rail-foot .location-select {
      max-width: none;
      width: 100%;
    }

    .content {
      flex: 1;
      min-width: 0;
      width: 100%;
      max-width: 1240px;
      padding: var(--s-5) var(--s-4) var(--s-8);
    }

    @media (min-width: 900px) {
      .content {
        padding: var(--s-6) var(--s-7) var(--s-8);
      }
    }
  `],
})
export class AdminLayoutComponent implements OnInit {
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly auth = inject(AuthService);
  private readonly api = inject(ApiService);
  private readonly router = inject(Router);

  user = this.auth.getCurrentUser();
  selectedLocation = '';
  locations: Location[] = [];
  navOpen = false;

  navItems: any[] = [
    { path: '/admin', label: 'Dashboard', permissions: ['ADMIN_READ'] },
    { path: '/admin/security', label: 'Security', permissions: ['AUDIT_READ'] },
    { path: '/admin/audit', label: 'Audit Logs', permissions: ['AUDIT_READ'] },
    { path: '/admin/config', label: 'System Config', permissions: ['SYSTEM_CONFIGURE'] },
    { path: '/admin/health', label: 'Health & Readiness', permissions: ['HEALTH_READ'] },
    { path: '/admin/jobs', label: 'Background Jobs', permissions: ['JOBS_READ'] },
  ];

  ngOnInit() {
    this.api.listLocations().subscribe({
      next: (res) => {
        this.locations = res.data;
        if (this.locations.length) this.selectedLocation = this.locations[0].id;
        this.cdr.markForCheck();
      },
      error: () => {
        this.cdr.markForCheck();
      },
    });
  }

  onLocationChange() {}

  itemAllowed(item: any): boolean {
    if (!item.permissions || item.permissions.length === 0) return true;
    const perms = this.user?.permissions ?? [];
    return item.permissions.some((p: string) => perms.includes(p));
  }

  isActive(path: string): boolean {
    return this.router.url === path || this.router.url.startsWith(path + '/');
  }

  toggleNav(): void {
    this.navOpen = !this.navOpen;
  }

  closeNav(): void {
    if (!this.navOpen) return;
    this.navOpen = false;
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    this.closeNav();
  }

  logout(): void {
    this.closeNav();
    this.auth.logout();
    this.router.navigateByUrl('/login');
  }
}
