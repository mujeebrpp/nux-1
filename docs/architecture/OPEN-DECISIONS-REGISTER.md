# Open Decisions Register — NuxWell Platform

Branch: `feature/security-hardening`
Source: `docs/architecture/REPOSITORY-ASSESSMENT.md`

Decisions below require business confirmation or architectural sign-off before implementation. Each is listed with context, options, and the decision owner where known. Do not treat absence of a decision as authorization to assume a default.

| # | Decision | Context / options | Owner | Status |
|---|----------|-------------------|-------|--------|
| OD-01 | Authoritative capacity accounting model | Option A: `CapacityAllocation` rows are source of truth; `Slot.bookedCount` removed or maintained as a derived column. Option B: `Slot.bookedCount` is source of truth; allocations are audit-only. Option C: keep both with a formally defined contract (not recommended — current source of inconsistency). | Architecture | OPEN |
| OD-02 | `/api` → `/api/v1` migration strategy | Option A: run both prefixes in parallel (global prefix aliasing) for one release cycle, then deprecate `/api`. Option B: switch to `/api/v1` immediately and update all clients. | Architecture | OPEN |
| OD-03 | Refresh token storage | Option A: continue `localStorage` (current) — simpler, XSS-exposed. Option B: secure HTTP-only cookies + CSRF protection — more secure, requires cookie auth rework and CORS changes. | Security | OPEN |
| OD-04 | Membership model and benefits | Shape of MembershipPlan/Membership, benefit types (discount, priority booking, free slots), eligibility rules, renewal/expiry semantics. | Product | OPEN |
| OD-05 | Cafe initial configuration | Initial: 5 tables, 6 seats/table, 30 total seats. Confirm these are editable configuration values; confirm whether seat count is derived (tables × seats) or independently configurable. | Product | OPEN |
| OD-06 | Farm crop categories | Ginger, sweet potato, leafy vegetable, hydroponics are modeled as resource categories only. Confirm no agronomic nutrient recommendations or yield targets are to be implemented. | Product | OPEN |
| OD-07 | `pgcrypto` extension in production | Migration `20261222000002_rate_limit` requires `CREATE EXTENSION IF NOT EXISTS pgcrypto`. Confirm production RDS/PostgreSQL grants allow this; if not, replace `gen_random_uuid()` with application-generated UUIDs. | DevOps | OPEN |
| OD-08 | Rate limiting enforcement | `RateLimit` table and `rate-limit.guard.ts` exist; confirm which endpoints are rate-limited, limits per tier, and whether the guard is wired globally or per-controller. | Engineering | OPEN |
| OD-09 | Role/permission seeding | Seed data for the 8 required roles and permission families. Confirm which roles exist today vs. need migration mapping for legacy `USER` records. | Security | OPEN |
| OD-10 | Refund workflow states | Confirm refund lifecycle: PENDING → APPROVED → COMPLETED/REJECTED; who approves; whether partial refunds require separate approval. | Finance | OPEN |
| OD-11 | Location timezone strategy | Asia/Kolkata initial; confirm whether locations may configure their own timezones and how DST transitions affect slot generation. | Engineering | OPEN |
| OD-12 | Notification provider channels | Confirm which of email/SMS/WhatsApp are in scope for MVP vs. future; provider credentials stored where (secrets manager vs env). | Product | OPEN |
| OD-13 | Playwright E2E execution target | E2E tests target `https://api.nux.localdev` / `https://app.nux.localdev`. Confirm CI execution uses the Docker network + locally-trusted CA, not a production endpoint. | QA | OPEN |

## How to close a decision
1. Record the chosen option and rationale in this register.
2. Update the affected architecture/design document.
3. Link the decision from any implementation that depends on it.
4. Mark status DECIDED (with date) or SUPERSEDED.

## Related existing decision documents (preserved, not replaced)
- `docs/decisions/allocation-accounting.md` — capacity allocation accounting rationale.
- `docs/decisions/authorization-matrix.md` — role → permission matrix.
- `docs/decisions/booking-state-machine.md` — booking status transitions.
- `docs/decisions/payment-refund-accounting.md` — payment/refund accounting.
- `docs/decisions/refresh-token-rotation.md` — refresh token rotation & reuse detection.
- `docs/decisions/open-decisions-register.md` — prior register (superseded by this file).
