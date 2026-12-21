# Generates locally trusted certificates for app.nux.localdev and api.nux.localdev
# using mkcert. Creates docker/caddy/certs/local.pem and local-key.pem.
#
# mkcert certificates are for LOCAL DEVELOPMENT ONLY. They are signed by a
# private development CA that is trusted on this machine only.

$ErrorActionPreference = 'Stop'
. (Join-Path $PSScriptRoot 'common.ps1')

$projectRoot = Get-ProjectRoot
$certDir = Join-Path $projectRoot 'docker\caddy\certs'
$domains = @('app.nux.localdev', 'api.nux.localdev')

function Install-Mkcert {
  Write-Warning 'mkcert was not found on PATH.'
  $answer = Read-Host 'Install mkcert now? (y/N)'
  if ($answer -notmatch '^[Yy]') {
    throw 'mkcert installation was cancelled.'
  }

  if (Test-Command 'winget') {
    Write-Host 'Installing mkcert with winget...'
    winget install --id FiloSottile.mkcert -e --accept-source-agreements --accept-package-agreements
    if ($LASTEXITCODE -eq 0) { return }
  }

  if (Test-Command 'choco') {
    Write-Host 'Installing mkcert with Chocolatey...'
    Set-ExecutionPolicy Bypass -Scope Process -Force
    choco install mkcert -y
    if ($LASTEXITCODE -eq 0) { return }
  }

  throw 'Could not install mkcert automatically. See https://github.com/FiloSottile/mkcert'
}

if (-not (Test-Command 'mkcert')) {
  Install-Mkcert
}

# Refresh PATH so a freshly installed mkcert is visible in this session.
$machinePath = [Environment]::GetEnvironmentVariable('Path', 'Machine')
$userPath = [Environment]::GetEnvironmentVariable('Path', 'User')
$env:Path = "$machinePath;$userPath"

if (-not (Test-Command 'mkcert')) {
  throw 'mkcert is still not available. Install it manually: https://github.com/FiloSottile/mkcert'
}

Write-Step 'Installing the local CA into the Windows certificate store...'
& mkcert -install
if ($LASTEXITCODE -ne 0) {
  throw 'mkcert -install failed.'
}

if (-not (Test-Path $certDir)) {
  New-Item -ItemType Directory -Force -Path $certDir | Out-Null
}

Write-Step ("Generating local certificates for: " + ($domains -join ', '))
& mkcert -cert-file (Join-Path $certDir 'local.pem') -key-file (Join-Path $certDir 'local-key.pem') @domains
if ($LASTEXITCODE -ne 0) {
  throw 'Certificate generation failed.'
}

if (-not (Test-Path (Join-Path $certDir 'local.pem'))) {
  throw 'local.pem was not created.'
}
if (-not (Test-Path (Join-Path $certDir 'local-key.pem'))) {
  throw 'local-key.pem was not created.'
}

Write-Step 'Certificates created:'
Get-ChildItem -Path $certDir -File | ForEach-Object { Write-Host "  $($_.Name)" }

Write-Step 'Next steps:'
Write-Host '1. Add the hosts file entries with: .\scripts\setup-hosts.ps1'
Write-Host '   (it maps app.nux.localdev and api.nux.localdev to 127.0.0.1,'
Write-Host '    or to ::1 when another process already holds the IPv4 ports 80/443)'
Write-Host '2. Start the stack with: .\scripts\start.ps1'
Write-Host ''
Write-Host 'Note: these certificates are trusted on this machine only and are not'
Write-Host 'suitable for production use.'
