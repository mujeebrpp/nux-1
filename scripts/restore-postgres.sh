#!/usr/bin/env bash
# Restores a PostgreSQL backup into the running postgres_db container.
set -euo pipefail

PROJECT_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$PROJECT_ROOT"

BACKUP_FILE="${1:-$PROJECT_ROOT/backups/devdb-backup.sql}"
CONTAINER_FILE="/tmp/devdb-restore.sql"

if [ -f .env ]; then
  DB_USER="$(grep -E '^POSTGRES_USER=' .env | head -n1 | cut -d= -f2- || true)"
  DB_NAME="$(grep -E '^POSTGRES_DB=' .env | head -n1 | cut -d= -f2- || true)"
fi
DB_USER="${DB_USER:-devuser}"
DB_NAME="${DB_NAME:-devdb}"

if [ ! -f "$BACKUP_FILE" ]; then
  echo "Backup file not found: $BACKUP_FILE" >&2
  exit 1
fi

echo "Restoring '${BACKUP_FILE}' into database '${DB_NAME}'..."
docker cp "$BACKUP_FILE" "postgres_db:${CONTAINER_FILE}"
docker exec postgres_db psql -U "$DB_USER" -d "$DB_NAME" -v ON_ERROR_STOP=1 -f "$CONTAINER_FILE"
docker exec postgres_db rm -f "$CONTAINER_FILE" >/dev/null

echo "Restore completed from ${BACKUP_FILE}"
