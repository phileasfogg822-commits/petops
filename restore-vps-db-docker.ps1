# VPS Database Restoration Script (Docker Version)
# Restores VPS database backup to local Docker PostgreSQL container

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "VPS Database Restoration (Docker)" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Configuration
$containerName = "clinic-companion-postgres"
$vpsBackupFile = "backup/clinic_db.sql"
$backupDir = "backup/local_backup"
$timestamp = Get-Date -Format "yyyyMMdd_HHmmss"
$localBackupFile = "$backupDir/local_db_backup_$timestamp.sql"
$envBackupFile = ".env.backup_$timestamp"

# VPS Database credentials
$vpsUser = "AdminPetOps"
$vpsPassword = ")(**(098890)"
$vpsDatabase = "PetOps"

# Get current PostgreSQL superuser from .env
$currentEnv = Get-Content ".env" -Raw
if ($currentEnv -match 'POSTGRES_USER=(.+)') {
    $postgresUser = $matches[1].Trim()
} else {
    $postgresUser = "postgres"
}
Write-Host "Detected PostgreSQL superuser: $postgresUser" -ForegroundColor Gray
Write-Host ""

# Check if Docker is running
Write-Host "Step 1: Checking Docker status..." -ForegroundColor Yellow
try {
    $dockerCheck = docker ps 2>&1
    if ($LASTEXITCODE -ne 0) {
        Write-Host "[X] Docker is not running. Please start Docker Desktop." -ForegroundColor Red
        exit 1
    }
    Write-Host "[OK] Docker is running" -ForegroundColor Green
} catch {
    Write-Host "[X] Docker is not available. Please install Docker Desktop." -ForegroundColor Red
    exit 1
}

# Check if postgres container is running
Write-Host ""
Write-Host "Step 2: Checking PostgreSQL container..." -ForegroundColor Yellow
$containerStatus = docker ps --filter "name=$containerName" --format "{{.Names}}"
if ($containerStatus -ne $containerName) {
    Write-Host "[X] Container '$containerName' is not running." -ForegroundColor Red
    Write-Host "    Please start it with: docker-compose up -d" -ForegroundColor Yellow
    exit 1
}
Write-Host "[OK] Container '$containerName' is running" -ForegroundColor Green

# Check if VPS backup file exists
Write-Host ""
Write-Host "Step 3: Checking VPS backup file..." -ForegroundColor Yellow
if (-not (Test-Path $vpsBackupFile)) {
    Write-Host "[X] VPS backup file not found: $vpsBackupFile" -ForegroundColor Red
    exit 1
}
Write-Host "[OK] VPS backup file found" -ForegroundColor Green

# Create backup directory
Write-Host ""
Write-Host "Step 4: Creating backup directory..." -ForegroundColor Yellow
if (-not (Test-Path $backupDir)) {
    New-Item -ItemType Directory -Path $backupDir -Force | Out-Null
}
Write-Host "[OK] Backup directory ready: $backupDir" -ForegroundColor Green

# Backup current database
Write-Host ""
Write-Host "Step 5: Backing up current local database..." -ForegroundColor Yellow
Write-Host "    This may take a moment..." -ForegroundColor Gray
try {
    # Export current database from Docker container
    docker exec $containerName pg_dump -U $postgresUser -d clinic_db > $localBackupFile 2>$null
    if ($LASTEXITCODE -eq 0 -and (Test-Path $localBackupFile)) {
        $backupSize = (Get-Item $localBackupFile).Length
        Write-Host "[OK] Current database backed up to: $localBackupFile" -ForegroundColor Green
        Write-Host "    Backup size: $([math]::Round($backupSize/1KB, 2)) KB" -ForegroundColor Gray
    } else {
        Write-Host "[!] Warning: Could not backup current database (it may not exist yet)" -ForegroundColor Yellow
    }
} catch {
    Write-Host "[!] Warning: Backup failed, but continuing..." -ForegroundColor Yellow
}

# Backup current .env file
Write-Host ""
Write-Host "Step 6: Backing up current .env file..." -ForegroundColor Yellow
if (Test-Path ".env") {
    Copy-Item ".env" $envBackupFile
    Write-Host "[OK] .env backed up to: $envBackupFile" -ForegroundColor Green
} else {
    Write-Host "[!] No .env file found to backup" -ForegroundColor Yellow
}

# Create database user
Write-Host ""
Write-Host "Step 7: Creating database user '$vpsUser'..." -ForegroundColor Yellow
# Check if user exists first
$checkUser = docker exec $containerName psql -U $postgresUser -d clinic_db -t -c "SELECT 1 FROM pg_roles WHERE rolname='AdminPetOps';" 2>$null
if ($checkUser -match "1") {
    Write-Host "[!] User 'AdminPetOps' already exists" -ForegroundColor Yellow
} else {
    # Create user using SQL passed via stdin to avoid quoting issues
    $createUserSQL = "CREATE USER ""AdminPetOps"" WITH PASSWORD ')(**(098890)' CREATEDB;"
    $createUserSQL | docker exec -i $containerName psql -U $postgresUser -d clinic_db 2>$null | Out-Null
    if ($LASTEXITCODE -eq 0) {
        Write-Host "[OK] User '$vpsUser' created" -ForegroundColor Green
    } else {
        Write-Host "[!] User creation may have failed, but continuing..." -ForegroundColor Yellow
    }
}

# Terminate existing connections to PetOps database
Write-Host ""
Write-Host "Step 8: Terminating connections to database '$vpsDatabase'..." -ForegroundColor Yellow
$terminateCmd = "SELECT pg_terminate_backend(pid) FROM pg_stat_activity WHERE datname = '$vpsDatabase' AND pid <> pg_backend_pid();"
docker exec $containerName psql -U $postgresUser -d clinic_db -c $terminateCmd 2>$null | Out-Null
Write-Host "[OK] Connections terminated" -ForegroundColor Green

# Drop and recreate database
Write-Host ""
Write-Host "Step 9: Recreating database '$vpsDatabase'..." -ForegroundColor Yellow
# Use SQL via stdin to avoid quoting issues
$dropSQL = "DROP DATABASE IF EXISTS ""$vpsDatabase"";"
$dropSQL | docker exec -i $containerName psql -U $postgresUser -d clinic_db 2>$null | Out-Null

$createSQL = "CREATE DATABASE ""$vpsDatabase"" OWNER ""AdminPetOps"";"
$createSQL | docker exec -i $containerName psql -U $postgresUser -d clinic_db 2>$null | Out-Null
if ($LASTEXITCODE -eq 0) {
    Write-Host "[OK] Database '$vpsDatabase' created" -ForegroundColor Green
} else {
    # Check if database already exists
    $dbExists = docker exec $containerName psql -U $postgresUser -d clinic_db -t -c "SELECT 1 FROM pg_database WHERE datname='$vpsDatabase';" 2>$null
    if ($dbExists -match "1") {
        Write-Host "[OK] Database '$vpsDatabase' already exists" -ForegroundColor Green
    } else {
        Write-Host "[X] Failed to create database" -ForegroundColor Red
        exit 1
    }
}

# Import VPS backup
Write-Host ""
Write-Host "Step 10: Importing VPS backup..." -ForegroundColor Yellow
Write-Host "    This will take a few moments..." -ForegroundColor Gray
try {
    # Copy SQL file into container and import
    Get-Content $vpsBackupFile | docker exec -i $containerName psql -U $vpsUser -d $vpsDatabase 2>$null | Out-Null
    if ($LASTEXITCODE -eq 0) {
        Write-Host "[OK] VPS backup imported successfully" -ForegroundColor Green
    } else {
        Write-Host "[X] Import failed" -ForegroundColor Red
        exit 1
    }
} catch {
    Write-Host "[X] Import error: $_" -ForegroundColor Red
    exit 1
}

# Verify imported data
Write-Host ""
Write-Host "Step 11: Verifying imported data..." -ForegroundColor Yellow
$tableCount = docker exec $containerName psql -U $vpsUser -d $vpsDatabase -t -c "SELECT COUNT(*) FROM information_schema.tables WHERE table_schema = 'public';" 2>$null
$patientCount = docker exec $containerName psql -U $vpsUser -d $vpsDatabase -t -c "SELECT COUNT(*) FROM patients;" 2>$null
$userCount = docker exec $containerName psql -U $vpsUser -d $vpsDatabase -t -c "SELECT COUNT(*) FROM users;" 2>$null

if ($tableCount) {
    Write-Host "[OK] Tables found: $($tableCount.Trim())" -ForegroundColor Green
    Write-Host "    Patients: $($patientCount.Trim())" -ForegroundColor Gray
    Write-Host "    Users: $($userCount.Trim())" -ForegroundColor Gray
} else {
    Write-Host "[!] Could not verify data" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Database Restoration Complete!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Next Steps:" -ForegroundColor Yellow
Write-Host "1. Run: .\update-env.ps1" -ForegroundColor White
Write-Host "   (This will update your .env file with VPS credentials)" -ForegroundColor Gray
Write-Host ""
Write-Host "2. Restart your backend:" -ForegroundColor White
Write-Host "   docker-compose restart app" -ForegroundColor Gray
Write-Host ""
Write-Host "3. Test your application:" -ForegroundColor White
Write-Host "   npm run dev" -ForegroundColor Gray
Write-Host ""
Write-Host "Backup Location:" -ForegroundColor Yellow
Write-Host "  Database: $localBackupFile" -ForegroundColor Gray
Write-Host "  .env: $envBackupFile" -ForegroundColor Gray
Write-Host ""
