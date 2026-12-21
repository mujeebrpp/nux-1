# Starts the Docker Compose stack in the background.
$ErrorActionPreference = 'Stop'

$projectRoot = Split-Path -Parent $PSScriptRoot
Push-Location $projectRoot
docker compose up -d --build
if ($LASTEXITCODE -ne 0) { Pop-Location; exit $LASTEXITCODE }
Pop-Location
Write-Host 'Stack started. Run .\health-check.ps1 to verify.'
