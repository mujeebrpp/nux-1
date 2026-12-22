# Local Setup

## Prerequisites

- Node.js (v20+), Docker & Docker Compose, PostgreSQL (via Docker).

## 1. Clone and configure

Set Windows hosts entries:

```
127.0.0.1 api.nux.localdev
127.0.0.1 app.nux.localdev
```

Copy `backend/.env` and `frontend/.env` (do not commit real secrets). The API base URL is `https://api.nux.localdev/api`.

## 2. Start the stack

```
docker compose up -d
```

This starts PostgreSQL, the NestJS backend, the Angular frontend, and Caddy (TLS termination on 80/443).

## 3. Database

```
cd backend
npx prisma migrate deploy        # apply migrations
npx prisma generate              # regenerate Prisma client
# optional: run seed script
```

## 4. Run locally (without Docker)

Backend:
```
cd backend
DATABASE_URL=postgresql://...@localhost:5432/devdb JWT_SECRET=<strong-secret> npm run build
npm run start
```

Frontend:
```
cd frontend
npm run start   # ng serve
```

## Verification

- `https://api.nux.localdev/api/health` → healthy
- `https://api.nux.localdev/api/health/ready` → database up
- `https://api.nux.localdev/docs` → Swagger UI
- `https://app.nux.localdev` → Angular customer app

## Commands

| Task | Command |
|---|---|
| Install deps | `npm install` (root, backend, frontend) |
| Start Postgres | `docker compose up -d postgres_db` |
| Migrations | `cd backend && npx prisma migrate deploy` |
| Seed | `cd backend && npm run seed` (if configured) |
| Start API | `cd backend && npm run start` |
| Start App | `cd frontend && npm run start` |
| Backend tests | `cd backend && npm test` |
| Frontend tests | `cd frontend && npm test` |
| Lint | `npm run lint` |
| Typecheck | `npm run typecheck` / `npx tsc --noEmit` |
| Build | `npm run build` |
