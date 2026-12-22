# Repository Assessment — NuxWell Platform

Branch: `feature/security-hardening`
Latest commit: `046bcdf` — "Security hardening and booking-integrity remediation"
Working tree: 2 modified migration files (uncommitted), no other uncommitted changes.

## 1. Existing functionality

### Backend (NestJS, `backend/src`)
One NestJS application with a global `api` prefix (NOT `/api/v1`). Registered modules:

- `auth` — register, login, refresh with token-family rotation, logout. Bcrypt password hashing, JWT access tokens, hashed refresh tokens stored in DB with reuse detection and family revocation.
- `users` — CRUD with pagination, role-based access, password rehash on change, role-change authorization (admin-only, self-change forbidden).
- `audit` — audit-log service/module.
- `health` — `/api/health` and `/api/health/database` endpoints; no connection-string leakage.
- `locations`, `facilities`, `resources` — location/facility/resource CRUD.
- `families` — family CRUD with leader and members.
- `booking-catalog` — booking categories, packages, prices.
- `scheduling` — schedule templates, slot generation jobs/logs.
- `availability` — availability query, calendar, slot validation, resource listing.
- `bookings` — booking create/confirm/cancel/reschedule with a state machine (PENDING, HELD, CONFIRMED, APPROVED, REJECTED, CANCELLED, COMPLETED, NO_SHOW), capacity accounting via `Slot.bookedCount` + `CapacityAllocation`, booking events.
- `reservation-holds` — hold create/get/confirm/release, expiry job, capacity allocation per hold.
- `payments` — payment creation, listing, verification (staff/admin only), refunds with cumulative aggregation, idempotent receipt generation.
- `check-in` — QR generation, QR scan with duplicate prevention, manual check-in, attendance, booking completion/no-show.
- `holidays`, `maintenance` — holiday and maintenance CRUD.
- `notifications` — notification CRUD.

Common layer:
- `JwtAuthGuard`, `RolesGuard` (`@RequireRoles`), `PermissionsGuard` (`@RequirePermissions`), `LocationScopeGuard` (`@RequireLocation`).
- `CurrentUser` decorator, `AuthUser` type.
- `AllExceptionsFilter` — standardized `{ success, error, timestamp, path }` error responses; no stack/connection-string leakage.
- `CurrentUser` decorator, `AuthUser` type.

### Database (Prisma + PostgreSQL)
`backend/prisma/schema.prisma` (706 lines) with enums `Role`, `BookingStatus`, `PaymentStatus`, `PaymentMethod`, `ResourceCategory`, `SlotType`, `HoldStatus`, `CheckInMethod`, `AttendanceStatus`. Models include User, RefreshToken, AuditLog, RateLimit, Permission, RolePermission, Location, Facility, Resource, ResourceGroup, ResourceGroupMember, OperatingHours, Family, FamilyMember, BookingCategory, BookingPackage, PackageResource, BookingPrice, BookingRule, ScheduleTemplate, Slot, SlotResource, SlotGenerationJob, SlotGenerationLog, Holiday, Maintenance, Booking, BookingSlot, BookingResource, ReservationHold, CapacityAllocation, BookingEvent, BookingCancellation, BookingReschedule, Payment, Refund, Receipt, BookingQR, CheckIn, Attendance, Notification, NotificationTemplate, OperationalIssue.

Migrations:
- `20261221115722_init` — User table only.
- `20261222000000_booking_domain` — full booking domain (35 KB).
- `20261222000001_security_hardening` — RefreshToken table + tokenFamily + indexes (modified in working tree: made idempotent with CREATE TABLE IF NOT EXISTS).
- `20261222000002_rate_limit` — RateLimit table + pgcrypto (modified in working tree: added CREATE EXTENSION IF NOT EXISTS pgcrypto).

### Frontend (Angular standalone, `frontend/src/app`)
One Angular application (Angular 22, no Angular Material, no Tailwind). Standalone components, functional guards/interceptors.

Routes (`app.routes.ts`): home, login, register, dashboard, locations, locations/:id, availability, bookings/new, my-bookings, bookings/:id, profile. All feature routes guarded by `canMatchAuth`.

Core: `AuthService` (localStorage token/session), `AuthGuard`, `ErrorInterceptor`, `TokenInterceptor`, `ApiService`.
Features: auth (login/register), booking (availability, booking-new), bookings (my-bookings, booking-detail), dashboard, locations (list/detail), profile.

Models: `api.models.ts` with shared typed models (User, AuthResponse, BookingCategory, BookingPackage, Booking, etc.).

### Infrastructure
- `docker-compose.yml` — Angular (4260), NestJS (3060), PostgreSQL 16, Caddy 2 reverse proxy with local TLS on `app.nux.localdev` / `api.nux.localdev`. Persistent `postgres_data` volume. PostgreSQL port published to host only for local admin. Non-root containers, `cap_drop: ALL`, `no-new-privileges`.
- `docker/caddy/Caddyfile` — HTTPS reverse proxy; Swagger at `/docs`.
- `docker/postgres/init/01-init.sql`.
- Scripts: start/stop/restart/logs/health-check/backup/restore/reset (PowerShell + Bash).
- `.env.example` (placeholders, not committed); `.env` is gitignored and contains local dev secrets (expected, not committed).

### CI (`.github/workflows/ci.yml`)
Jobs: backend-deps, frontend-deps, typecheck (matrix backend/frontend), lint, backend-build, frontend-build, backend-unit-tests, integration-tests (postgres:15 service + `prisma migrate deploy`), prisma-validation, security-audit (matrix backend/frontend, `--audit-level=moderate`). Node 24 pinned. No `|| true` suppression. `npx prisma generate` before build/tests.

### Tests
Backend: `test/app.e2e.ts`, `test/auth.security.spec.ts`, `test/security.integrity.spec.ts`, `src/users/users.service.spec.ts`. Frontend: `src/app/home/home.spec.ts`, `src/app/services/api.service.spec.ts`. E2E (Playwright): `e2e/platform.spec.ts`, `e2e/security.spec.ts`.

### Documentation
Existing docs under `docs/` (architecture, api, database, decisions, development, operations, qa). Notable: `docs/decisions/allocation-accounting.md`, `authorization-matrix.md`, `booking-state-machine.md`, `payment-refund-accounting.md`, `refresh-token-rotation.md`, `open-decisions-register.md`; `docs/qa/ci-remediation-report.md`, `test-strategy.md`, `security-test-report.md`, `playwright-report.md`, `acceptance-criteria.md`.

---

## 2. Existing reusable components

- Auth: registration/login/refresh/logout with refresh-token rotation and reuse detection.
- RBAC: roles + permissions guards, `PermissionsGuard` queries `RolePermission`; SUPERADMIN implicit grant.
- Location scoping: `LocationScopeGuard` (though implementation is booking/family-derivation based, weak — see defects).
- Standardized error responses via `AllExceptionsFilter`.
- Pagination helper (`paged`) used in bookings/payments services.
- Reference generator (`reference(prefix)`) for booking/hold/payment references.
- Capacity accounting primitives: `Slot.bookedCount` + `CapacityAllocation` (inconsistent — see defects).
- Health endpoints that redact connection strings.
- CORS restricted to configured origin with credentials.

---

## 3. Missing modules

Per the mandated module structure (backend/src) and business areas, the following are **absent** (no source module, no API, no frontend):

- `roles/`, `permissions/` — Permission and RolePermission exist in the Prisma schema but there is no NestJS module/controller/service to manage them. No seed data for the required roles (SUPERADMIN, ADMIN, LOCATION_ADMIN, TRAINER, CARETAKER, STAFF, CUSTOMER, FAMILY_LEADER) or permissions.
- `sessions/` — UserSession model absent; no session listing/revocation API.
- `finance/`, `receipts/`, `refunds/` — receipts and refunds live inside `payments`; no dedicated finance dashboard/aggregation APIs.
- `staff/`, `attendance/` — attendance lives inside `check-in`; no staff assignment/management module.
- `fit/`, `cafe/`, `farm/`, `shop/` — **entirely absent**. No trainers, programs, exercises, cafe tables/menu/orders, farm zones/experiences/visits, shop products/inventory/orders.
- `analytics/` — no analytics/reporting/export APIs.
- `system/` — no system settings API.
- `booking-engine/` — no unified module; booking logic is split across `bookings` and `reservation-holds`.
- Frontend features: fit, cafe, farm, shop, family, membership, finance, operations, scheduling, resources, maintenance, notifications, analytics, admin, security. Only portal-ish routes exist.

Frontend structure does not match the mandated `core/shared/features` layout (no shared UI component library, no permission-aware navigation, no lazy-loaded feature modules).

---

## 4. Incomplete workflows

- **Booking wizard** — frontend `booking-new.ts` is a single-step form (category/package only), not the mandated 13-step guided wizard. No hold creation, no payment step, no QR pass generation.
- **Hold → booking conversion** — `confirmHold` with `bookingReference` transfers the `CapacityAllocation` from hold to booking but **never increments `Slot.bookedCount`** and creates no `BookingSlot`/`BookingResource`. After conversion the slot's bookedCount undercounts actual demand → capacity leak / overselling.
- **Cancellation capacity release** — `cancelBooking` releases allocations and decrements `bookedCount`, but `bookedCount` was never incremented for hold-backed allocations consistently (see above).
- **Full-day exclusive booking** — `Slot.isExclusive` exists but no exclusive booking workflow, conflict validation, or configurable start/end.
- **Family booking** — `familyId` exists on Booking but no family participant selection, membership-benefit application, or family booking permissions.
- **Membership** — `MembershipPlan`/`Membership` models absent from schema; no membership assignment/renewal/benefits.
- **Participant-level check-in** — `CheckIn.participantId` and `Attendance.participantId` exist, but scan/completion is per-booking, not per-participant; no duplicate prevention per participant.
- **Cafe order, Farm visit, Shop order** — no workflows at all.
- **Refund approval workflow** — refunds are created `COMPLETED` immediately; no PENDING/APPROVED states or approval gate.
- **Receipt idempotency** — `generateReceipt` returns existing receipt if present (idempotent by booking), but not keyed by idempotency token for payment-level receipts.

---

## 5. Security vulnerabilities (verified against source)

1. **Cross-location check-in bypass** (`check-in.service.ts:96-106`): the TRAINER/CARETAKER location check queries `booking.findFirst({ where: { id: booking.id, locationId: booking.locationId } })`, which is tautologically true for the booking just loaded. A staff member can check in at any location. No `UserLocationAssignment` enforcement.
2. **No permission seeds** — required roles/permissions exist only in schema; no API or data to assign `LOCATION_ADMIN`, `CARETAKER`, etc.
3. **Refresh token in localStorage** (frontend) — accessible to XSS; no secure cookie strategy (acceptable for dev, must be documented as a production decision).
4. **`RateLimit` table exists but no rate-limit middleware enforces it** — rate-limit guard exists (`auth/rate-limit.guard.ts`) but its wiring/enforcement is unverified.
5. **No CSRF protection** — cookie auth not used (token in localStorage), so CSRF is not applicable today; must be revisited if cookie auth is adopted.
6. **Sensitive values in `.env`** — local dev `.env` contains real secrets; gitignored, but must never be committed. CI uses dummy non-secret URL.
7. **Password minimum length** — `RegisterDto`/validation appears present (unit-tested), but no complexity policy documented.

No exposure of password hashes, refresh token hashes, QR token hashes, or connection strings in API responses (verified via tests/filter).

---

## 6. Database inconsistencies

1. **Mixed capacity accounting (critical)** — `Slot.bookedCount` is incremented for confirmed bookings (`bookings.service.ts:263-266`), while holds consume capacity via `CapacityAllocation` rows counted separately (`reservation-holds.service.ts:59-69`). Availability subtracts both (`availability.service.ts:56-58`). After hold→booking conversion, the allocation moves to `bookingId` but `bookedCount` is never incremented → **capacity leak**. Conversely, if a booking's allocation is counted in both `bookedCount` and an active `CapacityAllocation`, capacity is double-counted. No single authoritative accounting contract exists.
2. **`Resource.capacity` vs `Resource.quantity`** — both exist with no documented distinction or usage contract.
3. **`Booking.totalAmount`** is `Decimal` but `bookings.service.ts:163` computes `totalAmount = Number(price.price) * participants` using floating-point — not decimal-safe.
4. **`Slot.capacity` default** — no default; `maxBookingsPerSlot` on `ScheduleTemplate` defaults to 10 but is unused by booking logic.
5. **`SlotGenerationJob.status`** is a free-form `String` with no enum constraint.
6. **`Maintenance.status`**, `Booking.bookingType`, `BookingEvent.action` are free-form strings.
7. **`Family.leaderId` → `User.id`** relation has no `onDelete` behavior; deleting a leader user would violate FK (Prisma default no action for implicit relation without onDelete).
8. **`Booking.familyId`** optional but no participant eligibility/family membership validation at booking time.

---

## 7. Technical debt

- API prefix is `/api`; target is `/api/v1`. No versioning/migration strategy in code.
- No OpenAPI/Swagger setup visible in `main.ts`/`app.module.ts` despite `@nestjs/swagger` dependency; docs say Swagger at `/docs` but no `DocumentBuilder`/`SwaggerModule` configuration found.
- `dist/`, `backend/.cache/`, `frontend/.angular/` build artifacts are present in the working tree (gitignored).
- Frontend has no UI component library, no Angular Material, no shared design tokens, no reactive-forms-based feature modules beyond auth/booking.
- Backend services use floating-point `Number()` for money in multiple places.
- Error codes are not centralized (ad hoc strings in exception filter).
- No idempotency-key support on booking confirmation/payment recording/refund.

---

## 8. CI failures

Locally (Node 22.23.4), **all 4 backend test suites fail to run** because `@nestjs/common` is `"type": "module"` and Jest on Node 22 cannot `require(esm)`. CI uses Node 24, which resolves this — the failure is local-environment-only, not a code defect. The CI config itself looks correct.

- `jest.config.js` has `transformIgnorePatterns: []` (intends to transform node_modules) but the ESM require limitation remains on Node 22.
- Dependency audit uses `--audit-level=moderate`; any moderate+ vulnerability fails the job (no suppression).
- `prisma migrate deploy` runs against the ephemeral CI postgres service before integration tests.
- Migration `20261222000002_rate_limit` runs `CREATE EXTENSION IF NOT EXISTS pgcrypto` — requires superuser or extension privileges; OK in CI postgres but may fail in restricted production environments.

Not yet confirmed whether CI passes end-to-end (no CI run observed in this session).

---

## 9. Migration risks

- `20261222000001_security_hardening` working-tree change makes RefreshToken creation idempotent — good for re-application, but if applied to a DB where RefreshToken already exists with different columns, `CREATE TABLE IF NOT EXISTS` silently skips and the column-add logic was removed (original added `tokenFamily` via ALTER TABLE). Risk: schema drift if migration is re-run against a partially migrated DB.
- `20261222000002_rate_limit` working-tree change adds `CREATE EXTENSION IF NOT EXISTS pgcrypto` — idempotent and safe.
- No migration for the missing Membership, UserSession, StaffAssignment, Fit/Cafe/Farm/Shop domain models — new migrations must be additive only.
- Production databases must never be reset (`prisma migrate reset` is in package.json but must not be used against production).

---

## 10. Recommended implementation sequence

1. **Phase 0 — Repository audit** (this document): record assessment, roadmap, open decisions.
2. **Phase 1 — Foundation & security**: add `/api/v1` versioning (keep `/api` working via alias or global prefix migration), complete roles/permissions/sessions modules, seed required roles/permissions, fix check-in location authorization, add Swagger configuration, fix frontend shell/layout.
3. **Phase 2 — Core data & resource management**: complete locations/facilities/resources/operating-hours/holidays/maintenance APIs; add missing models (UserSession, StaffAssignment) via additive migrations.
4. **Phase 3 — Central booking engine**: unify booking/holds under `booking-engine/`, adopt ONE authoritative capacity accounting model (allocation-based is recommended; deprecate `bookedCount` or keep it as a derived column with a trigger/contract), fix hold→booking conversion to transfer capacity atomically, add full-day exclusivity, add concurrency regression tests.
5. **Phase 4 — Family & membership**: MembershipPlan/Membership models, family participants, benefits, family booking permissions.
6. **Phase 5 — Finance**: dedicated refund approval workflow (PENDING→APPROVED→COMPLETED), row-locked concurrent refund protection, receipt idempotency keys, finance aggregation.
7. **Phase 6–9 — Fit/Cafe/Farm/Shop**: domain modules with centralized booking engine integration (no independent booking engines).
8. **Phase 10 — Operations**: participant-level check-in, staff location enforcement, QR/manual check-in race tests.
9. **Phase 11 — Notifications & analytics**: outbox pattern, dashboards, CSV/Excel exports.
10. **Phase 12 — Central administration**: admin UI, security dashboard, system config.
11. **Phase 13 — E2E verification**: full Playwright suite, concurrency tests, production builds, Docker validation.
12. **Phase 14 — Production readiness**: FINAL-PLATFORM-ACCEPTANCE-REPORT.md.

---

## 11. Phase 0 open decisions (see OPEN-DECISIONS-REGISTER.md)

- Single authoritative capacity accounting model (allocation-based vs bookedCount-based).
- `/api` → `/api/v1` migration strategy.
- Refresh token storage (localStorage vs secure HTTP-only cookie).
- Membership model shape and benefit semantics.
- Cafe/Farm/Shop domain boundaries and seed configuration (5 tables / 6 seats / 30 seats).
- pgcrypto extension privilege in production.
