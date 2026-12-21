#!/usr/bin/env bash
# WSL2/Ubuntu initial setup helper.
set -e

echo "Checking WSL2 and Ubuntu prerequisites..."

if ! command -v wsl >/dev/null 2>&1; then
  echo "wsl not found. Install WSL from PowerShell: wsl --install"
  exit 1
fi

if ! command -v docker >/dev/null 2>&1; then
  echo "docker not found. Install Docker Desktop and enable WSL2 integration."
  exit 1
fi

echo "WSL and Docker detected."

# Copy the example environment file if .env does not exist.
PROJECT_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
if [ ! -f "$PROJECT_ROOT/.env" ]; then
  cp "$PROJECT_ROOT/.env.example" "$PROJECT_ROOT/.env"
  echo "Created .env from .env.example"
fi

echo "Next steps:"
echo "1. Generate certificates: ./scripts/generate-certificates.ps1 (from WSL, run pwsh)"
echo "2. Start the stack: docker compose up -d --build"
