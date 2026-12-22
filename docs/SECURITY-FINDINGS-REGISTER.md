# Security Findings Register

| ID | Severity | Finding | Location | Phase | Status |
|----|----------|---------|----------|-------|--------|
| S-01 | Critical | `AuthRateLimitGuard` uses in-memory `Map`, returns `false` instead of HTTP 429, not shared across instances, no state cleanup | `backend/src/auth/rate-limit.guard.ts` | P4 | Open |
| S-02 | Critical | `JwtStrategy.validate` returns JWT payload without verifying user exists or `isActive` in DB; deactivated users retain access | `backend/src/auth/jwt.strategy.ts` | P4 | Open |
| S-03 | Critical | `AuthService.refresh` not atomic; no token family; no reuse detection; concurrent refresh with same token can both succeed | `backend/src/auth/auth.service.ts` | P4 | Open |
| S-04 | Critical | `LocationScopeGuard` returns `true` when no authenticated user (unauthenticated passes); returns `true` when no locationId; trusts client-submitted locationId | `backend/src/common/guards/location-scope.guard.ts` | P1 | Open |
| S-05 | Critical | `BookingsController.list` marked `@Public()` on authenticated booking list endpoint | `backend/src/bookings/bookings.controller.ts` | P1 | Open |
| S-06 | Critical | `BookingsService.listBookings` / `listPayments` honor client-supplied `customerId`/`locationId` filters — no ownership enforcement; IDOR | `backend/src/bookings/bookings.service.ts`, `payments.service.ts` | P1 | Open |
| S-07 | Critical | `BookingsService.getBooking` / `confirmBooking` / `cancelBooking` / `rescheduleBooking` — no booking-ownership or admin check | `backend/src/bookings/bookings.service.ts` | P1/P2 | Open |
| S-08 | Critical | `PaymentsService.getPayment` / `verifyPayment` / `refundPayment` — no ownership or authorized-staff check | `backend/src/payments/payments.service.ts`, `payments.controller.ts` | P1/P5 | Open |
| S-09 | Critical | `ReservationHoldsController.get` / `ReservationHoldsService.confirmHold` — no hold-ownership; confirm accepts arbitrary bookingReference without verifying booking belongs to hold customer | `backend/src/reservation-holds/*.ts` | P3 | Open |
| S-10 | Critical | `CheckInController.generateQr/scan/manual` hardcode `actorId='system'` or trust client-submitted `actorId`; never uses authenticated principal | `backend/src/check-in/check-in.controller.ts`, `check-in.service.ts` | P6 | Open |
| S-11 | Critical | `CheckInService.scan` duplicate-scan check (`findFirst` then `create`) is not atomic — concurrent scans create duplicate check-ins/attendance | `backend/src/check-in/check-in.service.ts` | P6 | Open |
| S-12 | High | `BookingsService.createBooking` silently ignores unknown/inactive/unavailable resources (`if (!resource) continue`) and does not validate resource belongs to location/facility | `backend/src/bookings/bookings.service.ts` | P2 | Open |
| S-13 | High | `PaymentsService.refundPayment` marks payment REFUNDED even for partial refunds; no cumulative refundable-amount tracking; no multiple partial refund support | `backend/src/payments/payments.service.ts` | P5 | Open |
| S-14 | High | No response DTOs — raw Prisma objects returned; no explicit stripping of passwordHash/refresh-token hashes/QR token hashes across all endpoints | All services | P7 | Open |
| S-15 | High | `RefreshToken` model has no `tokenFamilyId` — cannot revoke families on reuse detection | `backend/prisma/schema.prisma` | P4 | Open |
| S-16 | Medium | `CheckIn` has no uniqueness constraint — no DB-level duplicate prevention | `backend/prisma/schema.prisma` | P6 | Open |
| S-17 | Medium | `Booking` has no explicit state-machine transition validation; cancelled/rejected bookings can be confirmed via direct service call | `backend/src/bookings/bookings.service.ts` | P2 | Open |
| S-18 | Medium | `AuthService.logout` accepts `userId` param from controller without verifying it matches the authenticated principal | `backend/src/auth/auth.controller.ts`, `auth.service.ts` | P4 | Open |
| S-19 | Low | CI: `|| true` on lint and audit suppresses failures; no PostgreSQL service container; no dummy DATABASE_URL | `.github/workflows/ci.yml` | P9 | Open |
