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
  { code: 'ROLE_DELETE', name: 'Delete roles', description: 'Delete roles' },
  { code: 'PERMISSION_READ', name: 'Read permissions', description: 'View the permission catalogue' },
  { code: 'PERMISSION_CREATE', name: 'Create permissions', description: 'Create permissions' },
  { code: 'PERMISSION_UPDATE', name: 'Update permissions', description: 'Modify permissions' },
  { code: 'PERMISSION_DELETE', name: 'Delete permissions', description: 'Delete permissions' },
  { code: 'LOCATION_READ', name: 'Read locations', description: 'View locations' },
  { code: 'LOCATION_CREATE', name: 'Create locations', description: 'Create locations' },
  { code: 'LOCATION_UPDATE', name: 'Update locations', description: 'Modify locations' },
  { code: 'LOCATION_DELETE', name: 'Delete locations', description: 'Delete locations' },
  { code: 'FACILITY_READ', name: 'Read facilities', description: 'View facilities' },
  { code: 'FACILITY_CREATE', name: 'Create facilities', description: 'Create facilities' },
  { code: 'FACILITY_UPDATE', name: 'Update facilities', description: 'Modify facilities' },
  { code: 'FACILITY_DELETE', name: 'Delete facilities', description: 'Delete facilities' },
  { code: 'RESOURCE_READ', name: 'Read resources', description: 'View resources' },
  { code: 'RESOURCE_CREATE', name: 'Create resources', description: 'Create resources' },
  { code: 'RESOURCE_UPDATE', name: 'Update resources', description: 'Modify resources' },
  { code: 'RESOURCE_DELETE', name: 'Delete resources', description: 'Delete resources' },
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
  { code: 'FAMILY_CREATE', name: 'Create families', description: 'Create a family group' },
  { code: 'FAMILY_UPDATE', name: 'Update families', description: 'Modify family groups and members' },
  { code: 'FAMILY_DELETE', name: 'Delete families', description: 'Delete family groups' },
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
  { code: 'BOOKING_COMPLETE', name: 'Complete bookings', description: 'Mark a booking as completed' },
  { code: 'CATEGORY_CREATE', name: 'Create booking categories', description: 'Create booking categories' },
  { code: 'CATEGORY_UPDATE', name: 'Update booking categories', description: 'Modify booking categories' },
  { code: 'CATEGORY_DELETE', name: 'Delete booking categories', description: 'Delete booking categories' },
  { code: 'PACKAGE_CREATE', name: 'Create booking packages', description: 'Create booking packages' },
  { code: 'PACKAGE_UPDATE', name: 'Update booking packages', description: 'Modify booking packages' },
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
  { code: 'QR_GENERATE', name: 'Generate booking QR', description: 'Generate the check-in QR code for a booking' },
  { code: 'ATTENDANCE_READ', name: 'Read attendance', description: 'View attendance' },
  { code: 'ATTENDANCE_UPDATE', name: 'Update attendance', description: 'Modify attendance' },
  { code: 'SCHEDULE_READ', name: 'Read schedules', description: 'View schedules' },
  { code: 'SCHEDULE_CREATE', name: 'Create schedules', description: 'Create schedules' },
  { code: 'SCHEDULE_UPDATE', name: 'Update schedules', description: 'Modify schedules' },
  { code: 'SCHEDULE_GENERATE', name: 'Generate slot schedules', description: 'Generate slot schedules' },
  { code: 'SCHEDULE_DELETE', name: 'Delete schedules', description: 'Delete schedule templates' },
  { code: 'HOLIDAY_CREATE', name: 'Create holidays', description: 'Create holiday closures' },
  { code: 'HOLIDAY_UPDATE', name: 'Update holidays', description: 'Modify holiday closures' },
  { code: 'HOLIDAY_DELETE', name: 'Delete holidays', description: 'Delete holiday closures' },
  { code: 'MAINTENANCE_READ', name: 'Read maintenance', description: 'View maintenance records' },
  { code: 'MAINTENANCE_CREATE', name: 'Create maintenance', description: 'Create maintenance records' },
  { code: 'MAINTENANCE_UPDATE', name: 'Update maintenance', description: 'Modify maintenance records' },
  { code: 'MAINTENANCE_DELETE', name: 'Delete maintenance', description: 'Delete maintenance records' },
  { code: 'NOTIFICATION_READ', name: 'Read notifications', description: 'View notifications' },
  { code: 'NOTIFICATION_CREATE', name: 'Create notifications', description: 'Create notifications' },
  { code: 'NOTIFICATION_UPDATE', name: 'Update notifications', description: 'Modify notifications' },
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
    'FACILITY_READ', 'FACILITY_UPDATE', 'FACILITY_CREATE', 'FACILITY_DELETE',
    'RESOURCE_READ', 'RESOURCE_UPDATE', 'RESOURCE_CREATE', 'RESOURCE_DELETE',
    'OPERATING_HOURS_READ', 'OPERATING_HOURS_CREATE', 'OPERATING_HOURS_UPDATE',
    'HOLIDAY_CREATE', 'HOLIDAY_UPDATE', 'HOLIDAY_DELETE',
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
    'STAFF_ASSIGNMENT_READ', 'STAFF_ASSIGNMENT_CREATE', 'STAFF_ASSIGNMENT_UPDATE', 'STAFF_ASSIGNMENT_DELETE',
    'INCIDENT_READ', 'INCIDENT_CREATE', 'INCIDENT_UPDATE', 'INCIDENT_RESOLVE', 'INCIDENT_DELETE',
    'BOOKING_READ', 'BOOKING_CREATE', 'BOOKING_CONFIRM', 'BOOKING_CANCEL', 'BOOKING_RESCHEDULE', 'BOOKING_COMPLETE',
    'CATEGORY_CREATE', 'CATEGORY_UPDATE', 'CATEGORY_DELETE',
    'PACKAGE_CREATE', 'PACKAGE_UPDATE',
    'HOLD_CREATE', 'HOLD_CONFIRM', 'HOLD_RELEASE', 'HOLD_MANAGE',
    'PAYMENT_READ', 'PAYMENT_VERIFY', 'PAYMENT_REFUND',
    'CHECK_IN', 'QR_GENERATE', 'ATTENDANCE_READ', 'ATTENDANCE_UPDATE',
    'SCHEDULE_READ', 'SCHEDULE_CREATE', 'SCHEDULE_UPDATE', 'SCHEDULE_GENERATE', 'SCHEDULE_DELETE',
    'MAINTENANCE_READ', 'MAINTENANCE_CREATE', 'MAINTENANCE_UPDATE', 'MAINTENANCE_DELETE',
    'NOTIFICATION_READ', 'NOTIFICATION_MANAGE', 'NOTIFICATION_CREATE', 'NOTIFICATION_UPDATE',
    'NOTIFICATION_PREFERENCE_READ', 'NOTIFICATION_PREFERENCE_UPDATE',
    'NOTIFICATION_DELIVERY_READ', 'OUTBOX_READ',
    'REPORT_READ',
    'AUDIT_READ',
    'ADMIN_READ', 'ADMIN_CONFIGURE', 'HEALTH_READ', 'JOBS_READ',
  ],
  TRAINER: [
    'BOOKING_READ', 'BOOKING_CREATE', 'BOOKING_COMPLETE',
    'CHECK_IN', 'QR_GENERATE', 'ATTENDANCE_READ', 'ATTENDANCE_UPDATE',
    'RESOURCE_READ',
    'LOCATION_READ',
    'FIT_READ', 'FIT_ATTENDANCE',
    'REPORT_READ',
  ],
  CARETAKER: [
    'BOOKING_READ', 'BOOKING_COMPLETE',
    'CHECK_IN', 'QR_GENERATE', 'ATTENDANCE_READ',
    'RESOURCE_READ',
    'LOCATION_READ',
  ],
  STAFF: [
    'BOOKING_READ', 'BOOKING_CREATE', 'BOOKING_CONFIRM', 'BOOKING_COMPLETE',
    'CHECK_IN', 'QR_GENERATE', 'ATTENDANCE_READ', 'ATTENDANCE_UPDATE',
    'PAYMENT_READ', 'PAYMENT_CREATE',
    'RESOURCE_READ',
    'LOCATION_READ',
    'REPORT_READ',
  ],
  CUSTOMER: [
    'BOOKING_READ', 'BOOKING_CREATE',
    'HOLD_CREATE', 'HOLD_CONFIRM', 'HOLD_RELEASE',
    'PAYMENT_CREATE',
    'RECEIPT_READ',
    'LOCATION_READ',
    'FAMILY_CREATE', 'FAMILY_UPDATE',
  ],
  FAMILY_LEADER: [
    'BOOKING_READ', 'BOOKING_CREATE',
    'HOLD_CREATE', 'HOLD_CONFIRM', 'HOLD_RELEASE',
    'PAYMENT_CREATE',
    'RECEIPT_READ',
    'LOCATION_READ',
    'FAMILY_CREATE', 'FAMILY_UPDATE',
  ],
  // USER is the role assigned to every self-registered account, so it needs
  // the same member-facing permissions as CUSTOMER.
  USER: [
    'BOOKING_READ', 'BOOKING_CREATE',
    'HOLD_CREATE', 'HOLD_CONFIRM', 'HOLD_RELEASE',
    'PAYMENT_CREATE',
    'RECEIPT_READ',
    'LOCATION_READ',
    'FAMILY_CREATE', 'FAMILY_UPDATE',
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

interface TestBookingPackage {
  code: string;
  name: string;
  description: string;
  price: number;
}

interface TestBookingCategory {
  code: string;
  name: string;
  description: string;
  maxParticipants: number | null;
  packages: TestBookingPackage[];
}

/**
 * The booking catalogue the member-facing booking form reads. Without it the
 * "New Booking" screen has no categories to choose from, the Create Booking
 * button stays disabled and no member can ever place a booking.
 */
const TEST_BOOKING_CATEGORIES: TestBookingCategory[] = [
  {
    code: 'FIT-CLASS',
    name: 'Fitness Class',
    description: 'Group fitness classes led by a club trainer',
    maxParticipants: 20,
    packages: [
      { code: 'FIT-CLASS-SINGLE', name: 'Fitness Class - Single Session', description: 'One group fitness session', price: 500 },
      { code: 'FIT-CLASS-MONTHLY', name: 'Fitness Class - Monthly Pass', description: 'Unlimited group fitness sessions for one month', price: 3000 },
    ],
  },
  {
    code: 'SWIM-LANE',
    name: 'Swimming Lane',
    description: 'Lane booking at the swimming pool',
    maxParticipants: 8,
    packages: [
      { code: 'SWIM-LANE-SINGLE', name: 'Swimming Lane - Single Session', description: 'One swimming lane slot', price: 800 },
    ],
  },
  {
    code: 'YOGA-STUDIO',
    name: 'Yoga Studio',
    description: 'Yoga and pilates studio session',
    maxParticipants: 15,
    packages: [
      { code: 'YOGA-STUDIO-SINGLE', name: 'Yoga Studio - Single Session', description: 'One yoga studio session', price: 600 },
    ],
  },
  {
    code: 'FARM-VISIT',
    name: 'Farm Visit',
    description: 'Guided visit to the urban farm',
    maxParticipants: 25,
    packages: [
      { code: 'FARM-VISIT-SINGLE', name: 'Farm Visit - Single Entry', description: 'One guided farm visit', price: 400 },
    ],
  },
];

/** Membership plans shown on the membership page. */
const TEST_MEMBERSHIP_PLANS = [
  { code: 'PLAN-BASIC', name: 'Basic Membership', description: 'Club access and member rates', price: 1500, durationMonths: 1, benefits: { discount: 5, priorityBooking: false } },
  { code: 'PLAN-PLUS', name: 'Plus Membership', description: 'Club access, guest passes and priority booking', price: 3500, durationMonths: 3, benefits: { discount: 10, priorityBooking: true } },
  { code: 'PLAN-FAMILY', name: 'Family Membership', description: 'Covers up to six family members', price: 6000, durationMonths: 6, benefits: { discount: 15, priorityBooking: true, guestPasses: 4 } },
];

/** Resources that belong to the seeded facilities. */
const TEST_RESOURCES = [
  { code: 'KOCHI-GYM-FLOOR', name: 'Kochi Strength Floor', category: 'GYM_OPEN', facilityCode: 'KOCHI-GYM', capacity: 30 },
  { code: 'KOCHI-GYM-STUDIO', name: 'Kochi Training Studio', category: 'TRAINING_SPACE', facilityCode: 'KOCHI-GYM', capacity: 20 },
  { code: 'KOCHI-YOGA-STUDIO', name: 'Kochi Yoga Studio', category: 'YOGA_SPACE', facilityCode: 'KOCHI-GYM', capacity: 15 },
  { code: 'KOCHI-CAFE-TABLE-01', name: 'Kochi Brew Bar Table 1', category: 'CAFE_TABLE', facilityCode: 'KOCHI-CAFE', capacity: 6 },
  { code: 'KOCHI-FARM-GINGER', name: 'Kochi Ginger Bed', category: 'FARM_GINGER', facilityCode: 'KOCHI-FARM', capacity: 20 },
  { code: 'KOCHI-FARM-LEAFY', name: 'Kochi Leafy Greens Bed', category: 'FARM_LEAFY_VEGETABLE', facilityCode: 'KOCHI-FARM', capacity: 25 },
];

/** Groups used to book resources together. */
const TEST_RESOURCE_GROUPS = [
  { code: 'KOCHI-GYM-GROUP', name: 'Kochi Strength Studio Group', locationCode: 'KOCHI', memberCodes: ['KOCHI-GYM-FLOOR', 'KOCHI-GYM-STUDIO'] },
  { code: 'KOCHI-FARM-GROUP', name: 'Kochi Farm Group', locationCode: 'KOCHI', memberCodes: ['KOCHI-FARM-GINGER', 'KOCHI-FARM-LEAFY'] },
];

/** Cafe tables and menu shown on the cafe dashboard. */
const TEST_CAFE_TABLES = [
  { code: 'KOCHI-CAFE-T1', name: 'Kochi Brew Bar Table 1', locationCode: 'KOCHI', seats: 4 },
  { code: 'KOCHI-CAFE-T2', name: 'Kochi Brew Bar Table 2', locationCode: 'KOCHI', seats: 6 },
  { code: 'KOCHI-CAFE-T3', name: 'Kochi Brew Bar Terrace', locationCode: 'KOCHI', seats: 8 },
];

const TEST_MENU_CATEGORIES = [
  { code: 'KOCHI-MENU-COFFEE', name: 'Coffee & Beverages', locationCode: 'KOCHI', items: [
    { code: 'KOCHI-ITEM-LATTE', name: 'Flat White', price: 220 },
    { code: 'KOCHI-ITEM-COLD-BREW', name: 'Cold Brew', price: 250 },
  ]},
  { code: 'KOCHI-MENU-SNACKS', name: 'Snacks', locationCode: 'KOCHI', items: [
    { code: 'KOCHI-ITEM-SANDWICH', name: 'Club Sandwich', price: 320 },
    { code: 'KOCHI-ITEM-SALAD', name: 'Garden Salad', price: 280 },
  ]},
];

/** Shop catalogue shown on the shop dashboard. */
const TEST_PRODUCT_CATEGORIES = [
  { code: 'KOCHI-PROD-CAT-BEVERAGES', name: 'Beverages', locationCode: 'KOCHI' },
  { code: 'KOCHI-PROD-CAT-GEAR', name: 'Club Gear', locationCode: 'KOCHI' },
];

const TEST_PRODUCTS = [
  { sku: 'KOCHI-BEV-001', name: 'NuxWell Energy Drink', categoryCode: 'KOCHI-PROD-CAT-BEVERAGES', locationCode: 'KOCHI', price: 120, costPrice: 80, stock: 60, minStock: 10 },
  { sku: 'KOCHI-BEV-002', name: 'NuxWell Sparkling Water', categoryCode: 'KOCHI-PROD-CAT-BEVERAGES', locationCode: 'KOCHI', price: 60, costPrice: 35, stock: 120, minStock: 24 },
  { sku: 'KOCHI-GEAR-001', name: 'NuxWell Training Towel', categoryCode: 'KOCHI-PROD-CAT-GEAR', locationCode: 'KOCHI', price: 450, costPrice: 220, stock: 18, minStock: 5 },
  { sku: 'KOCHI-GEAR-002', name: 'NuxWell Water Bottle 1L', categoryCode: 'KOCHI-PROD-CAT-GEAR', locationCode: 'KOCHI', price: 399, costPrice: 190, stock: 40, minStock: 8 },
];

const TEST_SUPPLIERS = [
  { code: 'KOCHI-SUP-001', name: 'Malabar Beverages Pvt Ltd', locationCode: 'KOCHI', contactPerson: 'Anitha Menon', phone: '+91 484 555 0101', email: 'orders@malabarbeverages.test' },
  { code: 'KOCHI-SUP-002', name: 'Kerala Club Gear Traders', locationCode: 'KOCHI', contactPerson: 'Rahul Nair', phone: '+91 484 555 0202', email: 'sales@clubgear.test' },
];

/** Farm zones, experiences and training programmes. */
const TEST_FARM_ZONES = [
  { code: 'KOCHI-FARM-ZONE-GINGER', name: 'Kochi Ginger Zone', locationCode: 'KOCHI', category: 'ginger', capacity: 30 },
  { code: 'KOCHI-FARM-ZONE-LEAFY', name: 'Kochi Leafy Greens Zone', locationCode: 'KOCHI', category: 'leafy_vegetable', capacity: 40 },
];

const TEST_FARM_EXPERIENCES = [
  { code: 'KOCHI-FARM-EXP-HARVEST', name: 'Harvest & Spice Walk', locationCode: 'KOCHI', zoneCode: 'KOCHI-FARM-ZONE-GINGER', durationMin: 60, maxParticipants: 20, price: 400 },
  { code: 'KOCHI-FARM-EXP-HYDROPONICS', name: 'Hydroponics Starter Tour', locationCode: 'KOCHI', zoneCode: 'KOCHI-FARM-ZONE-LEAFY', durationMin: 45, maxParticipants: 15, price: 350 },
];

const TEST_FARM_TRAINING_PROGRAMS = [
  { code: 'KOCHI-FARM-TP-ORGANIC', name: 'Organic Farming Basics', locationCode: 'KOCHI', category: 'organic_farming', durationMin: 120, maxParticipants: 15, price: 900 },
];

/** Staff assignments drive the operations dashboard. */
const TEST_STAFF_ASSIGNMENTS = [
  { email: 'trainer@nux.test', locationCode: 'KOCHI', role: 'TRAINER', isPrimary: true },
  { email: 'caretaker@nux.test', locationCode: 'KOCHI', role: 'CARETAKER', isPrimary: true },
  { email: 'staff@nux.test', locationCode: 'KOCHI', role: 'STAFF', isPrimary: true },
  { email: 'staff@nux.test', locationCode: 'MALAPPURAM', role: 'STAFF', isPrimary: false },
];

/** Incidents drive the operations and security dashboards. */
const TEST_INCIDENTS = [
  { code: 'INC-0001', title: 'Pool lane filtration alarm', description: 'Filtration alarm on lane 3 during morning slot', locationCode: 'KOCHI', facilityCode: 'KOCHI-GYM', severity: 'HIGH', status: 'INVESTIGATING' },
  { code: 'INC-0002', title: 'Cafe blender breakdown', description: 'Main blender in the brew bar is not working', locationCode: 'KOCHI', facilityCode: 'KOCHI-CAFE', severity: 'MEDIUM', status: 'OPEN' },
  { code: 'INC-0003', title: 'Farm irrigation leak', description: 'Drip line leak near the ginger zone', locationCode: 'KOCHI', facilityCode: 'KOCHI-FARM', severity: 'LOW', status: 'RESOLVED' },
];

/** System settings shown on the admin configuration page. */
const TEST_SYSTEM_SETTINGS = [
  { key: 'booking.advance_window_days', value: '90', description: 'How far ahead a booking may be made', category: 'booking' },
  { key: 'booking.hold_minutes', value: '15', description: 'Minutes a reservation hold is kept', category: 'booking' },
  { key: 'payment.currency', value: 'INR', description: 'Default currency for payments and receipts', category: 'payment' },
  { key: 'notification.check_in_reminder_minutes', value: '30', description: 'Reminder sent before a slot starts', category: 'notification' },
  { key: 'security.password_min_length', value: '8', description: 'Minimum password length for local accounts', category: 'security' },
];

/** Operating hours per location, Monday to Friday. */
const TEST_OPERATING_HOURS = {
  KOCHI: [
    { dayOfWeek: 1, openTime: '06:00', closeTime: '22:00' },
    { dayOfWeek: 2, openTime: '06:00', closeTime: '22:00' },
    { dayOfWeek: 3, openTime: '06:00', closeTime: '22:00' },
    { dayOfWeek: 4, openTime: '06:00', closeTime: '22:00' },
    { dayOfWeek: 5, openTime: '06:00', closeTime: '22:00' },
    { dayOfWeek: 6, openTime: '08:00', closeTime: '20:00' },
    { dayOfWeek: 0, openTime: '08:00', closeTime: '18:00' },
  ],
};

/** Families: one per member-facing role, led by the matching account. */
const TEST_FAMILIES = [
  { code: 'FAM-CUSTOMER', leaderEmail: 'customer@nux.test', locationCode: 'KOCHI', memberEmails: ['family-leader@nux.test', 'user@nux.test'] },
  { code: 'FAM-FAMILY-LEADER', leaderEmail: 'family-leader@nux.test', locationCode: 'KOCHI', memberEmails: ['customer@nux.test'] },
];

/** Notifications shown on the notifications dashboard. */
const TEST_NOTIFICATIONS = [
  { type: 'BOOKING_CONFIRMED', channel: 'EMAIL', recipient: 'customer@nux.test', subject: 'Your booking is confirmed', content: 'Your fitness class booking at NuxWell Kochi is confirmed.', status: 'SENT' },
  { type: 'MEMBERSHIP_EXPIRING', channel: 'EMAIL', recipient: 'family-leader@nux.test', subject: 'Your membership expires soon', content: 'Renew your membership before it expires to keep club access.', status: 'PENDING' },
  { type: 'MAINTENANCE_CLOSURE', channel: 'IN_APP', recipient: 'staff@nux.test', subject: 'Pool lane 3 closed for maintenance', content: 'Lane 3 is closed today from 10:00 to 12:00.', status: 'SENT' },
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
      const catalog = await this.seedBookingCatalog();
      const reference = await this.seedReferenceData();
      this.logger.log(
        `Seed data ready — ${users} test account(s), ${locations} test location(s), ` +
          `${schedules} schedule template(s), ${catalog} booking catalogue row(s), ` +
          `${reference} reference row(s). ` +
          `Slots for the next 2 months were generated from the templates. ` +
          `Password for all seeded accounts: ${this.testPassword()}`,
      );
    } catch (error) {
      this.logger.error(`Test data seed failed: ${(error as Error).message}`);
    }
  }

  async seed(): Promise<{ roles: string[]; permissions: number }> {
    // A duplicated code would silently shrink the catalogue, so drop repeats
    // and report them instead of creating the same permission twice.
    const seen = new Set<string>();
    const catalogue = REQUIRED_PERMISSIONS.filter((perm) => {
      if (seen.has(perm.code)) {
        this.logger.warn(`Duplicate permission code in seed: ${perm.code}`);
        return false;
      }
      seen.add(perm.code);
      return true;
    });

    for (const perm of catalogue) {
      const existing = await this.permissionsService.findByCode(perm.code);
      if (!existing) {
        await this.permissionsService.create(perm);
      }
    }

    const created: string[] = [];
    for (const roleName of REQUIRED_ROLES) {
      const perms = ROLE_PERMISSIONS[roleName] ?? [];
      const permissionRecords = await this.prisma.permission.findMany({
        where: { code: { in: perms } },
        select: { id: true, code: true },
      });

      let existing: any = null;
      try {
        existing = await this.rolesService.findOne(roleName);
      } catch {
        existing = null;
      }
      if (!existing) {
        await this.rolesService.create({
          name: roleName,
          permissionIds: permissionRecords.map((p) => p.id),
        });
        created.push(roleName);
        continue;
      }

      // The role already exists: grant any permission it is missing so that
      // changes to ROLE_PERMISSIONS reach accounts seeded by an earlier run.
      const granted = new Set(
        (existing.permissions ?? []).map((p: any) => p.permissionCode),
      );
      const missing = permissionRecords.filter((p) => !granted.has(p.code));
      if (missing.length > 0) {
        await this.prisma.rolePermission.createMany({
          data: missing.map((p) => ({ role: roleName, permissionId: p.id })),
          skipDuplicates: true,
        });
      }
    }

    return { roles: created, permissions: catalogue.length };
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

  /**
   * Creates the booking catalogue (categories, packages, prices and rules).
   * Without it the member booking form has nothing to offer and the Create
   * Booking button can never be activated.
   */
  private async seedBookingCatalog(): Promise<number> {
    let created = 0;

    for (const category of TEST_BOOKING_CATEGORIES) {
      let record = await this.prisma.bookingCategory.findUnique({
        where: { code: category.code },
      });
      if (!record) {
        record = await this.prisma.bookingCategory.create({
          data: {
            code: category.code,
            name: category.name,
            description: category.description,
            maxParticipants: category.maxParticipants,
            isActive: true,
          },
        });
        created += 1;
      }

      const existingRule = await this.prisma.bookingRule.findFirst({
        where: { categoryId: record.id },
      });
      if (!existingRule) {
        await this.prisma.bookingRule.create({
          data: {
            categoryId: record.id,
            advanceBookingDays: 0,
            maxAdvanceDays: 90,
            cancellationAllowed: true,
            rescheduleAllowed: true,
            requiresPayment: false,
            requiresApproval: false,
          },
        });
        created += 1;
      }

      for (const pkg of category.packages) {
        const existingPackage = await this.prisma.bookingPackage.findUnique({
          where: { code: pkg.code },
        });
        const packageRecord =
          existingPackage ??
          (await this.prisma.bookingPackage.create({
            data: {
              code: pkg.code,
              name: pkg.name,
              description: pkg.description,
              categoryId: record.id,
              currency: 'INR',
              isActive: true,
            },
          }));
        if (!existingPackage) created += 1;

        const existingPrice = await this.prisma.bookingPrice.findFirst({
          where: { packageId: packageRecord.id },
        });
        if (!existingPrice) {
          await this.prisma.bookingPrice.create({
            data: {
              packageId: packageRecord.id,
              price: pkg.price,
              currency: 'INR',
              effectiveFrom: new Date(),
              isActive: true,
            },
          });
          created += 1;
        }
      }
    }

    return created;
  }

  /**
   * Creates the reference data the feature dashboards read: memberships,
   * resources, trainers, cafe tables and menu, shop products, farm zones,
   * staff assignments, incidents, notifications and system settings.
   * Re-running is safe: rows that already exist are left untouched.
   */
  private async seedReferenceData(): Promise<number> {
    let created = 0;

    const locationByCode = async (code: string) =>
      this.prisma.location.findUnique({ where: { code } });
    const userByEmail = async (email: string) =>
      this.prisma.user.findUnique({ where: { email } });

    // ---- Membership plans and assignments -------------------------------
    for (const plan of TEST_MEMBERSHIP_PLANS) {
      const existing = await this.prisma.membershipPlan.findUnique({
        where: { code: plan.code },
      });
      if (!existing) {
        await this.prisma.membershipPlan.create({
          data: {
            code: plan.code,
            name: plan.name,
            description: plan.description,
            price: plan.price,
            currency: 'INR',
            durationMonths: plan.durationMonths,
            benefits: plan.benefits,
            isActive: true,
          },
        });
        created += 1;
      }
    }

    const basicPlan = await this.prisma.membershipPlan.findUnique({
      where: { code: 'PLAN-BASIC' },
    });
    if (basicPlan) {
      for (const email of ['customer@nux.test', 'family-leader@nux.test', 'user@nux.test']) {
        const user = await userByEmail(email);
        if (!user) continue;
        const existing = await this.prisma.membership.findFirst({
          where: { userId: user.id, planId: basicPlan.id },
        });
        if (existing) continue;
        await this.prisma.membership.create({
          data: {
            planId: basicPlan.id,
            userId: user.id,
            startDate: new Date(),
            endDate: addMonths(new Date(), basicPlan.durationMonths),
            isActive: true,
          },
        });
        created += 1;
      }
    }

    // ---- Resources and resource groups ----------------------------------
    const resourceIds = new Map<string, string>();
    for (const resource of TEST_RESOURCES) {
      const existing = await this.prisma.resource.findUnique({
        where: { code: resource.code },
      });
      if (existing) {
        resourceIds.set(resource.code, existing.id);
        continue;
      }
      const facility = await this.prisma.facility.findUnique({
        where: { code: resource.facilityCode },
      });
      if (!facility) continue;
      const record = await this.prisma.resource.create({
        data: {
          code: resource.code,
          name: resource.name,
          category: resource.category as any,
          facilityId: facility.id,
          capacity: resource.capacity,
          quantity: 1,
          isActive: true,
          underMaintenance: false,
        },
      });
      resourceIds.set(resource.code, record.id);
      created += 1;
    }

    for (const group of TEST_RESOURCE_GROUPS) {
      const existing = await this.prisma.resourceGroup.findUnique({
        where: { code: group.code },
      });
      if (existing) continue;
      const location = await locationByCode(group.locationCode);
      if (!location) continue;
      await this.prisma.resourceGroup.create({
        data: { code: group.code, name: group.name, locationId: location.id },
      });
      created += 1;
    }

    // ---- Trainers, fitness programmes and sessions -----------------------
    const kochi = await locationByCode('KOCHI');
    if (kochi) {
      const trainerUser = await userByEmail('trainer@nux.test');
      let trainer = await this.prisma.trainer.findFirst({
        where: { locationId: kochi.id },
      });
      if (!trainer) {
        trainer = await this.prisma.trainer.create({
          data: {
            code: 'KOCHI-TRAINER-001',
            name: trainerUser?.name ?? 'NuxWell Kochi Trainer',
            email: 'trainer@nux.test',
            specializations: ['strength', 'yoga'],
            certifications: 'ACE Certified Personal Trainer',
            locationId: kochi.id,
            userId: trainerUser?.id ?? null,
            isActive: true,
          },
        });
        created += 1;
      }

      const programs = [
        { code: 'KOCHI-FP-STRENGTH', name: 'Strength Foundations', category: 'strength', level: 'beginner', durationMin: 60, maxParticipants: 20, price: 500 },
        { code: 'KOCHI-FP-YOGA', name: 'Morning Yoga Flow', category: 'yoga', level: 'beginner', durationMin: 45, maxParticipants: 15, price: 400 },
      ];
      for (const program of programs) {
        const existing = await this.prisma.fitnessProgram.findUnique({
          where: { code: program.code },
        });
        if (existing) continue;
        await this.prisma.fitnessProgram.create({
          data: {
            code: program.code,
            name: program.name,
            description: `${program.name} led by the club trainer`,
            trainerId: trainer.id,
            locationId: kochi.id,
            category: program.category,
            level: program.level,
            durationMin: program.durationMin,
            maxParticipants: program.maxParticipants,
            pricePerSession: program.price,
            currency: 'INR',
            isActive: true,
          },
        });
        created += 1;
      }

      const sessionProgram = await this.prisma.fitnessProgram.findUnique({
        where: { code: 'KOCHI-FP-STRENGTH' },
      });
      if (sessionProgram) {
        const sessionStart = new Date();
        sessionStart.setDate(sessionStart.getDate() + 1);
        sessionStart.setHours(7, 0, 0, 0);
        const sessionEnd = new Date(sessionStart.getTime() + 60 * 60 * 1000);
        const existingSession = await this.prisma.workoutSession.findFirst({
          where: { programId: sessionProgram.id, startTime: sessionStart },
        });
        if (!existingSession) {
          await this.prisma.workoutSession.create({
            data: {
              code: 'KOCHI-WS-STRENGTH-001',
              programId: sessionProgram.id,
              trainerId: trainer.id,
              locationId: kochi.id,
              startTime: sessionStart,
              endTime: sessionEnd,
              capacity: 20,
              status: 'SCHEDULED',
              currency: 'INR',
            },
          });
          created += 1;
        }
      }
    }

    // ---- Cafe tables, menu categories and menu items ---------------------
    for (const table of TEST_CAFE_TABLES) {
      const existing = await this.prisma.cafeTable.findUnique({
        where: { code: table.code },
      });
      if (existing) continue;
      const location = await locationByCode(table.locationCode);
      if (!location) continue;
      await this.prisma.cafeTable.create({
        data: {
          code: table.code,
          name: table.name,
          locationId: location.id,
          seats: table.seats,
          isActive: true,
        },
      });
      created += 1;
    }

    for (const category of TEST_MENU_CATEGORIES) {
      let record = await this.prisma.menuCategory.findUnique({
        where: { code: category.code },
      });
      const location = await locationByCode(category.locationCode);
      if (!location) continue;
      if (!record) {
        record = await this.prisma.menuCategory.create({
          data: {
            code: category.code,
            name: category.name,
            locationId: location.id,
            isActive: true,
          },
        });
        created += 1;
      }
      for (const item of category.items) {
        const existing = await this.prisma.menuItem.findUnique({
          where: { code: item.code },
        });
        if (existing) continue;
        await this.prisma.menuItem.create({
          data: {
            code: item.code,
            name: item.name,
            categoryId: record.id,
            locationId: location.id,
            price: item.price,
            currency: 'INR',
            isActive: true,
            isAvailable: true,
          },
        });
        created += 1;
      }
    }

    // ---- Shop catalogue -------------------------------------------------
    for (const category of TEST_PRODUCT_CATEGORIES) {
      const existing = await this.prisma.productCategory.findUnique({
        where: { code: category.code },
      });
      if (existing) continue;
      const location = await locationByCode(category.locationCode);
      if (!location) continue;
      await this.prisma.productCategory.create({
        data: {
          code: category.code,
          name: category.name,
          locationId: location.id,
          isActive: true,
        },
      });
      created += 1;
    }

    for (const product of TEST_PRODUCTS) {
      const existing = await this.prisma.product.findUnique({
        where: { sku: product.sku },
      });
      if (existing) continue;
      const category = await this.prisma.productCategory.findUnique({
        where: { code: product.categoryCode },
      });
      const location = await locationByCode(product.locationCode);
      if (!category || !location) continue;
      const record = await this.prisma.product.create({
        data: {
          sku: product.sku,
          name: product.name,
          categoryId: category.id,
          locationId: location.id,
          price: product.price,
          costPrice: product.costPrice,
          currency: 'INR',
          stockQuantity: product.stock,
          minStockLevel: product.minStock,
          isActive: true,
          isAvailable: true,
        },
      });
      created += 1;

      const inventory = await this.prisma.inventory.findFirst({
        where: { productId: record.id },
      });
      if (!inventory) {
        await this.prisma.inventory.create({
          data: {
            productId: record.id,
            locationId: location.id,
            quantity: product.stock,
            reservedQty: 0,
            lastCounted: new Date(),
          },
        });
        created += 1;
      }
    }

    for (const supplier of TEST_SUPPLIERS) {
      const existing = await this.prisma.supplier.findUnique({
        where: { code: supplier.code },
      });
      if (existing) continue;
      const location = await locationByCode(supplier.locationCode);
      if (!location) continue;
      await this.prisma.supplier.create({
        data: {
          code: supplier.code,
          name: supplier.name,
          contactPerson: supplier.contactPerson,
          phone: supplier.phone,
          email: supplier.email,
          locationId: location.id,
          isActive: true,
        },
      });
      created += 1;
    }

    // ---- Farm zones, experiences and training --------------------------
    const zoneIds = new Map<string, string>();
    for (const zone of TEST_FARM_ZONES) {
      const existing = await this.prisma.farmZone.findUnique({
        where: { code: zone.code },
      });
      if (existing) {
        zoneIds.set(zone.code, existing.id);
        continue;
      }
      const location = await locationByCode(zone.locationCode);
      if (!location) continue;
      const record = await this.prisma.farmZone.create({
        data: {
          code: zone.code,
          name: zone.name,
          locationId: location.id,
          category: zone.category,
          capacity: zone.capacity,
          isActive: true,
        },
      });
      zoneIds.set(zone.code, record.id);
      created += 1;
    }

    for (const experience of TEST_FARM_EXPERIENCES) {
      const existing = await this.prisma.farmExperience.findUnique({
        where: { code: experience.code },
      });
      if (existing) continue;
      const location = await locationByCode(experience.locationCode);
      if (!location) continue;
      await this.prisma.farmExperience.create({
        data: {
          code: experience.code,
          name: experience.name,
          locationId: location.id,
          zoneId: zoneIds.get(experience.zoneCode) ?? null,
          durationMin: experience.durationMin,
          maxParticipants: experience.maxParticipants,
          pricePerPerson: experience.price,
          currency: 'INR',
          isActive: true,
        },
      });
      created += 1;
    }

    let farmProgramId: string | undefined;
    for (const program of TEST_FARM_TRAINING_PROGRAMS) {
      const existing = await this.prisma.trainingProgram.findUnique({
        where: { code: program.code },
      });
      if (existing) {
        farmProgramId = existing.id;
        continue;
      }
      const location = await locationByCode(program.locationCode);
      if (!location) continue;
      const record = await this.prisma.trainingProgram.create({
        data: {
          code: program.code,
          name: program.name,
          locationId: location.id,
          category: program.category,
          durationMin: program.durationMin,
          maxParticipants: program.maxParticipants,
          pricePerPerson: program.price,
          currency: 'INR',
          isActive: true,
        },
      });
      farmProgramId = record.id;
      created += 1;
    }

    if (farmProgramId) {
      const experience = await this.prisma.farmExperience.findUnique({
        where: { code: 'KOCHI-FARM-EXP-HARVEST' },
      });
      const location = await locationByCode('KOCHI');
      const start = new Date();
      start.setDate(start.getDate() + 2);
      start.setHours(9, 0, 0, 0);
      const end = new Date(start.getTime() + 120 * 60 * 1000);
      const existingSession = await this.prisma.farmTrainingSession.findFirst({
        where: { programId: farmProgramId, startTime: start },
      });
      if (!existingSession && location) {
        await this.prisma.farmTrainingSession.create({
          data: {
            code: 'KOCHI-FTS-ORGANIC-001',
            programId: farmProgramId,
            experienceId: experience?.id ?? null,
            locationId: location.id,
            startTime: start,
            endTime: end,
            capacity: 15,
            status: 'SCHEDULED',
            currency: 'INR',
          },
        });
        created += 1;
      }
    }

    // ---- Staff assignments and incidents --------------------------------
    for (const assignment of TEST_STAFF_ASSIGNMENTS) {
      const user = await userByEmail(assignment.email);
      const location = await locationByCode(assignment.locationCode);
      if (!user || !location) continue;
      const existing = await this.prisma.staffAssignment.findFirst({
        where: { userId: user.id, locationId: location.id },
      });
      if (existing) continue;
      await this.prisma.staffAssignment.create({
        data: {
          userId: user.id,
          locationId: location.id,
          role: assignment.role,
          isPrimary: assignment.isPrimary,
          isActive: true,
        },
      });
      created += 1;
    }

    const reporter = await userByEmail('staff@nux.test');
    for (const incident of TEST_INCIDENTS) {
      const existing = await this.prisma.incident.findUnique({
        where: { code: incident.code },
      });
      if (existing) continue;
      const location = await locationByCode(incident.locationCode);
      const facility = await this.prisma.facility.findUnique({
        where: { code: incident.facilityCode },
      });
      if (!location) continue;
      await this.prisma.incident.create({
        data: {
          code: incident.code,
          title: incident.title,
          description: incident.description,
          locationId: location.id,
          facilityId: facility?.id ?? null,
          reportedBy: reporter?.id ?? '',
          status: incident.status,
          severity: incident.severity,
          resolvedAt: incident.status === 'RESOLVED' ? new Date() : null,
          resolvedBy: incident.status === 'RESOLVED' ? reporter?.id : null,
        },
      });
      created += 1;
    }

    // ---- System settings and operating hours ----------------------------
    for (const setting of TEST_SYSTEM_SETTINGS) {
      const existing = await this.prisma.systemSetting.findUnique({
        where: { key: setting.key },
      });
      if (existing) continue;
      await this.prisma.systemSetting.create({
        data: {
          key: setting.key,
          value: setting.value,
          description: setting.description,
          category: setting.category,
          isPublic: false,
        },
      });
      created += 1;
    }

    for (const [locationCode, hours] of Object.entries(TEST_OPERATING_HOURS)) {
      const location = await locationByCode(locationCode);
      if (!location) continue;
      for (const hour of hours) {
        const existing = await this.prisma.operatingHours.findFirst({
          where: { locationId: location.id, dayOfWeek: hour.dayOfWeek },
        });
        if (existing) continue;
        await this.prisma.operatingHours.create({
          data: {
            locationId: location.id,
            dayOfWeek: hour.dayOfWeek,
            openTime: hour.openTime,
            closeTime: hour.closeTime,
            isClosed: false,
          },
        });
        created += 1;
      }
    }

    // ---- Families -------------------------------------------------------
    for (const family of TEST_FAMILIES) {
      const leader = await userByEmail(family.leaderEmail);
      if (!leader) continue;
      const location = await locationByCode(family.locationCode);
      let record = await this.prisma.family.findUnique({
        where: { code: family.code },
      });
      if (!record) {
        record = await this.prisma.family.create({
          data: {
            code: family.code,
            leaderId: leader.id,
            locationId: location?.id ?? null,
            maxMembers: 6,
            isActive: true,
          },
        });
        created += 1;
      }
      for (const email of family.memberEmails) {
        const member = await userByEmail(email);
        if (!member) continue;
        const existing = await this.prisma.familyMember.findFirst({
          where: { familyId: record.id, userId: member.id },
        });
        if (existing) continue;
        await this.prisma.familyMember.create({
          data: {
            familyId: record.id,
            userId: member.id,
            relationship: 'adult',
            isGuardian: false,
          },
        });
        created += 1;
      }
    }

    // ---- Notifications --------------------------------------------------
    for (const notification of TEST_NOTIFICATIONS) {
      const user = await userByEmail(notification.recipient);
      const existing = await this.prisma.notification.findFirst({
        where: {
          type: notification.type,
          recipient: notification.recipient,
          status: notification.status,
        },
      });
      if (existing) continue;
      await this.prisma.notification.create({
        data: {
          userId: user?.id ?? null,
          type: notification.type,
          channel: notification.channel,
          recipient: notification.recipient,
          subject: notification.subject,
          content: notification.content,
          status: notification.status,
          sentAt: notification.status === 'SENT' ? new Date() : null,
        },
      });
      created += 1;
    }

    return created;
  }
}
