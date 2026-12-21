# Docker Guide

## Services

| Service | Container name | Image | Internal port | Host exposure |
|---|---|---|---|---|
| proxy | `nux_caddy` | `caddy:2` | 80, 443 | 80, 443 |
| frontend | `angular_frontend` | built from `frontend/Dockerfile.dev` | 4260 | none (via Caddy) |
| backend | `nestjs_backend` | built from `backend/Dockerfile.dev` | 3060 | none (via Caddy) |
| postgres | `postgres_db` | `postgres:16` | 5432 | 5432 (optional, for local administration) |

## Networking

All services are attached to the `app_network` bridge network. Required connectivity:

- Caddy → frontend:4260
- Caddy → backend:3060
- backend → postgres:5432
- frontend → backend through the configured API URL (`https://api.nux.localdev/api`) via Caddy.

The backend uses the Docker DNS name `postgres` (not `localhost`).

The proxy container carries the network aliases `app.nux.localdev` and
`api.nux.localdev`. Inside the Docker network the two local domains therefore
resolve to the proxy, which makes it possible to run the end-to-end tests in a
container on the same network.

## Files

- `docker-compose.yml`: base configuration.
- `docker-compose.override.yml`: development overrides.
- `docker/caddy/Caddyfile`: reverse proxy and TLS configuration.
- `frontend/Dockerfile.dev`, `backend/Dockerfile.dev`: dev image builds.
- `frontend/docker-entrypoint.sh`, `backend/docker-entrypoint.sh`: keep the
  dependencies in the `node_modules` volumes in sync with the lockfile.

## Commands

```bash
docker compose ps          # status
docker compose logs -f     # logs
docker compose up -d --build   # start/build
docker compose down        # stop
docker compose down -v    # stop and remove volumes (destructive)
docker compose build      # build images
docker compose pull       # pull images
```

## Volumes

- `postgres_data`: persistent PostgreSQL data.
- `frontend_node_modules`: named volume for the frontend `node_modules`.
- `backend_node_modules`: named volume for the backend `node_modules`.
- `caddy_data`, `caddy_config`: Caddy certificate storage and autosaved configuration.

Host `node_modules` are never mounted over the container `node_modules`.

## Rebuilds

Because source directories are bind-mounted, rebuilding the dev images is usually unnecessary. To force a rebuild of the images (e.g. after changing Dockerfile/package.json):

```bash
docker compose build --no-cache
```

The container entrypoint reinstalls the dependencies automatically when the
lockfile changes, so a rebuild is not required for that.

## Cleanup

```bash
docker compose down -v
```

This removes the database as well. Use `docker compose down` to keep the data.
