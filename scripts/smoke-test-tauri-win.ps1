# Headless smoke test for the Tauri Windows CI job (and for a dev Windows box).
# Starts the BUNDLED Node sidecar + server_dist against a THROWAWAY SQLite
# file, proves the real DB-backed health check, the demo seed (33 pets),
# and the demo-reset path — then stops everything. No GUI, no Tauri
# window: it exercises the exact sidecar binary the installer will ship.
#
#   pwsh -NoProfile -ExecutionPolicy Bypass -File scripts/smoke-test-tauri-win.ps1
#
# Prerequisites (done earlier in the CI job): npm ci, expo export,
# server:build, stage-tauri-server, fetch-node-win-tauri.ps1.
# Uses only throwaway state under $env:TEMP — never touches %APPDATA%\PetOps.
# SQLite only — no other database engine is referenced anywhere in this script.
#
# Phase A lessons applied here:
# - Start-Process with .NET file redirection (-RedirectStandardOutput to a
#   FILE), never a pipe: a long-lived child inherits the pipe's write
#   handle and PowerShell waits for EOF forever (Phase A database-process
#   pipe hang, run 2, 51 min).
# - Single-string -ArgumentList where quoting matters; the server path is
#   passed as one argument (it contains no spaces on the runner, but the
#   form is kept so a space in $RepoRoot cannot split it).
# - On any failure the server log is printed into the CI log instead of
#   being deleted unseen.
$ErrorActionPreference = 'Stop'

$RepoRoot = Split-Path -Parent (Split-Path -Parent $MyInvocation.MyCommand.Path)

$triple = (rustc --print host-tuple).Trim()
if (-not $triple) { throw 'rustc --print host-tuple returned nothing — is Rust on PATH?' }
$NodeExe  = Join-Path $RepoRoot "src-tauri\binaries\node-$triple.exe"
$ServerJs = Join-Path $RepoRoot 'server_dist\index.js'

foreach ($p in @($NodeExe, $ServerJs)) {
  if (-not (Test-Path $p)) { throw "Smoke test prerequisite missing: $p" }
}

$work    = Join-Path $env:TEMP ("petops-tauri-smoke-" + [Guid]::NewGuid().ToString('N').Substring(0, 8))
$dataDir = Join-Path $work 'data'
$appPort = 5002
New-Item -ItemType Directory -Force -Path $dataDir | Out-Null
$serverLog    = Join-Path $work 'server.log'
$serverErrLog = Join-Path $work 'server.err.log'

$serverProc = $null
function Show-LogFile($label, $path) {
  Write-Host "--- $label ($path) ---"
  if (Test-Path $path) { Get-Content $path -Tail 60 | ForEach-Object { Write-Host $_ } }
  else { Write-Host '(file does not exist)' }
  Write-Host "--- end $label ---"
}
function FailWithLogs($message) {
  Show-LogFile 'server stdout' $serverLog
  Show-LogFile 'server stderr' $serverErrLog
  throw $message
}

try {
  Write-Host "Starting Node sidecar $NodeExe ..."
  Write-Host "  server: $ServerJs"
  Write-Host "  data dir (throwaway): $dataDir"
  # Start-Process -Environment needs PowerShell 7 (pwsh) — the workflow
  # calls this script with pwsh, not Windows PowerShell 5.1.
  $serverEnv = @{
    NODE_ENV = 'production'
    PORT = "$appPort"
    PETOPS_DATA_DIR = $dataDir
  }
  $serverProc = Start-Process -FilePath $NodeExe -ArgumentList "`"$ServerJs`"" -WorkingDirectory $RepoRoot `
    -Environment $serverEnv -PassThru -RedirectStandardOutput $serverLog `
    -RedirectStandardError $serverErrLog -WindowStyle Hidden

  $deadline = (Get-Date).AddSeconds(90)
  $ok = $false
  while ((Get-Date) -lt $deadline) {
    if ($serverProc.HasExited) {
      FailWithLogs "Sidecar exited early (code $($serverProc.ExitCode))"
    }
    try {
      $r = Invoke-WebRequest -Uri "http://127.0.0.1:$appPort/api/health" -UseBasicParsing -TimeoutSec 3
      if ($r.StatusCode -eq 200) { $ok = $true; break }
    } catch { Start-Sleep -Seconds 2 }
  }
  if (-not $ok) { FailWithLogs 'GET /api/health did not return 200 within 90s' }
  Write-Host 'SMOKE OK: GET /api/health -> 200 (real SQLite check, not just HTTP)'

  $r = Invoke-WebRequest -Uri "http://127.0.0.1:$appPort/" -UseBasicParsing -TimeoutSec 10
  if ($r.StatusCode -ne 200) { FailWithLogs "GET / returned $($r.StatusCode), expected 200" }
  Write-Host 'SMOKE OK: GET / -> 200'

  $demo = Invoke-RestMethod -Uri "http://127.0.0.1:$appPort/api/auth/demo" -Method Post -UseBasicParsing -TimeoutSec 10
  if (-not $demo.token) { FailWithLogs 'POST /api/auth/demo returned no token' }
  Write-Host 'SMOKE OK: POST /api/auth/demo -> 200'

  $demoHeaders = @{ Authorization = "Bearer $($demo.token)" }
  $pets = Invoke-RestMethod -Uri "http://127.0.0.1:$appPort/api/pets/clinic-demo" -Headers $demoHeaders -UseBasicParsing -TimeoutSec 10
  $petCount = @($pets).Count
  if ($petCount -ne 33) { FailWithLogs "Demo clinic has $petCount patients, expected 33 (seed did not load)" }
  Write-Host "SMOKE OK: demo clinic has 33 patients (SQLite seed loaded)"

  # Owner setup on the fresh DB, then demo reset as owner (demo sessions
  # are barred from it with 403 — the reset must run as the owner).
  $setupBody = @{ clinicName = 'Smoke Clinic'; username = 'smoke-owner'; password = 'smoke-pass-123' } | ConvertTo-Json
  $owner = Invoke-RestMethod -Uri "http://127.0.0.1:$appPort/api/auth/setup" -Method Post -Body $setupBody -ContentType 'application/json' -UseBasicParsing -TimeoutSec 10
  if (-not $owner.token) { FailWithLogs 'POST /api/auth/setup returned no token' }
  Write-Host 'SMOKE OK: POST /api/auth/setup -> 200 (owner created)'

  $ownerHeaders = @{ Authorization = "Bearer $($owner.token)" }
  $reset = Invoke-RestMethod -Uri "http://127.0.0.1:$appPort/api/demo/reset" -Method Post -Headers $ownerHeaders -UseBasicParsing -TimeoutSec 30
  if (-not $reset.success) { FailWithLogs 'POST /api/demo/reset did not return success' }
  # NOTE: demo reset deletes the demo clinic's session rows too, so the
  # pre-reset demo token is dead afterwards — log in again for the
  # post-reset count (a fresh demo login must still see 33 patients).
  $demo2 = Invoke-RestMethod -Uri "http://127.0.0.1:$appPort/api/auth/demo" -Method Post -UseBasicParsing -TimeoutSec 10
  $demo2Headers = @{ Authorization = "Bearer $($demo2.token)" }
  $petsAfter = Invoke-RestMethod -Uri "http://127.0.0.1:$appPort/api/pets/clinic-demo" -Headers $demo2Headers -UseBasicParsing -TimeoutSec 10
  if (@($petsAfter).Count -ne 33) { FailWithLogs "After demo reset: $(@($petsAfter).Count) patients, expected 33" }
  Write-Host 'SMOKE OK: POST /api/demo/reset as owner -> 200, demo re-seeded to 33 patients'

  # The throwaway SQLite file must actually exist (the server really used
  # SQLite, not an in-memory fallback).
  if (-not (Test-Path (Join-Path $dataDir 'petops.db'))) { FailWithLogs 'No petops.db file in the throwaway data dir' }
  Write-Host 'SMOKE OK: petops.db created in the throwaway data dir'

  Write-Host 'TAURI SMOKE TEST PASSED'
} finally {
  if ($serverProc -and -not $serverProc.HasExited) {
    Stop-Process -Id $serverProc.Id -Force -ErrorAction SilentlyContinue
    # Give the process a moment to die so the temp dir can be removed.
    Start-Sleep -Seconds 2
  }
  Remove-Item $work -Recurse -Force -ErrorAction SilentlyContinue
}
