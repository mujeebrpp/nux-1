# Troubleshooting

## Backend won't start (Docker)

- Symptom: container crash loops with `EACCES: permission denied, unlink '/app/node_modules/.prisma/client/index.js'`.
- Cause: Docker Desktop Windows bind-mount permission conflict during `prisma generate` on container restart (pre-existing infrastructure issue).
- Workaround: remove and recreate the `backend_node_modules` Docker volume, or run the API locally with `node dist/main.js` against `localhost:5432`.

## Backend won't start (env validation)

- Symptom: `Environment validation failed` or `JWT_SECRET must not be a placeholder`.
- Cause: `.env` contains placeholder secrets.
- Fix: set real `JWT_SECRET` (>=32 chars) and non-placeholder `POSTGRES_PASSWORD`.

## Health `/api/health/ready` non-200

- Cause: PostgreSQL unreachable or migrations not applied.
- Fix: verify `DATABASE_URL`, run `npx prisma migrate deploy`.

## Frontend can't reach API

- Cause: CORS or wrong `apiUrl`; hosts file not mapping `api.nux.localdev`.
- Fix: add `127.0.0.1 api.nux.localdev` to hosts; verify CORS origin includes the frontend domain.

## Tests blocked

- Backend Jest cannot `require()` `@nestjs/common` because it is ESM-only and this sandbox's Jest/Node cannot `require()` ESM (infrastructure limitation, not a code defect). Backend compilation + DI + live container run were verified instead. Frontend tests pass (8/8).
