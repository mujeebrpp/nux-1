#!/usr/bin/env bash
# Safe database reset: stops the stack, removes the volumes and starts it again.
#
# This DESTROYS ALL DATABASE DATA, so it asks for explicit confirmation first.
set -uo pipefail

PROJECT_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$PROJECT_ROOT"

echo ""
echo "This will permanently delete:"
echo "  - every row in the development database"
echo "  - the postgres_data, backend_node_modules and frontend_node_modules volumes"
echo ""
read -r -p "Continue? (y/N) " answer
if [[ ! "${answer}" =~ ^[Yy]$ ]]; then
  echo "Reset cancelled."
  exit 0
fi

docker compose down -v || exit $?
docker compose up -d --build || exit $?

echo "Database reset and stack restarted."
echo "Run ./scripts/health-check.sh to verify."
