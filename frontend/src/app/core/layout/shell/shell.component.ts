import { inject, ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../auth/auth.service';
import { ApiService } from '../../../services/api.service';
import { Location } from '../../../models/api.models';

interface NavItem {
  path: string;
  label: string;
  icon?: string;
  permissions?: string[];
}

@Component({
  selector: 'app-shell',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <div class="shell">
      <nav class="topbar">
        <div class="brand"><a routerLink="/dashboard">NuxWell</a></div>
        <div class="location-selector">
          <label for="location">Location</label>
          <select id="location" [(ngModel)]="selectedLocation" (change)="onLocationChange()">
            <option *ngFor="let loc of locations" [value]="loc.id">{{ loc.name }}</option>
          </select>
        </div>
        <div class="user-block">
          <span *ngIf="user">{{ user.name }} ({{ user.role }})</span>
          <button (click)="logout()">Logout</button>
        </div>
      </nav>

      <aside class="sidebar">
        <ul class="nav">
          <li *ngFor="let item of navItems" [class.hidden]="!itemAllowed(item)">
            <a
              [routerLink]="item.path"
              routerLinkActive="active"
              [routerLinkActiveOptions]="{ exact: true }"
            >
              {{ item.icon ? item.icon : '' }} {{ item.label }}
            </a>
          </li>
        </ul>
      </aside>

      <main class="content">
        <router-outlet></router-outlet>
      </main>
    </div>
  `,
  styles: [
    `
      .shell { display: flex; flex-direction: column; height: 100vh; }
      .topbar {
        display: flex; align-items: center; justify-content: space-between;
        padding: 0.6rem 1.25rem; background: #1f2937; color: #fff;
        position: sticky; top: 0; z-index: 100;
      }
      .brand a { color: #fff; font-weight: 700; font-size: 1.25rem; text-decoration: none; }
      .location-selector { display: flex; align-items: center; gap: 0.5rem; margin-right: 1.5rem; }
      .location-selector label { color: #cbd5e1; font-size: 0.85rem; }
      .location-selector select { background: #374151; color: #fff; border: 1px solid #4b5563; border-radius: 0.35rem; padding: 0.25rem 0.5rem; }
      .user-block { display: flex; align-items: center; gap: 0.75rem; }
      .user-block span { color: #cbd5e1; font-size: 0.9rem; }
      .user-block button { background: transparent; color: #fff; border: 1px solid #4b5563; border-radius: 0.35rem; padding: 0.2rem 0.5rem; cursor: pointer; }
      .user-block button:hover { background: #374151; }
      .sidebar { width: 240px; background: #111827; color: #e5e7eb; flex-shrink: 0; }
      .sidebar .nav { list-style: none; margin: 0; padding: 0; }
      .sidebar .nav li { border-bottom: 1px solid #1f2937; }
      .sidebar .nav a { display: block; padding: 0.75rem 1rem; color: #9ca3af; text-decoration: none; font-size: 0.9rem; }
      .sidebar .nav a:hover { background: #1f2937; color: #fff; }
      .sidebar .nav a.active { background: #374151; color: #fff; border-left: 3px solid #2563eb; }
      .sidebar .nav li.hidden { display: none; }
      .content { flex: 1; overflow: auto; padding: 1.5rem; background: #f3f4f6; }
      @media (max-width: 768px) {
        .shell { flex-direction: column; }
        .sidebar { width: 100%; height: auto; position: static; }
        .topbar { flex-direction: column; align-items: stretch; gap: 0.75rem; }
        .location-selector { margin-right: 0; }
      }
    `,
  ],
})
export class ShellComponent implements OnInit {
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly auth = inject(AuthService);
  private readonly api = inject(ApiService);
  private readonly router = inject(Router);

  user = this.auth.getCurrentUser();
  selectedLocation = '';
  locations: Location[] = [];

  navItems: NavItem[] = [
    { path: '/dashboard', label: 'Dashboard', permissions: [] },
    { path: '/locations', label: 'Locations', permissions: ['LOCATION_READ'] },
    { path: '/my-bookings', label: 'My Bookings', permissions: ['BOOKING_READ'] },
    { path: '/bookings/new', label: 'New Booking', permissions: ['BOOKING_CREATE'] },
    { path: '/profile', label: 'Profile', permissions: [] },
    { path: '/family', label: 'Family', permissions: ['FAMILY_CREATE'] },
    { path: '/membership', label: 'Membership', permissions: ['MEMBERSHIP_READ'] },
    { path: '/resource-groups', label: 'Resource Groups', permissions: ['RESOURCE_GROUP_READ'] },
    { path: '/operating-hours', label: 'Operating Hours', permissions: ['OPERATING_HOURS_READ'] },
    { path: '/admin', label: 'Administration', permissions: ['ADMIN_READ'] },
    { path: '/security', label: 'Security', permissions: ['AUDIT_READ'] },
    { path: '/finance', label: 'Finance', permissions: ['PAYMENT_READ'] },
    { path: '/fit', label: 'Fit', permissions: ['FIT_READ'] },
    { path: '/cafe', label: 'Cafe', permissions: ['CAFE_MENU_READ'] },
    { path: '/farm', label: 'Farm', permissions: ['FARM_ZONE_READ'] },
    { path: '/shop', label: 'Shop', permissions: ['SHOP_PRODUCT_READ'] },
    { path: '/operations', label: 'Operations', permissions: ['STAFF_ASSIGNMENT_READ'] },
    { path: '/notifications', label: 'Notifications', permissions: ['NOTIFICATION_READ'] },
    { path: '/analytics', label: 'Analytics', permissions: ['REPORT_READ'] },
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

  logout(): void {
    this.auth.logout();
    this.router.navigateByUrl('/login');
  }
}
