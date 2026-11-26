# Apply Walk-In Field Migration to All Clinic Databases
# Run this script from the project root directory

Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "  Walk-In Field Migration Script" -ForegroundColor Cyan
Write-Host "========================================`n" -ForegroundColor Cyan

# Define all clinic databases
$clinics = @(
    "clinic_db_clinic_001", "clinic_db_clinic_002", "clinic_db_clinic_003", 
    "clinic_db_clinic_004", "clinic_db_clinic_005", "clinic_db_clinic_006", 
    "clinic_db_clinic_007", "clinic_db_clinic_008", "clinic_db_clinic_009", 
    "clinic_db_clinic_010"
)

$successCount = 0
$failCount = 0
$migrationFile = "migrate-add-walkin-field.sql"

# Check if migration file exists
if (-not (Test-Path $migrationFile)) {
    Write-Host "X Migration file not found: $migrationFile" -ForegroundColor Red
    Write-Host "  Make sure you're running this from the project root directory." -ForegroundColor Yellow
    exit 1
}

Write-Host "Found migration file: $migrationFile" -ForegroundColor Green
Write-Host "Applying migration to $($clinics.Count) clinic databases...`n" -ForegroundColor White

foreach ($clinic in $clinics) {
    Write-Host "Migrating $clinic..." -ForegroundColor Cyan -NoNewline
    
    $output = Get-Content $migrationFile | docker compose exec -T postgres psql -U AdminPetOps -d $clinic 2>&1
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host " Success" -ForegroundColor Green
        $successCount++
    } else {
        Write-Host " Failed" -ForegroundColor Red
        Write-Host "  Error: $output" -ForegroundColor Red
        $failCount++
    }
}

Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "  Migration Summary" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Total databases: $($clinics.Count)" -ForegroundColor White
Write-Host "Successful: $successCount" -ForegroundColor Green
Write-Host "Failed: $failCount" -ForegroundColor $(if ($failCount -gt 0) { "Red" } else { "Green" })

if ($failCount -eq 0) {
    Write-Host "`nAll migrations completed successfully!" -ForegroundColor Green
    Write-Host "`nYou can now use the walk-in customer field in your application." -ForegroundColor White
} else {
    Write-Host "`nSome migrations failed. Please check the errors above." -ForegroundColor Yellow
    exit 1
}

# Verify the migration in one database
Write-Host "`nVerifying migration in clinic_db_clinic_001..." -ForegroundColor Cyan
docker compose exec postgres psql -U AdminPetOps -d clinic_db_clinic_001 -c "\d patients" | Select-String "is_walk_in"

Write-Host "`nMigration complete!" -ForegroundColor Green
