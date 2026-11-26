# Check if is_walk_in data was actually saved

Write-Host "`nChecking walk-in customer data in database..." -ForegroundColor Cyan

# Patient ID from the logs
$patientId = "049ebde8-7948-479f-aa31-79479244fe36"

Write-Host "`nPatient ID: $patientId" -ForegroundColor White
Write-Host "`nQuerying clinic_db_clinic_002..." -ForegroundColor White

$result = docker compose exec postgres psql -U AdminPetOps clinic_db_clinic_002 -tc "SELECT id, name, is_walk_in FROM patients WHERE id='$patientId';"

Write-Host "`nResult:" -ForegroundColor White
Write-Host $result

if ($result -match "t|true") {
    Write-Host "`nSUCCESS: is_walk_in is TRUE in database" -ForegroundColor Green
} elseif ($result -match "f|false") {
    Write-Host "`nFAILURE: is_walk_in is FALSE in database" -ForegroundColor Red
    Write-Host "`nThe value is not being saved!" -ForegroundColor Yellow
} else {
    Write-Host "`nERROR: Could not find patient record" -ForegroundColor Red
}

Write-Host "`n"
