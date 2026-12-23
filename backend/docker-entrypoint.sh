#!/bin/sh
# Backend container entrypoint.
#
# The bind mount for ./backend shadows the image content, and the named
# node_modules volume shadows the image's node_modules. This script makes
# sure the installed dependencies and the generated Prisma client match the
# current lockfile/schema before the API is started.
set -e

cd /app

STAMP_FILE="node_modules/.nux-install-stamp"
LOCK_HASH="$(sha256sum package-lock.json | cut -d' ' -f1)"
SCHEMA_HASH="$(sha256sum prisma/schema.prisma | cut -d' ' -f1)"
OS_ID="$(. /etc/os-release && echo "$ID")"
EXPECTED="${LOCK_HASH}:${SCHEMA_HASH}:${OS_ID}"
CURRENT="$(cat "$STAMP_FILE" 2>/dev/null || echo 'none')"

if [ ! -x "node_modules/.bin/nest" ] || [ "$CURRENT" != "$EXPECTED" ]; then
  echo "[entrypoint] Installing backend dependencies (npm ci)..."
  npm ci
fi

# The generated Prisma client lives inside the node_modules volume, which is
# seeded from the image. It is always regenerated here so it is guaranteed to
# match the schema that is bind-mounted into the container.
echo "[entrypoint] Generating Prisma client..."
./node_modules/.bin/prisma generate

printf '%s' "$EXPECTED" > "$STAMP_FILE"

# Apply pending migrations. The database schema is created by Prisma
# migrations, which are the source of truth.
echo "[entrypoint] Applying Prisma migrations..."
MIGRATE_ATTEMPT=1
until ./node_modules/.bin/prisma migrate deploy; do
  if [ "$MIGRATE_ATTEMPT" -ge 10 ]; then
    echo "[entrypoint] Prisma migrate deploy failed after ${MIGRATE_ATTEMPT} attempts." >&2
    exit 1
  fi
  echo "[entrypoint] Database not ready yet, retrying in 3s (attempt ${MIGRATE_ATTEMPT})..."
  MIGRATE_ATTEMPT=$((MIGRATE_ATTEMPT + 1))
  sleep 3
done

echo "[entrypoint] Starting NestJS API on port 3060..."
exec "$@"
