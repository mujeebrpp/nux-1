#!/usr/bin/env bash
# Starts the Docker Compose stack in the background.
set -e

PROJECT_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$PROJECT_ROOT"
docker compose up -d --build
echo "Stack started. Run ./scripts/health-check.sh to verify."
