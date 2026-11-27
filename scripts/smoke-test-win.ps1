# Headless smoke test for the Windows CI job (and for a dev Windows box).
# Starts the BUNDLED server + a THROWAWAY embedded Postgres (temp data dir),
# proves GET /api/health returns 200, then stops everything. No GUI, no
# Electron window — it exercises the same binaries the installer ships.
#
#   pwsh -NoProfile -ExecutionPolicy Bypass -File scripts/smoke-test-win.ps1
#
# Prerequisites (done earlier in the CI job): npm ci, expo export,
# server:build, fetch-postgres-win.ps1, fetch-node-win.ps1.
# Uses only throwaway state under $env:TEMP — never touches %APPDATA%\PetOps.
$ErrorActionPreference = 'Stop'

$RepoRoot = Split-Path -Parent (Split-Path -Parent $MyInvocation.MyCommand.Path)
$PgBin    = Join-Path $RepoRoot 'resources\postgres\bin'
$NodeExe  = Join-Path $RepoRoot 'resources\node\node.exe'
$ServerJs = Join-Path $RepoRoot 'server_dist\index.js'

foreach ($p in @("$PgBin\initdb.exe", "$PgBin\pg_ctl.exe", "$PgBin\pg_isready.exe", "$PgBin\createdb.exe", $NodeExe, $ServerJs)) {
  if (-not (Test-Path $p)) { throw "Smoke test prerequisite missing: $p" }
}

$work    = Join-Path $env:TEMP ("petops-smoke-" + [Guid]::NewGuid().ToString('N').Substring(0, 8))
$dataDir = Join-Path $work 'data'
$pgPort  = 5439
$appPort = 5002
$pwFile  = Join-Path $work 'pw.txt'
New-Item -ItemType Directory -Force -Path $dataDir | Out-Null
[System.IO.File]::WriteAllText($pwFile, ([Guid]::NewGuid().ToString('N') + [Guid]::NewGuid().ToString('N')))

$serverProc = $null
$pgLogPath = $null
function Show-LogFile($label, $path) {
  Write-Host "--- $label ($path) ---"
  if (Test-Path $path) { Get-Content $path -Tail 60 | ForEach-Object { Write-Host $_ } }
  else { Write-Host '(file does not exist)' }
  Write-Host "--- end $label ---"
}
try {
  Write-Host 'initdb (throwaway data dir)...'
  & "$PgBin\initdb.exe" -D $dataDir -U petops -E UTF8 -A scram-sha-256 --pwfile=$pwFile | Out-Null
  if ($LASTEXITCODE -ne 0) { throw 'initdb failed' }

  Write-Host "pg_ctl start on 127.0.0.1:$pgPort ..."
  # NOTE — the pg_ctl pipe trap, third round (runs 2–4):
  # pg_ctl spawns the postgres daemon, which inherits whatever stdout
  # handle pg_ctl was given. PowerShell waits for EOF on that handle
  # before the call returns, and a live server never closes it.
  # - Run 2: `pg_ctl ... | Out-Null` — hung 45+ min (anonymous pipe).
  # - Run 3: Start-Process with an ARRAY -ArgumentList — pg_ctl exited
  #   1 in 4s; the array form re-quotes the `-o "-h ... -p ..."` value
  #   so pg_ctl no longer sees it as one option string.
  # - Run 4: `pg_ctl ... > file 2> file` — hung again, because
  #   PowerShell implements `>` for native commands as a pipeline too.
  # Working form: Start-Process with a SINGLE STRING -ArgumentList
  # (passed verbatim to CreateProcess, so the -o quoting survives)
  # and .NET file redirection (a real file handle, not a pipe — the
  # daemon inheriting it blocks nothing). WaitForExit is capped at
  # 120s (pg_ctl -w itself gives up after 60s), and on failure the
  # logs are printed into the CI log instead of being deleted unseen.
  $pgLogPath = Join-Path $work 'postgres.log'
  $pgCtlLog = Join-Path $work 'pg_ctl.log'
  $pgCtlErr = Join-Path $work 'pg_ctl.err.log'
  $pgCtlArgs = "-D `"$dataDir`" -l `"$pgLogPath`" -o `"-h 127.0.0.1 -p $pgPort`" -w start"
  Write-Host "pg_ctl args: $pgCtlArgs"
  $p = Start-Process -FilePath "$PgBin\pg_ctl.exe" -ArgumentList $pgCtlArgs -NoNewWindow -PassThru -RedirectStandardOutput $pgCtlLog -RedirectStandardError $pgCtlErr
  if (-not $p.WaitForExit(120000)) {
    try { Stop-Process -Id $p.Id -Force -ErrorAction SilentlyContinue } catch {}
    Show-LogFile 'pg_ctl stdout' $pgCtlLog
    Show-LogFile 'pg_ctl stderr' $pgCtlErr
    Show-LogFile 'postgres.log' $pgLogPath
    throw 'pg_ctl start did not return within 120s'
  }
  if ($p.ExitCode -ne 0) {
    Write-Host "pg_ctl start failed (exit $($p.ExitCode))"
    Show-LogFile 'pg_ctl stdout' $pgCtlLog
    Show-LogFile 'pg_ctl stderr' $pgCtlErr
    Show-LogFile 'postgres.log' $pgLogPath
    throw "pg_ctl start failed (exit $($p.ExitCode))"
  }
  Write-Host 'pg_ctl start OK'

  $dbPassword = [System.IO.File]::ReadAllText($pwFile).Trim()
  $env:PGPASSWORD = $dbPassword
  & "$PgBin\createdb.exe" -h 127.0.0.1 -p $pgPort -U petops petops | Out-Null
  if ($LASTEXITCODE -ne 0) { throw 'createdb failed' }

  Write-Host 'Starting bundled server...'
  $serverEnv = @{
    NODE_ENV = 'production'
    PORT = "$appPort"
    DATABASE_URL = "postgresql://petops:$([uri]::EscapeDataString($dbPassword))@127.0.0.1:$pgPort/petops"
    ADMIN_DATABASE_URL = "postgresql://petops:$([uri]::EscapeDataString($dbPassword))@127.0.0.1:$pgPort/petops"
  }
  $serverProc = Start-Process -FilePath $NodeExe -ArgumentList $ServerJs -WorkingDirectory $RepoRoot `
    -Environment $serverEnv -PassThru -RedirectStandardOutput (Join-Path $work 'server.log') `
    -RedirectStandardError (Join-Path $work 'server.err.log') -WindowStyle Hidden

  $deadline = (Get-Date).AddSeconds(90)
  $ok = $false
  while ((Get-Date) -lt $deadline) {
    if ($serverProc.HasExited) {
      Show-LogFile 'server stdout' (Join-Path $work 'server.log')
      Show-LogFile 'server stderr' (Join-Path $work 'server.err.log')
      throw "Server exited early (code $($serverProc.ExitCode))"
    }
    try {
      $r = Invoke-WebRequest -Uri "http://127.0.0.1:$appPort/api/health" -UseBasicParsing -TimeoutSec 3
      if ($r.StatusCode -eq 200) { $ok = $true; break }
    } catch { Start-Sleep -Seconds 2 }
  }
  if (-not $ok) {
    Show-LogFile 'server stdout' (Join-Path $work 'server.log')
    Show-LogFile 'server stderr' (Join-Path $work 'server.err.log')
    Show-LogFile 'postgres.log' $pgLogPath
    throw 'GET /api/health did not return 200 within 90s'
  }
  Write-Host 'SMOKE OK: GET /api/health -> 200'
} finally {
  if ($serverProc -and -not $serverProc.HasExited) {
    Stop-Process -Id $serverProc.Id -Force -ErrorAction SilentlyContinue
  }
  & "$PgBin\pg_ctl.exe" -D $dataDir -m fast -w stop 2>$null | Out-Null
  # (pg_ctl stop spawns no daemon, so the Out-Null pipe above is safe;
  # only pg_ctl start needed the Start-Process treatment.)
  Remove-Item $work -Recurse -Force -ErrorAction SilentlyContinue
  Remove-Item Env:\PGPASSWORD -ErrorAction SilentlyContinue
}
