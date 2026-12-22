# Acceptance Criteria

## API

- `api.nux.localdev` resolves and runs.
- Health endpoints (`/health`, `/health/live`, `/health/ready`) work; readiness verifies database.
- Swagger documentation works at `/docs`.
- Authentication and RBAC enforced; location access enforced.
- Booking, availability, scheduling, resource, payment, check-in APIs work.

## Customer application

- `app.nux.localdev` resolves and runs.
- Customer login, dashboard, facility browsing work.
- Availability retrieved from the API (no frontend availability algorithm).
- Booking creation, family participant management, confirmation, history work.
- Payment info, QR code, cancellation/rescheduling work.

## Data integrity

- No overbooking, no resource conflicts, no duplicate allocation.
- No unsafe slot regeneration; confirmed bookings never lost during reschedule failure.
- No cross-location data leakage.
- No invalid booking transitions.

## Quality

- Typecheck, lint, build pass.
- Unit, integration, critical Playwright tests pass.
- No critical security defects.

## Production readiness

READY only if booking integrity, security, and authorization tests pass.
