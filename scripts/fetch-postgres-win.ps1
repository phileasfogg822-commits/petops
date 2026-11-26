# Downloads the PostgreSQL 16 Windows x64 *binaries* ZIP (EDB, no installer)
# and unpacks it into resources/postgres/ (bin/, lib/, share/, ...).
#
#   pwsh -NoProfile -ExecutionPolicy Bypass -File scripts/fetch-postgres-win.ps1
#
# Source (official EDB binaries, linked from postgresql.org/download/windows):
#   https://get.enterprisedb.com/postgresql/postgresql-16.16-2-windows-x64-binaries.zip
# SHA-256 (official .sha256 sidecar, fetched 2026-11-26):
#   add1de261b150e6923266abee293f05050795e73f5356158aee4221a2170c073
# The script ALSO downloads the live .sha256 sidecar and requires it to agree
# with the pinned hash above — if EDB ever re-publishes the file, the build
# fails loudly instead of silently shipping a different binary.
#
# Layout after unpack (the ZIP contains a top-level `pgsql/` folder):
#   resources/postgres/bin/postgres.exe, initdb.exe, pg_ctl.exe,
#     pg_isready.exe, psql.exe, createdb.exe, ...
#   resources/postgres/lib/*.dll
#   resources/postgres/share/...
# electron/main.js resolves the binaries from resources/postgres/bin.
#
# To bump the Postgres version: change $PgVersion/$PgFile/$ExpectedSha256
# below (get the new SHA-256 from <url>.sha256), and update
# electron/README.md + the CI workflow comment to match.
$ErrorActionPreference = 'Stop'

$PgVersion     = '16.16-2'
$PgFile        = "postgresql-$PgVersion-windows-x64-binaries.zip"
$PgUrl         = "https://get.enterprisedb.com/postgresql/$PgFile"
$ExpectedSha256 = 'add1de261b150e6923266abee293f05050795e73f5356158aee4221a2170c073'

$RepoRoot  = Split-Path -Parent (Split-Path -Parent $MyInvocation.MyCommand.Path)
$TargetDir = Join-Path $RepoRoot 'resources\postgres'
$ZipPath   = Join-Path $env:TEMP $PgFile

Write-Host "Downloading $PgUrl ..."
Invoke-WebRequest -Uri $PgUrl -OutFile $ZipPath -UseBasicParsing

Write-Host 'Verifying SHA-256 against the pinned hash...'
$actual = (Get-FileHash $ZipPath -Algorithm SHA256).Hash.ToLower()
if ($actual -ne $ExpectedSha256.ToLower()) {
  throw "SHA-256 MISMATCH for $PgFile`n  expected: $ExpectedSha256`n  actual:   $actual"
}

Write-Host 'Cross-checking against the live .sha256 sidecar...'
$sidecar = (Invoke-WebRequest -Uri "$PgUrl.sha256" -UseBasicParsing).Content.Trim()
$sidecarHash = ($sidecar -split '\s+')[0].ToLower()
if ($sidecarHash -ne $ExpectedSha256.ToLower()) {
  throw "Sidecar SHA-256 disagrees with the pinned hash`n  pinned:  $ExpectedSha256`n  sidecar: $sidecarHash`nRefusing to ship a binary EDB no longer vouches for under this hash."
}
Write-Host "SHA-256 OK: $actual"

if (Test-Path $TargetDir) { Remove-Item $TargetDir -Recurse -Force }
$stage = Join-Path $env:TEMP "petops-pg-$PgVersion"
if (Test-Path $stage) { Remove-Item $stage -Recurse -Force }
Expand-Archive -Path $ZipPath -DestinationPath $stage -Force

# The ZIP wraps everything in a top-level `pgsql/` folder.
$pgsql = Join-Path $stage 'pgsql'
if (-not (Test-Path (Join-Path $pgsql 'bin\postgres.exe'))) {
  throw "Unexpected ZIP layout: $pgsql\bin\postgres.exe not found"
}
New-Item -ItemType Directory -Force -Path $TargetDir | Out-Null
Copy-Item (Join-Path $pgsql '*') $TargetDir -Recurse -Force
Remove-Item $stage -Recurse -Force
Remove-Item $ZipPath -Force

$exe = Join-Path $TargetDir 'bin\postgres.exe'
Write-Host "PostgreSQL $PgVersion staged at $TargetDir"
Write-Host "  postgres.exe: $exe"
Get-ChildItem (Join-Path $TargetDir 'bin\*.exe') | Select-Object -First 5 Name | ForEach-Object { Write-Host "  bin/$($_.Name)" }
