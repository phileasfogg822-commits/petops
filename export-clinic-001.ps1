# Export clinic-001 data from Docker PostgreSQL
# Run this on your Windows machine

Write-Host "Exporting clinic-001 data from Docker..." -ForegroundColor Green

# Export clinic-001 data (the one with actual data)
docker exec -i clinic-companion-postgres pg_dump -U clinic_user -d clinic_db_clinic_001 --data-only --column-inserts --encoding=UTF8 > clinic_001_data.sql

if ($LASTEXITCODE -eq 0) {
    $fileSize = (Get-Item clinic_001_data.sql).Length / 1KB
    Write-Host "Exported clinic-001 data: $([math]::Round($fileSize, 2)) KB" -ForegroundColor Green
} else {
    Write-Host "Failed to export clinic-001" -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "Export complete!" -ForegroundColor Green
Write-Host "Next step: Upload to VPS with: scp clinic_001_data.sql deploy@72.61.115.120:/tmp/" -ForegroundColor Cyan
