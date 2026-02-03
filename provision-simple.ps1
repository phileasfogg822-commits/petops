# Complete provisioning script using Docker exec
# No need for local psql installation

$container = "clinic-companion-postgres"
$user = "clinic_user"
$pass = "clinic_pass"

Write-Host "`n============================================================"
Write-Host "CLINIC COMPANION - DOCKER-BASED PROVISIONING"
Write-Host "============================================================`n"

# Check if container is running
Write-Host "Checking Docker container..."
$containerRunning = docker ps --filter "name=$container" --format "{{.Names}}"
if (-not $containerRunning) {
    Write-Host "ERROR: Container '$container' is not running" -ForegroundColor Red
    Write-Host "Run: docker compose up -d"
    exit 1
}
Write-Host "Container is running`n" -ForegroundColor Green

# Step 1: Create all 10 databases
Write-Host "1 - Creating 10 tenant databases..."
for ($i = 1; $i -le 10; $i++) {
    $clinicId = "clinic-{0:D3}" -f $i
    $dbName = "clinic_db_clinic_{0:D3}" -f $i  # Use underscores not hyphens
    
    Write-Host "   Creating $dbName..." -NoNewline
    $createCmd = "CREATE DATABASE $dbName OWNER $user;"
    echo $createCmd | docker exec -i $container psql -U $user -d postgres 2>&1 | Out-Null
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host " OK" -ForegroundColor Green
    } else {
        Write-Host " EXISTS" -ForegroundColor Yellow
    }
}

# Step 2: Initialize schema in each database
Write-Host "`n2 - Initializing schemas..."
for ($i = 1; $i -le 10; $i++) {
    $clinicId = "clinic-{0:D3}" -f $i
    $dbName = "clinic_db_clinic_{0:D3}" -f $i  # Use underscores
    
    Write-Host "   Initializing schema in $dbName..." -NoNewline
    Get-Content "init.sql" | docker exec -i $container psql -U $user -d $dbName 2>&1 | Out-Null
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host " OK" -ForegroundColor Green
    } else {
        Write-Host " FAILED" -ForegroundColor Red
    }
}

# Step 3: Register all clinics in tenants table
Write-Host "`n3 - Registering clinics in tenants table..."
for ($i = 1; $i -le 10; $i++) {
    $clinicId = "clinic-{0:D3}" -f $i
    $dbName = "clinic_db_clinic_{0:D3}" -f $i  # Use underscores
    $username = "admin@$clinicId"
    
    Write-Host "   Registering $clinicId..." -NoNewline
    
    $insertCmd = 'INSERT INTO tenants (clinic_id, db_name, username) VALUES (' + "'$clinicId', '$dbName', '$username'" + ') ON CONFLICT (clinic_id) DO NOTHING;'
    echo $insertCmd | docker exec -i $container psql -U $user -d clinic_db 2>&1 | Out-Null
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host " OK" -ForegroundColor Green
    } else {
        Write-Host " FAILED" -ForegroundColor Red
    }
}

# Step 4: Create admin users in each tenant database
Write-Host "`n4 - Creating admin users..."
for ($i = 1; $i -le 10; $i++) {
    $clinicId = "clinic-{0:D3}" -f $i
    $dbName = "clinic_db_clinic_{0:D3}" -f $i  # Use underscores
    $clinicName = "Clinic {0:D3}" -f $i
    $username = "admin@$clinicId"
    
    Write-Host "   Creating admin for $clinicId..." -NoNewline
    
    $passwordHash = '$2b$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcg7b3XeKeUxWDeS5b.0HUK2DW6'
    $insertCmd = 'INSERT INTO clinics (id, name, username, password, is_active) VALUES (' + "'$clinicId', '$clinicName', '$username', '$passwordHash', true" + ') ON CONFLICT (id) DO NOTHING;'
    echo $insertCmd | docker exec -i $container psql -U $user -d $dbName 2>&1 | Out-Null
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host " OK" -ForegroundColor Green
    } else {
        Write-Host " FAILED" -ForegroundColor Red
    }
}

# Verification
Write-Host "`n============================================================"
Write-Host "VERIFICATION"
Write-Host "============================================================`n"

Write-Host "Registered Tenants:"
docker exec -e PGPASSWORD=$pass $container psql -U $user -d clinic_db -c "SELECT clinic_id, db_name, username FROM tenants ORDER BY clinic_id;"

Write-Host "`nClinic Databases:"
docker exec -e PGPASSWORD=$pass $container psql -U $user -d postgres -c "SELECT datname FROM pg_database WHERE datname LIKE 'clinic_db_clinic%' ORDER BY datname;"

Write-Host "`nSample Admin User (clinic-001):"
docker exec -e PGPASSWORD=$pass $container psql -U $user -d clinic_db_clinic_001 -c "SELECT id, name, username, is_active FROM clinics LIMIT 1;"

# Summary
Write-Host "`n============================================================"
Write-Host "PROVISIONING COMPLETE!" -ForegroundColor Green
Write-Host "============================================================`n"
Write-Host "Next Steps:"
Write-Host "   1. Test login: admin@clinic-001 / password123"
Write-Host "   2. Change passwords (see CLINIC_PROVISIONING_GUIDE.md)"
Write-Host "   3. Test API endpoints with clinic-scoped routes`n"
Write-Host "Login Credentials (All Clinics):"
Write-Host "   Username: admin@clinic-001 through admin@clinic-010"
Write-Host "   Password: password123 (CHANGE THIS!)`n"
