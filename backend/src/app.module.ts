import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { PrismaModule } from './prisma/prisma.module';
import { HealthModule } from './health/health.module';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { AuditModule } from './audit/audit.module';
import { validateEnvironment } from './config/env.validation';
import { PermissionsGuard } from './common/guards/permissions.guard';
import { LocationScopeGuard } from './common/guards/location-scope.guard';
import { RolesModule } from './roles/roles.module';
import { PermissionsModule } from './permissions/permissions.module';
import { SeedModule } from './seed/seed.module';
import { LocationsModule } from './locations/locations.module';
import { FacilitiesModule } from './facilities/facilities.module';
import { ResourcesModule } from './resources/resources.module';
import { OperatingHoursModule } from './operating-hours/operating-hours.module';
import { ResourceGroupsModule } from './resource-groups/resource-groups.module';
import { FamiliesModule } from './families/families.module';
import { BookingCatalogModule } from './booking-catalog/booking-catalog.module';
import { SchedulingModule } from './scheduling/scheduling.module';
import { AvailabilityModule } from './availability/availability.module';
import { BookingsModule } from './bookings/bookings.module';
import { ReservationHoldsModule } from './reservation-holds/reservation-holds.module';
import { CapacityModule } from './booking-engine/capacity/capacity.module';
import { HoldExpiryScheduler } from './booking-engine/scheduler/hold-expiry.scheduler';
import { PaymentsModule } from './payments/payments.module';
import { CheckInModule } from './check-in/check-in.module';
import { HolidaysModule } from './holidays/holidays.module';
import { MaintenanceModule } from './maintenance/maintenance.module';
import { NotificationsModule } from './notifications/notifications.module';
import { MembershipsModule } from './memberships/memberships.module';
import { FitModule } from './fit/fit.module';
import { CafeModule } from './cafe/cafe.module';
import { FarmModule } from './farm/farm.module';
import { ShopModule } from './shop/shop.module';
import { StaffModule } from './staff/staff.module';
import { AnalyticsModule } from './analytics/analytics.module';
import { AdminModule } from './admin/admin.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env'],
      validate: validateEnvironment,
    }),
    PrismaModule,
    HealthModule,
    AuthModule,
    UsersModule,
    AuditModule,
    RolesModule,
    PermissionsModule,
    SeedModule,
    LocationsModule,
    FacilitiesModule,
    ResourcesModule,
    OperatingHoursModule,
    ResourceGroupsModule,
    FamiliesModule,
    BookingCatalogModule,
    SchedulingModule,
    AvailabilityModule,
    BookingsModule,
    ReservationHoldsModule,
    CapacityModule,
    PaymentsModule,
    CheckInModule,
    HolidaysModule,
    MaintenanceModule,
    NotificationsModule,
    MembershipsModule,
    FitModule,
    CafeModule,
    FarmModule,
    ShopModule,
    StaffModule,
    AnalyticsModule,
    AdminModule,
  ],
  controllers: [AppController],
  providers: [PermissionsGuard, LocationScopeGuard, HoldExpiryScheduler],
})
export class AppModule {}
