# Deploy to Staging Environment (Port 5001)
# Run this from the project root directory

Write-Host "🚀 Building and deploying to STAGING (port 5001)..." -ForegroundColor Cyan

# Build the frontend
Write-Host "`n📦 Building Expo web app..." -ForegroundColor Yellow
npx expo export --platform web --output-dir dist

if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Build failed!" -ForegroundColor Red
    exit 1
}

Write-Host "✅ Build complete" -ForegroundColor Green

# Upload to staging
Write-Host "`n📤 Uploading to staging server..." -ForegroundColor Yellow
scp -r dist/* deploy@72.61.115.120:/opt/apps/app1-staging/dist/

if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Upload failed!" -ForegroundColor Red
    exit 1
}

Write-Host "✅ Upload complete" -ForegroundColor Green

# Set permissions and restart
Write-Host "`n🔄 Restarting staging server..." -ForegroundColor Yellow
ssh deploy@72.61.115.120 "sudo chmod -R a+rX /opt/apps/app1-staging/dist && sudo systemctl restart clinic-staging"

if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Restart failed!" -ForegroundColor Red
    exit 1
}

Write-Host "`n✅ Deployment complete!" -ForegroundColor Green
Write-Host "`n🌐 Staging URL: http://72.61.115.120:5001" -ForegroundColor Cyan
Write-Host "📊 Production URL: http://72.61.115.120:5000" -ForegroundColor Cyan
Write-Host "`nTest your changes on staging, then promote to production when ready." -ForegroundColor Gray
