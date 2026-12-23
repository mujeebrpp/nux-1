import { inject, ChangeDetectorRef, Component, HostListener, OnInit } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../auth/auth.service';
import { ApiService } from '../../../services/api.service';
import { Location } from '../../../models/api.models';

interface NavItem {
  path: string;
  label: string;
  icon: string;
  permissions?: string[];
}

/** 24x24 stroke icons, drawn inline so the rail needs no icon font. */
const I = {
  dashboard: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',
  locations: 'M12 21s7-5.5 7-11a7 7 0 1 0-14 0c0 5.5 7 11 7 11z M12 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z',
  bookings: 'M7 3h7l4 4v14H7z M14 3v4h4 M10 12h6M10 16h6',
  plus: 'M12 5v14M5 12h14',
  profile: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M4 21a8 8 0 0 1 16 0',
  family: 'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z M2 21a7 7 0 0 1 14 0 M17 12a3 3 0 1 0 0-6 M22 21a6 6 0 0 0-4-5.7',
  membership: 'M3 6h18v12H3z M3 10h18 M7 15h4',
  layers: 'M12 3 3 8l9 5 9-5z M3 13l9 5 9-5 M3 18l9 5 9-5',
  clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z M12 7v5l3.5 2',
  sliders: 'M4 6h10M18 6h2M4 12h4M12 12h8M4 18h10M18 18h2 M14 3v6M8 9v6M14 15v6',
  shield: 'M12 3 5 6v6c0 4.5 3 7.5 7 9 4-1.5 7-4.5 7-9V6z',
  wallet: 'M3 7h16a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z M16 12h5',
  fit: 'M3 12h4l3-7 4 14 3-7h4',
  cafe: 'M4 9h13v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z M17 10h2a2 2 0 0 1 0 4h-2 M6 3v3M10 3v3M14 3v3',
  farm: 'M5 21c0-8 4-13 9-16 0 9-3 13-9 16z M5 21c1-5 4-9 8-11',
  shop: 'M5 8h14l-1 12H6z M9 8V6a3 3 0 0 1 6 0v2',
  operations: 'M9 4h6v3H9z M7 7h10v13H7z M10 11h4M10 15h4',
  bell: 'M6 10a6 6 0 1 1 12 0c0 4 2 5 2 5H4s2-1 2-5 M10 20h4',
  analytics: 'M4 20V4 M4 20h16 M8 16V11M12 16V7M16 16v-6',
};

@Component({
  selector: 'app-shell',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <div class="shell" [class.nav-open]="navOpen">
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

        <a class="brand" routerLink="/dashboard" (click)="closeNav()">
          <span class="brand-mark">N</span>
          <span class="brand-text">
            <span class="brand-name">NuxWell</span>
            <span class="brand-role">{{ user?.role ?? 'Guest' }}</span>
          </span>
        </a>

        <div class="appbar-right">
          <label class="location-field hide-mobile" for="location">
            <span class="sr-only">Location</span>
            <select
              id="location"
              class="location-select"
              [(ngModel)]="selectedLocation"
              (change)="onLocationChange()"
            >
              <option *ngFor="let loc of locations" [value]="loc.id">{{ loc.name }}</option>
            </select>
          </label>
          <span class="user-chip hide-mobile" *ngIf="user">{{ user.name }}</span>
          <button class="btn btn-sm btn-ghost" type="button" (click)="logout()">Sign out</button>
        </div>
      </header>

      <div class="shell-body">
        <div class="scrim" [class.visible]="navOpen" (click)="closeNav()"></div>

        <nav class="rail" [class.open]="navOpen" aria-label="Main navigation">
          <div class="rail-head show-mobile">
            <span class="brand-mark">N</span>
            <button class="icon-btn" type="button" (click)="closeNav()" aria-label="Close navigation">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
            </button>
          </div>

          <ul class="nav">
            <li *ngFor="let item of navItems" [class.hidden]="!itemAllowed(item)">
              <a
                [routerLink]="item.path"
                routerLinkActive="active"
                [routerLinkActiveOptions]="{ exact: true }"
                (click)="closeNav()"
              >
                <svg class="nav-icon" viewBox="0 0 24 24" aria-hidden="true">
                  <path [attr.d]="item.icon" />
                </svg>
                <span>{{ item.label }}</span>
              </a>
            </li>
          </ul>

          <div class="rail-foot show-mobile">
            <label class="location-field" for="rail-location">
              <span class="location-label">Location</span>
              <select
                id="rail-location"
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

    .shell {
      min-height: 100vh;
      background: var(--bg-app);
    }

    /* ── App bar ─────────────────────────────────────────── */
    .appbar {
      position: sticky;
      top: 0;
      z-index: 60;
      display: flex;
      align-items: center;
      gap: var(--s-3);
      padding: var(--s-3) var(--s-4);
      background: var(--ink-800);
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
      transition: background 0.16s ease;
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
      letter-spacing: -0.02em;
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

    /* ── Shell body ──────────────────────────────────────── */
    .shell-body {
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
      background: var(--ink-800);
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
        box-shadow: none;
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
      gap: var(--s-3);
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

    .nav-icon {
      width: 18px;
      height: 18px;
      flex-shrink: 0;
      fill: none;
      stroke: currentColor;
      stroke-width: 1.6;
      stroke-linecap: round;
      stroke-linejoin: round;
      opacity: 0.9;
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

    /* ── Content ─────────────────────────────────────────── */
    .content {
      flex: 1;
      min-width: 0;
    }
  `],
})
export class ShellComponent implements OnInit {
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly auth = inject(AuthService);
  private readonly api = inject(ApiService);
  private readonly router = inject(Router);

  user = this.auth.getCurrentUser();
  selectedLocation = '';
  locations: Location[] = [];
  navOpen = false;

  navItems: NavItem[] = [
    { path: '/dashboard', label: 'Dashboard', icon: I.dashboard, permissions: [] },
    { path: '/locations', label: 'Locations', icon: I.locations, permissions: ['LOCATION_READ'] },
    { path: '/my-bookings', label: 'My Bookings', icon: I.bookings, permissions: ['BOOKING_READ'] },
    { path: '/bookings/new', label: 'New Booking', icon: I.plus, permissions: ['BOOKING_CREATE'] },
    { path: '/profile', label: 'Profile', icon: I.profile, permissions: [] },
    { path: '/family', label: 'Family', icon: I.family, permissions: ['FAMILY_CREATE'] },
    { path: '/membership', label: 'Membership', icon: I.membership, permissions: ['MEMBERSHIP_READ'] },
    { path: '/resource-groups', label: 'Resource Groups', icon: I.layers, permissions: ['RESOURCE_GROUP_READ'] },
    { path: '/operating-hours', label: 'Operating Hours', icon: I.clock, permissions: ['OPERATING_HOURS_READ'] },
    { path: '/admin', label: 'Administration', icon: I.sliders, permissions: ['ADMIN_READ'] },
    { path: '/security', label: 'Security', icon: I.shield, permissions: ['AUDIT_READ'] },
    { path: '/finance', label: 'Finance', icon: I.wallet, permissions: ['PAYMENT_READ'] },
    { path: '/manage/fit', label: 'Fit', icon: I.fit, permissions: ['FIT_READ'] },
    { path: '/manage/cafe', label: 'Cafe', icon: I.cafe, permissions: ['CAFE_MENU_READ'] },
    { path: '/manage/farm', label: 'Farm', icon: I.farm, permissions: ['FARM_ZONE_READ'] },
    { path: '/manage/shop', label: 'Shop', icon: I.shop, permissions: ['SHOP_PRODUCT_READ'] },
    { path: '/operations', label: 'Operations', icon: I.operations, permissions: ['STAFF_ASSIGNMENT_READ'] },
    { path: '/notifications', label: 'Notifications', icon: I.bell, permissions: ['NOTIFICATION_READ'] },
    { path: '/analytics', label: 'Analytics', icon: I.analytics, permissions: ['REPORT_READ'] },
  ];

  ngOnInit() {
    this.api.listLocations().subscribe({
      next: (res) => {
        this.locations = res.data;
        if (this.locations.length) this.selectedLocation = this.locations[0].id;
        this.cdr.markForCheck();
      },
      error: () => {
        // Locations unavailable; leave selector empty until API is reachable.
        this.cdr.markForCheck();
      },
    });
  }

  onLocationChange() {
    // Location selection is applied to subsequent operations via API headers/query.
  }

  itemAllowed(item: NavItem): boolean {
    if (!item.permissions || item.permissions.length === 0) return true;
    const perms = this.user?.permissions ?? [];
    return item.permissions.some((p) => perms.includes(p));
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
