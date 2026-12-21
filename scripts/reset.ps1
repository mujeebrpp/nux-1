# Safe database reset: stops the stack, removes the volumes and starts it again.
#
# This DESTROYS ALL DATABASE DATA, so it asks for explicit confirmation first.
# It also removes the node_modules volumes, so the images are rebuilt.
$ErrorActionPreference = 'Stop'
. (Join-Path $PSScriptRoot 'common.ps1')

$projectRoot = Get-ProjectRoot
Push-Location $projectRoot

Write-Host ''
Write-Host 'This will permanently delete:' -ForegroundColor Yellow
Write-Host '  - every row in the development database'
Write-Host '  - the postgres_data, backend_node_modules and frontend_node_modules volumes'
Write-Host ''
$answer = Read-Host 'Continue? (y/N)'
if ($answer -notmatch '^[Yy]') {
  Pop-Location
  Write-Host 'Reset cancelled.'
  exit 0
}

docker compose down -v
if ($LASTEXITCODE -ne 0) { Pop-Location; exit $LASTEXITCODE }

docker compose up -d --build
if ($LASTEXITCODE -ne 0) { Pop-Location; exit $LASTEXITCODE }

Pop-Location
Write-Host 'Database reset and stack restarted.'
Write-Host 'Run .\scripts\health-check.ps1 to verify.'
