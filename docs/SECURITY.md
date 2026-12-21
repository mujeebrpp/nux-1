# Security

This is a development platform. The following baseline applies:

- No committed secrets: `.env` is gitignored; only `.env.example` is committed.
- No committed certificates: `*.pem` and `docker/caddy/certs/*.pem` are gitignored.
- Environment variable validation at backend startup (required variables are checked).
- CORS is restricted to `https://app.nux.localdev` with credentials enabled; no wildcard.
- DTO validation with `class-validator` (whitelist, forbidNonWhitelisted, transform).
- Passwords are hashed with bcrypt (bcryptjs) before storage; password hashes are never returned by user endpoints.
- No exposed Docker socket; no privileged containers; only the Caddy proxy publishes ports (80/443).
- PostgreSQL is not publicly exposed by default (port 5432 is published for local administration only).
- Migrations are used for schema changes (Prisma migrations), not `db push`.
- The local mkcert certificates are for development only and are not suitable for production.

Production deployments must use proper secrets management, TLS certificates from a trusted CA, and restricted CORS origins.
