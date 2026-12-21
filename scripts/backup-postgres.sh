#!/usr/bin/env bash
# Creates a PostgreSQL backup using pg_dump inside the postgres container.
#
# The dump is written inside the container first and then copied out, so the
# file on disk keeps its exact bytes and encoding.
set -euo pipefail

PROJECT_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$PROJECT_ROOT"

BACKUP_FILE="${1:-$PROJECT_ROOT/backups/devdb-backup.sql}"
CONTAINER_FILE="/tmp/devdb-backup.sql"

# Read the database settings from .env when it is available.
if [ -f .env ]; then
  DB_USER="$(grep -E '^POSTGRES_USER=' .env | head -n1 | cut -d= -f2- || true)"
  DB_NAME="$(grep -E '^POSTGRES_DB=' .env | head -n1 | cut -d= -f2- || true)"
fi
DB_USER="${DB_USER:-devuser}"
DB_NAME="${DB_NAME:-devdb}"

mkdir -p "$(dirname "$BACKUP_FILE")"

echo "Backing up database '${DB_NAME}' from container postgres_db..."
docker exec postgres_db pg_dump -U "$DB_USER" -d "$DB_NAME" --no-owner --clean --if-exists -f "$CONTAINER_FILE"
docker cp "postgres_db:${CONTAINER_FILE}" "$BACKUP_FILE"
docker exec postgres_db rm -f "$CONTAINER_FILE" >/dev/null

echo "Backup written to ${BACKUP_FILE} ($(wc -c < "$BACKUP_FILE") bytes)"
