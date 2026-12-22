# Migration Guide

## Strategy

- The existing init migration (`20261221115722_init`) is **never modified**.
- All schema changes are added as **new** migration files under `backend/prisma/migrations/`.
- The booking domain migration is `20261222000000_booking_domain/migration.sql`.

## Applying migrations

```
cd backend
npx prisma migrate deploy
```

This applies any pending migrations to the configured `DATABASE_URL`.

## Regenerating the Prisma client

```
cd backend
npx prisma generate
```

Run this after editing `schema.prisma` and before running the app or tests.

## Adding a new migration

1. Edit `prisma/schema.prisma`.
2. `npx prisma migrate dev --name <descriptive_name>` (creates migration SQL) — or write SQL manually for production-safe changes.
3. `npx prisma migrate deploy` to apply.

Do not hard-delete financial or booking audit history; use soft cancellation/status fields.
