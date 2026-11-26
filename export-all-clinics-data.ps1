# Export data from all 10 clinic databases on local machine
# Run this script on your Windows machine where PostgreSQL is running

$DB_USER = "clinic_user"
$DB_HOST = "localhost"
$DB_PORT = "5432"
$EXPORT_DIR = "vps-exports"

# Create export directory
New-Item -ItemType Directory -Force -Path $EXPORT_DIR | Out-Null

Write-Host "Starting data export from all clinic databases..." -ForegroundColor Green
Write-Host ""

# Array of all clinic databases
$databases = @(
    "clinic_db_clinic_001",
    "clinic_db_clinic_002",
    "clinic_db_clinic_003",
    "clinic_db_clinic_004",
    "clinic_db_clinic_005",
    "clinic_db_clinic_006",
    "clinic_db_clinic_007",
    "clinic_db_clinic_008",
    "clinic_db_clinic_009",
    "clinic_db_clinic_010"
)

foreach ($db in $databases) {
    Write-Host "Exporting $db..." -ForegroundColor Yellow
    
    $outputFile = "$EXPORT_DIR\$db.sql"
    
    # Export using pg_dump with data-only flag (schema already exists on VPS)
    & pg_dump -U $DB_USER -h $DB_HOST -p $DB_PORT -d $db --data-only --column-inserts --encoding=UTF8 -f $outputFile
    
    if ($LASTEXITCODE -eq 0) {
        $fileSize = (Get-Item $outputFile).Length / 1KB
        Write-Host "  Exported to $outputFile ($([math]::Round($fileSize, 2)) KB)" -ForegroundColor Green
    } else {
        Write-Host "  Failed to export $db" -ForegroundColor Red
        exit 1
    }
}

Write-Host ""
Write-Host "All exports complete!" -ForegroundColor Green
Write-Host ""
Write-Host "Next steps:" -ForegroundColor Cyan
Write-Host "1. Create tarball: tar -czf vps-data.tar.gz vps-exports/" -ForegroundColor White
Write-Host "2. Upload to VPS: scp vps-data.tar.gz deploy@72.61.115.120:/tmp/" -ForegroundColor White
Write-Host "3. Run import script on VPS" -ForegroundColor White
