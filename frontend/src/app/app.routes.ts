import { Routes } from '@angular/router';
import { HomeComponent } from './home/home';
import { LoginComponent } from './features/auth/login/login';
import { RegisterComponent } from './features/auth/register/register';
import { canMatchAuth } from './core/guards/auth.guard';
import { requirePermissionsActivate } from './core/guards/permission.guard';
import { ShellComponent } from './core/layout/shell/shell.component';
import { UnauthorizedComponent } from './features/common/unauthorized';
import { AdminLayoutComponent } from './features/admin/layout/admin-layout';
import { AdminDashboardComponent } from './features/admin/admin-dashboard';
import { SecurityDashboardComponent } from './features/admin/security-dashboard';
import { AuditLogsComponent } from './features/admin/audit-logs';
import { SystemConfigComponent } from './features/admin/system-config';
import { HealthReadinessComponent } from './features/admin/health-readiness';
import { BackgroundJobsComponent } from './features/admin/background-jobs';

/**
 * Every feature route carries the same permission code that the sidebar uses to
 * decide whether to show the entry. Without this the sidebar was only a hint:
 * any authenticated user could type the URL of a hidden page and reach it, which
 * produced empty screens and 403s in the console instead of a clear message.
 * A denied route redirects to /unauthorized.
 */
export const routes: Routes = [
  { path: '', component: HomeComponent },
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },
  { path: 'unauthorized', component: UnauthorizedComponent },
  // Public websites for the four visitor-facing businesses. These routes sit
  // outside the member shell, so no session is required to open them.
  { path: 'cafe', loadComponent: () => import('./features/public/cafe-public/cafe-public').then((m) => m.CafePublicComponent) },
  { path: 'farm', loadComponent: () => import('./features/public/farm-public/farm-public').then((m) => m.FarmPublicComponent) },
  { path: 'shop', loadComponent: () => import('./features/public/shop-public/shop-public').then((m) => m.ShopPublicComponent) },
  { path: 'fit', loadComponent: () => import('./features/public/fit-public/fit-public').then((m) => m.FitPublicComponent) },
  // The admin area has its own chrome (app bar + rail), so it sits outside
  // the member shell instead of nesting a second navigation inside it.
  {
    path: 'admin',
    component: AdminLayoutComponent,
    canMatch: [canMatchAuth],
    canActivate: [requirePermissionsActivate('ADMIN_READ')],
    children: [
      { path: '', component: AdminDashboardComponent, canActivate: [requirePermissionsActivate('ADMIN_READ')] },
      { path: 'security', component: SecurityDashboardComponent, canActivate: [requirePermissionsActivate('AUDIT_READ')] },
      { path: 'audit', component: AuditLogsComponent, canActivate: [requirePermissionsActivate('AUDIT_READ')] },
      { path: 'config', component: SystemConfigComponent, canActivate: [requirePermissionsActivate('SYSTEM_CONFIGURE')] },
      { path: 'health', component: HealthReadinessComponent, canActivate: [requirePermissionsActivate('HEALTH_READ')] },
      { path: 'jobs', component: BackgroundJobsComponent, canActivate: [requirePermissionsActivate('JOBS_READ')] },
    ],
  },
  {
    path: '',
    component: ShellComponent,
    canMatch: [canMatchAuth],
    children: [
      { path: 'dashboard', loadComponent: () => import('./features/dashboard/dashboard').then((m) => m.DashboardComponent) },
      { path: 'profile', loadComponent: () => import('./features/profile/profile').then((m) => m.ProfileComponent) },
      { path: 'locations', canActivate: [requirePermissionsActivate('LOCATION_READ')], loadComponent: () => import('./features/locations/location-list').then((m) => m.LocationListComponent) },
      { path: 'locations/:id', canActivate: [requirePermissionsActivate('LOCATION_READ')], loadComponent: () => import('./features/locations/location-detail').then((m) => m.LocationDetailComponent) },
      { path: 'availability', canActivate: [requirePermissionsActivate('BOOKING_CREATE')], loadComponent: () => import('./features/booking/availability').then((m) => m.AvailabilityComponent) },
      { path: 'bookings/new', canActivate: [requirePermissionsActivate('BOOKING_CREATE')], loadComponent: () => import('./features/booking/booking-new').then((m) => m.BookingNewComponent) },
      { path: 'my-bookings', canActivate: [requirePermissionsActivate('BOOKING_READ')], loadComponent: () => import('./features/bookings/my-bookings').then((m) => m.MyBookingsComponent) },
      // /bookings used to be the sidebar target for "My Bookings", but no such
      // route existed and the URL fell through to the catch-all home page.
      { path: 'bookings', redirectTo: 'my-bookings' },
      { path: 'bookings/:id', canActivate: [requirePermissionsActivate('BOOKING_READ')], loadComponent: () => import('./features/bookings/booking-detail').then((m) => m.BookingDetailComponent) },
      { path: 'family', canActivate: [requirePermissionsActivate('FAMILY_CREATE')], loadComponent: () => import('./features/family/family-list').then((m) => m.FamilyListComponent) },
      { path: 'membership', canActivate: [requirePermissionsActivate('MEMBERSHIP_READ')], loadComponent: () => import('./features/membership/membership').then((m) => m.MembershipComponent) },
      { path: 'finance', canActivate: [requirePermissionsActivate('PAYMENT_READ')], loadComponent: () => import('./features/finance/finance-dashboard').then((m) => m.FinanceDashboardComponent) },
      { path: 'operations', canActivate: [requirePermissionsActivate('STAFF_ASSIGNMENT_READ')], loadComponent: () => import('./features/operations/operations-dashboard').then((m) => m.OperationsDashboardComponent) },
      { path: 'notifications', canActivate: [requirePermissionsActivate('NOTIFICATION_READ')], loadComponent: () => import('./features/notifications/notifications-dashboard').then((m) => m.NotificationsDashboardComponent) },
      { path: 'analytics', canActivate: [requirePermissionsActivate('REPORT_READ')], loadComponent: () => import('./features/analytics/analytics-dashboard').then((m) => m.AnalyticsDashboardComponent) },
      { path: 'operating-hours', canActivate: [requirePermissionsActivate('OPERATING_HOURS_READ')], loadComponent: () => import('./features/operating-hours/operating-hours').then((m) => m.OperatingHoursComponent) },
      { path: 'resource-groups', canActivate: [requirePermissionsActivate('RESOURCE_GROUP_READ')], loadComponent: () => import('./features/resource-groups/resource-groups').then((m) => m.ResourceGroupsComponent) },
      { path: 'security', canActivate: [requirePermissionsActivate('AUDIT_READ')], loadComponent: () => import('./features/security/security').then((m) => m.SecurityComponent) },
      // The cafe, farm, shop and fit URLs are public websites now. Their
      // management screens stay behind the member shell under /manage/*.
      {
        path: 'manage',
        children: [
          { path: 'cafe', canActivate: [requirePermissionsActivate('CAFE_MENU_READ')], loadComponent: () => import('./features/cafe/cafe-dashboard').then((m) => m.CafeDashboardComponent) },
          { path: 'farm', canActivate: [requirePermissionsActivate('FARM_ZONE_READ')], loadComponent: () => import('./features/farm/farm-dashboard').then((m) => m.FarmDashboardComponent) },
          { path: 'shop', canActivate: [requirePermissionsActivate('SHOP_PRODUCT_READ')], loadComponent: () => import('./features/shop/shop-dashboard').then((m) => m.ShopDashboardComponent) },
          { path: 'fit', canActivate: [requirePermissionsActivate('FIT_READ')], loadComponent: () => import('./features/fit/fit-dashboard').then((m) => m.FitDashboardComponent) },
        ],
      },
    ],
  },
  { path: '**', redirectTo: '' },
];
