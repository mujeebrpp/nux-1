# Data Model

The Prisma schema (`backend/prisma/schema.prisma`) defines the domain. Existing `User`, `RefreshToken`, `AuditLog` tables are preserved; new tables were added via migration `20261222000000_booking_domain`.

## Core entities

**Identity & access:** `User`, `Role` (enum: USER, TRAINER, ADMIN, SUPERADMIN), `Permission`, `RolePermission`, `RefreshToken`, `AuditLog`.

**Location & resources:** `Location`, `Facility`, `Resource`, `ResourceGroup`, `ResourceGroupMember`, `OperatingHours`, `ResourceCapacity` (via capacity/quantity/config).

**Scheduling:** `ScheduleTemplate`, `Slot`, `SlotResource`, `SlotGenerationJob`, `SlotGenerationLog`.

**Calendar:** `Holiday`, `Maintenance`.

**Booking domain:** `Booking`, `BookingSlot`, `BookingResource`, `BookingEvent`, `BookingCancellation`, `BookingReschedule`, `ReservationHold`, `CapacityAllocation`, `BookingCategory`, `BookingPackage`, `PackageResource`, `BookingPrice`, `BookingRule`, `BookingRule`.

**Family:** `Family`, `FamilyMember`, `BookingParticipant` (via participantCount + family).

**Payments:** `Payment`, `Receipt`, `Refund`.

**Check-in/attendance:** `BookingQR`, `CheckIn`, `Attendance`.

**Operations:** `Notification`, `NotificationTemplate`, `OperationalIssue`.

## Key constraints

- Unique `booking.reference`, `reservationHold.reference`, `payment.reference`, `receipt.receiptNumber`.
- Unique `slot(locationId, slotDate, startTime, endTime)` to prevent duplicate slots.
- Unique idempotency keys where required.
- Foreign keys with `ON DELETE CASCADE/SET NULL` as appropriate.
- No hard-delete of financial or booking audit history (`deletedAt`/`cancelledAt` soft patterns retained).

## Timezone & currency

- UTC storage; Asia/Kolkata for business-time interpretation.
- Currency: INR (₹).
