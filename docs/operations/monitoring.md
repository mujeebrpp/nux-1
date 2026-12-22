# Monitoring

## Health endpoints

- `GET /api/health` — liveness (process running).
- `GET /api/health/live` — liveness alias.
- `GET /api/health/ready` — readiness (verifies PostgreSQL connectivity).

## Audit

All state-changing operations are recorded in `AuditLog` / `BookingEvent` (actor, action, entity, before/after state, timestamp, request ID). Sensitive data (passwords, tokens, payment credentials) is never recorded.

## Logging

Structured logging is used; errors return standardized codes without stack traces or secrets.

## Alerting suggestions

- Alert on `/api/health/ready` non-200 (database down).
- Alert on elevated `BOOKING_CONFLICT` / `RESOURCE_CAPACITY_EXCEEDED` rates (possible capacity pressure).
- Alert on failed payment verification or QR scan anomalies.
