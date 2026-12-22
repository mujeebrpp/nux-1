# Environment Configuration

## Example variables (development; never commit real secrets)

```env
NODE_ENV=development

API_HOST=api.nux.localdev
API_PORT=3060
API_BASE_URL=http://api.nux.localdev:3060
API_PREFIX=api

APP_HOST=app.nux.localdev
APP_PORT=4260
APP_BASE_URL=http://app.nux.localdev

DATABASE_URL=postgresql://USER:PASSWORD@localhost:5432/devdb?schema=public

POSTGRES_USER=devuser
POSTGRES_PASSWORD=<non-placeholder>
POSTGRES_DB=devdb

JWT_SECRET=<at least 32 chars, not a placeholder>
JWT_ACCESS_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d

FRONTEND_URL=https://app.nux.localdev
BACKEND_URL=https://api.nux.localdev
```

## Environment separation

- `development`: local Docker + hosts file, permissive CORS.
- `qa`: QA domain, stricter CORS, real secrets.
- `production`: production domains, TLS, strict CORS, secret management.

Credentials are never committed to environment files.

## Frontend

`frontend/src/environments/environment.ts` sets `apiUrl` (`https://api.nux.localdev/api`) and `frontendUrl`.
