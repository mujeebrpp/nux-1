import { Routes } from '@angular/router';
import { HomeComponent } from './home/home';
import { LoginComponent } from './features/auth/login/login';
import { RegisterComponent } from './features/auth/register/register';
import { canMatchAuth } from './core/guards/auth.guard';
import { ShellComponent } from './core/layout/shell/shell.component';
import { UnauthorizedComponent } from './features/common/unauthorized';
import { AdminLayoutComponent } from './features/admin/layout/admin-layout';
import { AdminDashboardComponent } from './features/admin/admin-dashboard';
import { SecurityDashboardComponent } from './features/admin/security-dashboard';
import { AuditLogsComponent } from './features/admin/audit-logs';
import { SystemConfigComponent } from './features/admin/system-config';
import { HealthReadinessComponent } from './features/admin/health-readiness';
import { BackgroundJobsComponent } from './features/admin/background-jobs';

export const routes: Routes = [
  { path: '', component: HomeComponent },
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },
  { path: 'unauthorized', component: UnauthorizedComponent },
  {
    path: '',
    component: ShellComponent,
    canMatch: [canMatchAuth],
    children: [
      { path: 'dashboard', loadComponent: () => import('./features/dashboard/dashboard').then((m) => m.DashboardComponent) },
      { path: 'locations', loadComponent: () => import('./features/locations/location-list').then((m) => m.LocationListComponent) },
      { path: 'locations/:id', loadComponent: () => import('./features/locations/location-detail').then((m) => m.LocationDetailComponent) },
      { path: 'availability', loadComponent: () => import('./features/booking/availability').then((m) => m.AvailabilityComponent) },
      { path: 'bookings/new', loadComponent: () => import('./features/booking/booking-new').then((m) => m.BookingNewComponent) },
      { path: 'my-bookings', loadComponent: () => import('./features/bookings/my-bookings').then((m) => m.MyBookingsComponent) },
      { path: 'bookings/:id', loadComponent: () => import('./features/bookings/booking-detail').then((m) => m.BookingDetailComponent) },
      { path: 'profile', loadComponent: () => import('./features/profile/profile').then((m) => m.ProfileComponent) },
      { path: 'family', loadComponent: () => import('./features/family/family-list').then((m) => m.FamilyListComponent) },
      { path: 'membership', loadComponent: () => import('./features/membership/membership').then((m) => m.MembershipComponent) },
      { path: 'finance', loadComponent: () => import('./features/finance/finance-dashboard').then((m) => m.FinanceDashboardComponent) },
      { path: 'fit', loadComponent: () => import('./features/fit/fit-dashboard').then((m) => m.FitDashboardComponent) },
      { path: 'cafe', loadComponent: () => import('./features/cafe/cafe-dashboard').then((m) => m.CafeDashboardComponent) },
      { path: 'farm', loadComponent: () => import('./features/farm/farm-dashboard').then((m) => m.FarmDashboardComponent) },
      { path: 'shop', loadComponent: () => import('./features/shop/shop-dashboard').then((m) => m.ShopDashboardComponent) },
      { path: 'operations', loadComponent: () => import('./features/operations/operations-dashboard').then((m) => m.OperationsDashboardComponent) },
      { path: 'notifications', loadComponent: () => import('./features/notifications/notifications-dashboard').then((m) => m.NotificationsDashboardComponent) },
      { path: 'analytics', loadComponent: () => import('./features/analytics/analytics-dashboard').then((m) => m.AnalyticsDashboardComponent) },
      { path: 'admin', component: AdminLayoutComponent, children: [
        { path: '', component: AdminDashboardComponent },
        { path: 'security', component: SecurityDashboardComponent },
        { path: 'audit', component: AuditLogsComponent },
        { path: 'config', component: SystemConfigComponent },
        { path: 'health', component: HealthReadinessComponent },
        { path: 'jobs', component: BackgroundJobsComponent },
      ]},
      { path: 'operating-hours', loadComponent: () => import('./features/operating-hours/operating-hours').then((m) => m.OperatingHoursComponent) },
      { path: 'resource-groups', loadComponent: () => import('./features/resource-groups/resource-groups').then((m) => m.ResourceGroupsComponent) },
      { path: 'admin', loadComponent: () => import('./features/admin/admin').then((m) => m.AdminComponent) },
      { path: 'security', loadComponent: () => import('./features/security/security').then((m) => m.SecurityComponent) },
    ],
  },
  { path: '**', redirectTo: '' },
];
