# Deployment

## Deployment model

Single database (PostgreSQL) is the single source of truth. The NestJS API is deployed behind Caddy (TLS termination) at `api.nux.localdev`. The Angular app is built as static assets and served at `app.nux.localdev`.

## Steps

1. Configure DNS/hosts for `api.nux.localdev` and `app.nux.localdev`.
2. Provision PostgreSQL and set `DATABASE_URL`.
3. Run `npx prisma migrate deploy` and `npx prisma generate`.
4. Build and deploy the NestJS API (with real JWT_SECRET, non-placeholder DB password).
5. Build the Angular app and serve static files.
6. Configure CORS for approved origins with credentials.

## Environment variables

See `docs/development/environment-configuration.md`. Do not commit credentials.
