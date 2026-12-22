# NuxWell Central Booking System — Security

## Security posture

The system is a centralized booking engine (NestJS + Prisma + PostgreSQL) consumed by an Angular
customer application. All booking business logic, availability, capacity and resource allocation live
in the backend; the frontend never implements booking algorithms.

## Authentication

- JWT access token (short-lived, 15 min) + refresh token (7 min–7 days) issued on login/register.
- Refresh tokens are hashed (SHA-256) before storage; raw refresh tokens are returned to the client
  only once at issuance.
- Refresh token rotation: every refresh revokes the entire previous token family and issues a new
  family. Refresh-token reuse (a revoked token presented again) revokes the whole family and
  rejects the request — token theft detection.
- JWT validation verifies the user exists and `isActive` is true on every request; deactivation
  invalidates access.
- Passwords are hashed with bcrypt (cost 10). Password hashes never leave the server.
- Rate limiting on `/api/auth/*` (login, register, refresh) with real HTTP 429 responses, backed by
  PostgreSQL so the limit is shared across API instances. No Redis is used.

## Authorization (RBAC + data isolation)

Roles: `USER`, `TRAINER`, `ADMIN`, `SUPERADMIN`. Permissions are mapped via `RolePermission`.

- Deny by default: every state-changing and sensitive read endpoint requires authentication and an
  explicit permission.
- `LocationScopeGuard`: unauthenticated requests are rejected (401); a location context is required
  when scoped; non-global roles may only access locations where they hold a booking or family
  membership. Client-supplied `customerId`/`userId`/`locationId` are never trusted as proof of
  access.
- Customers are restricted to their own bookings, payments, receipts, holds and families.
- Admins/SUPERADMINs have global access; SUPERADMIN is not implicitly granted every permission
  unless explicitly mapped.

## Booking integrity

- Canonical booking state machine with validated transitions
  (`PENDING -> CONFIRMED/CANCELLED/REJECTED`, `CONFIRMED -> CANCELLED/COMPLETED/NO_SHOW`, etc.).
- Confirmation is atomic inside a transaction and validates approval/payment requirements.
- Cancellation releases every capacity allocation exactly once; rescheduling allocates the new slot
  and releases the old allocation in one safe transaction — a failed reschedule preserves the
  original booking.
- Row-level locking (`SELECT ... FOR UPDATE`) on slots prevents concurrent overbooking.
- Resources are validated against the location/facility; unknown/inactive/under-maintenance
  resources are rejected, never silently ignored.

## Reservation holds

- Hold ownership enforced; hold expiration enforced at confirmation; multiple confirmations
  prevented; expired holds cannot be resurrected; release/expiration idempotent.
- Allocation transferred atomically from hold to booking; booking owner must match hold owner
  unless an admin workflow permits otherwise.

## Payments

- Only authorized staff (`PAYMENT_VERIFY`) may verify payments; customers cannot verify their own.
- Refunds track cumulative refunded amounts; a partially refunded payment is NOT marked fully
  refunded; multiple partial refunds supported; refund amount capped at the remaining refundable
  amount; idempotent within a transaction.
- Payment status and booking status are separate.

## Check-in / attendance

- Check-in uses the authenticated actor identity (never hardcoded `system`, never client-submitted
  `actorId`).
- Duplicate scan prevention is atomic (row lock on `BookingQR` inside a transaction).
- QR codes are opaque token hashes; no personal data inside the QR.
- Attendance changes are authorized and audited.

## API response security

- Password hashes, refresh-token hashes and QR token hashes are never returned.
- Raw Prisma objects are not returned indiscriminately; sensitive fields are excluded (e.g. the
  embedded `customer` on bookings excludes `passwordHash`).
- Errors return standardized codes without stack traces or connection strings.

## Security configuration

- Environment validation rejects placeholder/weak secrets (`JWT_SECRET` >= 32 chars).
- CORS restricted to the configured frontend origin with credentials.
- Helmet (referrer policy, CSP). Swagger disabled in production.
- API port environment-configurable (`PORT`).
- No credentials or secrets committed in environment files.

## Findings

See `docs/SECURITY-FINDINGS-REGISTER.md` for the full register of findings identified during this
hardening and their remediation status.
