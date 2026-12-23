# User Access Audit — Nux Platform (9 seeded accounts)

**Date:** 2026-12-23
**Method:** Playwright MCP browser automation against `https://app.nux.localdev`, backed by direct
API and PostgreSQL inspection. Every one of the nine seeded accounts was signed in through the real
login form, its sidebar and every application route were visited, and console output was captured.

---

## 1. Scope

| # | Role | Email | Password | Permissions before | Permissions after |
|---|------|-------|----------|--------------------|-------------------|
| 1 | Super Admin | superadmin@nux.test | `NuxTest123!` | 122 | 147 |
| 2 | Platform Admin | admin@nux.test | `NuxTest123!` | 122 | 147 |
| 3 | Location Admin | location-admin@nux.test | `NuxTest123!` | 103 | 123 |
| 4 | Club Trainer | trainer@nux.test | `NuxTest123!` | 9 | 12 |
| 5 | Caretaker | caretaker@nux.test | `NuxTest123!` | 4 | 7 |
| 6 | Front Desk Staff | staff@nux.test | `NuxTest123!` | 9 | 13 |
| 7 | Test Customer | customer@nux.test | `NuxTest123!` | 7 | 10 |
| 8 | Family Leader | family-leader@nux.test | `NuxTest123!` | 7 | 10 |
| 9 | Standard User | user@nux.test | `NuxTest123!` | 7 | 10 |

All nine accounts exist, are active and hold a bcrypt password hash. All nine sign in successfully.

---

## 2. Issues found and fixed

### I-1 — The booking journey was impossible (Critical)

`BookingCategory`, `BookingPackage`, `BookingPrice` and `BookingRule` were all **empty**. The
"New Booking" screen rendered the *Select Booking Category* heading with zero options, so
**Create Booking stayed disabled forever** and no member role could ever place a booking. The
customer flow (locations → facility → availability → book) dead-ended at the last step for
Customer, Standard User, Family Leader, Front Desk Staff and Club Trainer.

**Fix:** `backend/src/seed/database-seed.service.ts` now seeds the catalogue — 4 categories
(Fitness Class, Swimming Lane, Yoga Studio, Farm Visit), 5 packages with prices, and one rule per
category (no advance requirement, 90-day window, no approval/payment precondition). Verified:
a Customer now selects a category, picks a package and creates booking `BK-GF90ABCJ`, which appears
in My Bookings and consumes slot capacity (10 → 9 left).

### I-2 — "My Bookings" pointed at a route that did not exist (High)

The sidebar item was `path: '/bookings'`, but the route is `/my-bookings`. `/bookings` fell
through to the catch-all `**` and redirected to the home page, so **every one of the nine users
clicking "My Bookings" landed on the home page instead of their bookings**.

**Fix:** the nav item now points to `/my-bookings`, and a `{ path: 'bookings', redirectTo: 'my-bookings' }`
route was added so existing links and bookmarks still work. Verified: `/bookings → /my-bookings`.

### I-3 — No route-level authorization (High)

`requirePermissions` / `requirePermissionsActivate` existed in
`frontend/src/app/core/guards/permission.guard.ts` but were **never applied to any route**. Hiding a
sidebar entry was the only protection: any authenticated user could type the URL of a hidden page
and reach it. A Club Trainer could open `/admin/config`, `/finance`, `/cafe`, `/shop`, `/operations`,
`/notifications`, `/membership`, `/family`, `/operating-hours` and `/resource-groups`; a Location
Admin could open `/admin/config`. Where the backend enforced a permission the user received a bare
403 that surfaced as an **empty page and a console error with no message**.

**Fix:** `frontend/src/app/app.routes.ts` now guards every feature route with the same permission
code the sidebar uses to decide visibility, and a denied route redirects to `/unauthorized`.
Verified across all nine roles: each account reaches exactly the pages its sidebar shows, and every
other route lands on "Not authorized — Your account does not have permission to view this page" with
zero console errors.

### I-4 — 27 permission codes used by the backend were missing from the catalogue (High)

`@RequirePermissions(...)` referenced 27 codes that had no row in the `Permission` table, so
`PermissionsGuard` could never find them as granted:

`BOOKING_COMPLETE`, `CATEGORY_CREATE/UPDATE/DELETE`, `PACKAGE_CREATE/UPDATE`, `FACILITY_DELETE`,
`FAMILY_CREATE/UPDATE/DELETE`, `HOLIDAY_CREATE/UPDATE/DELETE`, `LOCATION_DELETE`,
`MAINTENANCE_DELETE`, `NOTIFICATION_CREATE/UPDATE`, `PERMISSION_READ/CREATE/UPDATE/DELETE`,
`QR_GENERATE`, `RESOURCE_DELETE`, `ROLE_DELETE`, `SCHEDULE_DELETE`.

Consequences: **Platform Admin and Location Admin were locked out** of those endpoints (403) — the
Platform Admin was blocked from creating families, categories, packages, permissions, roles and
deleting locations/resources. `FAMILY_CREATE` existed nowhere at all, so **the Family Leader role
could not perform its one job** — creating a family and adding members returned 403 for every role
except Super Admin.

**Fix:** all 27 codes added to the catalogue (122 → 147) and granted where they belong. Verified:
`POST /families` now returns 201 for Family Leader, Customer and Platform Admin; Location Admin is
intentionally excluded (it does not own member families).

### I-5 — `FAMILY_UPDATE` was not scoped to the family leader (High)

`families.service.update()` applied the update to any family by id. Every other family operation
(`addMember`, `updateMember`, `removeMember`) already checked `family.leaderId !== actorId`, so this
was an inconsistency that let a member with `FAMILY_UPDATE` modify somebody else's family.

**Fix:** `families.service.ts` now requires the caller to be the family leader or a platform admin,
matching the pattern used in `bookings.service.ts`, `payments.service.ts` and `check-in.service.ts`.

### I-6 — The auth rate limiter locked out the whole platform (Medium)

`AuthRateLimitGuard` kept a single bucket per IP shared by login, register and refresh. Because
every request reaches the backend through the Caddy proxy, they all arrive from the proxy's
address — so the bucket was effectively platform-wide. During this audit the **ninth login returned
HTTP 429**, and refresh traffic could starve out logins entirely.

**Fix:** the limiter now keeps one bucket per endpoint class (`login`, `register`, `refresh`), plus a
per-account login bucket and a coarser per-IP bucket that still catches credential stuffing.
Verified: all nine accounts signed in successfully in a single run.

### I-7 — Duplicate `admin` route (Medium)

`app.routes.ts` declared `path: 'admin'` twice — once for the `AdminLayoutComponent` with children
and once for a standalone `AdminComponent` ("Administration module is under construction"). Angular
matches the first, so the second was unreachable dead code.

**Fix:** the duplicate route and the orphaned `features/admin/admin.ts` file were removed.

### I-8 — No reference data, so every dashboard was empty (Medium)

The seed created locations, facilities, schedules, slots, permissions and users — and nothing else.
`BookingCategory`, `MembershipPlan`, `Resource`, `ResourceGroup`, `Trainer`, `FitnessProgram`,
`WorkoutSession`, `CafeTable`, `MenuItem`, `Product`, `Inventory`, `Supplier`, `FarmZone`,
`FarmExperience`, `FarmTrainingSession`, `StaffAssignment`, `Incident`, `Notification`,
`SystemSetting`, `OperatingHours`, `Family` and `FamilyMember` were all empty, so **each module
page reported "nothing configured" for all nine roles**, including Super Admin.

**Fix:** `seedReferenceData()` seeds 72 representative rows across all of the above, and
`seedBookingCatalog()` seeds 18 catalogue rows. The seed stays idempotent — re-running it creates
nothing new.

### I-9 — Role grants were only applied when a role was created (Medium)

`seed()` granted permissions to a role only inside the `if (!existing)` branch. Since the nine roles
already existed, **any change to the grant map would never reach existing accounts** — the newly
added permissions would have been silently dropped for the running database.

**Fix:** the seed now reconciles the grant map for existing roles and grants any missing permission
on every boot. This is also what made the I-4 and I-6 fixes apply to the live accounts.

### I-10 — Raw identifiers instead of names (Low)

The booking detail page printed `Location: 7b42004d-…` and `Category: 7b42004d-…` even though the
API already returns the related `location`, `category` and `package` objects. The availability and
new-booking pages showed the location id as well.

**Fix:** `booking-detail.ts`, `booking-new.ts` and `availability.ts` now resolve and display names.

### I-11 — Duplicate entries in the permission catalogue (Low)

`FACILITY_CREATE` and `RESOURCE_CREATE` were listed twice in `REQUIRED_PERMISSIONS`, so the
catalogue silently held 147 rows while the seed reported 149.

**Fix:** the duplicates were removed and `seed()` now de-duplicates and logs a warning if a code
repeats, so the count can never drift again.

---

## 3. Deliberate scoping decisions

- **Location Admin has no `FAMILY_*` permissions.** Families are member-side groups; a location
  administrator does not create them. It keeps read access (the endpoint is public) and can still
  administer the location's own facilities, resources, catalogue, staff, incidents and schedules.
- **Club Trainer and Caretaker get `LOCATION_READ`.** The dashboard shows every member a
  "Browse Locations" action and the booking journey starts there; the sidebar and the route guard
  must agree.
- **Member roles get `FAMILY_CREATE` / `FAMILY_UPDATE`.** `familiesService.create()` scopes the
  family to the requesting user, so a member can only ever manage their own family.
- **`FAMILY_DELETE` stays platform-admin only.** `familiesService.remove()` is not scoped to the
  leader, so the permission is not granted to any member role.

---

## 4. Verification

Re-run against the rebuilt stack after the fixes:

- All nine accounts sign in; all nine role/permission combinations match the table in section 1.
- Every route for every role lands either on the page the sidebar advertises or on
  `/unauthorized` — **no console errors on any of the 234 route visits**.
- `/bookings` redirects to `/my-bookings`.
- End-to-end booking as Customer: locations → facility → availability → Book → category → package
  → Create Booking → booking detail → My Bookings, with no errors.
- `POST /families` → 201 for Family Leader, Customer and Platform Admin.
- Catalogue count 147, matching the seed.

## 5. Known remaining items (not changed)

- **The backend Jest suite cannot execute on this machine.** All five suites fail to load with
  `Must use import to load ES Module: node_modules/@nestjs/common/utils/load-package.util.js`.
  This is a pre-existing Node 22 / NestJS 12 incompatibility — Jest needs Node ≥ 24.9 for native
  `require(esm)`, or an ESM-aware transform. Suites that this work never touched fail identically.
  The changes here are therefore covered by `tsc --noEmit`, the live API and the browser audit
  rather than by unit tests.
- **Location cards are `<div (click)>` rather than links**, so the list is not keyboard accessible
  and has no link semantics.
- The Docker backend watcher restarts on every source edit, which is noisy during development.
