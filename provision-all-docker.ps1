#!/usr/bin/env pwsh
# Complete provisioning script using Docker exec
# No need for local psql installation

$containerName = "clinic-companion-postgres"
$user = "clinic_user"
$pass = "clinic_pass"

Write-Host ""
Write-Host "============================================================" -ForegroundColor Cyan
Write-Host "🏥 CLINIC COMPANION - DOCKER-BASED PROVISIONING" -ForegroundColor Cyan
Write-Host "============================================================" -ForegroundColor Cyan
Write-Host ""

# Check if container is running
Write-Host "🔍 Checking Docker container..." -ForegroundColor Yellow
$containerRunning = docker ps --filter "name=$containerName" --format "{{.Names}}"
if (-not $containerRunning) {
    Write-Host "❌ Error: Container '$containerName' is not running" -ForegroundColor Red
    Write-Host "   Run: docker compose up -d" -ForegroundColor Gray
    exit 1
}
Write-Host "✓ Container is running" -ForegroundColor Green

# Step 1: Create all 10 databases
Write-Host ""
Write-Host "1️⃣  Creating 10 tenant databases..." -ForegroundColor Yellow
for ($i = 1; $i -le 10; $i++) {
    $clinicId = "clinic-{0:D3}" -f $i
    $dbName = "clinic_db_$clinicId"
    
    Write-Host "   Creating $dbName..." -NoNewline
    $result = docker exec -e PGPASSWORD=$pass $containerName psql -U $user -d postgres -c "CREATE DATABASE $dbName OWNER $user;" 2>&1
    
    if ($LASTEXITCODE -eq 0 -or $result -match "already exists") {
        Write-Host " ✓" -ForegroundColor Green
    } else {
        Write-Host " ✗" -ForegroundColor Red
        Write-Host "     Error: $result" -ForegroundColor Red
    }
}

# Step 2: Initialize schema in each database
Write-Host ""
Write-Host "2️⃣  Initializing schemas..." -ForegroundColor Yellow
for ($i = 1; $i -le 10; $i++) {
    $clinicId = "clinic-{0:D3}" -f $i
    $dbName = "clinic_db_$clinicId"
    
    Write-Host "   Initializing schema in $dbName..." -NoNewline
    $result = docker exec -i $containerName psql -U $user -d $dbName -f /docker-entrypoint-initdb.d/init.sql 2>&1
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host " ✓" -ForegroundColor Green
    } else {
        # Try alternative method - copy SQL content from host
        Write-Host " (retrying with host file)..." -NoNewline
        Get-Content "init.sql" | docker exec -i $containerName psql -U $user -d $dbName 2>&1 | Out-Null
        if ($LASTEXITCODE -eq 0) {
            Write-Host " ✓" -ForegroundColor Green
        } else {
            Write-Host " ✗" -ForegroundColor Red
        }
    }
}

# Step 3: Register all clinics in tenants table
Write-Host ""
Write-Host "3️⃣  Registering clinics in tenants table..." -ForegroundColor Yellow

for ($i = 1; $i -le 10; $i++) {
    $clinicId = "clinic-{0:D3}" -f $i
    $dbName = "clinic_db_$clinicId"
    $username = "admin@$clinicId"
    
    Write-Host "   Registering $clinicId..." -NoNewline
    
    $columns = 'clinic_id, db_name, username'
    $values = "'$clinicId', '$dbName', '$username'"
    $sql = 'INSERT INTO tenants (' + $columns + ') VALUES (' + $values + ') ON CONFLICT (clinic_id) DO NOTHING;'
    
    echo $sql | docker exec -i $containerName psql -U $user -d clinic_db 2>&1 | Out-Null
    if ($LASTEXITCODE -eq 0) {
        Write-Host " OK" -ForegroundColor Green
    } else {
        Write-Host " FAILED" -ForegroundColor Red
    }
}

# Step 4: Create admin users in each tenant database
Write-Host ""
Write-Host "4️⃣  Creating admin users..." -ForegroundColor Yellow
for ($i = 1; $i -le 10; $i++) {
    $clinicId = "clinic-{0:D3}" -f $i
    $dbName = "clinic_db_$clinicId"
    $clinicName = "Clinic {0:D3}" -f $i
    $username = "admin@$clinicId"
    
    Write-Host "   Creating admin for $clinicId..." -NoNewline
    
    # Escape the $ in the bcrypt hash for PowerShell
    $passwordHash = '`$2b`$10`$N9qo8uLOickgx2ZMRZoMyeIjZAgcg7b3XeKeUxWDeS5b.0HUK2DW6'
    $columns = 'id, name, username, password, is_active'
    $values = "'$clinicId', '$clinicName', '$username', '$passwordHash', true"
    $sql = 'INSERT INTO clinics (' + $columns + ') VALUES (' + $values + ') ON CONFLICT (id) DO NOTHING;'
    
    echo $sql | docker exec -i $containerName psql -U $user -d $dbName 2>&1 | Out-Null
    if ($LASTEXITCODE -eq 0) {
        Write-Host " OK" -ForegroundColor Green
    } else {
        Write-Host " FAILED" -ForegroundColor Red
    }
}

# Verification
Write-Host ""
Write-Host "🔍 VERIFICATION" -ForegroundColor Cyan
Write-Host "============================================================" -ForegroundColor Cyan

# Check tenants table
Write-Host ""
Write-Host "Registered Tenants:" -ForegroundColor Yellow
docker exec -e PGPASSWORD=$pass $containerName psql -U $user -d clinic_db -c "SELECT clinic_id, db_name, username FROM tenants ORDER BY clinic_id;" | Out-Host

# Check databases
Write-Host ""
Write-Host "Clinic Databases:" -ForegroundColor Yellow
docker exec -e PGPASSWORD=$pass $containerName psql -U $user -d postgres -c "SELECT datname FROM pg_database WHERE datname LIKE 'clinic_db_clinic%' ORDER BY datname;" | Out-Host

# Sample admin user check
Write-Host ""
Write-Host "Sample Admin User (clinic-001):" -ForegroundColor Yellow
docker exec -e PGPASSWORD=$pass $containerName psql -U $user -d clinic_db_clinic-001 -c "SELECT id, name, username, is_active FROM clinics LIMIT 1;" | Out-Host

# Summary
Write-Host ""
Write-Host "============================================================" -ForegroundColor Cyan
Write-Host "✅ PROVISIONING COMPLETE!" -ForegroundColor Green
Write-Host "============================================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "📌 Next Steps:" -ForegroundColor Cyan
Write-Host "   1. Test login: admin@clinic-001 / password123" -ForegroundColor Gray
Write-Host "   2. Change passwords (see CLINIC_PROVISIONING_GUIDE.md)" -ForegroundColor Gray
Write-Host "   3. Test API endpoints with clinic-scoped routes" -ForegroundColor Gray
Write-Host ""
Write-Host "🔐 Login Credentials (All Clinics):" -ForegroundColor Cyan
Write-Host "   Username: admin@clinic-001 through admin@clinic-010" -ForegroundColor Gray
Write-Host "   Password: password123 (CHANGE THIS!)" -ForegroundColor Yellow
Write-Host ""
