import { Routes } from '@angular/router';
import { HomeComponent } from './home/home';
import { LoginComponent } from './features/auth/login/login';
import { RegisterComponent } from './features/auth/register/register';
import { DashboardComponent } from './features/dashboard/dashboard';
import { LocationListComponent } from './features/locations/location-list';
import { LocationDetailComponent } from './features/locations/location-detail';
import { AvailabilityComponent } from './features/booking/availability';
import { BookingNewComponent } from './features/booking/booking-new';
import { MyBookingsComponent } from './features/bookings/my-bookings';
import { BookingDetailComponent } from './features/bookings/booking-detail';
import { ProfileComponent } from './features/profile/profile';
import { canMatchAuth } from './core/guards/auth.guard';

export const routes: Routes = [
  { path: '', component: HomeComponent },
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },
  { path: 'dashboard', component: DashboardComponent, canMatch: [canMatchAuth] },
  { path: 'locations', component: LocationListComponent, canMatch: [canMatchAuth] },
  { path: 'locations/:id', component: LocationDetailComponent, canMatch: [canMatchAuth] },
  { path: 'availability', component: AvailabilityComponent, canMatch: [canMatchAuth] },
  { path: 'bookings/new', component: BookingNewComponent, canMatch: [canMatchAuth] },
  { path: 'my-bookings', component: MyBookingsComponent, canMatch: [canMatchAuth] },
  { path: 'bookings/:id', component: BookingDetailComponent, canMatch: [canMatchAuth] },
  { path: 'profile', component: ProfileComponent, canMatch: [canMatchAuth] },
  { path: '**', redirectTo: '' },
];
