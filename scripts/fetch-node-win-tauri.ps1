# Downloads the standalone Node.js Windows x64 ZIP and stages node.exe as
# the Tauri sidecar binary src-tauri/binaries/node-<target-triple>.exe.
#
#   pwsh -NoProfile -ExecutionPolicy Bypass -File scripts/fetch-node-win-tauri.ps1
#
# Why a bundled node at all: the Tauri shell is Rust — it has no Node
# runtime of its own — so the Express server (server_dist/index.js) runs
# as a sidecar process. Tauri 2 sidecars MUST carry the target-triple
# suffix: the bundler looks for `binaries/node-x86_64-pc-windows-msvc.exe`
# (from `bundle.externalBin: ["binaries/node"]` in tauri.conf.json) and
# errors if the file is named plain `node.exe` — the classic foot-gun
# (plan §3.3). The triple is derived from `rustc --print host-tuple`,
# never hardcoded, so the same script stages the right name on any host.
#
# Node version is pinned to the same major the CI runner uses (Node 24)
# so the native module shipped in server_dist/node_modules
# (better-sqlite3 prebuild) loads under the same ABI. Verification: the
# official SHASUMS256.txt for the release is downloaded over HTTPS from
# nodejs.org and the ZIP's hash must match the entry in it — no hash is
# hardcoded here. (Same pattern as Phase A's scripts/fetch-node-win.ps1,
# which staged resources/node/node.exe for Electron; the staging path is
# the only difference.)
$ErrorActionPreference = 'Stop'

$NodeVersion = '24.22.1'
$NodeFile    = "node-v$NodeVersion-win-x64.zip"
$NodeUrl     = "https://nodejs.org/dist/v$NodeVersion/$NodeFile"
$ShasumsUrl  = "https://nodejs.org/dist/v$NodeVersion/SHASUMS256.txt"

$triple = (rustc --print host-tuple).Trim()
if (-not $triple) { throw 'rustc --print host-tuple returned nothing — is Rust on PATH? (CI installs the toolchain before this step.)' }
Write-Host "Target triple: $triple"

$RepoRoot  = Split-Path -Parent (Split-Path -Parent $MyInvocation.MyCommand.Path)
$TargetDir = Join-Path $RepoRoot 'src-tauri\binaries'
$TargetExe = Join-Path $TargetDir "node-$triple.exe"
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
Copy-Item $nodeExe.FullName $TargetExe -Force
Remove-Item $stage -Recurse -Force
Remove-Item $ZipPath -Force

Write-Host "Node $NodeVersion staged as sidecar at $TargetExe"
