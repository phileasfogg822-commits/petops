# Deploy Backend Fix to Production
# Deploys the server_dist folder to fix the appointment database routing issue

Write-Host "🚀 Deploying backend fix to production..." -ForegroundColor Cyan

# Upload the built server
Write-Host "`n📤 Uploading server_dist to production..." -ForegroundColor Yellow
scp -r server_dist/* deploy@72.61.115.120:/opt/apps/app1/server_dist/

if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Upload failed!" -ForegroundColor Red
    exit 1
}

Write-Host "✅ Upload complete" -ForegroundColor Green

# Restart the backend
Write-Host "`n🔄 Restarting production backend..." -ForegroundColor Yellow
ssh deploy@72.61.115.120 "cd /opt/apps/app1 ; pm2 restart clinic-app"

if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Restart failed!" -ForegroundColor Red
    exit 1
}

Write-Host "`n✅ Deployment complete!" -ForegroundColor Green
Write-Host "`n🌐 Production URL: http://72.61.115.120:5000" -ForegroundColor Cyan
Write-Host "`n🐛 Fix applied: Appointments now save to and retrieve from the correct tenant database" -ForegroundColor Gray
