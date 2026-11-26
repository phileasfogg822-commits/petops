# ============================================
# Automated VPS Deployment Script
# ============================================
# This script builds and deploys the app to VPS
# You will be prompted to enter your VPS password when needed

$VPS_IP = "72.61.115.120"
$VPS_USER = "root"
$VPS_APP_PATH = "/opt/apps/app1"
$LOCAL_DIST = "dist"
$LOCAL_SERVER_DIST = "server_dist"

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Automated VPS Deployment Script" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Step 1: Local builds
Write-Host "Step 1: Building frontend (expo export)..." -ForegroundColor Yellow
npx expo export --platform web --output-dir dist
if ($LASTEXITCODE -ne 0) {
    Write-Host "[X] Frontend build failed" -ForegroundColor Red
    exit 1
}
Write-Host "[OK] Frontend built successfully" -ForegroundColor Green
Write-Host ""

Write-Host "Step 2: Building backend (npm run server:build)..." -ForegroundColor Yellow
npm run server:build
if ($LASTEXITCODE -ne 0) {
    Write-Host "[X] Backend build failed" -ForegroundColor Red
    exit 1
}
Write-Host "[OK] Backend built successfully" -ForegroundColor Green
Write-Host ""

# Step 3: Upload to VPS using SCP
Write-Host "Step 3: Uploading files to VPS..." -ForegroundColor Yellow
Write-Host "  (You will be prompted for your VPS password)" -ForegroundColor Gray

if (Test-Path $LOCAL_DIST) {
    Write-Host "  Uploading frontend files..." -ForegroundColor Cyan
    scp -r "$LOCAL_DIST/*" "${VPS_USER}@${VPS_IP}:${VPS_APP_PATH}/dist/"
}

if (Test-Path $LOCAL_SERVER_DIST) {
    Write-Host "  Uploading backend files..." -ForegroundColor Cyan
    scp -r "$LOCAL_SERVER_DIST/*" "${VPS_USER}@${VPS_IP}:${VPS_APP_PATH}/server_dist/"
}

Write-Host "[OK] Files uploaded successfully" -ForegroundColor Green
Write-Host ""

# Step 4: Deploy on VPS (rebuild and restart Docker)
Write-Host "Step 4: Deploying on VPS (this may take a few minutes)..." -ForegroundColor Yellow
Write-Host "  (You will be prompted for your VPS password)" -ForegroundColor Gray

ssh "${VPS_USER}@${VPS_IP}" "cd $VPS_APP_PATH && sudo docker compose build --no-cache app_replica && sudo docker compose up -d app_replica && sudo docker compose logs app_replica --tail 20"

Write-Host ""
Write-Host "========================================" -ForegroundColor Green
Write-Host "Deployment Complete!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host ""
Write-Host "App should be available at:" -ForegroundColor Cyan
Write-Host "  http://$VPS_IP" -ForegroundColor Cyan
Write-Host "  https://clinic-companion.pawsitivepetclinic.com" -ForegroundColor Cyan
Write-Host ""
