# Promote Staging to Production
# Copies the tested staging build to production

Write-Host "🚀 Promoting STAGING to PRODUCTION..." -ForegroundColor Cyan

# Ask for confirmation
$confirmation = Read-Host "`nHave you tested staging (http://72.61.115.120:5001)? (yes/no)"
if ($confirmation -ne 'yes') {
    Write-Host "❌ Deployment cancelled. Test on staging first!" -ForegroundColor Red
    exit 0
}

Write-Host "`n📋 Copying staging to production..." -ForegroundColor Yellow
ssh deploy@72.61.115.120 "sudo cp -r /opt/apps/app1-staging/dist/* /opt/apps/app1/dist/ && sudo chmod -R a+rX /opt/apps/app1/dist"

if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Copy failed!" -ForegroundColor Red
    exit 1
}

Write-Host "✅ Files copied" -ForegroundColor Green

Write-Host "`n🔄 Restarting production app..." -ForegroundColor Yellow
ssh deploy@72.61.115.120 "docker restart clinic-companion-app"

if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Restart failed!" -ForegroundColor Red
    exit 1
}

Write-Host "`n✅ Promotion complete!" -ForegroundColor Green
Write-Host "`n🌐 Production URL: http://72.61.115.120:5000" -ForegroundColor Cyan
Write-Host "Your changes are now LIVE!" -ForegroundColor Green
