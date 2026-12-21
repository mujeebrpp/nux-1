# Restores a PostgreSQL backup into the running postgres_db container.
#
# The file is copied into the container first so no shell redirection is
# needed and the bytes are preserved exactly.
param(
  [string]$BackupFile
)

$ErrorActionPreference = 'Stop'
. (Join-Path $PSScriptRoot 'common.ps1')

$projectRoot = Get-ProjectRoot
$containerFile = '/tmp/devdb-restore.sql'

$dbUser = Get-EnvValue 'POSTGRES_USER' 'devuser'
$dbName = Get-EnvValue 'POSTGRES_DB' 'devdb'

if (-not $BackupFile) {
  $BackupFile = Join-Path $projectRoot 'backups\devdb-backup.sql'
}

if (-not (Test-Path $BackupFile)) {
  throw "Backup file not found: $BackupFile"
}

if (-not (Test-DockerEngine)) {
  throw 'Docker engine is not reachable. Start Docker Desktop and try again.'
}

Write-Step "Restoring '$BackupFile' into database '$dbName'..."

docker cp $BackupFile "postgres_db:$containerFile"
if ($LASTEXITCODE -ne 0) {
  throw 'Copying the backup into the container failed.'
}

docker exec postgres_db psql -U $dbUser -d $dbName -v ON_ERROR_STOP=1 -f $containerFile
if ($LASTEXITCODE -ne 0) {
  docker exec postgres_db rm -f $containerFile | Out-Null
  throw 'Restore failed. The database may be in a partial state; restore from a known good backup.'
}

docker exec postgres_db rm -f $containerFile | Out-Null
Write-Host "Restore completed from $BackupFile"
