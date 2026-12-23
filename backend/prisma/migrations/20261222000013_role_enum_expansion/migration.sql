-- Migration: 20261222000013_role_enum_expansion
-- Widens the "Role" enum so every role defined by the RBAC seed can actually
-- be held by an account:
--   LOCATION_ADMIN, CARETAKER, STAFF, CUSTOMER, FAMILY_LEADER
-- The enum previously exposed only USER, TRAINER, ADMIN and SUPERADMIN, so the
-- PermissionsGuard (which resolves RolePermission rows by user.role) could
-- never grant the permission sets seeded for those five roles.

ALTER TYPE "Role" ADD VALUE IF NOT EXISTS 'LOCATION_ADMIN';
ALTER TYPE "Role" ADD VALUE IF NOT EXISTS 'CARETAKER';
ALTER TYPE "Role" ADD VALUE IF NOT EXISTS 'STAFF';
ALTER TYPE "Role" ADD VALUE IF NOT EXISTS 'CUSTOMER';
ALTER TYPE "Role" ADD VALUE IF NOT EXISTS 'FAMILY_LEADER';
