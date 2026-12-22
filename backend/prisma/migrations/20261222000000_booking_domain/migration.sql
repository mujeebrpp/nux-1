-- Migration: 20261222000000_booking_domain
-- Adds the NuxWell Central Booking domain models to the existing schema.
-- Preserves the existing init migration (User, RefreshToken, AuditLog).

-- CreateEnum: Role (extend existing USER/ADMIN with TRAINER/SUPERADMIN).
CREATE TYPE "Role" AS ENUM ('USER', 'TRAINER', 'ADMIN', 'SUPERADMIN');

-- Add role column to existing User table (init migration did not include it).
ALTER TABLE "User" ADD COLUMN "role" "Role" NOT NULL DEFAULT 'USER';

-- CreateEnum: BookingStatus
CREATE TYPE "BookingStatus" AS ENUM ('PENDING', 'HELD', 'CONFIRMED', 'APPROVED', 'REJECTED', 'CANCELLED', 'COMPLETED', 'NO_SHOW');

-- CreateEnum: PaymentStatus
CREATE TYPE "PaymentStatus" AS ENUM ('PENDING', 'PARTIAL', 'PAID', 'REFUNDED', 'FAILED');

-- CreateEnum: PaymentMethod
CREATE TYPE "PaymentMethod" AS ENUM ('CASH', 'UPI', 'BANK_TRANSFER');

-- CreateEnum: ResourceCategory
CREATE TYPE "ResourceCategory" AS ENUM ('POOL_LAP', 'POOL_KIDS', 'GYM_OPEN', 'TRAINING_SPACE', 'YOGA_SPACE', 'CAFE_TABLE', 'FARM_GINGER', 'FARM_SWEET_POTATO', 'FARM_LEAFY_VEGETABLE', 'FARM_VISIT', 'FARM_HYDROPONICS_TRAINING');

-- CreateEnum: SlotType
CREATE TYPE "SlotType" AS ENUM ('STANDARD', 'HALF_DAY', 'FULL_DAY_EXCLUSIVE');

-- CreateEnum: HoldStatus
CREATE TYPE "HoldStatus" AS ENUM ('ACTIVE', 'CONFIRMED', 'EXPIRED', 'RELEASED');

-- CreateEnum: CheckInMethod
CREATE TYPE "CheckInMethod" AS ENUM ('QR', 'MANUAL');

-- CreateEnum: AttendanceStatus
CREATE TYPE "AttendanceStatus" AS ENUM ('CHECKED_IN', 'NO_SHOW', 'COMPLETED');

-- CreateTable: Permission
CREATE TABLE "Permission" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Permission_pkey" PRIMARY KEY ("id")
);

-- CreateIndex: Permission.code
CREATE UNIQUE INDEX "Permission_code_key" ON "Permission"("code");

-- CreateTable: RolePermission
CREATE TABLE "RolePermission" (
    "id" TEXT NOT NULL,
    "role" TEXT NOT NULL,
    "permissionId" TEXT NOT NULL,
    CONSTRAINT "RolePermission_pkey" PRIMARY KEY ("id")
);

-- CreateIndex: RolePermission.role_permissionId
CREATE UNIQUE INDEX "RolePermission_role_permissionId_key" ON "RolePermission"("role", "permissionId");

-- AddForeignKey: RolePermission.permission
ALTER TABLE "RolePermission" ADD CONSTRAINT "RolePermission_permissionId_fkey" FOREIGN KEY ("permissionId") REFERENCES "Permission"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- CreateTable: Location
CREATE TABLE "Location" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "address" TEXT,
    "city" TEXT NOT NULL,
    "state" TEXT NOT NULL,
    "postalCode" TEXT,
    "country" TEXT NOT NULL DEFAULT 'IN',
    "timezone" TEXT NOT NULL DEFAULT 'Asia/Kolkata',
    "phone" TEXT,
    "email" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "maxCapacity" INTEGER NOT NULL DEFAULT 100,
    "operationalTarget" INTEGER NOT NULL DEFAULT 70,
    "currency" TEXT NOT NULL DEFAULT 'INR',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "Location_pkey" PRIMARY KEY ("id")
);

-- CreateIndex: Location.code
CREATE UNIQUE INDEX "Location_code_key" ON "Location"("code");

-- CreateTable: Facility
CREATE TABLE "Facility" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "locationId" TEXT NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "maxCapacity" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "Facility_pkey" PRIMARY KEY ("id")
);

-- CreateIndex: Facility.code
CREATE UNIQUE INDEX "Facility_code_key" ON "Facility"("code");

-- AddForeignKey: Facility.location
ALTER TABLE "Facility" ADD CONSTRAINT "Facility_locationId_fkey" FOREIGN KEY ("locationId") REFERENCES "Location"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- CreateTable: Resource
CREATE TABLE "Resource" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "category" "ResourceCategory" NOT NULL,
    "facilityId" TEXT NOT NULL,
    "capacity" INTEGER NOT NULL DEFAULT 1,
    "quantity" INTEGER NOT NULL DEFAULT 1,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "underMaintenance" BOOLEAN NOT NULL DEFAULT false,
    "configJson" JSON,
    "effectiveFrom" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "effectiveTo" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "Resource_pkey" PRIMARY KEY ("id")
);

-- CreateIndex: Resource.code
CREATE UNIQUE INDEX "Resource_code_key" ON "Resource"("code");

-- AddForeignKey: Resource.facility
ALTER TABLE "Resource" ADD CONSTRAINT "Resource_facilityId_fkey" FOREIGN KEY ("facilityId") REFERENCES "Facility"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- CreateTable: ResourceGroup
CREATE TABLE "ResourceGroup" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "locationId" TEXT NOT NULL,
    CONSTRAINT "ResourceGroup_pkey" PRIMARY KEY ("id")
);

-- CreateIndex: ResourceGroup.code
CREATE UNIQUE INDEX "ResourceGroup_code_key" ON "ResourceGroup"("code");

-- AddForeignKey: ResourceGroup.location
ALTER TABLE "ResourceGroup" ADD CONSTRAINT "ResourceGroup_locationId_fkey" FOREIGN KEY ("locationId") REFERENCES "Location"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- CreateTable: ResourceGroupMember
CREATE TABLE "ResourceGroupMember" (
    "id" TEXT NOT NULL,
    "resourceGroupId" TEXT NOT NULL,
    "resourceId" TEXT NOT NULL,
    CONSTRAINT "ResourceGroupMember_pkey" PRIMARY KEY ("id")
);

-- CreateIndex: ResourceGroupMember.resourceGroupId_resourceId
CREATE UNIQUE INDEX "ResourceGroupMember_resourceGroupId_resourceId_key" ON "ResourceGroupMember"("resourceGroupId", "resourceId");

-- AddForeignKey: ResourceGroupMember.resourceGroup
ALTER TABLE "ResourceGroupMember" ADD CONSTRAINT "ResourceGroupMember_resourceGroupId_fkey" FOREIGN KEY ("resourceGroupId") REFERENCES "ResourceGroup"("id") ON DELETE CASCADE ON UPDATE CASCADE;
-- AddForeignKey: ResourceGroupMember.resource
ALTER TABLE "ResourceGroupMember" ADD CONSTRAINT "ResourceGroupMember_resourceId_fkey" FOREIGN KEY ("resourceId") REFERENCES "Resource"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- CreateTable: OperatingHours
CREATE TABLE "OperatingHours" (
    "id" TEXT NOT NULL,
    "locationId" TEXT,
    "facilityId" TEXT,
    "resourceId" TEXT,
    "dayOfWeek" INTEGER NOT NULL,
    "openTime" TEXT NOT NULL,
    "closeTime" TEXT NOT NULL,
    "isClosed" BOOLEAN NOT NULL DEFAULT false,
    "breakStart" TEXT,
    "breakEnd" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "OperatingHours_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey: OperatingHours.location
ALTER TABLE "OperatingHours" ADD CONSTRAINT "OperatingHours_locationId_fkey" FOREIGN KEY ("locationId") REFERENCES "Location"("id") ON DELETE SET NULL ON UPDATE CASCADE;
-- AddForeignKey: OperatingHours.facility
ALTER TABLE "OperatingHours" ADD CONSTRAINT "OperatingHours_facilityId_fkey" FOREIGN KEY ("facilityId") REFERENCES "Facility"("id") ON DELETE SET NULL ON UPDATE CASCADE;
-- AddForeignKey: OperatingHours.resource
ALTER TABLE "OperatingHours" ADD CONSTRAINT "OperatingHours_resourceId_fkey" FOREIGN KEY ("resourceId") REFERENCES "Resource"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- CreateTable: Family
CREATE TABLE "Family" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "leaderId" TEXT NOT NULL,
    "locationId" TEXT,
    "maxMembers" INTEGER NOT NULL DEFAULT 6,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "Family_pkey" PRIMARY KEY ("id")
);

-- CreateIndex: Family.code
CREATE UNIQUE INDEX "Family_code_key" ON "Family"("code");

-- AddForeignKey: Family.leader
ALTER TABLE "Family" ADD CONSTRAINT "Family_leaderId_fkey" FOREIGN KEY ("leaderId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
-- AddForeignKey: Family.location
ALTER TABLE "Family" ADD CONSTRAINT "Family_locationId_fkey" FOREIGN KEY ("locationId") REFERENCES "Location"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- CreateTable: FamilyMember
CREATE TABLE "FamilyMember" (
    "id" TEXT NOT NULL,
    "familyId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "relationship" TEXT NOT NULL,
    "isGuardian" BOOLEAN NOT NULL DEFAULT false,
    "joinedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "FamilyMember_pkey" PRIMARY KEY ("id")
);

-- CreateIndex: FamilyMember.familyId_userId
CREATE UNIQUE INDEX "FamilyMember_familyId_userId_key" ON "FamilyMember"("familyId", "userId");

-- AddForeignKey: FamilyMember.family
ALTER TABLE "FamilyMember" ADD CONSTRAINT "FamilyMember_familyId_fkey" FOREIGN KEY ("familyId") REFERENCES "Family"("id") ON DELETE CASCADE ON UPDATE CASCADE;
-- AddForeignKey: FamilyMember.user
ALTER TABLE "FamilyMember" ADD CONSTRAINT "FamilyMember_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- CreateTable: BookingCategory
CREATE TABLE "BookingCategory" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "maxParticipants" INTEGER,
    CONSTRAINT "BookingCategory_pkey" PRIMARY KEY ("id")
);

-- CreateIndex: BookingCategory.code
CREATE UNIQUE INDEX "BookingCategory_code_key" ON "BookingCategory"("code");

-- CreateTable: BookingPackage
CREATE TABLE "BookingPackage" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "categoryId" TEXT NOT NULL,
    "description" TEXT,
    "currency" TEXT NOT NULL DEFAULT 'INR',
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    CONSTRAINT "BookingPackage_pkey" PRIMARY KEY ("id")
);

-- CreateIndex: BookingPackage.code
CREATE UNIQUE INDEX "BookingPackage_code_key" ON "BookingPackage"("code");

-- AddForeignKey: BookingPackage.category
ALTER TABLE "BookingPackage" ADD CONSTRAINT "BookingPackage_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "BookingCategory"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- CreateTable: PackageResource
CREATE TABLE "PackageResource" (
    "id" TEXT NOT NULL,
    "packageId" TEXT NOT NULL,
    "resourceId" TEXT NOT NULL,
    "quantity" INTEGER NOT NULL DEFAULT 1,
    CONSTRAINT "PackageResource_pkey" PRIMARY KEY ("id")
);

-- CreateIndex: PackageResource.packageId_resourceId
CREATE UNIQUE INDEX "PackageResource_packageId_resourceId_key" ON "PackageResource"("packageId", "resourceId");

-- AddForeignKey: PackageResource.package
ALTER TABLE "PackageResource" ADD CONSTRAINT "PackageResource_packageId_fkey" FOREIGN KEY ("packageId") REFERENCES "BookingPackage"("id") ON DELETE CASCADE ON UPDATE CASCADE;
-- AddForeignKey: PackageResource.resource
ALTER TABLE "PackageResource" ADD CONSTRAINT "PackageResource_resourceId_fkey" FOREIGN KEY ("resourceId") REFERENCES "Resource"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- CreateTable: BookingPrice
CREATE TABLE "BookingPrice" (
    "id" TEXT NOT NULL,
    "packageId" TEXT NOT NULL,
    "price" NUMERIC NOT NULL,
    "currency" TEXT NOT NULL DEFAULT 'INR',
    "effectiveFrom" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "effectiveTo" TIMESTAMP(3),
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    CONSTRAINT "BookingPrice_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey: BookingPrice.package
ALTER TABLE "BookingPrice" ADD CONSTRAINT "BookingPrice_packageId_fkey" FOREIGN KEY ("packageId") REFERENCES "BookingPackage"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- CreateTable: BookingRule
CREATE TABLE "BookingRule" (
    "id" TEXT NOT NULL,
    "categoryId" TEXT NOT NULL,
    "advanceBookingDays" INTEGER NOT NULL DEFAULT 0,
    "maxAdvanceDays" INTEGER,
    "maxDurationMinutes" INTEGER,
    "cancellationAllowed" BOOLEAN NOT NULL DEFAULT true,
    "rescheduleAllowed" BOOLEAN NOT NULL DEFAULT true,
    "requiresPayment" BOOLEAN NOT NULL DEFAULT false,
    "requiresApproval" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "BookingRule_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey: BookingRule.category
ALTER TABLE "BookingRule" ADD CONSTRAINT "BookingRule_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "BookingCategory"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- CreateTable: ScheduleTemplate
CREATE TABLE "ScheduleTemplate" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "locationId" TEXT NOT NULL,
    "resourceId" TEXT,
    "operatingDays" INTEGER[] NOT NULL DEFAULT ARRAY[]::INTEGER[],
    "openTime" TEXT NOT NULL,
    "closeTime" TEXT NOT NULL,
    "slotDurationMinutes" INTEGER NOT NULL DEFAULT 120,
    "breakDurationMinutes" INTEGER NOT NULL DEFAULT 0,
    "bufferDurationMinutes" INTEGER NOT NULL DEFAULT 0,
    "maxBookingsPerSlot" INTEGER NOT NULL DEFAULT 10,
    "maxParticipants" INTEGER,
    "effectiveFrom" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "effectiveTo" TIMESTAMP(3),
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "ScheduleTemplate_pkey" PRIMARY KEY ("id")
);

-- CreateIndex: ScheduleTemplate.code
CREATE UNIQUE INDEX "ScheduleTemplate_code_key" ON "ScheduleTemplate"("code");

-- AddForeignKey: ScheduleTemplate.location
ALTER TABLE "ScheduleTemplate" ADD CONSTRAINT "ScheduleTemplate_locationId_fkey" FOREIGN KEY ("locationId") REFERENCES "Location"("id") ON DELETE CASCADE ON UPDATE CASCADE;
-- AddForeignKey: ScheduleTemplate.resource
ALTER TABLE "ScheduleTemplate" ADD CONSTRAINT "ScheduleTemplate_resourceId_fkey" FOREIGN KEY ("resourceId") REFERENCES "Resource"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- CreateTable: Slot
CREATE TABLE "Slot" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "templateId" TEXT,
    "locationId" TEXT NOT NULL,
    "slotDate" TIMESTAMP(3) NOT NULL,
    "startTime" TEXT NOT NULL,
    "endTime" TEXT NOT NULL,
    "slotType" "SlotType" NOT NULL DEFAULT 'STANDARD',
    "capacity" INTEGER NOT NULL,
    "bookedCount" INTEGER NOT NULL DEFAULT 0,
    "isAvailable" BOOLEAN NOT NULL DEFAULT true,
    "isExclusive" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "Slot_pkey" PRIMARY KEY ("id")
);

-- CreateIndex: Slot.code
CREATE UNIQUE INDEX "Slot_code_key" ON "Slot"("code");
-- CreateIndex: Slot.locationId_slotDate_startTime_endTime
CREATE UNIQUE INDEX "Slot_locationId_slotDate_startTime_endTime_key" ON "Slot"("locationId", "slotDate", "startTime", "endTime");

-- AddForeignKey: Slot.template
ALTER TABLE "Slot" ADD CONSTRAINT "Slot_templateId_fkey" FOREIGN KEY ("templateId") REFERENCES "ScheduleTemplate"("id") ON DELETE SET NULL ON UPDATE CASCADE;
-- AddForeignKey: Slot.location
ALTER TABLE "Slot" ADD CONSTRAINT "Slot_locationId_fkey" FOREIGN KEY ("locationId") REFERENCES "Location"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- CreateTable: SlotResource
CREATE TABLE "SlotResource" (
    "id" TEXT NOT NULL,
    "slotId" TEXT NOT NULL,
    "resourceId" TEXT NOT NULL,
    "quantityAllocated" INTEGER NOT NULL DEFAULT 1,
    CONSTRAINT "SlotResource_pkey" PRIMARY KEY ("id")
);

-- CreateIndex: SlotResource.slotId_resourceId
CREATE UNIQUE INDEX "SlotResource_slotId_resourceId_key" ON "SlotResource"("slotId", "resourceId");

-- AddForeignKey: SlotResource.slot
ALTER TABLE "SlotResource" ADD CONSTRAINT "SlotResource_slotId_fkey" FOREIGN KEY ("slotId") REFERENCES "Slot"("id") ON DELETE CASCADE ON UPDATE CASCADE;
-- AddForeignKey: SlotResource.resource
ALTER TABLE "SlotResource" ADD CONSTRAINT "SlotResource_resourceId_fkey" FOREIGN KEY ("resourceId") REFERENCES "Resource"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- CreateTable: SlotGenerationJob
CREATE TABLE "SlotGenerationJob" (
    "id" TEXT NOT NULL,
    "templateId" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "generatedCount" INTEGER NOT NULL DEFAULT 0,
    "skippedCount" INTEGER NOT NULL DEFAULT 0,
    "startedAt" TIMESTAMP(3),
    "completedAt" TIMESTAMP(3),
    "error" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "SlotGenerationJob_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey: SlotGenerationJob.template
ALTER TABLE "SlotGenerationJob" ADD CONSTRAINT "SlotGenerationJob_templateId_fkey" FOREIGN KEY ("templateId") REFERENCES "ScheduleTemplate"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- CreateTable: SlotGenerationLog
CREATE TABLE "SlotGenerationLog" (
    "id" TEXT NOT NULL,
    "jobId" TEXT NOT NULL,
    "slotId" TEXT,
    "action" TEXT NOT NULL,
    "message" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "SlotGenerationLog_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey: SlotGenerationLog.job
ALTER TABLE "SlotGenerationLog" ADD CONSTRAINT "SlotGenerationLog_jobId_fkey" FOREIGN KEY ("jobId") REFERENCES "SlotGenerationJob"("id") ON DELETE CASCADE ON UPDATE CASCADE;
-- AddForeignKey: SlotGenerationLog.slot
ALTER TABLE "SlotGenerationLog" ADD CONSTRAINT "SlotGenerationLog_slotId_fkey" FOREIGN KEY ("slotId") REFERENCES "Slot"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- CreateTable: Holiday
CREATE TABLE "Holiday" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "locationId" TEXT,
    "holidayDate" TIMESTAMP(3) NOT NULL,
    "isRecurring" BOOLEAN NOT NULL DEFAULT false,
    "recurrenceRule" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Holiday_pkey" PRIMARY KEY ("id")
);

-- CreateIndex: Holiday.code
CREATE UNIQUE INDEX "Holiday_code_key" ON "Holiday"("code");

-- AddForeignKey: Holiday.location
ALTER TABLE "Holiday" ADD CONSTRAINT "Holiday_locationId_fkey" FOREIGN KEY ("locationId") REFERENCES "Location"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- CreateTable: Maintenance
CREATE TABLE "Maintenance" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "locationId" TEXT,
    "facilityId" TEXT,
    "resourceId" TEXT,
    "startDate" TIMESTAMP(3) NOT NULL,
    "endDate" TIMESTAMP(3) NOT NULL,
    "reason" TEXT,
    "status" TEXT NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "Maintenance_pkey" PRIMARY KEY ("id")
);

-- CreateIndex: Maintenance.code
CREATE UNIQUE INDEX "Maintenance_code_key" ON "Maintenance"("code");

-- AddForeignKey: Maintenance.location
ALTER TABLE "Maintenance" ADD CONSTRAINT "Maintenance_locationId_fkey" FOREIGN KEY ("locationId") REFERENCES "Location"("id") ON DELETE SET NULL ON UPDATE CASCADE;
-- AddForeignKey: Maintenance.facility
ALTER TABLE "Maintenance" ADD CONSTRAINT "Maintenance_facilityId_fkey" FOREIGN KEY ("facilityId") REFERENCES "Facility"("id") ON DELETE SET NULL ON UPDATE CASCADE;
-- AddForeignKey: Maintenance.resource
ALTER TABLE "Maintenance" ADD CONSTRAINT "Maintenance_resourceId_fkey" FOREIGN KEY ("resourceId") REFERENCES "Resource"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- CreateTable: Booking
CREATE TABLE "Booking" (
    "id" TEXT NOT NULL,
    "reference" TEXT NOT NULL,
    "customerId" TEXT NOT NULL,
    "locationId" TEXT NOT NULL,
    "familyId" TEXT,
    "categoryId" TEXT NOT NULL,
    "packageId" TEXT,
    "bookingType" TEXT NOT NULL,
    "slotDate" TIMESTAMP(3) NOT NULL,
    "startTime" TEXT NOT NULL,
    "endTime" TEXT NOT NULL,
    "status" "BookingStatus" NOT NULL DEFAULT 'PENDING',
    "participantCount" INTEGER NOT NULL,
    "priceSnapshot" JSON NOT NULL,
    "totalAmount" NUMERIC NOT NULL,
    "currency" TEXT NOT NULL DEFAULT 'INR',
    "paymentStatus" "PaymentStatus" NOT NULL DEFAULT 'PENDING',
    "bookedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "confirmedAt" TIMESTAMP(3),
    "cancelledAt" TIMESTAMP(3),
    "cancellationReason" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "Booking_pkey" PRIMARY KEY ("id")
);

-- CreateIndex: Booking.reference
CREATE UNIQUE INDEX "Booking_reference_key" ON "Booking"("reference");

-- AddForeignKey: Booking.customer
ALTER TABLE "Booking" ADD CONSTRAINT "Booking_customerId_fkey" FOREIGN KEY ("customerId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
-- AddForeignKey: Booking.location
ALTER TABLE "Booking" ADD CONSTRAINT "Booking_locationId_fkey" FOREIGN KEY ("locationId") REFERENCES "Location"("id") ON DELETE CASCADE ON UPDATE CASCADE;
-- AddForeignKey: Booking.family
ALTER TABLE "Booking" ADD CONSTRAINT "Booking_familyId_fkey" FOREIGN KEY ("familyId") REFERENCES "Family"("id") ON DELETE SET NULL ON UPDATE CASCADE;
-- AddForeignKey: Booking.category
ALTER TABLE "Booking" ADD CONSTRAINT "Booking_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "BookingCategory"("id") ON DELETE CASCADE ON UPDATE CASCADE;
-- AddForeignKey: Booking.package
ALTER TABLE "Booking" ADD CONSTRAINT "Booking_packageId_fkey" FOREIGN KEY ("packageId") REFERENCES "BookingPackage"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- CreateTable: BookingSlot
CREATE TABLE "BookingSlot" (
    "id" TEXT NOT NULL,
    "bookingId" TEXT NOT NULL,
    "slotId" TEXT NOT NULL,
    CONSTRAINT "BookingSlot_pkey" PRIMARY KEY ("id")
);

-- CreateIndex: BookingSlot.bookingId_slotId
CREATE UNIQUE INDEX "BookingSlot_bookingId_slotId_key" ON "BookingSlot"("bookingId", "slotId");

-- AddForeignKey: BookingSlot.booking
ALTER TABLE "BookingSlot" ADD CONSTRAINT "BookingSlot_bookingId_fkey" FOREIGN KEY ("bookingId") REFERENCES "Booking"("id") ON DELETE CASCADE ON UPDATE CASCADE;
-- AddForeignKey: BookingSlot.slot
ALTER TABLE "BookingSlot" ADD CONSTRAINT "BookingSlot_slotId_fkey" FOREIGN KEY ("slotId") REFERENCES "Slot"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- CreateTable: BookingResource
CREATE TABLE "BookingResource" (
    "id" TEXT NOT NULL,
    "bookingId" TEXT NOT NULL,
    "resourceId" TEXT NOT NULL,
    "quantity" INTEGER NOT NULL DEFAULT 1,
    CONSTRAINT "BookingResource_pkey" PRIMARY KEY ("id")
);

-- CreateIndex: BookingResource.bookingId_resourceId
CREATE UNIQUE INDEX "BookingResource_bookingId_resourceId_key" ON "BookingResource"("bookingId", "resourceId");

-- AddForeignKey: BookingResource.booking
ALTER TABLE "BookingResource" ADD CONSTRAINT "BookingResource_bookingId_fkey" FOREIGN KEY ("bookingId") REFERENCES "Booking"("id") ON DELETE CASCADE ON UPDATE CASCADE;
-- AddForeignKey: BookingResource.resource
ALTER TABLE "BookingResource" ADD CONSTRAINT "BookingResource_resourceId_fkey" FOREIGN KEY ("resourceId") REFERENCES "Resource"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- CreateTable: ReservationHold
CREATE TABLE "ReservationHold" (
    "id" TEXT NOT NULL,
    "reference" TEXT NOT NULL,
    "customerId" TEXT NOT NULL,
    "locationId" TEXT NOT NULL,
    "slotId" TEXT,
    "status" "HoldStatus" NOT NULL DEFAULT 'ACTIVE',
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "participantCount" INTEGER NOT NULL,
    "resourcesJson" JSON,
    "confirmedBookingId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "ReservationHold_pkey" PRIMARY KEY ("id")
);

-- CreateIndex: ReservationHold.reference
CREATE UNIQUE INDEX "ReservationHold_reference_key" ON "ReservationHold"("reference");
-- CreateIndex: ReservationHold.confirmedBookingId
CREATE UNIQUE INDEX "ReservationHold_confirmedBookingId_key" ON "ReservationHold"("confirmedBookingId");

-- AddForeignKey: ReservationHold.customer
ALTER TABLE "ReservationHold" ADD CONSTRAINT "ReservationHold_customerId_fkey" FOREIGN KEY ("customerId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
-- AddForeignKey: ReservationHold.location
ALTER TABLE "ReservationHold" ADD CONSTRAINT "ReservationHold_locationId_fkey" FOREIGN KEY ("locationId") REFERENCES "Location"("id") ON DELETE CASCADE ON UPDATE CASCADE;
-- AddForeignKey: ReservationHold.slot
ALTER TABLE "ReservationHold" ADD CONSTRAINT "ReservationHold_slotId_fkey" FOREIGN KEY ("slotId") REFERENCES "Slot"("id") ON DELETE SET NULL ON UPDATE CASCADE;
-- AddForeignKey: ReservationHold.confirmedBooking
ALTER TABLE "ReservationHold" ADD CONSTRAINT "ReservationHold_confirmedBookingId_fkey" FOREIGN KEY ("confirmedBookingId") REFERENCES "Booking"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- CreateTable: CapacityAllocation
CREATE TABLE "CapacityAllocation" (
    "id" TEXT NOT NULL,
    "holdId" TEXT,
    "bookingId" TEXT,
    "slotId" TEXT NOT NULL,
    "resourceId" TEXT,
    "quantity" INTEGER NOT NULL DEFAULT 1,
    "allocatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "releasedAt" TIMESTAMP(3),
    CONSTRAINT "CapacityAllocation_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey: CapacityAllocation.hold
ALTER TABLE "CapacityAllocation" ADD CONSTRAINT "CapacityAllocation_holdId_fkey" FOREIGN KEY ("holdId") REFERENCES "ReservationHold"("id") ON DELETE SET NULL ON UPDATE CASCADE;
-- AddForeignKey: CapacityAllocation.booking
ALTER TABLE "CapacityAllocation" ADD CONSTRAINT "CapacityAllocation_bookingId_fkey" FOREIGN KEY ("bookingId") REFERENCES "Booking"("id") ON DELETE SET NULL ON UPDATE CASCADE;
-- AddForeignKey: CapacityAllocation.slot
ALTER TABLE "CapacityAllocation" ADD CONSTRAINT "CapacityAllocation_slotId_fkey" FOREIGN KEY ("slotId") REFERENCES "Slot"("id") ON DELETE CASCADE ON UPDATE CASCADE;
-- AddForeignKey: CapacityAllocation.resource
ALTER TABLE "CapacityAllocation" ADD CONSTRAINT "CapacityAllocation_resourceId_fkey" FOREIGN KEY ("resourceId") REFERENCES "Resource"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- CreateTable: BookingEvent
CREATE TABLE "BookingEvent" (
    "id" TEXT NOT NULL,
    "bookingId" TEXT NOT NULL,
    "actorId" TEXT,
    "action" TEXT NOT NULL,
    "details" JSON,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "BookingEvent_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey: BookingEvent.booking
ALTER TABLE "BookingEvent" ADD CONSTRAINT "BookingEvent_bookingId_fkey" FOREIGN KEY ("bookingId") REFERENCES "Booking"("id") ON DELETE CASCADE ON UPDATE CASCADE;
-- AddForeignKey: BookingEvent.actor
ALTER TABLE "BookingEvent" ADD CONSTRAINT "BookingEvent_actorId_fkey" FOREIGN KEY ("actorId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- CreateTable: BookingCancellation
CREATE TABLE "BookingCancellation" (
    "id" TEXT NOT NULL,
    "bookingId" TEXT NOT NULL,
    "actorId" TEXT,
    "reason" TEXT,
    "refundAmount" NUMERIC,
    "refundedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "BookingCancellation_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey: BookingCancellation.booking
ALTER TABLE "BookingCancellation" ADD CONSTRAINT "BookingCancellation_bookingId_fkey" FOREIGN KEY ("bookingId") REFERENCES "Booking"("id") ON DELETE CASCADE ON UPDATE CASCADE;
-- AddForeignKey: BookingCancellation.actor
ALTER TABLE "BookingCancellation" ADD CONSTRAINT "BookingCancellation_actorId_fkey" FOREIGN KEY ("actorId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- CreateTable: BookingReschedule
CREATE TABLE "BookingReschedule" (
    "id" TEXT NOT NULL,
    "fromBookingId" TEXT NOT NULL,
    "toBookingId" TEXT NOT NULL,
    "reason" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "BookingReschedule_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey: BookingReschedule.fromBooking
ALTER TABLE "BookingReschedule" ADD CONSTRAINT "BookingReschedule_fromBookingId_fkey" FOREIGN KEY ("fromBookingId") REFERENCES "Booking"("id") ON DELETE CASCADE ON UPDATE CASCADE;
-- AddForeignKey: BookingReschedule.toBooking
ALTER TABLE "BookingReschedule" ADD CONSTRAINT "BookingReschedule_toBookingId_fkey" FOREIGN KEY ("toBookingId") REFERENCES "Booking"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- CreateTable: Payment
CREATE TABLE "Payment" (
    "id" TEXT NOT NULL,
    "reference" TEXT NOT NULL,
    "bookingId" TEXT NOT NULL,
    "customerId" TEXT NOT NULL,
    "amount" NUMERIC NOT NULL,
    "currency" TEXT NOT NULL DEFAULT 'INR',
    "method" "PaymentMethod" NOT NULL,
    "status" "PaymentStatus" NOT NULL DEFAULT 'PENDING',
    "transactionId" TEXT,
    "paidAt" TIMESTAMP(3),
    "verifiedBy" TEXT,
    "verifiedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "Payment_pkey" PRIMARY KEY ("id")
);

-- CreateIndex: Payment.reference
CREATE UNIQUE INDEX "Payment_reference_key" ON "Payment"("reference");

-- AddForeignKey: Payment.booking
ALTER TABLE "Payment" ADD CONSTRAINT "Payment_bookingId_fkey" FOREIGN KEY ("bookingId") REFERENCES "Booking"("id") ON DELETE CASCADE ON UPDATE CASCADE;
-- AddForeignKey: Payment.customer
ALTER TABLE "Payment" ADD CONSTRAINT "Payment_customerId_fkey" FOREIGN KEY ("customerId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- CreateTable: Receipt
CREATE TABLE "Receipt" (
    "id" TEXT NOT NULL,
    "receiptNumber" TEXT NOT NULL,
    "bookingId" TEXT NOT NULL,
    "paymentId" TEXT,
    "amount" NUMERIC NOT NULL,
    "currency" TEXT NOT NULL DEFAULT 'INR',
    "issuedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "pdfUrl" TEXT,
    CONSTRAINT "Receipt_pkey" PRIMARY KEY ("id")
);

-- CreateIndex: Receipt.receiptNumber
CREATE UNIQUE INDEX "Receipt_receiptNumber_key" ON "Receipt"("receiptNumber");
-- CreateIndex: Receipt.paymentId
CREATE UNIQUE INDEX "Receipt_paymentId_key" ON "Receipt"("paymentId");

-- AddForeignKey: Receipt.booking
ALTER TABLE "Receipt" ADD CONSTRAINT "Receipt_bookingId_fkey" FOREIGN KEY ("bookingId") REFERENCES "Booking"("id") ON DELETE CASCADE ON UPDATE CASCADE;
-- AddForeignKey: Receipt.payment
ALTER TABLE "Receipt" ADD CONSTRAINT "Receipt_paymentId_fkey" FOREIGN KEY ("paymentId") REFERENCES "Payment"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- CreateTable: Refund
CREATE TABLE "Refund" (
    "id" TEXT NOT NULL,
    "paymentId" TEXT NOT NULL,
    "amount" NUMERIC NOT NULL,
    "currency" TEXT NOT NULL DEFAULT 'INR',
    "reason" TEXT,
    "status" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "processedAt" TIMESTAMP(3),
    CONSTRAINT "Refund_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey: Refund.payment
ALTER TABLE "Refund" ADD CONSTRAINT "Refund_paymentId_fkey" FOREIGN KEY ("paymentId") REFERENCES "Payment"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- CreateTable: BookingQR
CREATE TABLE "BookingQR" (
    "id" TEXT NOT NULL,
    "bookingId" TEXT NOT NULL,
    "tokenHash" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3),
    "scannedAt" TIMESTAMP(3),
    "scanCount" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "BookingQR_pkey" PRIMARY KEY ("id")
);

-- CreateIndex: BookingQR.bookingId
CREATE UNIQUE INDEX "BookingQR_bookingId_key" ON "BookingQR"("bookingId");
-- CreateIndex: BookingQR.tokenHash
CREATE UNIQUE INDEX "BookingQR_tokenHash_key" ON "BookingQR"("tokenHash");

-- AddForeignKey: BookingQR.booking
ALTER TABLE "BookingQR" ADD CONSTRAINT "BookingQR_bookingId_fkey" FOREIGN KEY ("bookingId") REFERENCES "Booking"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- CreateTable: CheckIn
CREATE TABLE "CheckIn" (
    "id" TEXT NOT NULL,
    "bookingId" TEXT NOT NULL,
    "participantId" TEXT,
    "actorId" TEXT,
    "method" "CheckInMethod" NOT NULL,
    "scannedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "locationId" TEXT,
    CONSTRAINT "CheckIn_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey: CheckIn.booking
ALTER TABLE "CheckIn" ADD CONSTRAINT "CheckIn_bookingId_fkey" FOREIGN KEY ("bookingId") REFERENCES "Booking"("id") ON DELETE CASCADE ON UPDATE CASCADE;
-- AddForeignKey: CheckIn.actor
ALTER TABLE "CheckIn" ADD CONSTRAINT "CheckIn_actorId_fkey" FOREIGN KEY ("actorId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- CreateTable: Attendance
CREATE TABLE "Attendance" (
    "id" TEXT NOT NULL,
    "bookingId" TEXT NOT NULL,
    "participantId" TEXT,
    "userId" TEXT,
    "status" "AttendanceStatus" NOT NULL,
    "checkedInAt" TIMESTAMP(3),
    "completedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Attendance_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey: Attendance.booking
ALTER TABLE "Attendance" ADD CONSTRAINT "Attendance_bookingId_fkey" FOREIGN KEY ("bookingId") REFERENCES "Booking"("id") ON DELETE CASCADE ON UPDATE CASCADE;
-- AddForeignKey: Attendance.user
ALTER TABLE "Attendance" ADD CONSTRAINT "Attendance_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- CreateTable: Notification
CREATE TABLE "Notification" (
    "id" TEXT NOT NULL,
    "userId" TEXT,
    "bookingId" TEXT,
    "type" TEXT NOT NULL,
    "channel" TEXT NOT NULL,
    "recipient" TEXT,
    "subject" TEXT,
    "content" TEXT,
    "status" TEXT NOT NULL,
    "sentAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Notification_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey: Notification.user
ALTER TABLE "Notification" ADD CONSTRAINT "Notification_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
-- AddForeignKey: Notification.booking
ALTER TABLE "Notification" ADD CONSTRAINT "Notification_bookingId_fkey" FOREIGN KEY ("bookingId") REFERENCES "Booking"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- CreateTable: NotificationTemplate
CREATE TABLE "NotificationTemplate" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "channel" TEXT NOT NULL,
    "subject" TEXT,
    "body" TEXT NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    CONSTRAINT "NotificationTemplate_pkey" PRIMARY KEY ("id")
);

-- CreateIndex: NotificationTemplate.code
CREATE UNIQUE INDEX "NotificationTemplate_code_key" ON "NotificationTemplate"("code");

-- CreateTable: OperationalIssue
CREATE TABLE "OperationalIssue" (
    "id" TEXT NOT NULL,
    "locationId" TEXT,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "status" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "resolvedAt" TIMESTAMP(3),
    CONSTRAINT "OperationalIssue_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey: OperationalIssue.location
ALTER TABLE "OperationalIssue" ADD CONSTRAINT "OperationalIssue_locationId_fkey" FOREIGN KEY ("locationId") REFERENCES "Location"("id") ON DELETE SET NULL ON UPDATE CASCADE;
