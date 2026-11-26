# Downloads the standalone Node.js Windows x64 ZIP and stages node.exe as
# resources/node/node.exe.
#
#   pwsh -NoProfile -ExecutionPolicy Bypass -File scripts/fetch-node-win.ps1
#
# Why a bundled node at all: Electron's process.execPath is electron.exe,
# not a standalone node binary, so the main process cannot just spawn
# `node server_dist/index.js`. electron/main.js therefore spawns the
# node.exe shipped here as an extraResource. (Alternative considered:
# utilityProcess.fork — rejected because it cannot reliably load a script
# from inside app.asar; a plain node.exe has no such problem.)
#
# Node version is pinned to the same major the CI runner uses (Node 24) so
# native modules installed by `npm ci` (notably bcrypt) load under the
# same ABI. Verification: the official SHASUMS256.txt for the release is
# downloaded over HTTPS from nodejs.org and the ZIP's hash must match the
# entry in it — no hash is hardcoded here.
$ErrorActionPreference = 'Stop'

$NodeVersion = '24.22.1'
$NodeFile    = "node-v$NodeVersion-win-x64.zip"
$NodeUrl     = "https://nodejs.org/dist/v$NodeVersion/$NodeFile"
$ShasumsUrl  = "https://nodejs.org/dist/v$NodeVersion/SHASUMS256.txt"

$RepoRoot  = Split-Path -Parent (Split-Path -Parent $MyInvocation.MyCommand.Path)
$TargetDir = Join-Path $RepoRoot 'resources\node'
$ZipPath   = Join-Path $env:TEMP $NodeFile

Write-Host "Downloading $NodeUrl ..."
Invoke-WebRequest -Uri $NodeUrl -OutFile $ZipPath -UseBasicParsing

Write-Host "Verifying SHA-256 against $ShasumsUrl ..."
$shasums = (Invoke-WebRequest -Uri $ShasumsUrl -UseBasicParsing).Content
$line = ($shasums -split "`n") | Where-Object { $_ -match [regex]::Escape($NodeFile) } | Select-Object -First 1
if (-not $line) { throw "No $NodeFile entry in SHASUMS256.txt" }
$expected = ($line -split '\s+')[0].ToLower()
$actual = (Get-FileHash $ZipPath -Algorithm SHA256).Hash.ToLower()
if ($actual -ne $expected) {
  throw "SHA-256 MISMATCH for $NodeFile`n  expected: $expected`n  actual:   $actual"
}
Write-Host "SHA-256 OK: $actual"

if (Test-Path $TargetDir) { Remove-Item $TargetDir -Recurse -Force }
$stage = Join-Path $env:TEMP "petops-node-$NodeVersion"
if (Test-Path $stage) { Remove-Item $stage -Recurse -Force }
Expand-Archive -Path $ZipPath -DestinationPath $stage -Force

$nodeExe = Get-ChildItem -Path $stage -Recurse -Filter 'node.exe' | Select-Object -First 1
if (-not $nodeExe) { throw 'node.exe not found in the Node ZIP' }
New-Item -ItemType Directory -Force -Path $TargetDir | Out-Null
Copy-Item $nodeExe.FullName (Join-Path $TargetDir 'node.exe') -Force
Remove-Item $stage -Recurse -Force
Remove-Item $ZipPath -Force

Write-Host "Node $NodeVersion staged at $(Join-Path $TargetDir 'node.exe')"
