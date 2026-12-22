# CI Remediation Report

## Issues fixed in `.github/workflows/ci.yml`

| # | Issue | Fix |
|---|-------|-----|
| 1 | Jest ESM/CommonJS incompatibility: `@nestjs/common` is `"type": "module"`; `require(esm)` throws on Node 22. | CI jobs now use `node-version: '24'`, which natively supports `require(esm)`. |
| 2 | Integration-test command used `npm test -- --testPathPattern='e2e'` against no database. | Added a `postgres:15` service container; `npx prisma migrate deploy` runs before integration tests. |
| 3 | Prisma validation ran with no DATABASE_URL / no generated client. | `DATABASE_URL` supplied (non-secret dummy pointing at the service container); `npx prisma generate` runs before validation and tests. |
| 4 | Lint suppressed with `|| true`. | Removed `|| true`; lint failures fail the job. |
| 5 | Dependency audit suppressed with `|| true`. | Removed `|| true`; uses `--audit-level=moderate` per project; failures fail the job. |
| 6 | Prisma client not generated before tests/build. | `npx prisma generate` added to backend-build, backend-unit-tests, integration-tests. |
| 7 | Migrations not applied before database integration tests. | `npx prisma migrate deploy` added to integration-tests (against the PostgreSQL service). |
| 8 | Test jobs not independent/reproducible. | Each job installs its own dependencies via `npm ci` and uses pinned Node 24. |

## Notes

- `DATABASE_URL` in CI is a non-secret dummy (`postgres:postgres@localhost:5432/nuxwell_test`) backed by the ephemeral service container; it is never a production secret.
- Backend unit tests use mocked Prisma and do not require a database; integration (e2e) tests require the PostgreSQL service.
- The local dev environment runs Node 22 where `@nestjs/common` ESM `require` is blocked by Jest; the backend **build** (TypeScript + NestJS DI) passes locally. Test execution requires Node 24.9+ (CI) or a properly configured ESM transform.
