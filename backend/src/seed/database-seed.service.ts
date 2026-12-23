import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcryptjs';
import { Role } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { RolesService } from '../roles/roles.service';
import { PermissionsService } from '../permissions/permissions.service';
import { SchedulingService } from '../scheduling/scheduling.service';

function addMonths(date: Date, months: number): Date {
  const result = new Date(date);
  result.setMonth(result.getMonth() + months);
  return result;
}

function dateToString(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

const REQUIRED_ROLES = [
  'SUPERADMIN',
  'ADMIN',
  'LOCATION_ADMIN',
  'TRAINER',
  'CARETAKER',
  'STAFF',
  'CUSTOMER',
  'FAMILY_LEADER',
  'USER',
];

const REQUIRED_PERMISSIONS = [
  { code: 'USER_READ', name: 'Read users', description: 'View user records' },
  { code: 'USER_CREATE', name: 'Create users', description: 'Create new user records' },
  { code: 'USER_UPDATE', name: 'Update users', description: 'Modify user records' },
  { code: 'USER_DEACTIVATE', name: 'Deactivate users', description: 'Deactivate user accounts' },
  { code: 'ROLE_READ', name: 'Read roles', description: 'View role definitions' },
  { code: 'ROLE_CREATE', name: 'Create roles', description: 'Create new roles' },
  { code: 'ROLE_UPDATE', name: 'Update roles', description: 'Modify role definitions' },
  { code: 'ROLE_ASSIGN', name: 'Assign role permissions', description: 'Assign permissions to roles' },
  { code: 'LOCATION_READ', name: 'Read locations', description: 'View locations' },
  { code: 'LOCATION_CREATE', name: 'Create locations', description: 'Create locations' },
  { code: 'LOCATION_UPDATE', name: 'Update locations', description: 'Modify locations' },
  { code: 'FACILITY_READ', name: 'Read facilities', description: 'View facilities' },
  { code: 'FACILITY_CREATE', name: 'Create facilities', description: 'Create facilities' },
  { code: 'FACILITY_UPDATE', name: 'Update facilities', description: 'Modify facilities' },
  { code: 'RESOURCE_READ', name: 'Read resources', description: 'View resources' },
  { code: 'RESOURCE_CREATE', name: 'Create resources', description: 'Create resources' },
  { code: 'RESOURCE_UPDATE', name: 'Update resources', description: 'Modify resources' },
  { code: 'OPERATING_HOURS_READ', name: 'Read operating hours', description: 'View operating hours' },
  { code: 'OPERATING_HOURS_CREATE', name: 'Create operating hours', description: 'Create operating hours' },
  { code: 'OPERATING_HOURS_UPDATE', name: 'Update operating hours', description: 'Modify operating hours' },
  { code: 'RESOURCE_GROUP_READ', name: 'Read resource groups', description: 'View resource groups' },
  { code: 'RESOURCE_GROUP_CREATE', name: 'Create resource groups', description: 'Create resource groups' },
  { code: 'RESOURCE_GROUP_UPDATE', name: 'Update resource groups', description: 'Modify resource groups' },
  { code: 'MEMBERSHIP_READ', name: 'Read memberships', description: 'View memberships' },
  { code: 'MEMBERSHIP_CREATE', name: 'Create memberships', description: 'Create memberships' },
  { code: 'MEMBERSHIP_UPDATE', name: 'Update memberships', description: 'Modify memberships' },
  { code: 'MEMBERSHIP_ASSIGN', name: 'Assign memberships', description: 'Assign memberships to users/families' },
  { code: 'FIT_READ', name: 'Read fit data', description: 'View fit programs and sessions' },
  { code: 'FIT_CREATE', name: 'Create fit data', description: 'Create fit programs and sessions' },
  { code: 'FIT_UPDATE', name: 'Update fit data', description: 'Modify fit programs and sessions' },
  { code: 'FIT_ATTENDANCE', name: 'Mark fit attendance', description: 'Check in attendees to workout sessions' },
  { code: 'CAFE_TABLE_READ', name: 'Read cafe tables', description: 'View cafe tables' },
  { code: 'CAFE_TABLE_CREATE', name: 'Create cafe tables', description: 'Create cafe tables' },
  { code: 'CAFE_TABLE_UPDATE', name: 'Update cafe tables', description: 'Modify cafe tables' },
  { code: 'CAFE_MENU_READ', name: 'Read cafe menu', description: 'View cafe menu items' },
  { code: 'CAFE_MENU_CREATE', name: 'Create cafe menu', description: 'Create cafe menu items' },
  { code: 'CAFE_MENU_UPDATE', name: 'Update cafe menu', description: 'Modify cafe menu items' },
  { code: 'CAFE_ORDER_READ', name: 'Read cafe orders', description: 'View cafe orders' },
  { code: 'CAFE_ORDER_CREATE', name: 'Create cafe orders', description: 'Create cafe orders' },
  { code: 'CAFE_ORDER_UPDATE', name: 'Update cafe orders', description: 'Modify cafe orders' },
  { code: 'FARM_ZONE_READ', name: 'Read farm zones', description: 'View farm zones' },
  { code: 'FARM_ZONE_CREATE', name: 'Create farm zones', description: 'Create farm zones' },
  { code: 'FARM_ZONE_UPDATE', name: 'Update farm zones', description: 'Modify farm zones' },
  { code: 'FARM_EXPERIENCE_READ', name: 'Read farm experiences', description: 'View farm experiences' },
  { code: 'FARM_EXPERIENCE_CREATE', name: 'Create farm experiences', description: 'Create farm experiences' },
  { code: 'FARM_EXPERIENCE_UPDATE', name: 'Update farm experiences', description: 'Modify farm experiences' },
  { code: 'FARM_TRAINING_READ', name: 'Read farm training', description: 'View farm training programs' },
  { code: 'FARM_TRAINING_CREATE', name: 'Create farm training', description: 'Create farm training sessions' },
  { code: 'FARM_TRAINING_UPDATE', name: 'Update farm training', description: 'Modify farm training sessions' },
  { code: 'FARM_VISIT_READ', name: 'Read farm visits', description: 'View farm visits' },
  { code: 'FARM_VISIT_CREATE', name: 'Create farm visits', description: 'Create farm visits' },
  { code: 'FARM_VISIT_UPDATE', name: 'Update farm visits', description: 'Modify farm visits' },
  { code: 'FARM_ATTENDANCE', name: 'Mark farm attendance', description: 'Check in attendees to farm training sessions' },
  { code: 'STAFF_ASSIGNMENT_READ', name: 'Read staff assignments', description: 'View staff assignments' },
  { code: 'STAFF_ASSIGNMENT_CREATE', name: 'Create staff assignments', description: 'Create staff assignments' },
  { code: 'STAFF_ASSIGNMENT_UPDATE', name: 'Update staff assignments', description: 'Modify staff assignments' },
  { code: 'STAFF_ASSIGNMENT_DELETE', name: 'Delete staff assignments', description: 'Delete staff assignments' },
  { code: 'INCIDENT_READ', name: 'Read incidents', description: 'View incidents' },
  { code: 'INCIDENT_CREATE', name: 'Create incidents', description: 'Create incidents' },
  { code: 'INCIDENT_UPDATE', name: 'Update incidents', description: 'Modify incidents' },
  { code: 'INCIDENT_RESOLVE', name: 'Resolve incidents', description: 'Resolve incidents' },
  { code: 'INCIDENT_DELETE', name: 'Delete incidents', description: 'Delete incidents' },
  { code: 'SHOP_CATEGORY_READ', name: 'Read shop categories', description: 'View shop product categories' },
  { code: 'SHOP_CATEGORY_CREATE', name: 'Create shop categories', description: 'Create shop product categories' },
  { code: 'SHOP_CATEGORY_UPDATE', name: 'Update shop categories', description: 'Modify shop product categories' },
  { code: 'SHOP_PRODUCT_READ', name: 'Read shop products', description: 'View shop products' },
  { code: 'SHOP_PRODUCT_CREATE', name: 'Create shop products', description: 'Create shop products' },
  { code: 'SHOP_PRODUCT_UPDATE', name: 'Update shop products', description: 'Modify shop products' },
  { code: 'SHOP_INVENTORY_READ', name: 'Read shop inventory', description: 'View shop inventory' },
  { code: 'SHOP_INVENTORY_CREATE', name: 'Create shop inventory', description: 'Create shop inventory records' },
  { code: 'SHOP_STOCK_READ', name: 'Read shop stock movements', description: 'View shop stock movements' },
  { code: 'SHOP_STOCK_CREATE', name: 'Create shop stock movements', description: 'Record shop stock movements' },
  { code: 'SHOP_SUPPLIER_READ', name: 'Read shop suppliers', description: 'View shop suppliers' },
  { code: 'SHOP_SUPPLIER_CREATE', name: 'Create shop suppliers', description: 'Create shop suppliers' },
  { code: 'SHOP_SUPPLIER_UPDATE', name: 'Update shop suppliers', description: 'Modify shop suppliers' },
  { code: 'SHOP_PURCHASE_READ', name: 'Read shop purchase orders', description: 'View shop purchase orders' },
  { code: 'SHOP_PURCHASE_CREATE', name: 'Create shop purchase orders', description: 'Create shop purchase orders' },
  { code: 'SHOP_SALE_READ', name: 'Read shop sales orders', description: 'View shop sales orders' },
  { code: 'SHOP_SALE_CREATE', name: 'Create shop sales orders', description: 'Create shop sales orders' },
  { code: 'SHOP_SALE_UPDATE', name: 'Update shop sales orders', description: 'Modify shop sales orders' },
  { code: 'SHOP_RETURN_READ', name: 'Read shop returns', description: 'View shop product returns' },
  { code: 'SHOP_RETURN_CREATE', name: 'Create shop returns', description: 'Create shop product returns' },
  { code: 'BOOKING_READ', name: 'Read bookings', description: 'View bookings' },
  { code: 'BOOKING_CREATE', name: 'Create bookings', description: 'Create bookings' },
  { code: 'BOOKING_CONFIRM', name: 'Confirm bookings', description: 'Confirm bookings' },
  { code: 'BOOKING_APPROVE', name: 'Approve bookings', description: 'Approve bookings' },
  { code: 'BOOKING_CANCEL', name: 'Cancel bookings', description: 'Cancel bookings' },
  { code: 'BOOKING_RESCHEDULE', name: 'Reschedule bookings', description: 'Reschedule bookings' },
  { code: 'HOLD_CREATE', name: 'Create holds', description: 'Create reservation holds' },
  { code: 'HOLD_CONFIRM', name: 'Confirm holds', description: 'Confirm reservation holds' },
  { code: 'HOLD_RELEASE', name: 'Release holds', description: 'Release reservation holds' },
  { code: 'HOLD_MANAGE', name: 'Manage holds', description: 'Manage all holds' },
  { code: 'PAYMENT_READ', name: 'Read payments', description: 'View payments' },
  { code: 'PAYMENT_CREATE', name: 'Create payments', description: 'Record payments' },
  { code: 'PAYMENT_VERIFY', name: 'Verify payments', description: 'Verify payments (staff)' },
  { code: 'PAYMENT_REFUND', name: 'Refund payments', description: 'Process refunds' },
  { code: 'RECEIPT_READ', name: 'Read receipts', description: 'View receipts' },
  { code: 'RECEIPT_GENERATE', name: 'Generate receipts', description: 'Generate receipts' },
  { code: 'CHECK_IN', name: 'Check in', description: 'Check in participants' },
  { code: 'ATTENDANCE_READ', name: 'Read attendance', description: 'View attendance' },
  { code: 'ATTENDANCE_UPDATE', name: 'Update attendance', description: 'Modify attendance' },
  { code: 'SCHEDULE_READ', name: 'Read schedules', description: 'View schedules' },
  { code: 'SCHEDULE_CREATE', name: 'Create schedules', description: 'Create schedules' },
  { code: 'SCHEDULE_UPDATE', name: 'Update schedules', description: 'Modify schedules' },
  { code: 'SCHEDULE_GENERATE', name: 'Generate slot schedules', description: 'Generate slot schedules' },
  { code: 'MAINTENANCE_READ', name: 'Read maintenance', description: 'View maintenance records' },
  { code: 'MAINTENANCE_CREATE', name: 'Create maintenance', description: 'Create maintenance records' },
  { code: 'MAINTENANCE_UPDATE', name: 'Update maintenance', description: 'Modify maintenance records' },
  { code: 'NOTIFICATION_READ', name: 'Read notifications', description: 'View notifications' },
  { code: 'NOTIFICATION_MANAGE', name: 'Manage notifications', description: 'Manage notifications' },
  { code: 'NOTIFICATION_PREFERENCE_READ', name: 'Read notification preferences', description: 'View notification preferences' },
  { code: 'NOTIFICATION_PREFERENCE_UPDATE', name: 'Update notification preferences', description: 'Modify notification preferences' },
  { code: 'NOTIFICATION_DELIVERY_READ', name: 'Read notification deliveries', description: 'View notification delivery records' },
  { code: 'OUTBOX_READ', name: 'Read outbox events', description: 'View outbox events' },
  { code: 'ADMIN_READ', name: 'Read admin data', description: 'View admin dashboard data' },
  { code: 'ADMIN_CONFIGURE', name: 'Configure admin settings', description: 'Configure system admin settings' },
  { code: 'HEALTH_READ', name: 'Read health status', description: 'View system health status' },
  { code: 'JOBS_READ', name: 'Read background jobs', description: 'View background job status' },
  { code: 'REPORT_READ', name: 'Read reports', description: 'View reports' },
  { code: 'REPORT_EXPORT', name: 'Export reports', description: 'Export reports' },
  { code: 'AUDIT_READ', name: 'Read audit logs', description: 'View audit logs' },
  { code: 'SYSTEM_CONFIGURE', name: 'Configure system', description: 'Configure system settings' },
];

const ROLE_PERMISSIONS: Record<string, string[]> = {
  SUPERADMIN: REQUIRED_PERMISSIONS.map((p) => p.code),
  ADMIN: REQUIRED_PERMISSIONS.map((p) => p.code),
  LOCATION_ADMIN: [
    'LOCATION_READ', 'LOCATION_UPDATE',
    'FACILITY_READ', 'FACILITY_UPDATE',
    'RESOURCE_READ', 'RESOURCE_UPDATE',
    'OPERATING_HOURS_READ', 'OPERATING_HOURS_CREATE', 'OPERATING_HOURS_UPDATE',
    'RESOURCE_GROUP_READ', 'RESOURCE_GROUP_CREATE', 'RESOURCE_GROUP_UPDATE',
    'MEMBERSHIP_READ', 'MEMBERSHIP_CREATE', 'MEMBERSHIP_UPDATE', 'MEMBERSHIP_ASSIGN',
    'FIT_READ', 'FIT_CREATE', 'FIT_UPDATE', 'FIT_ATTENDANCE',
    'CAFE_TABLE_READ', 'CAFE_TABLE_CREATE', 'CAFE_TABLE_UPDATE',
    'CAFE_MENU_READ', 'CAFE_MENU_CREATE', 'CAFE_MENU_UPDATE',
    'CAFE_ORDER_READ', 'CAFE_ORDER_CREATE', 'CAFE_ORDER_UPDATE',
    'FARM_ZONE_READ', 'FARM_ZONE_CREATE', 'FARM_ZONE_UPDATE',
    'FARM_EXPERIENCE_READ', 'FARM_EXPERIENCE_CREATE', 'FARM_EXPERIENCE_UPDATE',
    'FARM_TRAINING_READ', 'FARM_TRAINING_CREATE', 'FARM_TRAINING_UPDATE',
    'FARM_VISIT_READ', 'FARM_VISIT_CREATE', 'FARM_VISIT_UPDATE', 'FARM_ATTENDANCE',
    'SHOP_CATEGORY_READ', 'SHOP_CATEGORY_CREATE', 'SHOP_CATEGORY_UPDATE',
    'SHOP_PRODUCT_READ', 'SHOP_PRODUCT_CREATE', 'SHOP_PRODUCT_UPDATE',
    'SHOP_INVENTORY_READ', 'SHOP_INVENTORY_CREATE',
    'SHOP_STOCK_READ', 'SHOP_STOCK_CREATE',
    'SHOP_SUPPLIER_READ', 'SHOP_SUPPLIER_CREATE', 'SHOP_SUPPLIER_UPDATE',
    'SHOP_PURCHASE_READ', 'SHOP_PURCHASE_CREATE',
    'SHOP_SALE_READ', 'SHOP_SALE_CREATE', 'SHOP_SALE_UPDATE',
    'SHOP_RETURN_READ', 'SHOP_RETURN_CREATE',
    'STAFF_ASSIGNMENT_READ', 'STAFF_ASSIGNMENT_CREATE', 'STAFF_ASSIGNMENT_UPDATE',
    'INCIDENT_READ', 'INCIDENT_CREATE', 'INCIDENT_UPDATE', 'INCIDENT_RESOLVE',
    'BOOKING_READ', 'BOOKING_CREATE', 'BOOKING_CONFIRM', 'BOOKING_CANCEL', 'BOOKING_RESCHEDULE',
    'HOLD_CREATE', 'HOLD_CONFIRM', 'HOLD_RELEASE', 'HOLD_MANAGE',
    'PAYMENT_READ', 'PAYMENT_VERIFY', 'PAYMENT_REFUND',
    'CHECK_IN', 'ATTENDANCE_READ', 'ATTENDANCE_UPDATE',
    'SCHEDULE_READ', 'SCHEDULE_CREATE', 'SCHEDULE_UPDATE', 'SCHEDULE_GENERATE',
    'MAINTENANCE_READ', 'MAINTENANCE_CREATE', 'MAINTENANCE_UPDATE',
    'NOTIFICATION_READ', 'NOTIFICATION_MANAGE', 'NOTIFICATION_PREFERENCE_READ', 'NOTIFICATION_PREFERENCE_UPDATE',
    'NOTIFICATION_DELIVERY_READ', 'OUTBOX_READ',
    'REPORT_READ',
    'AUDIT_READ',
    'ADMIN_READ', 'ADMIN_CONFIGURE', 'HEALTH_READ', 'JOBS_READ',
  ],
  TRAINER: [
    'BOOKING_READ', 'BOOKING_CREATE',
    'CHECK_IN', 'ATTENDANCE_READ', 'ATTENDANCE_UPDATE',
    'RESOURCE_READ',
    'FIT_READ', 'FIT_ATTENDANCE',
    'REPORT_READ',
  ],
  CARETAKER: [
    'BOOKING_READ',
    'CHECK_IN', 'ATTENDANCE_READ',
    'RESOURCE_READ',
  ],
  STAFF: [
    'BOOKING_READ', 'BOOKING_CREATE',
    'CHECK_IN', 'ATTENDANCE_READ', 'ATTENDANCE_UPDATE',
    'PAYMENT_READ', 'PAYMENT_CREATE',
    'RESOURCE_READ',
    'REPORT_READ',
  ],
  CUSTOMER: [
    'BOOKING_READ', 'BOOKING_CREATE',
    'HOLD_CREATE', 'HOLD_CONFIRM', 'HOLD_RELEASE',
    'PAYMENT_CREATE',
    'RECEIPT_READ',
  ],
  FAMILY_LEADER: [
    'BOOKING_READ', 'BOOKING_CREATE',
    'HOLD_CREATE', 'HOLD_CONFIRM', 'HOLD_RELEASE',
    'PAYMENT_CREATE',
    'RECEIPT_READ',
  ],
  // USER is the role assigned to every self-registered account, so it needs
  // the same member-facing permissions as CUSTOMER.
  USER: [
    'BOOKING_READ', 'BOOKING_CREATE',
    'HOLD_CREATE', 'HOLD_CONFIRM', 'HOLD_RELEASE',
    'PAYMENT_CREATE',
    'RECEIPT_READ',
  ],
};

/** Default password for the seeded test accounts. Overridable via SEED_TEST_PASSWORD. */
const DEFAULT_TEST_PASSWORD = 'NuxTest123!';

interface TestUser {
  role: Role;
  name: string;
  email: string;
}

/** One account per role, so every permission tier can be exercised in the UI. */
const TEST_USERS: TestUser[] = [
  { role: 'SUPERADMIN', name: 'Super Admin', email: 'superadmin@nux.test' },
  { role: 'ADMIN', name: 'Platform Admin', email: 'admin@nux.test' },
  { role: 'LOCATION_ADMIN', name: 'Location Admin', email: 'location-admin@nux.test' },
  { role: 'TRAINER', name: 'Club Trainer', email: 'trainer@nux.test' },
  { role: 'CARETAKER', name: 'Caretaker', email: 'caretaker@nux.test' },
  { role: 'STAFF', name: 'Front Desk Staff', email: 'staff@nux.test' },
  { role: 'CUSTOMER', name: 'Test Customer', email: 'customer@nux.test' },
  { role: 'FAMILY_LEADER', name: 'Family Leader', email: 'family-leader@nux.test' },
  { role: 'USER', name: 'Standard User', email: 'user@nux.test' },
];

const TEST_LOCATIONS = [
  {
    code: 'KOCHI',
    name: 'NuxWell Kochi Marine Drive',
    address: 'Marine Drive, Ernakulam',
    city: 'Kochi',
    state: 'Kerala',
    postalCode: '682031',
    phone: '+91 484 400 1000',
    email: 'kochi@nux.test',
  },
  {
    code: 'BANGALORE',
    name: 'NuxWell Bangalore Indiranagar',
    address: '100 Feet Road, Indiranagar',
    city: 'Bengaluru',
    state: 'Karnataka',
    postalCode: '560038',
    phone: '+91 80 400 2000',
    email: 'bangalore@nux.test',
  },
  {
    code: 'MALAPPURAM',
    name: 'NuxWell Malappuram Kerala',
    address: 'Malappuram, Kaloor',
    city: 'Malappuram',
    state: 'Kerala',
    postalCode: '673001',
    phone: '+91 482 400 5000',
    email: 'malappuram@nux.test',
  },
];

const TEST_FACILITIES = [
  { code: 'KOCHI-GYM', name: 'Kochi Strength Studio', category: 'fit', locationCode: 'KOCHI', maxCapacity: 40 },
  { code: 'KOCHI-CAFE', name: 'Kochi Brew Bar', category: 'cafe', locationCode: 'KOCHI', maxCapacity: 30 },
  { code: 'KOCHI-FARM', name: 'Kochi Urban Farm', category: 'farm', locationCode: 'KOCHI', maxCapacity: 25 },
  { code: 'KOCHI-SHOP', name: 'Kochi Market Store', category: 'shop', locationCode: 'KOCHI', maxCapacity: 50 },
  { code: 'BLR-GYM', name: 'Bengaluru Power Lab', category: 'fit', locationCode: 'BANGALORE', maxCapacity: 35 },
  { code: 'BLR-CAFE', name: 'Bengaluru Cafe', category: 'cafe', locationCode: 'BANGALORE', maxCapacity: 25 },
  { code: 'MALAPPURAM-GYM', name: 'Malappuram Strength Studio', category: 'fit', locationCode: 'MALAPPURAM', maxCapacity: 35 },
  { code: 'MALAPPURAM-CAFE', name: 'Malappuram Brew Bar', category: 'cafe', locationCode: 'MALAPPURAM', maxCapacity: 25 },
  { code: 'MALAPPURAM-FARM', name: 'Malappuram Urban Farm', category: 'farm', locationCode: 'MALAPPURAM', maxCapacity: 20 },
  { code: 'MALAPPURAM-SHOP', name: 'Malappuram Market Store', category: 'shop', locationCode: 'MALAPPURAM', maxCapacity: 40 },
];

interface TestScheduleTemplate {
  code: string;
  name: string;
  locationCode: string;
  operatingDays: number[];
  openTime: string;
  closeTime: string;
  slotDurationMinutes: number;
  bufferDurationMinutes: number;
  maxBookingsPerSlot: number;
}

const scheduleTemplate = (
  code: string,
  name: string,
  locationCode: string,
): TestScheduleTemplate => ({
  code,
  name,
  locationCode,
  operatingDays: [1, 2, 3, 4, 5],
  openTime: '06:00',
  closeTime: '22:00',
  slotDurationMinutes: 120,
  bufferDurationMinutes: 0,
  maxBookingsPerSlot: 10,
});

/** One template per seeded location; slots are generated from these. */
const TEST_SCHEDULE_TEMPLATES: TestScheduleTemplate[] = [
  scheduleTemplate('KOCHI-SCHEDULE', 'NuxWell Kochi schedule', 'KOCHI'),
  scheduleTemplate('BANGALORE-SCHEDULE', 'NuxWell Bangalore schedule', 'BANGALORE'),
  scheduleTemplate('MALAPPURAM-SCHEDULE', 'NuxWell Malappuram schedule', 'MALAPPURAM'),
];

@Injectable()
export class DatabaseSeedService implements OnModuleInit {
  private readonly logger = new Logger(DatabaseSeedService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly rolesService: RolesService,
    private readonly permissionsService: PermissionsService,
    private readonly schedulingService: SchedulingService,
    private readonly config: ConfigService,
  ) {}

  /**
   * The seed used to be dead code — nothing ever called it, so the RBAC
   * tables stayed empty and every permission-guarded endpoint answered 403.
   * It now runs on boot and is safe to re-run.
   */
  async onModuleInit(): Promise<void> {
    try {
      const result = await this.seed();
      if (result.roles.length > 0) {
        this.logger.log(`Seeded roles: ${result.roles.join(', ')}`);
      }
      this.logger.log(
        `RBAC seed complete — ${result.permissions} permissions across ${REQUIRED_ROLES.length} roles`,
      );
    } catch (error) {
      this.logger.error(`RBAC seed failed: ${(error as Error).message}`);
      return;
    }

    if (this.config.get<string>('NODE_ENV') === 'production') {
      return;
    }

    try {
      const users = await this.seedTestUsers();
      const locations = await this.seedTestLocations();
      const schedules = await this.seedScheduleTemplates();
      this.logger.log(
        `Seed data ready — ${users} test account(s), ${locations} test location(s), ` +
          `${schedules} schedule template(s). ` +
          `Slots for the next 2 months were generated from the templates. ` +
          `Password for all seeded accounts: ${this.testPassword()}`,
      );
    } catch (error) {
      this.logger.error(`Test data seed failed: ${(error as Error).message}`);
    }
  }

  async seed(): Promise<{ roles: string[]; permissions: number }> {
    for (const perm of REQUIRED_PERMISSIONS) {
      const existing = await this.permissionsService.findByCode(perm.code);
      if (!existing) {
        await this.permissionsService.create(perm);
      }
    }

    const created: string[] = [];
    for (const roleName of REQUIRED_ROLES) {
      let existing: any = null;
      try {
        existing = await this.rolesService.findOne(roleName);
      } catch {
        existing = null;
      }
      if (!existing) {
        const perms = ROLE_PERMISSIONS[roleName] ?? [];
        const permissionRecords = await this.prisma.permission.findMany({
          where: { code: { in: perms } },
          select: { id: true },
        });
        await this.rolesService.create({
          name: roleName,
          permissionIds: permissionRecords.map((p) => p.id),
        });
        created.push(roleName);
      }
    }

    return { roles: created, permissions: REQUIRED_PERMISSIONS.length };
  }

  private testPassword(): string {
    return this.config.get<string>('SEED_TEST_PASSWORD') || DEFAULT_TEST_PASSWORD;
  }

  /** Creates one account per role. Existing accounts are left untouched. */
  private async seedTestUsers(): Promise<number> {
    const passwordHash = await bcrypt.hash(this.testPassword(), 10);
    let created = 0;

    for (const user of TEST_USERS) {
      const existing = await this.prisma.user.findUnique({
        where: { email: user.email },
      });
      if (existing) continue;

      await this.prisma.user.create({
        data: {
          name: user.name,
          email: user.email,
          passwordHash,
          role: user.role,
          isActive: true,
        },
      });
      created += 1;
    }

    return created;
  }

  /** Creates the club locations and facilities the feature modules hang off. */
  private async seedTestLocations(): Promise<number> {
    let created = 0;

    for (const location of TEST_LOCATIONS) {
      const existing = await this.prisma.location.findUnique({
        where: { code: location.code },
      });
      if (!existing) {
        await this.prisma.location.create({ data: location });
        created += 1;
      }
    }

    for (const facility of TEST_FACILITIES) {
      const existing = await this.prisma.facility.findUnique({
        where: { code: facility.code },
      });
      if (existing) continue;

      const location = await this.prisma.location.findUnique({
        where: { code: facility.locationCode },
      });
      if (!location) continue;

      await this.prisma.facility.create({
        data: {
          code: facility.code,
          name: facility.name,
          category: facility.category,
          locationId: location.id,
          maxCapacity: facility.maxCapacity,
          isActive: true,
        },
      });
    }

    return created;
  }

  /**
   * Creates one schedule template per seeded location and generates every
   * slot for the next 2 months via the scheduling service. Re-running is
   * safe: existing templates/slots are left untouched.
   */
  private async seedScheduleTemplates(): Promise<number> {
    const created: string[] = [];

    for (const tpl of TEST_SCHEDULE_TEMPLATES) {
      const existing = await this.prisma.scheduleTemplate.findUnique({
        where: { code: tpl.code },
      });
      if (existing) continue;

      const location = await this.prisma.location.findUnique({
        where: { code: tpl.locationCode },
      });
      if (!location) continue;

      await this.prisma.scheduleTemplate.create({
        data: {
          code: tpl.code,
          name: tpl.name,
          locationId: location.id,
          operatingDays: tpl.operatingDays,
          openTime: tpl.openTime,
          closeTime: tpl.closeTime,
          slotDurationMinutes: tpl.slotDurationMinutes,
          bufferDurationMinutes: tpl.bufferDurationMinutes,
          maxBookingsPerSlot: tpl.maxBookingsPerSlot,
          effectiveFrom: new Date(),
          isActive: true,
        },
      });
      created.push(tpl.code);
    }

    // Generate all slots for the next 2 months from the templates.
    for (const tpl of TEST_SCHEDULE_TEMPLATES) {
      const template = await this.prisma.scheduleTemplate.findUnique({
        where: { code: tpl.code },
      });
      if (!template) continue;

      const existingSlots = await this.prisma.slot.count({
        where: { templateId: template.id },
      });
      if (existingSlots > 0) continue;

      const startDate = dateToString(new Date());
      const endDate = dateToString(addMonths(new Date(), 2));
      await this.schedulingService.generateSlots({
        templateId: template.id,
        startDate,
        endDate,
      });
    }

    return created.length;
  }
}
