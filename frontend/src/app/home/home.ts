import { Component, OnInit, computed, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ApiService } from '../services/api.service';
import { AuthService } from '../core/auth/auth.service';
import { environment } from '../../environments/environment';
import {
  Booking,
  DatabaseHealthResponse,
  HealthResponse,
  Location,
  User,
} from '../models/api.models';

export type GroupIcon = 'people' | 'grid' | 'pulse' | 'shield';

export interface ModuleDetailLink {
  key: string;
  segments: string[];
  label: string;
  meta?: string;
}

export interface ModuleLink {
  path: string;
  label: string;
  description: string;
  permissions?: string[];
  details?: ModuleDetailLink[];
}

export interface ModuleGroup {
  title: string;
  summary: string;
  accent: string;
  icon: GroupIcon;
  links: ModuleLink[];
}

type SystemState = 'checking' | 'healthy' | 'degraded' | 'down';

const MODULE_GROUPS: ModuleGroup[] = [
  {
    title: 'Customer Portal',
    summary: 'Member-facing pages for club access, bookings and account management.',
    accent: '#4f46e5',
    icon: 'people',
    links: [
      {
        path: '/dashboard',
        label: 'Dashboard',
        description: 'Member overview with upcoming bookings and quick actions.',
      },
      {
        path: '/locations',
        label: 'Locations',
        description: 'Browse clubs, their address, opening hours and facilities.',
        permissions: ['LOCATION_READ'],
      },
      {
        path: '/availability',
        label: 'Availability',
        description: 'Find open slots across facilities and services.',
      },
      {
        path: '/bookings/new',
        label: 'New Booking',
        description: 'Reserve a facility slot for yourself or a family member.',
        permissions: ['BOOKING_CREATE'],
      },
      {
        path: '/my-bookings',
        label: 'My Bookings',
        description: 'Track, confirm, reschedule or cancel your bookings.',
        permissions: ['BOOKING_READ'],
      },
      {
        path: '/profile',
        label: 'Profile',
        description: 'Manage your account details, contacts and preferences.',
      },
      {
        path: '/family',
        label: 'Family',
        description: 'Manage family members and the benefits attached to them.',
      },
      {
        path: '/membership',
        label: 'Membership',
        description: 'View your plan, status, entitlements and usage.',
      },
    ],
  },
  {
    title: 'Business Modules',
    summary: 'The operating businesses that run inside every club.',
    accent: '#0d9488',
    icon: 'grid',
    links: [
      {
        path: '/finance',
        label: 'Finance',
        description: 'Payments, invoices, receipts and refunds.',
        permissions: ['PAYMENT_READ'],
      },
      {
        path: '/fit',
        label: 'Fit',
        description: 'Workouts, programs and fitness tracking.',
        permissions: ['FIT_READ'],
      },
      {
        path: '/cafe',
        label: 'Cafe',
        description: 'Menu, orders and cafe performance.',
        permissions: ['CAFE_MENU_READ'],
      },
      {
        path: '/farm',
        label: 'Farm',
        description: 'Farm zones, produce and scheduled activities.',
        permissions: ['FARM_ZONE_READ'],
      },
      {
        path: '/shop',
        label: 'Shop',
        description: 'Products, inventory and store orders.',
        permissions: ['SHOP_PRODUCT_READ'],
      },
    ],
  },
  {
    title: 'Operations & Insights',
    summary: 'Day-to-day running of the estate plus reporting on it.',
    accent: '#b45309',
    icon: 'pulse',
    links: [
      {
        path: '/operations',
        label: 'Operations',
        description: 'Daily operations, staffing and shift assignments.',
        permissions: ['STAFF_ASSIGNMENT_READ'],
      },
      {
        path: '/notifications',
        label: 'Notifications',
        description: 'Alerts, announcements and your notification feed.',
        permissions: ['NOTIFICATION_READ'],
      },
      {
        path: '/analytics',
        label: 'Analytics',
        description: 'Reports and performance analytics across the platform.',
        permissions: ['REPORT_READ'],
      },
      {
        path: '/operating-hours',
        label: 'Operating Hours',
        description: 'Facility and location opening hours and holidays.',
      },
      {
        path: '/resource-groups',
        label: 'Resource Groups',
        description: 'Group facilities and resources into bookable bundles.',
      },
    ],
  },
  {
    title: 'Administration',
    summary: 'Platform administration, restricted by permission.',
    accent: '#be123c',
    icon: 'shield',
    links: [
      {
        path: '/admin',
        label: 'Admin Dashboard',
        description: 'Platform overview for administrators.',
        permissions: ['ADMIN_READ'],
      },
      {
        path: '/security',
        label: 'Security',
        description: 'Your security posture, sessions and access.',
        permissions: ['AUDIT_READ'],
      },
      {
        path: '/admin/security',
        label: 'Admin Security',
        description: 'Security controls, policies and access review.',
        permissions: ['AUDIT_READ'],
      },
      {
        path: '/admin/audit',
        label: 'Audit Logs',
        description: 'Trace every privileged action taken on the platform.',
        permissions: ['AUDIT_READ'],
      },
      {
        path: '/admin/config',
        label: 'System Config',
        description: 'Platform settings and configuration.',
        permissions: ['SYSTEM_CONFIGURE'],
      },
      {
        path: '/admin/health',
        label: 'Health & Readiness',
        description: 'Service, database and dependency readiness.',
        permissions: ['HEALTH_READ'],
      },
      {
        path: '/admin/jobs',
        label: 'Background Jobs',
        description: 'Scheduled jobs, queues and run history.',
        permissions: ['JOBS_READ'],
      },
    ],
  },
];

const SYSTEM_LABELS: Record<SystemState, string> = {
  checking: 'Checking systems',
  healthy: 'All systems operational',
  degraded: 'Partially degraded',
  down: 'Systems unavailable',
};

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './home.html',
  styleUrl: './home.scss',
})
export class HomeComponent implements OnInit {
  readonly loading = signal(true);
  readonly error = signal('');
  readonly backendReachable = signal<boolean | null>(null);
  readonly databaseReachable = signal<boolean | null>(null);

  readonly apiUrl = environment.apiUrl;
  readonly frontendUrl = environment.frontendUrl;
  readonly environmentName = environment.production ? 'production' : 'development';

  readonly user = signal<User | null>(null);
  readonly moduleGroups = signal<ModuleGroup[]>(MODULE_GROUPS);

  /** Live filter across every module page. */
  readonly query = signal('');
  readonly copied = signal('');

  readonly filteredGroups = computed<ModuleGroup[]>(() => {
    const term = this.query().trim().toLowerCase();
    if (!term) return this.moduleGroups();
    return this.moduleGroups()
      .map((group) => ({
        ...group,
        links: group.links.filter(
          (link) =>
            link.label.toLowerCase().includes(term) ||
            link.path.toLowerCase().includes(term) ||
            link.description.toLowerCase().includes(term),
        ),
      }))
      .filter((group) => group.links.length > 0);
  });

  readonly matchCount = computed(() =>
    this.filteredGroups().reduce((total, group) => total + group.links.length, 0),
  );

  readonly totalCount = computed(() =>
    this.moduleGroups().reduce((total, group) => total + group.links.length, 0),
  );

  readonly systemState = computed<SystemState>(() => {
    if (this.loading()) return 'checking';
    const backend = this.backendReachable();
    const database = this.databaseReachable();
    if (backend === false || database === false) return 'down';
    if (backend && database) return 'healthy';
    return 'degraded';
  });

  readonly systemLabel = computed(() => SYSTEM_LABELS[this.systemState()]);

  constructor(
    private readonly api: ApiService,
    private readonly auth: AuthService,
  ) {}

  ngOnInit(): void {
    this.user.set(this.auth.getCurrentUser());
    this.refresh();
    this.loadModuleDetails();
  }

  refresh(): void {
    this.loading.set(true);
    this.error.set('');
    this.api.getHealth().subscribe({
      next: (response: HealthResponse) => {
        this.backendReachable.set(response.status === 'healthy');
        this.loading.set(false);
        this.checkDatabase();
      },
      error: () => {
        this.backendReachable.set(false);
        this.databaseReachable.set(false);
        this.loading.set(false);
        this.error.set('API unavailable');
      },
    });
  }

  onQuery(value: string): void {
    this.query.set(value);
  }

  clearQuery(): void {
    this.query.set('');
  }

  async copy(value: string, key: string): Promise<void> {
    try {
      await navigator.clipboard.writeText(value);
      this.copied.set(key);
      setTimeout(() => {
        if (this.copied() === key) this.copied.set('');
      }, 1600);
    } catch {
      // Clipboard unavailable (insecure context or denied) — the URL stays selectable.
    }
  }

  /**
   * True when the signed-in user is known to lack the permission a link requires.
   * Permissions are only known when the API supplies them, so an empty list is
   * treated as "unknown" rather than "denied".
   */
  isRestricted(link: ModuleLink): boolean {
    const user = this.user();
    if (!user) return false;
    const permissions = user.permissions ?? [];
    if (permissions.length === 0) return false;
    if (!link.permissions || link.permissions.length === 0) return false;
    return !link.permissions.some((permission) => permissions.includes(permission));
  }

  private checkDatabase(): void {
    this.api.getDatabaseHealth().subscribe({
      next: (response: DatabaseHealthResponse) => {
        this.databaseReachable.set(
          response.status === 'healthy' && response.databaseStatus === 'up',
        );
        this.loading.set(false);
      },
      error: () => {
        this.databaseReachable.set(false);
        this.loading.set(false);
      },
    });
  }

  /**
   * Parameterised routes (/locations/:id, /bookings/:id) need a real id, so the
   * entries are only built once we know who is signed in and can list them.
   */
  private loadModuleDetails(): void {
    if (!this.auth.isAuthenticated()) return;

    this.api.listLocations().subscribe({
      next: (res) => {
        const details = (res.data ?? []).slice(0, 6).map((location: Location) => ({
          key: `location-${location.id}`,
          segments: ['/locations', location.id],
          label: location.name,
          meta: location.city,
        }));
        if (details.length) this.attachDetails('/locations', details);
      },
      error: () => {
        // Locations unavailable; the module link still opens the list page.
      },
    });

    this.api.listBookings().subscribe({
      next: (res) => {
        const details = (res.data ?? []).slice(0, 6).map((booking: Booking) => ({
          key: `booking-${booking.id}`,
          segments: ['/bookings', booking.id],
          label: booking.reference,
          meta: booking.bookingType,
        }));
        if (details.length) this.attachDetails('/my-bookings', details);
      },
      error: () => {
        // Bookings unavailable; the module link still opens the list page.
      },
    });
  }

  private attachDetails(path: string, details: ModuleDetailLink[]): void {
    this.moduleGroups.update((groups) =>
      groups.map((group) => ({
        ...group,
        links: group.links.map((link) =>
          link.path === path ? { ...link, details } : link,
        ),
      })),
    );
  }
}
