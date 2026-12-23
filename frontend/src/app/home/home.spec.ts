import { describe, it, expect, beforeEach, jest } from '@jest/globals';
import { Subject } from 'rxjs';
import { HomeComponent } from './home';
import { ApiService } from '../services/api.service';
import { AuthService } from '../core/auth/auth.service';
import {
  DatabaseHealthResponse,
  HealthResponse,
  Paged,
  Location,
  Booking,
  User,
} from '../models/api.models';

describe('HomeComponent', () => {
  let health$: Subject<HealthResponse>;
  let database$: Subject<DatabaseHealthResponse>;
  let locations$: Subject<Paged<Location>>;
  let bookings$: Subject<Paged<Booking>>;
  let api: {
    getHealth: jest.Mock;
    getDatabaseHealth: jest.Mock;
    listLocations: jest.Mock;
    listBookings: jest.Mock;
  };
  let auth: {
    getCurrentUser: jest.Mock<() => User | null>;
    isAuthenticated: jest.Mock<() => boolean>;
  };
  let component: HomeComponent;

  beforeEach(() => {
    health$ = new Subject<HealthResponse>();
    database$ = new Subject<DatabaseHealthResponse>();
    locations$ = new Subject<Paged<Location>>();
    bookings$ = new Subject<Paged<Booking>>();
    api = {
      getHealth: jest.fn(() => health$.asObservable()),
      getDatabaseHealth: jest.fn(() => database$.asObservable()),
      listLocations: jest.fn(() => locations$.asObservable()),
      listBookings: jest.fn(() => bookings$.asObservable()),
    };
    auth = {
      getCurrentUser: jest.fn((): User | null => null),
      isAuthenticated: jest.fn((): boolean => false),
    };
    component = new HomeComponent(
      api as unknown as ApiService,
      auth as unknown as AuthService,
    );
  });

  it('starts in the loading state', () => {
    expect(component.loading()).toBe(true);
    expect(component.backendReachable()).toBeNull();
    expect(component.databaseReachable()).toBeNull();
  });

  it('reports a healthy backend', () => {
    component.ngOnInit();
    health$.next({
      success: true,
      service: 'nestjs-backend',
      status: 'healthy',
      timestamp: new Date().toISOString(),
    });

    expect(component.backendReachable()).toBe(true);
    expect(component.error()).toBe('');
  });

  it('reports a healthy database', () => {
    component.ngOnInit();
    health$.next({
      success: true,
      service: 'nestjs-backend',
      status: 'healthy',
      timestamp: new Date().toISOString(),
    });
    database$.next({
      application: 'nestjs-backend',
      database: 'postgresql',
      status: 'healthy',
      databaseStatus: 'up',
      timestamp: new Date().toISOString(),
    });

    expect(component.databaseReachable()).toBe(true);
    expect(component.loading()).toBe(false);
  });

  it('reports an unavailable API when the health request fails', () => {
    component.ngOnInit();
    health$.error(new Error('network down'));

    expect(component.backendReachable()).toBe(false);
    expect(component.databaseReachable()).toBe(false);
    expect(component.error()).toBe('API unavailable');
    expect(component.loading()).toBe(false);
  });

  it('exposes the configured URLs and the environment name', () => {
    expect(component.apiUrl).toBe('https://api.nux.localdev/api/v1');
    expect(component.frontendUrl).toBe('https://app.nux.localdev');
    expect(component.environmentName).toBe('development');
  });

  describe('module navigation', () => {
    const allLinks = () =>
      component.moduleGroups().flatMap((group) => group.links);

    it('lists every module group', () => {
      expect(component.moduleGroups().map((group) => group.title)).toEqual([
        'Customer Portal',
        'Business Modules',
        'Operations & Insights',
        'Administration',
      ]);
    });

    it('links to the business module routes', () => {
      const paths = allLinks().map((link) => link.path);

      expect(paths).toEqual(
        expect.arrayContaining([
          '/dashboard',
          '/locations',
          '/availability',
          '/bookings/new',
          '/my-bookings',
          '/profile',
          '/family',
          '/membership',
          '/finance',
          '/fit',
          '/cafe',
          '/farm',
          '/shop',
          '/operations',
          '/notifications',
          '/analytics',
          '/operating-hours',
          '/resource-groups',
          '/admin',
          '/admin/security',
          '/admin/audit',
          '/admin/config',
          '/admin/health',
          '/admin/jobs',
        ]),
      );
    });

    it('does not mark anything as restricted for a signed-out visitor', () => {
      component.ngOnInit();

      expect(component.user()).toBeNull();
      expect(allLinks().every((link) => component.isRestricted(link) === false)).toBe(true);
    });

    it('flags links the signed-in user has no permission for', () => {
      auth.getCurrentUser.mockReturnValue({
        id: 'u1',
        name: 'Test User',
        email: 'test@example.com',
        role: 'member',
        permissions: ['LOCATION_READ'],
        isActive: true,
        createdAt: '',
        updatedAt: '',
      } as User);
      component.ngOnInit();

      const byPath = new Map(allLinks().map((link) => [link.path, link]));

      expect(component.isRestricted(byPath.get('/locations')!)).toBe(false);
      expect(component.isRestricted(byPath.get('/finance')!)).toBe(true);
      expect(component.isRestricted(byPath.get('/admin')!)).toBe(true);
      expect(component.isRestricted(byPath.get('/dashboard')!)).toBe(false);
    });

    it('does not mark anything as restricted when permissions are unknown', () => {
      auth.getCurrentUser.mockReturnValue({
        id: 'u1',
        name: 'Test User',
        email: 'test@example.com',
        role: 'member',
        permissions: [],
        isActive: true,
        createdAt: '',
        updatedAt: '',
      } as User);
      component.ngOnInit();

      expect(allLinks().every((link) => component.isRestricted(link) === false)).toBe(true);
    });

    it('does not request detail links for a signed-out visitor', () => {
      component.ngOnInit();

      expect(api.listLocations).not.toHaveBeenCalled();
      expect(api.listBookings).not.toHaveBeenCalled();
    });

    it('builds direct links for location and booking detail routes', () => {
      auth.isAuthenticated.mockReturnValue(true);
      component.ngOnInit();

      locations$.next({
        data: [
          {
            id: 'loc-1',
            code: 'HQ',
            name: 'Headquarters',
            city: 'Kochi',
            state: 'KL',
            country: 'IN',
            timezone: 'Asia/Kolkata',
            isActive: true,
          } as Location,
        ],
        meta: { page: 1, limit: 20, total: 1 },
      });
      bookings$.next({
        data: [
          {
            id: 'bk-1',
            reference: 'NX-1001',
            bookingType: 'GYM',
          } as Booking,
        ],
        meta: { page: 1, limit: 20, total: 1 },
      });

      const byPath = new Map(allLinks().map((link) => [link.path, link]));

      expect(byPath.get('/locations')!.details).toEqual([
        {
          key: 'location-loc-1',
          segments: ['/locations', 'loc-1'],
          label: 'Headquarters',
          meta: 'Kochi',
        },
      ]);
      expect(byPath.get('/my-bookings')!.details).toEqual([
        {
          key: 'booking-bk-1',
          segments: ['/bookings', 'bk-1'],
          label: 'NX-1001',
          meta: 'GYM',
        },
      ]);
    });
  });

  describe('page filter', () => {
    it('shows every group when the query is empty', () => {
      component.ngOnInit();

      expect(component.filteredGroups()).toHaveLength(4);
      expect(component.matchCount()).toBe(component.totalCount());
    });

    it('filters by label, path and description', () => {
      component.ngOnInit();

      component.onQuery('cafe');
      expect(component.filteredGroups()[0].title).toBe('Business Modules');
      expect(component.filteredGroups()[0].links.map((l) => l.path)).toEqual(['/cafe']);
      expect(component.matchCount()).toBe(1);

      component.onQuery('/admin/audit');
      expect(component.filteredGroups()[0].links.map((l) => l.path)).toEqual([
        '/admin/audit',
      ]);

      // "catalogue" appears in the shop description, so the shop link is the
      // only match.
      component.onQuery('catalogue');
      expect(component.filteredGroups()[0].links.map((l) => l.path)).toEqual(['/shop']);
    });

    it('drops groups with no matching link', () => {
      component.ngOnInit();

      component.onQuery('admin');

      expect(component.filteredGroups().map((g) => g.title)).toEqual(['Administration']);
      expect(component.matchCount()).toBe(6);
    });

    it('returns nothing when no page matches', () => {
      component.ngOnInit();

      component.onQuery('zzzz');

      expect(component.filteredGroups()).toHaveLength(0);
      expect(component.matchCount()).toBe(0);
    });

    it('restores the full directory when the query is cleared', () => {
      component.ngOnInit();

      component.onQuery('admin');
      component.clearQuery();

      expect(component.query()).toBe('');
      expect(component.filteredGroups()).toHaveLength(4);
    });
  });

  describe('system state', () => {
    it('reports checking until the health request resolves', () => {
      component.ngOnInit();

      expect(component.systemState()).toBe('checking');
      expect(component.systemLabel()).toBe('Checking systems');
    });

    it('reports healthy when the backend and database respond', () => {
      component.ngOnInit();
      health$.next({
        success: true,
        service: 'nestjs-backend',
        status: 'healthy',
        timestamp: new Date().toISOString(),
      });
      database$.next({
        application: 'nestjs-backend',
        database: 'postgresql',
        status: 'healthy',
        databaseStatus: 'up',
        timestamp: new Date().toISOString(),
      });

      expect(component.systemState()).toBe('healthy');
      expect(component.systemLabel()).toBe('All systems operational');
    });

    it('reports down when the api is unreachable', () => {
      component.ngOnInit();
      health$.error(new Error('network down'));

      expect(component.systemState()).toBe('down');
      expect(component.systemLabel()).toBe('Systems unavailable');
    });
  });
});
