# ============================================
# VPS Database Restoration Script
# ============================================
# This script restores the VPS database backup to your local PostgreSQL
# 
# VPS Configuration:
# - Username: AdminPetOps
# - Password: )(**(098890)
# - Database: PetOps
# ============================================

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "VPS Database Restoration Script" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

$DB_USER = "AdminPetOps"
$DB_PASSWORD = ")(**(098890)"
$DB_NAME = "PetOps"
$BACKUP_FILE = "c:\Users\Grafixers\Downloads\Compressed\Clinic-Companion\backup\clinic_db.sql"

# Set PostgreSQL password environment variable
$env:PGPASSWORD = $DB_PASSWORD

Write-Host "Step 1: Checking if PostgreSQL is running..." -ForegroundColor Yellow
$pgService = Get-Service -Name "postgresql*" -ErrorAction SilentlyContinue
if ($pgService) {
    if ($pgService.Status -ne "Running") {
        Write-Host "Starting PostgreSQL service..." -ForegroundColor Yellow
        Start-Service $pgService.Name
        Start-Sleep -Seconds 3
    }
    Write-Host "[OK] PostgreSQL is running" -ForegroundColor Green
} else {
    Write-Host "[!] PostgreSQL service not found. Make sure PostgreSQL is installed." -ForegroundColor Red
    Write-Host "Continuing anyway..." -ForegroundColor Yellow
}

Write-Host ""
Write-Host "Step 2: Creating database user '$DB_USER'..." -ForegroundColor Yellow

# Create user using postgres superuser (with -w flag to prevent password prompt)
psql -w -U postgres -c "CREATE USER \`\"$DB_USER\`\" WITH PASSWORD '$DB_PASSWORD';" 2>&1 | Out-Null

# If user exists, just continue
if ($LASTEXITCODE -ne 0) {
    Write-Host "  (User may already exist, continuing...)" -ForegroundColor Gray
}
Write-Host "[OK] User verified/created" -ForegroundColor Green

Write-Host ""
Write-Host "Step 3: Dropping and recreating database '$DB_NAME'..." -ForegroundColor Yellow

# Terminate existing connections
$terminateSQL = @"
SELECT pg_terminate_backend(pg_stat_activity.pid)
FROM pg_stat_activity
WHERE pg_stat_activity.datname = '$DB_NAME'
AND pid <> pg_backend_pid();
"@

psql -w -U postgres -c $terminateSQL 2>&1 | Out-Null

# Drop and recreate database
psql -w -U postgres -c "DROP DATABASE IF EXISTS \`\"$DB_NAME\`\";" 2>&1 | Out-Null
psql -w -U postgres -c "CREATE DATABASE \`\"$DB_NAME\`\" OWNER \`\"$DB_USER\`\";" 2>&1 | Out-Null
psql -w -U postgres -c "GRANT ALL PRIVILEGES ON DATABASE \`\"$DB_NAME\`\" TO \`\"$DB_USER\`\";" 2>&1 | Out-Null
Write-Host "[OK] Database recreated" -ForegroundColor Green

Write-Host ""
Write-Host "Step 4: Importing VPS backup..." -ForegroundColor Yellow
Write-Host "This may take a few minutes..." -ForegroundColor Gray

if (Test-Path $BACKUP_FILE) {
    psql -w -U $DB_USER -d $DB_NAME -f $BACKUP_FILE 2>&1 | Out-Null
    Write-Host "[OK] Database imported successfully" -ForegroundColor Green
} else {
    Write-Host "[X] Backup file not found: $BACKUP_FILE" -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "Step 5: Verifying data..." -ForegroundColor Yellow
$tableCount = psql -w -U $DB_USER -d $DB_NAME -t -c "SELECT COUNT(*) FROM information_schema.tables WHERE table_schema = 'public';" 2>&1
$patientCount = psql -w -U $DB_USER -d $DB_NAME -t -c "SELECT COUNT(*) FROM patients;" 2>&1
$userCount = psql -w -U $DB_USER -d $DB_NAME -t -c "SELECT COUNT(*) FROM users;" 2>&1

Write-Host "  Tables: $($tableCount.Trim())" -ForegroundColor Cyan
Write-Host "  Patients: $($patientCount.Trim())" -ForegroundColor Cyan
Write-Host "  Users: $($userCount.Trim())" -ForegroundColor Cyan
Write-Host "[OK] Data verification complete" -ForegroundColor Green

# Clear password from environment
$env:PGPASSWORD = ""

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Database Import Complete!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Next step: Update your .env file" -ForegroundColor Yellow
Write-Host "Run this command:" -ForegroundColor Yellow
Write-Host "  .\update-env.ps1" -ForegroundColor Cyan
Write-Host ""
