# Windows initial setup: checks prerequisites, creates .env from .env.example,
# prepares the hosts file and the local certificates.

$ErrorActionPreference = 'Stop'
. (Join-Path $PSScriptRoot 'common.ps1')

$projectRoot = Get-ProjectRoot

if (-not (Test-Command 'docker')) {
  throw 'Docker Desktop is required. Install it from https://www.docker.com/products/docker-desktop'
}

if (-not (Test-DockerEngine)) {
  throw 'Docker Desktop is installed but the engine is not running. Start Docker Desktop and try again.'
}

if (-not (Test-Command 'winget')) {
  Write-Warning 'winget not found; skipping optional tool detection.'
}

# Create .env from .env.example if missing.
$envFile = Join-Path $projectRoot '.env'
if (-not (Test-Path $envFile)) {
  Copy-Item (Join-Path $projectRoot '.env.example') $envFile
  Write-Host 'Created .env from .env.example'
} else {
  Write-Host '.env already exists; leaving it untouched.'
}

# Check the hosts file and add the required entries.
try {
  & (Join-Path $projectRoot 'scripts\setup-hosts.ps1')
} catch {
  Write-Warning $_.Exception.Message
}

# Generate local certificates if mkcert is available.
if (Test-Command 'mkcert') {
  & (Join-Path $projectRoot 'scripts\generate-certificates.ps1')
} else {
  Write-Warning 'mkcert not found. Run scripts\generate-certificates.ps1 after installing mkcert.'
}

Write-Host ''
Write-Host 'Windows setup complete.'
Write-Host 'Start the stack with .\scripts\start.ps1'
