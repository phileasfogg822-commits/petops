# Verify is_walk_in column exists in database

Write-Host "`nChecking if is_walk_in column exists in patients table..." -ForegroundColor Cyan

$output = docker compose exec postgres psql -U AdminPetOps -d clinic_db_clinic_001 -c "\d patients" 2>&1

if ($output -match "is_walk_in") {
    Write-Host "SUCCESS: is_walk_in column exists in patients table" -ForegroundColor Green
    Write-Host "`nColumn details:" -ForegroundColor White
    $output | Select-String "is_walk_in"
} else {
    Write-Host "ERROR: is_walk_in column NOT FOUND in patients table" -ForegroundColor Red
    Write-Host "`nPlease run the migration script: .\apply-walkin-migration.ps1" -ForegroundColor Yellow
}

Write-Host "`n"
