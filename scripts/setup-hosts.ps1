# Checks the Windows hosts file for the required local development entries and
# adds or repairs them.
#
# The hosts file is a system file, so writing it requires an elevated prompt.
# The script never modifies it silently and never writes duplicate entries.
#
# Loopback address selection
# --------------------------
# Caddy publishes the platform on host ports 80/443 through Docker Desktop. On
# Windows that publish is reachable on the IPv4 loopback (127.0.0.1) *and* on the
# IPv6 loopback (::1, via the wslrelay forwarder). When a foreign process
# already holds the IPv4 sockets (for example an nginx from another project),
# 127.0.0.1 would be served by that process instead of Caddy, so the script
# falls back to ::1, which Docker keeps free.
#
# Use -Elevate to relaunch the script with administrator rights.
# Use -Force  to apply changes without the interactive confirmation prompt.

param(
  [switch]$Elevate,
  [switch]$Force
)

$ErrorActionPreference = 'Stop'
. (Join-Path $PSScriptRoot 'common.ps1')

if ($Elevate -and -not (Test-Admin)) {
  Write-Host 'Requesting administrator rights...'
  $scriptPath = $MyInvocation.MyCommand.Path
  $arguments = @('-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', "`"$scriptPath`"", '-Elevate')
  if ($Force) { $arguments += '-Force' }
  try {
    Start-Process -FilePath 'powershell.exe' -Verb RunAs -ArgumentList $arguments -Wait
    exit $LASTEXITCODE
  } catch {
    throw "Could not obtain administrator rights: $($_.Exception.Message)"
  }
}

$hostNames = @('app.nux.localdev', 'api.nux.localdev')
$hostsPath = Join-Path $env:SystemDrive 'Windows\System32\drivers\etc\hosts'

if (-not (Test-Path $hostsPath)) {
  throw "Hosts file not found at $hostsPath"
}

# --- Decide which loopback address to map -----------------------------------
function Get-LoopbackAddress {
  $dockerOwners = 'docker|wslrelay|vpnkit|com\.docker'
  $foreign = @(
    Get-NetTCPConnection -State Listen -ErrorAction SilentlyContinue |
      Where-Object { $_.LocalPort -in 80, 443 -and $_.LocalAddress -eq '0.0.0.0' } |
      Where-Object {
        $process = Get-Process -Id $_.OwningProcess -ErrorAction SilentlyContinue
        $process -and $process.ProcessName -notmatch $dockerOwners
      }
  )

  if ($foreign.Count -gt 0) {
    $names = ($foreign | ForEach-Object {
      $process = Get-Process -Id $_.OwningProcess -ErrorAction SilentlyContinue
      '{0} (pid {1}, {2}:{3})' -f $process.ProcessName, $_.OwningProcess, $_.LocalAddress, $_.LocalPort
    }) -join ', '
    Write-Host 'IPv4 ports 80/443 are held by another process:' -ForegroundColor Yellow
    Write-Host "  $names" -ForegroundColor Yellow
    Write-Host 'Mapping the platform to the IPv6 loopback (::1) so Docker/Caddy keeps serving it.' -ForegroundColor Yellow
    return '::1'
  }

  return '127.0.0.1'
}

$loopback = Get-LoopbackAddress
$required = @("$loopback app.nux.localdev", "$loopback api.nux.localdev")

Write-Step 'Required hosts file entries:'
$required | ForEach-Object { Write-Host "  $_" }

Write-Host ''
Write-Host "Hosts file: $hostsPath"

$raw = [System.IO.File]::ReadAllText($hostsPath)
$lines = New-Object System.Collections.ArrayList
foreach ($line in ($raw -split "`r?`n")) { [void]$lines.Add($line) }

Write-Host 'Current entries for *.nux.localdev:'
$current = @($lines | Where-Object { $_ -notmatch '^\s*#' -and $_ -match 'nux\.localdev' })
if ($current.Count -eq 0) {
  Write-Host '  (none)'
} else {
  $current | ForEach-Object { Write-Host "  $_" }
}

# --- Work out what has to change --------------------------------------------
$toRemove = New-Object System.Collections.ArrayList
$toAdd = New-Object System.Collections.ArrayList

foreach ($entry in $required) {
  $parts = $entry -split '\s+'
  $address = $parts[0]
  $hostName = $parts[1]

  $matchedIndexes = @()
  for ($i = 0; $i -lt $lines.Count; $i++) {
    $line = $lines[$i]
    if ($line -match '^\s*#') { continue }
    if ($line -match "^\s*(\S+)\s+.*\b$([regex]::Escape($hostName))\b") { $matchedIndexes += $i }
  }

  $alreadyCorrect = $false
  foreach ($index in $matchedIndexes) {
    if ($lines[$index] -match "^\s*$([regex]::Escape($address))\s") { $alreadyCorrect = $true }
    else { [void]$toRemove.Add($index) }
  }

  if (-not $alreadyCorrect) { [void]$toAdd.Add($entry) }
}

if ($toAdd.Count -eq 0) {
  Write-Step 'All required entries are present.'
} else {
  if ($toRemove.Count -gt 0) {
    Write-Warning ("Stale entries to replace: " + (($toRemove | ForEach-Object { $lines[$_] }) -join ', '))
  }
  Write-Warning ("Entries to add: " + ($toAdd -join ', '))

  if (-not (Test-Admin)) {
    Write-Warning 'Administrator privileges are required to modify the hosts file.'
    Write-Host 'Re-run this script from an elevated PowerShell window, or add the entries manually.'
    exit 1
  }

  if (-not $Force) {
    $answer = Read-Host 'Apply the changes now? (y/N)'
    if ($answer -notmatch '^[Yy]') {
      Write-Host 'Hosts file was not modified.'
      exit 1
    }
  }

  foreach ($index in ($toRemove | Sort-Object -Descending)) { $lines.RemoveAt($index) }

  # Drop our previous marker comment so repeated runs do not pile up blocks.
  for ($i = $lines.Count - 1; $i -ge 0; $i--) {
    if ($lines[$i] -match '^\s*#\s*NUX PLATFORM - DEV \(angular-nestjs-platform\)') { $lines.RemoveAt($i) }
  }

  $newRaw = ($lines -join "`r`n").TrimEnd("`r", "`n")
  $newRaw += "`r`n`r`n# NUX PLATFORM - DEV (angular-nestjs-platform)`r`n"
  foreach ($entry in $toAdd) { $newRaw += "$entry`r`n" }

  [System.IO.File]::WriteAllText($hostsPath, $newRaw, [System.Text.Encoding]::ASCII)
  Write-Host 'Hosts file updated.' -ForegroundColor Green
}

Write-Step 'Flushing the DNS resolver cache...'
ipconfig /flushdns | Out-Null
Write-Host '  DNS cache flushed.'

Write-Host ''
Write-Host 'Verify with:'
foreach ($entry in $required) {
  $hostName = ($entry -split '\s+')[1]
  Write-Host "  ping $hostName"
}
