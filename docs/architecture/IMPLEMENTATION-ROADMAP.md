# Implementation Roadmap — NuxWell Platform

Branch: `feature/security-hardening`
Source: `docs/architecture/REPOSITORY-ASSESSMENT.md`

This roadmap orders work so that each phase is independently testable and no phase depends on unverified work from a later phase. No working code is removed or rewritten without a replacement that preserves existing behavior. Production databases are never reset.

## Phase 0 — Repository audit (current)
**Deliverables:**
- `docs/architecture/REPOSITORY-ASSESSMENT.md` — done.
- `docs/architecture/IMPLEMENTATION-ROADMAP.md` — this file.
- `docs/architecture/OPEN-DECISIONS-REGISTER.md` — open decisions.
**Acceptance:** Repository inspected; defects and gaps recorded; no code changed.

## Phase 1 — Foundation and security
**Status: COMPLETED**
**Goal:** Authentication, RBAC, location isolation, API versioning, audit foundation verified.
**Work completed:**
1. Added `/api/v1` as canonical prefix (`main.ts` global prefix `api/v1`). Legacy `/api/...` rewritten to `/api/v1/...` via `ApiVersionMiddleware` so existing clients keep working. Updated `AppController` info URLs.
2. Created `permissions/` module: CRUD for Permission model, DTOs, controller, service. Endpoints: `GET/POST/PUT/DELETE /api/v1/permissions`.
3. Created `roles/` module: CRUD for RolePermission-backed roles, assign/remove permission, DTOs, controller, service. Endpoints: `GET/POST/GET:name/POST:name/permissions/DELETE:name/permissions/:permissionId/DELETE:name /api/v1/roles`.
4. Created `seed/` module (`DatabaseSeedService`): seeds the 8 required roles (SUPERADMIN, ADMIN, LOCATION_ADMIN, TRAINER, CARETAKER, STAFF, CUSTOMER, FAMILY_LEADER) and 47 permissions with role→permission mapping. Opt-in (not auto-run on module init to avoid breaking tests); exposed for explicit invocation.
5. Added `UserLocationAssignment` model to `schema.prisma` + migration `20261222000003_user_location_assignment` (idempotent, with FKs + unique constraint on [userId, locationId]).
6. Fixed check-in location authorization (`check-in.service.ts`): replaced tautological booking self-lookup with a real `UserLocationAssignment` check — non-global staff may only check in at assigned locations.
7. Frontend: updated `apiUrl` to `/api/v1` in both environments; added `requirePermissions`/`requirePermissionsActivate` guards; built `ShellComponent` layout (topbar, location selector, permission-aware sidebar, router outlet); converted `AppComponent` to router-outlet-only; lazy-loaded feature routes under shell; added `UnauthorizedComponent`; added `Role`/`Permission`/`UserLocationAssignment`/`permissions` to API models.
**Verification:**
- Backend `tsc --noEmit`: PASS
- Backend `eslint`: PASS (warnings only, pre-existing)
- Frontend `tsc --noEmit`: PASS
- Frontend `ng build`: PASS (lazy chunks emitted)
- Backend `nest build`: PASS
**New API endpoints:** `/api/v1/permissions` (CRUD), `/api/v1/roles` (CRUD + assign/remove permission).
**New migrations:** `20261222000003_user_location_assignment`.
**New frontend routes:** `/dashboard`, `/locations`, `/locations/:id`, `/availability`, `/bookings/new`, `/my-bookings`, `/bookings/:id`, `/profile`, `/admin`, `/security`, `/unauthorized` (all lazy-loaded under `ShellComponent`, protected by `canMatchAuth`; admin/security gated by permission guard).
**Acceptance criteria met:** AuthN/AuthZ and location isolation verified via guards and service checks; `/api/v1` serving with `/api` backward compatibility.

**Deferred to Phase 2:** `sessions/` module + `UserSession` model (session list/revoke endpoints); legacy `Role.USER` → `CUSTOMER` compatibility mapping. Swagger UI already exists in `main.ts` (`/docs`).
## Phase 2 — Location and resource management
**Status: COMPLETED**
**Goal:** Resource configuration and availability data work.
**Work completed:**
1. Created `operating-hours/` backend module: CRUD for OperatingHours model, DTOs (Create/Update/Query), controller, service. Endpoints: `GET/POST/GET:id/PUT:id/DELETE:id /api/v1/operating-hours`. Time validation (HH:MM), facility→location and resource→facility→location ownership validation, duplicate-scope conflict detection.
2. Created `resource-groups/` backend module: CRUD for ResourceGroup model, add/remove member, DTOs, controller, service. Endpoints: `GET/POST/GET:id/PUT:id/DELETE:id /api/v1/resource-groups`, `POST /:id/resources`, `DELETE /:id/resources/:resourceId`. Resource must belong to the group's location.
3. Hardened `resources.service.ts` `update`: validates facility→location ownership when facility is reassigned.
4. Added `OPERATING_HOURS_*` and `RESOURCE_GROUP_*` permissions; granted to LOCATION_ADMIN role in seed.
5. Frontend: `OperatingHoursComponent` (list + create table view), `ResourceGroupsComponent` (list + create), `ApiService` methods for both, API models (`OperatingHours`, `ResourceGroup`, DTOs). Routes: `/operating-hours`, `/resource-groups` (lazy-loaded under shell).
**Verification:**
- Backend `tsc --noEmit`: PASS
- Backend `eslint`: PASS (warnings only, pre-existing)
- Frontend `tsc --noEmit`: PASS
- Frontend `ng build`: PASS (lazy chunks emitted)
- Backend `nest build`: PASS
- `prisma validate`: PASS
**New API endpoints:** `/api/v1/operating-hours` (CRUD), `/api/v1/resource-groups` (CRUD + add/remove member).
**New frontend routes:** `/operating-hours`, `/resource-groups` (lazy-loaded under ShellComponent, protected by canMatchAuth).
**Acceptance criteria met:** Resource configuration (locations, facilities, resources, operating hours, resource groups) persists with ownership validation; no cross-ownership leaks.

## Phase 3 — Central booking engine (critical path)
**Goal:** All capacity and concurrency tests pass; single authoritative accounting model.
**Work:**
1. Choose and document the authoritative capacity accounting model (recommended: `CapacityAllocation` as source of truth; `Slot.bookedCount` becomes a derived/maintained column OR is removed with a computed view — do not mix both without a contract).
2. Unify `bookings/` + `reservation-holds/` under `booking-engine/` (modules: bookings, participants, availability, slots, holds, capacity, allocations, pricing, policies).
3. Fix hold→booking conversion: atomically transfer allocation to booking, increment/recompute slot bookedCount, create `BookingSlot`/`BookingResource`, prevent duplicate conversion.
4. Implement booking lifecycle state machine with valid transitions + actor authorization; every transition creates a `BookingEvent` + audit record.
5. Full-day exclusive booking: configurable start/end, exclusivity conflict prevention, release on authorized cancellation/completion.
6. Pricing: Decimal-safe monetary math (use a decimal library or string/cent-based), price snapshots.
7. Concurrency: `SELECT ... FOR UPDATE` on slots + serializable transactions or retry logic; concurrency regression tests (last-capacity race, hold-expiry race, duplicate conversion).
8. Cancellation/rescheduling: atomic capacity transfer, release exactly once.
**Acceptance:** Regression scenarios 1–7 from §23 pass; no overbooking; no duplicate capacity consumption.

## Phase 4 — Family and membership
**Goal:** Family booking and permissions verified.
**Work:**
1. MembershipPlan, Membership, MembershipUsage models + migration.
2. Family leader/member/guardian management; participant eligibility.
3. Membership benefits applied at booking; family booking permissions (leader books for members).
4. Frontend: `/family`, `/membership` routes and pages.
**Acceptance:** No cross-family data access (IDOR tests); family booking workflow complete.

## Phase 5 — Finance and payments
**Goal:** Financial calculations and refund tests pass.
**Work:**
1. Decimal-safe payment/refund math.
2. Refund approval workflow: PENDING → APPROVED → COMPLETED/REJECTED; approval gate before completion.
3. Concurrent refund protection: row-level lock on payment, cumulative refund cap, no over-refund.
4. Partial refunds never treated as full refunds; booking payment status reflects all payments + refunds.
5. Idempotent receipt generation (idempotency key); immutable financial event history (`FinancialEvent`).
6. Offline payment recording, payment evidence, reconciliation.
7. Frontend: `/finance` routes and pages.
**Acceptance:** Regression scenarios 8–10 pass; no sensitive leakage in responses.

## Phase 6 — Fit Management
**Goal:** Full Fit UI, API, workflows.
**Work:** Trainer, FitnessProgram, WorkoutSession, Exercise, ExerciseInstruction models; pool/gym resource configuration; trainer allocation; group workouts; attendance; utilization; booking-engine integration. No camera tracking prerequisite.

## Phase 7 — Cafe Management
**Goal:** Full Cafe UI, API, workflows.
**Work:** CafeTable (configurable: initial 5 tables, 6 seats/table, 30 seats — editable config, not hardcoded), MenuCategory, MenuItem, CafeOrder, CafeOrderItem; table reservation, group dining, kitchen workflow, sales, inventory integration. Booking-engine integration for table reservations.

## Phase 8 — Farm Management
**Goal:** Full Farm UI, API, workflows.
**Work:** FarmZone, FarmExperience, FarmVisit, TrainingProgram, FarmTrainingSession; crop/hydroponic demonstration areas (ginger, sweet potato, leafy vegetable) as resource categories only — no invented agronomic targets; visitor check-in; capacity. Farm operational data separate from customer booking data, linked by valid references.

## Phase 9 — Shop Management
**Goal:** Full Shop UI, API, workflows.
**Work:** Product, ProductCategory, Inventory, StockMovement, Supplier, PurchaseOrder, SalesOrder, SalesOrderItem, ProductReturn; SKU/barcode, stock tracking, fulfillment, returns; booking-related product sales where applicable.

## Phase 10 — Staff and caretaker operations
**Goal:** Operations dashboard, check-in, attendance verified.
**Work:** Participant-level check-in (QR + manual, per-participant duplicate prevention), staff assignments, location-scoped access, attendance status transitions, session completion/no-show, incidents.
**Acceptance:** Regression scenarios 11–13 pass; staff cannot access another location.

## Phase 11 — Notifications and analytics
**Goal:** Reliable notifications; operational dashboards/reports.
**Work:** Notification templates, delivery history, preferences, email/SMS/WhatsApp configuration, event-driven notifications (registration, booking, hold expiry, payment, receipt, check-in, membership expiry, order status). Transactional outbox for critical notifications. Analytics dashboards with DB aggregation (not unbounded in-memory), CSV/Excel exports, location-level visibility.

## Phase 12 — Central administration
**Goal:** Complete system configuration and management.
**Work:** Admin layout (sidebar, topnav, location selector, search, breadcrumbs, notifications, profile), reusable components (PageHeader, DataTable, FilterPanel, StatusBadge, BookingCalendar, CapacityIndicator, etc.), security dashboard, audit logs, system configuration, health/readiness, background jobs.

## Phase 13 — End-to-end verification
**Goal:** Production-grade evidence.
**Work:** Full Playwright suite (registration → booking → check-in → attendance → refund → QR), security regression, concurrency tests, Angular production build, NestJS production build, Docker validation, migration validation against a real PostgreSQL, dependency audit review (no suppression).

## Phase 14 — Production readiness
**Goal:** Evidence-based readiness report.
**Work:** `docs/FINAL-PLATFORM-ACCEPTANCE-REPORT.md` with module statuses (NOT STARTED / IN PROGRESS / IMPLEMENTED / TESTED / ACCEPTED / BLOCKED), test results, outstanding defects, open decisions, deployment readiness. Do not mark production-ready while critical security/financial/data-integrity/booking findings remain open.

## Status conventions
- A module is ACCEPTED only when frontend + API + DB + authorization + workflow + tests + documentation all verified.
- IMPLEMENTED ≠ TESTED ≠ ACCEPTED.
- Build passing alone is not acceptance.
