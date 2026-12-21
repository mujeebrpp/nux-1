# Creates a PostgreSQL backup using pg_dump inside the postgres container.
#
# The dump is written inside the container first and then copied out, so the
# file on disk keeps its exact bytes and encoding.
param(
  [string]$OutputFile
)

$ErrorActionPreference = 'Stop'
. (Join-Path $PSScriptRoot 'common.ps1')

$projectRoot = Get-ProjectRoot
$backupDir = Join-Path $projectRoot 'backups'
$containerFile = '/tmp/devdb-backup.sql'

$dbUser = Get-EnvValue 'POSTGRES_USER' 'devuser'
$dbName = Get-EnvValue 'POSTGRES_DB' 'devdb'

if (-not $OutputFile) {
  if (-not (Test-Path $backupDir)) {
    New-Item -ItemType Directory -Force -Path $backupDir | Out-Null
  }
  $OutputFile = Join-Path $backupDir 'devdb-backup.sql'
}

if (-not (Test-DockerEngine)) {
  throw 'Docker engine is not reachable. Start Docker Desktop and try again.'
}

Write-Step "Backing up database '$dbName' from container postgres_db..."

docker exec postgres_db pg_dump -U $dbUser -d $dbName --no-owner --clean --if-exists -f $containerFile
if ($LASTEXITCODE -ne 0) {
  throw 'pg_dump failed.'
}

docker cp "postgres_db:$containerFile" $OutputFile
if ($LASTEXITCODE -ne 0) {
  throw 'Copying the dump out of the container failed.'
}

docker exec postgres_db rm -f $containerFile | Out-Null

if (-not (Test-Path $OutputFile)) {
  throw "Backup file was not written to $OutputFile"
}

$size = (Get-Item $OutputFile).Length
Write-Host "Backup written to $OutputFile ($size bytes)"
