# Test script for walk-in toggle persistence
param(
    [string]$petId = "049ebde8-7948-479f-aa31-79479244fe36"
)

Write-Host "=== Testing Walk-In Toggle Persistence ===" -ForegroundColor Yellow
Write-Host "Pet ID: $petId`n"

# Step 1: Get current status
Write-Host "Step 1: Getting current pet status..." -ForegroundColor Cyan
$getResponse = curl -s "http://localhost:5000/api/pets/$petId" -H "Authorization: Bearer test" 2>$null
$pet = $getResponse | ConvertFrom-Json
Write-Host "Current isWalkIn: $($pet.isWalkIn)" -ForegroundColor Green

# Step 2: Toggle walk-in to true
Write-Host "`nStep 2: Toggling walk-in to TRUE..." -ForegroundColor Cyan
$payload = @{
    name = $pet.name
    breed = $pet.breed
    color = $pet.color
    age = $pet.age
    weight = $pet.weight
    sex = $pet.sex
    dateOfBirth = $pet.dateOfBirth
    registrationDate = $pet.registrationDate
    isWalkIn = $true
    ownerName = $pet.ownerName
    ownerPhone = $pet.ownerPhone
    ownerEmail = $pet.ownerEmail
    notes = $pet.notes
    status = $pet.status
} | ConvertTo-Json

$putResponse = curl -X PUT "http://localhost:5000/api/pets/$petId" `
    -H "Content-Type: application/json" `
    -d $payload 2>$null

$putResult = $putResponse | ConvertFrom-Json
Write-Host "API Response: $($putResult | ConvertTo-Json)" -ForegroundColor Green

# Step 3: Check logs for debug output
Write-Host "`nStep 3: Checking backend logs for debug output..." -ForegroundColor Cyan
Start-Sleep -Seconds 2
docker compose logs app --tail 30 | Select-String -Pattern "PUT.*pets|isWalkIn|successful" | Select-Object -Last 10 | ForEach-Object { Write-Host $_ -ForegroundColor Magenta }

# Step 4: Fetch again to verify persistence
Write-Host "`nStep 4: Fetching pet again to verify persistence..." -ForegroundColor Cyan
Start-Sleep -Seconds 1
$getResponse2 = curl -s "http://localhost:5000/api/pets/$petId" -H "Authorization: Bearer test" 2>$null
$pet2 = $getResponse2 | ConvertFrom-Json
Write-Host "New isWalkIn: $($pet2.isWalkIn)" -ForegroundColor Green

# Step 5: Query database directly
Write-Host "`nStep 5: Querying database directly..." -ForegroundColor Cyan
$dbResult = docker exec clinic-companion-postgres-1 psql -U postgres -d clinic_db_clinic_002 -t -c "SELECT is_walk_in FROM patients WHERE id='$petId'" 2>$null
Write-Host "Database is_walk_in value: $($dbResult.Trim())" -ForegroundColor Green

# Summary
Write-Host "`n=== SUMMARY ===" -ForegroundColor Yellow
if ($pet2.isWalkIn -eq $true -and ($dbResult.Trim() -eq "t" -or $dbResult.Trim() -eq "true")) {
    Write-Host "✅ SUCCESS! Walk-in toggle persisted correctly!" -ForegroundColor Green
} else {
    Write-Host "❌ FAILED! Walk-in toggle did not persist." -ForegroundColor Red
    Write-Host "API response: $($pet2.isWalkIn)" -ForegroundColor Yellow
    Write-Host "Database value: $($dbResult.Trim())" -ForegroundColor Yellow
}
