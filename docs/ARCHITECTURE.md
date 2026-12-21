# Architecture

This platform consists of four Docker Compose services on a dedicated bridge network (`app_network`):

- **proxy** (`nux_caddy`, image `caddy:2`): terminates HTTPS on ports 80/443, serves the locally trusted certificates, and reverse-proxies:
  - `app.nux.localdev` → `frontend:4260` (Angular dev server)
  - `api.nux.localdev` → `backend:3060` (NestJS API)
  Caddy automatically upgrades WebSocket connections, which Angular uses for hot reload.
  The administrative endpoint is switched off (`admin off`).
  The proxy also carries the network aliases `app.nux.localdev` and `api.nux.localdev`,
  so the two domains resolve to the proxy from inside the Docker network.
- **frontend** (`angular_frontend`): Angular dev server (`ng serve`) listening on internal port 4260. Source is bind-mounted; `node_modules` is kept in a dedicated Docker volume (`frontend_node_modules`) so host `node_modules` never shadow the container's.
- **backend** (`nestjs_backend`): NestJS listening on internal port 3060. Source is bind-mounted; `node_modules` is in the `backend_node_modules` volume.
- **postgres** (`postgres_db`, image `postgres:16`): database `devdb`, user `devuser`, persistent volume `postgres_data`, health check via `pg_isready`.

Key rules:

- The backend connects to PostgreSQL using the Docker DNS name `postgres:5432`. Compose rebuilds `DATABASE_URL` from the `POSTGRES_*` variables, so the password only has to be changed in `.env`.
- Angular never connects to PostgreSQL; it calls the backend through `https://api.nux.localdev/api` (environment-based API URL).
- Only Caddy exposes ports 80/443 to the host.
- Local certificates are generated with mkcert for `app.nux.localdev` and `api.nux.localdev`; the Caddyfile references the explicit certificate files.

## Container lifecycle

Both application images use `node:22-slim` and a small entrypoint script:

1. The entrypoint compares a stamp (`package-lock.json` + `prisma/schema.prisma` + OS id) with the one stored in the `node_modules` volume. When they differ it reinstalls the dependencies with `npm ci`.
2. The backend regenerates the Prisma client and runs `prisma migrate deploy` before starting NestJS, so the schema is always current and the database is never reset.
3. Each service has a health check: `pg_isready` for PostgreSQL, and an HTTP request to the service port for the backend and the frontend. Caddy only starts once both are healthy.

## Hot reload

Native file system events do not cross a Docker bind mount on Windows, so a
watcher that relies on them never sees a change that was made on the host.
Both services therefore poll:

- **Frontend**: `angular.json` sets `poll: 1000` on the dev-server target, so
  the Angular dev server rebuilds when a file changes.
- **Backend**: `npm run start:dev` runs `backend/scripts/dev-watch.js`, which
  polls `src` and `prisma` every second and restarts the NestJS process in
  its own process group when a file changes. `npm run start:watch` keeps the
  native `nest start --watch` behaviour for use outside Docker.

## Cross-platform lockfiles

The committed lockfiles contain the native optional dependencies of every
platform (for example the esbuild, rolldown and parcel binaries for Linux and
Windows). `npm ci` inside a Linux container therefore installs the correct
binary. When a dependency changes, regenerate the lockfile on Linux so the
Linux variants are recorded as well:

```bash
docker run --rm -v "$PWD/frontend:/app" -w /app node:22-slim \
  sh -c "cp package.json /tmp/ && cd /tmp && npm install --package-lock-only"
```

## Angular

- Angular 22 (standalone components, routing, `HttpClient`, signals, zoneless change detection).
- Environment files define the API URL (`https://api.nux.localdev/api`). `angular.json` replaces `environment.ts` with `environment.development.ts` in the `development` configuration that `ng serve` uses.
- `allowedHosts` lists the local domains the dev server answers for; `proxyConfig` forwards same-origin `/api` calls to `backend:3060`.
- Central `ApiService` exposes health, database health and user CRUD calls.
- The landing page shows backend status, database status, API URL, frontend URL, environment indicator and a refresh button.

## NestJS

- Global prefix `/api`, port 3060, host `0.0.0.0`.
- CORS restricted to `https://app.nux.localdev` with credentials.
- Global `ValidationPipe` (whitelist, forbidNonWhitelisted, transform) and a global exception filter.
- Swagger at `/docs` (i.e. `https://api.nux.localdev/docs`) with bearer auth scheme.
- Modules: `AppModule`, `ConfigModule`, `PrismaModule`, `HealthModule`, `AuthModule`, `UsersModule`.
- Health endpoints: `GET /api/health`, `GET /api/health/database`.
- Users CRUD with DTO validation and bcrypt password hashing; password hashes are never returned and unique-email violations are translated into HTTP 409.
- Prisma schema and migrations live in `backend/prisma`.

## Environments

- `.env.example` documents all required variables; copy to `.env`.
- Backend validates required environment variables at startup, both before the Nest application is created and through `ConfigModule`.
