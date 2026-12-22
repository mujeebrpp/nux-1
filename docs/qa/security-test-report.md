# Security Test Report

## Test coverage (backend `test/security.integrity.spec.ts`)

### Authorization / data isolation
- Anonymous request to protected booking endpoint → 401
- Customer cannot read another customer's booking (IDOR) → 403
- Customer can read their own booking → 200 (passwordHash absent)
- Customer cannot list other customers' bookings via customerId filter → customerId overridden to authenticated principal
- Admin can list bookings filtered by customerId → 200
- Customer cannot read another customer's payment → 403
- Customer cannot verify their own payment → 403
- Admin can verify a payment → 200
- Customer cannot confirm another customer's booking → 403
- Customer cannot cancel another customer's booking → 403
- Unassigned location access denied → 403

### Booking integrity / state machine
- Cannot confirm a cancelled booking (invalid transition) → 409
- Repeated confirmation rejected after already confirmed → 409

### Holds
- Customer cannot read another customer's hold → 403

### Payments
- Refund greater than remaining refundable amount → 400

### Security
- Validation rejects unknown properties → 400
- Error responses do not leak connection strings or stack traces
- CORS allows configured origin; rejects unknown origin

## Execution status

- Backend **build** (`nest build`): PASSES (TypeScript + NestJS DI wiring).
- Backend **unit/integration tests**: BLOCKED locally by Node 22 + `@nestjs/common` ESM-only `require(esm)` limitation. CI uses Node 24 which resolves this. Tests must be executed in CI (Node 24) or a Node 24.9+ environment.
- Concurrency / constraint tests (last-capacity, duplicate scan, concurrent hold creation): require real PostgreSQL; specified in `test/security.integrity.spec.ts` and to be run against the CI PostgreSQL service container.
- Frontend unit tests: 8/8 PASS.
- Angular **build**: PASSES.
- Playwright E2E: not executed in this environment (Playwright binary/browsers not installed); test files exist in `e2e/`.

## Dependency audit

- `npm audit --audit-level=moderate` configured per project in CI; no `|| true` suppression.
