#!/bin/sh
# Frontend container entrypoint.
#
# The bind mount for ./frontend shadows the image content, and the named
# node_modules volume shadows the image's node_modules. This script makes
# sure the installed dependencies match the current lockfile before the
# Angular dev server is started.
set -e

cd /app

STAMP_FILE="node_modules/.nux-install-stamp"
LOCK_HASH="$(sha256sum package-lock.json | cut -d' ' -f1)"
OS_ID="$(. /etc/os-release && echo "$ID")"
EXPECTED="${LOCK_HASH}:${OS_ID}"
CURRENT="$(cat "$STAMP_FILE" 2>/dev/null || echo 'none')"

if [ ! -x "node_modules/.bin/ng" ] || [ "$CURRENT" != "$LOCK_HASH" ]; then
  echo "[entrypoint] Installing frontend dependencies (npm ci)..."
  npm ci
  printf '%s' "$LOCK_HASH" > "$STAMP_FILE"
fi

echo "[entrypoint] Starting Angular dev server on port 4260..."
exec "$@"
