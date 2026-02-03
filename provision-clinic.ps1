#!/usr/bin/env pwsh
# Setup script to provision a new clinic with its own database
# Usage: .\provision-clinic.ps1 -ClinicId "clinic-001" -ClinicName "Main Street Veterinary"

param(
    [Parameter(Mandatory=$true)]
    [string]$ClinicId,
    
    [Parameter(Mandatory=$true)]
    [string]$ClinicName,
    
    [string]$DbHost = "localhost",
    [int]$DbPort = 5432,
    [string]$DbUser = "clinic_user",
    [string]$DbPass = "clinic_pass"
)

$DbName = "clinic_db_$ClinicId"

Write-Host "📋 Provisioning new clinic: $ClinicId" -ForegroundColor Cyan
Write-Host "   Clinic Name: $ClinicName"
Write-Host "   Database: $DbName"

# Set PostgreSQL password for psql
$env:PGPASSWORD = $DbPass

function Invoke-Psql {
    param(
        [string]$Database,
        [string]$Query,
        [string]$File
    )
    
    $args = @(
        "-h", $DbHost,
        "-p", $DbPort,
        "-U", $DbUser,
        "-d", $Database
    )
    
    if ($Query) {
        $args += "-c", $Query
    } elseif ($File) {
        $args += "-f", $File
    }
    
    & psql @args
}

# Step 1: Create the tenant database
Write-Host ""
Write-Host "1️⃣  Creating database: $DbName..." -ForegroundColor Yellow
try {
    Invoke-Psql -Database "postgres" -Query "CREATE DATABASE $DbName OWNER $DbUser;" | Out-Null
    Write-Host "   ✓ Database created" -ForegroundColor Green
} catch {
    Write-Host "   ℹ️  Database may already exist" -ForegroundColor Gray
}

# Step 2: Initialize schema
Write-Host ""
Write-Host "2️⃣  Initializing schema in $DbName..." -ForegroundColor Yellow
try {
    Invoke-Psql -Database $DbName -File "init.sql" | Out-Null
    Write-Host "   ✓ Schema initialized" -ForegroundColor Green
} catch {
    Write-Host "   ✗ Error initializing schema: $_" -ForegroundColor Red
    exit 1
}

# Step 3: Register in tenants table
Write-Host ""
Write-Host "3️⃣  Registering clinic in tenants table..." -ForegroundColor Yellow
$registerQuery = @"
INSERT INTO tenants (clinic_id, db_name, username) 
VALUES ('$ClinicId', '$DbName', 'admin@$ClinicId')
ON CONFLICT (clinic_id) DO NOTHING;
"@
try {
    Invoke-Psql -Database "clinic_db" -Query $registerQuery | Out-Null
    Write-Host "   ✓ Clinic registered in tenants table" -ForegroundColor Green
} catch {
    Write-Host "   ✗ Error registering clinic: $_" -ForegroundColor Red
    exit 1
}

# Step 4: Create clinic admin user
Write-Host ""
Write-Host "4️⃣  Creating clinic admin user..." -ForegroundColor Yellow
# Using placeholder bcrypt hash for password "password123"
$createUserQuery = @"
INSERT INTO clinics (id, name, username, password, is_active)
VALUES (
    '$ClinicId',
    '$ClinicName',
    'admin@$ClinicId',
    '\$2b\$10\$N9qo8uLOickgx2ZMRZoMyeIjZAgcg7b3XeKeUxWDeS5b.0HUK2DW6',
    true
)
ON CONFLICT (id) DO NOTHING;
"@
try {
    Invoke-Psql -Database $DbName -Query $createUserQuery | Out-Null
    Write-Host "   ✓ Admin user created" -ForegroundColor Green
} catch {
    Write-Host "   ✗ Error creating admin user: $_" -ForegroundColor Red
}

Write-Host ""
Write-Host "✅ Clinic provisioned successfully!" -ForegroundColor Green
Write-Host ""
Write-Host "📌 Next steps:" -ForegroundColor Cyan
Write-Host "   1. Change password (bcrypted): UPDATE clinics SET password='<hash>' WHERE id='$ClinicId';"
Write-Host "   2. Create staff: INSERT INTO staff (clinic_id, name, role, email) VALUES (...);"
Write-Host "   3. Login with username: admin@$ClinicId"
Write-Host ""
Write-Host "🔍 Verify:" -ForegroundColor Cyan
Write-Host "   psql -h $DbHost -U $DbUser -d clinic_db -c ""SELECT * FROM tenants WHERE clinic_id='$ClinicId';"""

# Clean up password from environment
Remove-Item env:PGPASSWORD -ErrorAction SilentlyContinue
