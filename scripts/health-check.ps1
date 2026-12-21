# Checks the expected URLs and reports pass/fail for each one.
#
# The requests are made with the .NET stack, which verifies the certificate
# chain and matches the host name against the Subject Alternative Names. A
# successful check therefore also proves that the local mkcert CA is trusted.
#
# Note: curl.exe on Windows uses the Schannel backend, which does not match
# the SAN of an mkcert certificate. Browsers and the .NET stack do.

$ErrorActionPreference = 'Stop'
. (Join-Path $PSScriptRoot 'common.ps1')

$urls = @(
  'https://app.nux.localdev',
  'https://api.nux.localdev',
  'https://api.nux.localdev/docs',
  'https://api.nux.localdev/api/health',
  'https://api.nux.localdev/api/health/database'
)

function Test-TlsTrust([string]$HostName, [int]$Port = 443) {
  # The hosts file may point the domain at 127.0.0.1 or at the IPv6 loopback
  # ::1, so every resolved address is tried with a socket of its own family.
  # TcpClient.Connect(host, port) always creates an IPv4 socket and therefore
  # cannot reach an IPv6 address.
  try {
    $addresses = [System.Net.Dns]::GetHostAddresses($HostName)
  } catch {
    return $false
  }

  foreach ($address in $addresses) {
    $client = $null
    $stream = $null
    try {
      $client = New-Object System.Net.Sockets.TcpClient($address.AddressFamily)
      $client.Connect($address, $Port)
      $stream = New-Object System.Net.Security.SslStream($client.GetStream(), $false)
      # Default validation: the chain must be trusted and the host name must
      # be present in the certificate.
      $stream.AuthenticateAsClient($HostName)
      return $true
    } catch {
      # Try the next address.
    } finally {
      if ($stream) { $stream.Dispose() }
      if ($client) { $client.Close() }
    }
  }

  return $false
}

$failed = $false

foreach ($url in $urls) {
  $uri = [uri]$url
  Write-Host "Checking $url ..."

  if (-not (Test-TlsTrust $uri.Host $uri.Port)) {
    Write-Host '  FAIL (TLS not trusted, host not reachable or the host name does not match the certificate)'
    $failed = $true
    continue
  }

  try {
    $response = Invoke-WebRequest -Uri $url -UseBasicParsing -TimeoutSec 30
    $status = [int]$response.StatusCode
    if ($status -ge 200 -and $status -lt 400) {
      Write-Host "  PASS (HTTP $status, TLS trusted)"
    } else {
      Write-Host "  FAIL (HTTP $status)"
      $failed = $true
    }
  } catch {
    $status = $null
    if ($_.Exception.PSObject.Properties.Name -contains 'Response' -and $_.Exception.Response) {
      $status = [int]$_.Exception.Response.StatusCode
    }
    if ($status) {
      Write-Host "  FAIL (HTTP $status)"
    } else {
      Write-Host "  FAIL ($($_.Exception.Message))"
    }
    $failed = $true
  }
}

Write-Host ''
Write-Host 'Container status:'
docker compose ps --format 'table {{.Name}}\t{{.Status}}' 2>$null

if ($failed) {
  Write-Host ''
  Write-Host 'One or more checks failed.' -ForegroundColor Red
  exit 1
}

Write-Host ''
Write-Host 'All URLs responded over a trusted TLS connection.' -ForegroundColor Green
