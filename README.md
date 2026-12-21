# Angular + NestJS + PostgreSQL Development Platform

A complete, reproducible local development environment for an Angular frontend, a NestJS backend and a PostgreSQL database, running behind Caddy with locally trusted HTTPS.

## Stack

| Component | Technology |
|---|---|
| Frontend | Angular (TypeScript, SCSS, routing, HttpClient) |
| Backend | NestJS (REST, Swagger, class-validator, Passport + JWT) |
| Database | PostgreSQL 16 |
| ORM | Prisma (migrations) |
| Proxy | Caddy 2 (HTTPS termination, reverse proxy, WebSocket support) |
| Containers | Docker Desktop / Docker Compose |
| OS | Windows 10/11 with WSL2 Ubuntu (Linux workflow also supported) |
| Local HTTPS | mkcert (locally trusted CA) |

## Fixed local domains

| Application | URL | Internal port |
|---|---|---|
| Angular frontend | https://app.nux.localdev | 4260 |
| NestJS backend | https://api.nux.localdev | 3060 |
| NestJS Swagger | https://api.nux.localdev/docs | 3060 |
| NestJS health | https://api.nux.localdev/api/health | 3060 |
| NestJS database health | https://api.nux.localdev/api/health/database | 3060 |
| PostgreSQL | postgres (Docker DNS) / 127.0.0.1:5432 | 5432 |

Only Caddy publishes ports 80 and 443 to the host. Angular (4260) and NestJS (3060) are reachable only through Caddy.
## Requirements

- Windows 10/11 with Docker Desktop (WSL2 backend recommended)
- WSL2 Ubuntu (optional but recommended for the Linux workflow)
- Node.js 22 LTS (only needed for host-side tooling such as npm installs and tests)
- mkcert (optional; used to create trusted local certificates)
- curl (for health checks)

## Quick start (Windows)

```powershell
# 1. Open PowerShell (as Administrator only for hosts file changes)
.\scripts\setup-windows.ps1

# 2. Generate the local certificates (requires mkcert)
.\scripts\generate-certificates.ps1

# 3. Start the stack
.\scripts\start.ps1

# 4. Verify
.\scripts\health-check.ps1
```

Quick start (Linux / WSL2):

```bash
./scripts/setup-wsl.sh
./scripts/generate-certificates.ps1   # requires pwsh
./scripts/start.sh
./scripts/health-check.sh
```

## Scripts

| Script | Purpose |
|---|---|
| `scripts/setup-windows.ps1` | Checks prerequisites, creates `.env`, prepares hosts file and certificates |
| `scripts/setup-wsl.sh` | WSL2/Ubuntu setup helper |
| `scripts/setup-hosts.ps1` | Checks and updates the Windows hosts file (needs an elevated shell) |
| `scripts/generate-certificates.ps1` | Installs the mkcert CA and generates `local.pem` / `local-key.pem` |
| `scripts/start.ps1` / `start.sh` | Builds the images and starts the stack in the background |
| `scripts/stop.ps1` / `stop.sh` | Stops the stack (volumes are kept) |
| `scripts/restart.ps1` | Restarts the running services |
| `scripts/logs.ps1` / `logs.sh` | Streams the logs of all services |
| `scripts/health-check.ps1` / `health-check.sh` | Verifies every URL over a trusted TLS connection |
| `scripts/backup-postgres.ps1` / `.sh` | Creates a SQL backup of the database |
| `scripts/restore-postgres.ps1` / `.sh` | Restores a SQL backup |
| `scripts/reset.ps1` / `reset.sh` | Destructive reset; requires explicit confirmation |

## Testing

```powershell
# Backend unit + integration tests
cd backend; npm test

# Frontend unit tests
cd frontend; npm test

# End-to-end tests (the stack must be running)
npx playwright test
```

The Playwright suite opens the Angular homepage over HTTPS, checks the backend
and database status shown by the UI, opens the Swagger UI and runs a full user
CRUD cycle against the API with isolated test data that it cleans up again.

The suite talks to the platform through the local domains. When the Windows
hosts file does not contain them yet, run the suite inside the Docker network,
where the proxy carries the domain aliases:

```powershell
docker run --rm --network nux-1_app_network `
  -v "${PWD}:/work" -w /work `
  -v "$env:LOCALAPPDATA\mkcert\rootCA.pem:/usr/local/share/ca-certificates/mkcert.crt:ro" `
  mcr.microsoft.com/playwright:v1.66.1-noble `
  bash -c "cp /usr/local/share/ca-certificates/mkcert.crt /etc/ssl/certs/mkcert.crt && update-ca-certificates && npx playwright test"
```

## URLs

- Frontend: https://app.nux.localdev
- API: https://api.nux.localdev
- Swagger: https://api.nux.localdev/docs
- Health: https://api.nux.localdev/api/health
- Database health: https://api.nux.localdev/api/health/database

The hosts file must contain:

```
127.0.0.1 app.nux.localdev
127.0.0.1 api.nux.localdev
```

## Project structure

```
angular-nestjs-platform/
├── frontend/            Angular application (dev container, port 4260)
├── backend/             NestJS application (dev container, port 3060)
├── docker/
│   ├── caddy/           Caddyfile + certificates
│   └── postgres/        PostgreSQL init scripts
├── scripts/             PowerShell / Bash developer scripts
├── docs/                Architecture and operations documentation
├── docker-compose.yml   Base Compose configuration
├── docker-compose.override.yml
├── .env.example
└── README.md
```

## Documentation

- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)
- [docs/WINDOWS-SETUP.md](docs/WINDOWS-SETUP.md)
- [docs/HTTPS-SETUP.md](docs/HTTPS-SETUP.md)
- [docs/DOCKER-GUIDE.md](docs/DOCKER-GUIDE.md)
- [docs/DATABASE-GUIDE.md](docs/DATABASE-GUIDE.md)
- [docs/TROUBLESHOOTING.md](docs/TROUBLESHOOTING.md)
- [docs/SECURITY.md](docs/SECURITY.md)

## Operations

- Start: `docker compose up -d --build`
- Stop: `docker compose down`
- Logs: `docker compose logs -f`
- Rebuild: `docker compose up -d --build`
- Reset (destructive, removes volumes): `.\scripts\reset.ps1`
- Health check: `.\scripts\health-check.ps1`
- Database backup: `.\scripts\backup-postgres.ps1`

See docs/ for details.
