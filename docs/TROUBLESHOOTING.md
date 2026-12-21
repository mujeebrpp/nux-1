# Troubleshooting

## Port conflicts

- Angular must not use port 4200 and NestJS must not use port 3000. Internal ports are 4260 (Angular) and 3060 (NestJS).
- If ports 80/443 are busy, stop the conflicting service (IIS, Skype, other proxies).
- Check with `docker compose ps`.
- Another local reverse proxy on the same machine can take over ports 80/443 even while the Docker containers are running. Verify with
  `Get-NetTCPConnection -State Listen -LocalPort 80,443` and compare the owning process with the one Docker published the port to.
  Requests to `127.0.0.1` then reach that other server instead of Caddy.
- **Wrong page or "Blocked request" from another framework:** if the browser shows an Angular/Vite "Blocked request. This host is not allowed" page, the
  request never reached this platform. Another dev server behind the foreign proxy answered it. Compare the `Server:` response header with `docker compose ps`.
- **IPv6 fallback:** Docker Desktop also publishes 80/443 on the IPv6 loopback (`::1`), which stays free even when a foreign process holds the IPv4 sockets.
  `scripts/setup-hosts.ps1` detects this and maps the domains to `::1` instead of `127.0.0.1`, so the foreign service keeps working and Caddy still serves the platform.

## Certificate warnings

- The local CA must be trusted: run `mkcert -install` (Windows) or install the mkcert CA in Linux.
- Verify the certificate files exist: `docker/caddy/certs/local.pem` and `local-key.pem`.
- `scripts/health-check.ps1` verifies TLS **without** `-k`, so a passing check also proves the CA is trusted.
- Use `curl -k` only for troubleshooting unverified requests.
- `curl.exe` on Windows uses the Schannel backend, which does not match the
  Subject Alternative Names of an mkcert certificate. Browsers (Chrome, Edge,
  Firefox) validate the certificate correctly. Use a browser, a container with
  the mkcert CA, or `curl --cacert rootCA.pem` when you need a command line
  check.

## Domain resolution

- Add `127.0.0.1 app.nux.localdev` and `127.0.0.1 api.nux.localdev` to the hosts file.
- `scripts/setup-hosts.ps1` checks for duplicates and flushes the DNS cache afterwards.
- If another process holds the IPv4 ports 80/443, the script maps the domains to `::1` instead, which Docker keeps free.
- Flush DNS manually: `ipconfig /flushdns` (Windows).
- Test: `curl -k https://app.nux.localdev`.

## Angular blank pages

- Check the browser console for errors.
- Verify the Angular dev server is reachable: `curl -k https://app.nux.localdev`.
- Angular HMR uses WebSocket; Caddy must be able to reach `frontend:4260`.
- The dev server only answers for the hostnames listed in `allowedHosts` in `frontend/angular.json`. If a new local domain is added, add it there too.

## Angular dev server errors

- `Cannot find builder "@angular/build:serve"` — the builder name changed in Angular 22. Use `@angular/build:dev-server` in `frontend/angular.json`.
- `Cannot find native binding` — the container is missing a platform specific binary. The images use `node:22-slim` (glibc) because the committed lockfile contains the glibc variants of the optional native dependencies. Do not switch the images back to `node:22-alpine`, which needs the musl variants that are not in the lockfile.
- `Blocked request. This host is not allowed` — add the hostname to `allowedHosts` in `frontend/angular.json`.

## NestJS startup failures

- Check logs: `docker compose logs -f backend`.
- Verify environment variables: the backend validates them at startup and refuses to boot when one is missing.
- Verify Prisma client generation: `npm run prisma:generate`.
- `Environment validation failed: ...` means a required variable is missing from the container environment. The Compose file passes `DATABASE_URL`, `JWT_SECRET`, `JWT_ACCESS_EXPIRES_IN` and `JWT_REFRESH_EXPIRES_IN` explicitly.

## Prisma connection failures

- Confirm `DATABASE_URL` uses the Docker service name `postgres`, not `localhost`.
- Check the postgres health: `docker compose ps postgres`.
- Run `npm run prisma:migrate` in the backend directory.
- `The migration ... was applied but is missing from the local migrations directory` — the folder name under `backend/prisma/migrations` must exactly match the `migration_name` recorded in the `_prisma_migrations` table.

## Docker volume issues

- Named volumes `postgres_data`, `frontend_node_modules`, `backend_node_modules` persist data.
- To inspect: `docker volume ls`.
- To inspect data: `docker run --rm -v nux-1_postgres_data:/data postgres:16 psql -U devuser -d devdb`.
- The `node_modules` volumes are seeded from the image. When the lockfile or the base image changes, the container entrypoint reinstalls the dependencies automatically.
- To force a clean reinstall: `docker compose down -v && docker compose up -d --build` (this also deletes the database).

## WSL file-watching issues

- Prefer the Ubuntu filesystem for the project.
- Ensure Docker Desktop WSL2 integration is enabled.
- Polling is enabled via `CHOKIDAR_USEPOLLING=true` and `WATCHPACK_POLLING=true`.
- Native file events never reach a container through a Docker bind mount on
  Windows, so the Angular dev server uses the `poll` option from
  `frontend/angular.json` and the backend uses `backend/scripts/dev-watch.js`.
  Both watch the host files correctly because they poll the file timestamps.
- `npm ci` on the host can fail with `ENOTEMPTY` while a container is running,
  because the bind mounted `node_modules` is locked by the container. Stop the
  containers before reinstalling dependencies on the host.
