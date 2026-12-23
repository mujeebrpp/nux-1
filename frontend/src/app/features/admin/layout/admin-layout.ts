import { inject, ChangeDetectorRef, Component, OnInit } from '@angular/core';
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
    <div class="admin-layout">
      <nav class="topbar">
        <div class="brand">
          <a routerLink="/admin">NuxWell Admin</a>
        </div>
        <div class="location-selector">
          <label for="admin-location">Location</label>
          <select id="admin-location" [(ngModel)]="selectedLocation" (change)="onLocationChange()">
            <option *ngFor="let loc of locations" [value]="loc.id">{{ loc.name }}</option>
          </select>
        </div>
        <div class="search-box">
          <input type="text" placeholder="Search..." class="search-input" />
        </div>
        <div class="user-block">
          <span *ngIf="user">{{ user.name }} ({{ user.role }})</span>
          <button (click)="logout()">Logout</button>
        </div>
      </nav>

      <div class="admin-body">
        <aside class="sidebar">
          <ul class="nav">
            <li *ngFor="let item of navItems" [class.hidden]="!itemAllowed(item)" [class.active]="isActive(item.path)">
              <a [routerLink]="item.path" routerLinkActive="active">
                {{ item.label }}
              </a>
            </li>
          </ul>
        </aside>

        <main class="content">
          <router-outlet></router-outlet>
        </main>
      </div>
    </div>
  `,
  styles: [`
    .admin-layout {
      display: flex;
      flex-direction: column;
      height: 100vh;
      background: #f3f4f6;
    }
    .topbar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0.75rem 1.5rem;
      background: #1f2937;
      color: #fff;
      position: sticky;
      top: 0;
      z-index: 100;
    }
    .brand a {
      color: #fff;
      font-weight: 700;
      font-size: 1.25rem;
      text-decoration: none;
    }
    .location-selector {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      margin-right: 1.5rem;
    }
    .location-selector label {
      color: #cbd5e1;
      font-size: 0.85rem;
    }
    .location-selector select {
      background: #374151;
      color: #fff;
      border: 1px solid #4b5563;
      border-radius: 0.35rem;
      padding: 0.25rem 0.5rem;
      font-size: 0.9rem;
    }
    .search-box {
      margin-right: 1.5rem;
      flex: 1;
      max-width: 300px;
    }
    .search-input {
      width: 100%;
      padding: 0.4rem 0.75rem;
      border: 1px solid #4b5563;
      border-radius: 0.35rem;
      background: #374151;
      color: #fff;
      font-size: 0.9rem;
    }
    .search-input::placeholder {
      color: #9ca3af;
    }
    .user-block {
      display: flex;
      align-items: center;
      gap: 0.75rem;
    }
    .user-block span {
      color: #cbd5e1;
      font-size: 0.9rem;
    }
    .user-block button {
      background: transparent;
      color: #fff;
      border: 1px solid #4b5563;
      border-radius: 0.35rem;
      padding: 0.2rem 0.5rem;
      cursor: pointer;
      font-size: 0.9rem;
    }
    .user-block button:hover {
      background: #374151;
    }
    .admin-body {
      display: flex;
      flex: 1;
    }
    .sidebar {
      width: 240px;
      background: #111827;
      color: #e5e7eb;
      flex-shrink: 0;
    }
    .sidebar .nav {
      list-style: none;
      margin: 0;
      padding: 0;
    }
    .sidebar .nav li {
      border-bottom: 1px solid #1f2937;
    }
    .sidebar .nav a {
      display: block;
      padding: 0.75rem 1rem;
      color: #9ca3af;
      text-decoration: none;
      font-size: 0.9rem;
    }
    .sidebar .nav a:hover {
      background: #1f2937;
      color: #fff;
    }
    .sidebar .nav a.active {
      background: #374151;
      color: #fff;
      border-left: 3px solid #2563eb;
    }
    .sidebar .nav li.hidden {
      display: none;
    }
    .content {
      flex: 1;
      overflow: auto;
      padding: 1.5rem;
    }
    @media (max-width: 768px) {
      .admin-body {
        flex-direction: column;
      }
      .sidebar {
        width: 100%;
        height: auto;
        position: static;
      }
      .topbar {
        flex-direction: column;
        align-items: stretch;
        gap: 0.75rem;
      }
      .location-selector {
        margin-right: 0;
      }
      .search-box {
        max-width: none;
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
      error: () => {  this.cdr.markForCheck();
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

  logout(): void {
    this.auth.logout();
    this.router.navigateByUrl('/login');
  }
}
