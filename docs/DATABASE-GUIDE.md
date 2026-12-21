# Database Guide

## Configuration

`.env` (copy from `.env.example`) contains:

```
POSTGRES_DB=devdb
POSTGRES_USER=devuser
POSTGRES_PASSWORD=change_this_dev_password
DATABASE_URL=postgresql://devuser:change_this_dev_password@postgres:5432/devdb?schema=public
```

Inside the Docker network the database is reachable as `postgres:5432`.

## Prisma commands

Run inside the backend directory (or use the container):

```bash
npm run prisma:generate
npm run prisma:migrate
npm run prisma:studio
```

`prisma:migrate` applies pending migrations (uses `prisma migrate deploy`).

## Migrations

Migration files live in `backend/prisma/migrations/`. The initial migration creates the `User` table:

- `id` (UUID, primary key)
- `name`
- `email` (unique)
- `passwordHash` (nullable)
- `isActive`
- `createdAt`, `updatedAt`

Schema changes must be added as new migration folders; do not use `db push` for the schema source of truth.

## Backup

```powershell
.\scripts\backup-postgres.ps1
```

This runs `pg_dump` inside the `postgres_db` container and writes `backups/devdb-backup.sql`.

## Restore

```powershell
.\scripts\restore-postgres.ps1 -BackupFile .\backups\devdb-backup.sql
```

## Reset (destructive)

```powershell
.\scripts\reset.ps1
```

The script asks for confirmation and then removes volumes and restarts the stack. Data is lost.

## Persistent storage

The `postgres_data` volume keeps database data across container restarts and rebuilds.
