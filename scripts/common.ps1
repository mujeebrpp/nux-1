# Shared helpers for the Nux platform PowerShell scripts.

function Get-ProjectRoot {
  return (Split-Path -Parent $PSScriptRoot)
}

function Write-Step {
  param([string]$Message)
  Write-Host ''
  Write-Host $Message -ForegroundColor Cyan
}

function Write-Ok {
  param([string]$Message)
  Write-Host "  [OK] $Message" -ForegroundColor Green
}

function Write-Fail {
  param([string]$Message)
  Write-Host "  [FAIL] $Message" -ForegroundColor Red
}

function Test-Command {
  param([string]$Name)
  return $null -ne (Get-Command $Name -ErrorAction SilentlyContinue)
}

function Test-DockerEngine {
  docker info *> $null
  return ($LASTEXITCODE -eq 0)
}

function Test-Admin {
  $identity = [Security.Principal.WindowsIdentity]::GetCurrent()
  $principal = New-Object Security.Principal.WindowsPrincipal($identity)
  return $principal.IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)
}

# Reads a key from the project .env file. Returns $null when the key is absent.
function Get-EnvValue {
  param(
    [string]$Key,
    [string]$Default = $null
  )
  $envPath = Join-Path (Get-ProjectRoot) '.env'
  if (-not (Test-Path $envPath)) {
    return $Default
  }
  $line = Get-Content $envPath | Where-Object { $_ -match "^\s*$([regex]::Escape($Key))\s*=" } | Select-Object -First 1
  if (-not $line) {
    return $Default
  }
  $value = ($line -split '=', 2)[1].Trim()
  if ($value -eq '') {
    return $Default
  }
  return $value
}
