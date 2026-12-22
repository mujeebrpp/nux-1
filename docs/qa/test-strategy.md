# Test Strategy

## Layers

1. **Backend unit tests** — availability calculation, capacity calculation, booking validation, resource validation, slot generation, reservation hold expiration, full-day exclusivity, cancellation, rescheduling, payment calculations, permission enforcement.
2. **Backend integration tests** — booking, availability, resource, family, scheduling, reservation, payment, check-in, holiday, maintenance APIs.
3. **Frontend unit tests** — components, services, guards, interceptors.
4. **Playwright E2E** — critical customer workflows (PW-001 .. PW-036).

## Critical tests

- Concurrency: multiple customers reserve last capacity — only valid allocations succeed, no overbooking, consistent DB state.
- Full-day exclusivity: standard bookings block full-day; full-day blocks standard; release on cancellation.

## Security test coverage (`test/security.integrity.spec.ts`)

- Authorization / data isolation (IDOR, booking/payment/hold ownership, customerId override, admin vs user)
- Booking integrity / state machine (invalid transitions, repeated confirmation)
- Holds (ownership)
- Payments (refund amount boundary)
- Security (validation, error redaction, CORS)

## Coverage goals

- Typecheck, lint, build all pass.
- Unit tests pass.
- Integration tests pass.
- Critical Playwright workflows pass.
- No critical security defects.

## Execution notes

- Backend tests are blocked locally by Node 22 + `@nestjs/common` (type: "module") `require(esm)` limitation. CI uses Node 24, which resolves this. Concurrency/constraint tests require the CI PostgreSQL service container.
- Frontend unit tests run with `npm test`.
