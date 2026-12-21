#!/usr/bin/env bash
# Stops the Docker Compose stack.
set -e

PROJECT_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$PROJECT_ROOT"
docker compose down
echo "Stack stopped."
