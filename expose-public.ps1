# PowerShell script to expose local API via Cloudflare Tunnel
# Usage: Open PowerShell as Administrator and run: .\expose-public.ps1

# Check app health
try {
    $health = Invoke-WebRequest -Uri http://localhost:5000/api/health -UseBasicParsing -TimeoutSec 5 -ErrorAction Stop
    Write-Host "API health OK:" $health.StatusCode -ForegroundColor Green
} catch {
    Write-Host "ERROR: API not responding at http://localhost:5000/api/health" -ForegroundColor Red
    Write-Host "Start the server first: npm run server:prod" -ForegroundColor Yellow
    exit 1
}

# Check cloudflared presence
$cf = Get-Command cloudflared -ErrorAction SilentlyContinue
if (-not $cf) {
    Write-Host "cloudflared not found in PATH." -ForegroundColor Red
    Write-Host "Install on Windows with: winget install --id Cloudflare.cloudflared" -ForegroundColor Yellow
    Write-Host "After installation, re-run this script." -ForegroundColor Yellow
    exit 2
}

Write-Host "Starting Cloudflare Tunnel to http://localhost:5000..." -ForegroundColor Cyan

# Start cloudflared and parse output for public URL
# This runs in foreground; press Ctrl+C to stop.
& cloudflared tunnel --url http://localhost:5000 2>&1 | ForEach-Object {
    Write-Host $_
    if ($_ -match 'https?://[^\s]+') {
        Write-Host "\nPUBLIC URL: $($Matches[0])" -ForegroundColor Green
    }
}

Write-Host "Cloudflare Tunnel stopped." -ForegroundColor Cyan
