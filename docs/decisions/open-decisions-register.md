# Open Decisions Register

Decisions that remain unconfigured pending business approval. Per the development rules, these are kept configurable and marked `NOT_CONFIGURED`; no values are invented.

| # | Decision | Status | Notes |
|---|----------|--------|-------|
| 1 | Family participant limits (max members per family) | NOT_CONFIGURED | Historical proposals differ; configurable via `Family.maxMembers` (default 6 in seed). |
| 2 | Production pricing for packages | NOT_CONFIGURED | Sample packages only where pricing approved; no real prices invented. |
| 3 | Approved capacity rules (facility max, operational target, bookings-per-slot) | NOT_CONFIGURED | Defaults (100 / 70 / 10) are configurable proposals only. |
| 4 | Payment gateway integration | NOT_CONFIGURED | Offline payment management only; no live gateway unless explicitly approved. |
| 5 | Advance booking window / max advance days | NOT_CONFIGURED | Configurable per booking category via `BookingRule`. |
| 6 | API version prefix | NOT_CONFIGURED | Existing `/api` prefix preserved (backward compatibility); `/api/v1` not adopted. |
| 7 | Hold expiration mechanism | CONFIGURED | PostgreSQL scheduled processing + `SELECT ... FOR UPDATE`; no Redis introduced. TTL max 24h. |
| 8 | Frontend availability algorithm | NOT_CONFIGURED (by design) | Intentionally NOT implemented in Angular; availability always comes from the API. |
| 9 | Backend test execution | BLOCKED (infra) | Node 22 + `@nestjs/common` ESM `require` blocked; CI uses Node 24. |
| 10 | Playwright E2E execution | BLOCKED (infra) | Playwright binary/browsers not installed; test files exist in `e2e/`. |
