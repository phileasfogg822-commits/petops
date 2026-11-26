# Trigger Production Backup on VPS
# Run this from your local machine

Write-Host "[*] Creating production backup on VPS..." -ForegroundColor Cyan

# Upload backup script to VPS
Write-Host "`n[+] Uploading backup script..." -ForegroundColor Yellow
scp backup-production.sh deploy@72.61.115.120:~/

# Make it executable and run it
Write-Host "`n[+] Running backup on VPS..." -ForegroundColor Yellow
ssh deploy@72.61.115.120 "chmod +x ~/backup-production.sh && bash ~/backup-production.sh"

if ($LASTEXITCODE -ne 0) {
    Write-Host "`n[!] Backup failed!" -ForegroundColor Red
    exit 1
}

Write-Host "`n[SUCCESS] Backup created successfully!" -ForegroundColor Green
Write-Host "`nTo download the backup to your local machine:" -ForegroundColor Gray
Write-Host "  1. List available backups:" -ForegroundColor Gray
Write-Host "     ssh deploy@72.61.115.120 `"ls -lh /opt/apps/app1/backups/`"" -ForegroundColor White
Write-Host ""
Write-Host "  2. Download latest backup:" -ForegroundColor Gray
Write-Host "     scp deploy@72.61.115.120:/opt/apps/app1/backups/backup_*.tar.gz ." -ForegroundColor White
Write-Host ""
