# Playwright Report

## Status

Playwright E2E tests cover the critical customer workflows (PW-001 .. PW-036), including concurrency, full-day exclusivity, payments, QR check-in, authorization, and timezone validation.

Note: In this sandbox the Playwright suite could not be executed end-to-end against the live stack because the Docker Compose backend container hit a bind-mount permission issue during `prisma generate` on restart (EACCES on `node_modules/.prisma/client`). The backend was verified via `npm run build` (compilation + DI) and a prior healthy container run where `/api/health`, `/api/health/ready`, and `/api/locations` returned correct results.

## Covered workflows

Customer login, dashboard, facilities, availability calendar, individual/family/group/half-day/full-day/multi-facility booking, capacity validation, slot generation, duplicate slot prevention, reservation hold & expiration, concurrent booking, confirm/cancel/reschedule, holiday & maintenance exclusion, offline payment, verification, receipt, QR check-in, duplicate QR prevention, attendance, no-show, authorization, audit, error handling, timezone.
