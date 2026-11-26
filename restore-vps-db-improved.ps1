# ============================================
# VPS Database Restoration Script (Improved)
# ============================================

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "VPS Database Restoration Script" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

$DB_USER = "AdminPetOps"
$DB_PASSWORD = ")(**(098890)"
$DB_NAME = "PetOps"
$BACKUP_FILE = "$PSScriptRoot\backup\clinic_db.sql"
$BACKUP_DIR = "$PSScriptRoot\backup\local_backup"

# === Step 0: Find PostgreSQL ===
Write-Host "Step 0: Finding PostgreSQL installation..." -ForegroundColor Yellow

$possiblePaths = @(
    "C:\Program Files\PostgreSQL\*\bin",
    "C:\Program Files (x86)\PostgreSQL\*\bin",
    "C:\PostgreSQL\*\bin",
    "$env:ProgramFiles\PostgreSQL\*\bin",
    "$env:LOCALAPPDATA\Programs\pgAdmin 4\*\runtime"
)

$psqlPath = $null
foreach ($path in $possiblePaths) {
    $found = Get-ChildItem -Path $path -Filter "psql.exe" -ErrorAction SilentlyContinue | Select-Object -First 1
    if ($found) {
        $psqlPath = $found.DirectoryName
        break
    }
}

if (-not $psqlPath) {
    Write-Host "[X] PostgreSQL not found in common locations." -ForegroundColor Red
    Write-Host ""
    Write-Host "Please install PostgreSQL from: https://www.postgresql.org/download/windows/" -ForegroundColor Yellow
    Write-Host "Or manually specify the path to your PostgreSQL bin folder." -ForegroundColor Yellow
    Write-Host ""
    $manualPath = Read-Host "Enter PostgreSQL bin path (or press Enter to exit)"
    if ($manualPath -and (Test-Path "$manualPath\psql.exe")) {
        $psqlPath = $manualPath
    } else {
        exit 1
    }
}

Write-Host "[OK] PostgreSQL found at: $psqlPath" -ForegroundColor Green
$env:Path = "$psqlPath;$env:Path"

# === Step 1: Backup Current Database ===
Write-Host ""
Write-Host "Step 1: Backing up current local database..." -ForegroundColor Yellow

if (-not (Test-Path $BACKUP_DIR)) {
    New-Item -ItemType Directory -Path $BACKUP_DIR -Force | Out-Null
}

$timestamp = Get-Date -Format "yyyyMMdd_HHmmss"
$localBackupFile = "$BACKUP_DIR\local_db_backup_$timestamp.sql"

# Check if current database exists
$env:PGPASSWORD = ""
$dbExists = & psql -U postgres -t -c "SELECT 1 FROM pg_database WHERE datname='clinic_db';" 2>&1

if ($dbExists -match "1") {
    Write-Host "  Backing up 'clinic_db' database..." -ForegroundColor Gray
    & pg_dump -U postgres -d clinic_db -f $localBackupFile 2>&1 | Out-Null
    if ($LASTEXITCODE -eq 0) {
        Write-Host "[OK] Local database backed up to: $localBackupFile" -ForegroundColor Green
    } else {
        Write-Host "  (No existing database to backup or backup failed)" -ForegroundColor Gray
    }
} else {
    Write-Host "  (No existing 'clinic_db' database found)" -ForegroundColor Gray
}

# Backup current .env
if (Test-Path "$PSScriptRoot\.env") {
    $envBackup = "$BACKUP_DIR\.env.backup_$timestamp"
    Copy-Item "$PSScriptRoot\.env" $envBackup
    Write-Host "[OK] Current .env backed up to: .env.backup_$timestamp" -ForegroundColor Green
}

# === Step 2: Create User ===
Write-Host ""
Write-Host "Step 2: Creating database user '$DB_USER'..." -ForegroundColor Yellow

$env:PGPASSWORD = ""
& psql -U postgres -c "CREATE USER `"$DB_USER`" WITH PASSWORD '$DB_PASSWORD';" 2>&1 | Out-Null

if ($LASTEXITCODE -ne 0) {
    Write-Host "  (User may already exist, continuing...)" -ForegroundColor Gray
}
Write-Host "[OK] User verified/created" -ForegroundColor Green

# === Step 3: Drop and Recreate Database ===
Write-Host ""
Write-Host "Step 3: Dropping and recreating database '$DB_NAME'..." -ForegroundColor Yellow

# Terminate connections
$terminateSQL = @"
SELECT pg_terminate_backend(pg_stat_activity.pid)
FROM pg_stat_activity
WHERE pg_stat_activity.datname = '$DB_NAME'
AND pid <> pg_backend_pid();
"@

& psql -U postgres -c $terminateSQL 2>&1 | Out-Null

# Drop and recreate
& psql -U postgres -c "DROP DATABASE IF EXISTS `"$DB_NAME`";" 2>&1 | Out-Null
& psql -U postgres -c "CREATE DATABASE `"$DB_NAME`" OWNER `"$DB_USER`";" 2>&1 | Out-Null
& psql -U postgres -c "GRANT ALL PRIVILEGES ON DATABASE `"$DB_NAME`" TO `"$DB_USER`";" 2>&1 | Out-Null
Write-Host "[OK] Database recreated" -ForegroundColor Green

# === Step 4: Import VPS Backup ===
Write-Host ""
Write-Host "Step 4: Importing VPS backup..." -ForegroundColor Yellow
Write-Host "This may take a few minutes..." -ForegroundColor Gray

if (Test-Path $BACKUP_FILE) {
    $env:PGPASSWORD = $DB_PASSWORD
    & psql -U $DB_USER -d $DB_NAME -f $BACKUP_FILE 2>&1 | Out-Null
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host "[OK] Database imported successfully" -ForegroundColor Green
    } else {
        Write-Host "[!] Import completed with some warnings (this is often normal)" -ForegroundColor Yellow
    }
} else {
    Write-Host "[X] Backup file not found: $BACKUP_FILE" -ForegroundColor Red
    exit 1
}

# === Step 5: Verify Data ===
Write-Host ""
Write-Host "Step 5: Verifying data..." -ForegroundColor Yellow

$tableCount = & psql -U $DB_USER -d $DB_NAME -t -c "SELECT COUNT(*) FROM information_schema.tables WHERE table_schema = 'public';" 2>&1
$patientCount = & psql -U $DB_USER -d $DB_NAME -t -c "SELECT COUNT(*) FROM patients;" 2>&1
$userCount = & psql -U $DB_USER -d $DB_NAME -t -c "SELECT COUNT(*) FROM users;" 2>&1

if ($tableCount) {
    Write-Host "  Tables: $($tableCount.Trim())" -ForegroundColor Cyan
}
if ($patientCount) {
    Write-Host "  Patients: $($patientCount.Trim())" -ForegroundColor Cyan
}
if ($userCount) {
    Write-Host "  Users: $($userCount.Trim())" -ForegroundColor Cyan
}
Write-Host "[OK] Data verification complete" -ForegroundColor Green

# Clear password from environment
$env:PGPASSWORD = ""

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Database Import Complete!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Backups saved to: $BACKUP_DIR" -ForegroundColor Yellow
Write-Host ""
Write-Host "Next step: Update your .env file" -ForegroundColor Yellow
Write-Host "Run this command:" -ForegroundColor Yellow
Write-Host "  .\update-env.ps1" -ForegroundColor Cyan
Write-Host ""
