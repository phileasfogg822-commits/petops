# ============================================
# Sync VPS Clinic Databases to Local Docker
# Downloads and imports clinic_001, clinic_002, clinic_003
# ============================================

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "VPS Multi-Clinic Database Sync" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Configuration
$vpsHost = "root@72.61.115.120"
$containerName = "clinic-companion-postgres"
$postgresUser = "AdminPetOps"
$backupDir = "backup/clinics"
$timestamp = Get-Date -Format "yyyyMMdd_HHmmss"

# Clinics to sync
$clinics = @("clinic_001", "clinic_002", "clinic_003")

# Create backup directory
Write-Host "Step 1: Creating backup directory..." -ForegroundColor Yellow
if (-not (Test-Path $backupDir)) {
    New-Item -ItemType Directory -Path $backupDir -Force | Out-Null
}
Write-Host "[OK] Backup directory ready: $backupDir" -ForegroundColor Green

# Download clinic databases from VPS
Write-Host ""
Write-Host "Step 2: Downloading clinic databases from VPS..." -ForegroundColor Yellow
$clinicNum = 1
foreach ($clinic in $clinics) {
    $dbName = "clinic_db_$clinic"
    $backupFile = "$backupDir/$dbName.sql"
    
    Write-Host "  [$clinicNum/3] Downloading $dbName..." -ForegroundColor Cyan
    
    # Download via SSH and pg_dump
    ssh $vpsHost "docker exec clinic-companion-postgres pg_dump -U AdminPetOps -d $dbName" > $backupFile 2>$null
    
    if (Test-Path $backupFile) {
        $fileSize = (Get-Item $backupFile).Length
        Write-Host "    [OK] Downloaded - $([math]::Round($fileSize/1KB, 2)) KB" -ForegroundColor Green
    } else {
        Write-Host "    [X] Failed to download $dbName" -ForegroundColor Red
        exit 1
    }
    
    $clinicNum++
}

# Check Docker container
Write-Host ""
Write-Host "Step 3: Checking local Docker container..." -ForegroundColor Yellow
$containerStatus = docker ps --filter "name=$containerName" --format "{{.Names}}"
if ($containerStatus -ne $containerName) {
    Write-Host "[X] Container '$containerName' is not running." -ForegroundColor Red
    Write-Host "    Please start it with: docker-compose up -d" -ForegroundColor Yellow
    exit 1
}
Write-Host "[OK] Container is running" -ForegroundColor Green

# Get current PostgreSQL superuser from .env
$currentEnv = Get-Content ".env" -Raw
if ($currentEnv -match 'POSTGRES_USER=(.+)') {
    $localPostgresUser = $matches[1].Trim()
} else {
    $localPostgresUser = "postgres"
}
Write-Host "[OK] Using PostgreSQL superuser: $localPostgresUser" -ForegroundColor Green

# Create AdminPetOps user if doesn't exist
Write-Host ""
Write-Host "Step 4: Setting up database user..." -ForegroundColor Yellow
$checkUser = docker exec $containerName psql -U $localPostgresUser -d clinic_db -t -c "SELECT 1 FROM pg_roles WHERE rolname='AdminPetOps';" 2>$null
if ($checkUser -match "1") {
    Write-Host "[OK] User 'AdminPetOps' already exists" -ForegroundColor Green
} else {
    $createUserSQL = "CREATE USER ""AdminPetOps"" WITH PASSWORD ')(**(098890)' CREATEDB CREATEROLE;"
    $createUserSQL | docker exec -i $containerName psql -U $localPostgresUser -d clinic_db 2>$null | Out-Null
    Write-Host "[OK] User 'AdminPetOps' created" -ForegroundColor Green
}

# Create and import each clinic database
Write-Host ""
Write-Host "Step 5: Creating and importing clinic databases..." -ForegroundColor Yellow
$clinicNum = 1
foreach ($clinic in $clinics) {
    $dbName = "clinic_db_$clinic"
    $backupFile = "$backupDir/$dbName.sql"
    
    Write-Host ""
    Write-Host "  [$clinicNum/3] Setting up $dbName..." -ForegroundColor Cyan
    
    # Drop existing database if exists
    Write-Host "    Dropping old database (if exists)..." -ForegroundColor Gray
    $dropSQL = "DROP DATABASE IF EXISTS ""$dbName"";"
    $dropSQL | docker exec -i $containerName psql -U $localPostgresUser -d clinic_db 2>$null | Out-Null
    
    # Create database
    Write-Host "    Creating database..." -ForegroundColor Gray
    $createSQL = "CREATE DATABASE ""$dbName"" OWNER ""AdminPetOps"";"
    $createSQL | docker exec -i $containerName psql -U $localPostgresUser -d clinic_db 2>$null | Out-Null
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host "    [OK] Database created" -ForegroundColor Green
    } else {
        Write-Host "    [X] Failed to create database" -ForegroundColor Red
        continue
    }
    
    # Import backup
    Write-Host "    Importing data..." -ForegroundColor Gray
    Get-Content $backupFile | docker exec -i $containerName psql -U AdminPetOps -d $dbName 2>$null | Out-Null
    
    if ($LASTEXITCODE -eq 0) {
        # Verify import
        $patientCount = docker exec $containerName psql -U AdminPetOps -d $dbName -t -c "SELECT COUNT(*) FROM patients;" 2>$null
        $staffCount = docker exec $containerName psql -U AdminPetOps -d $dbName -t -c "SELECT COUNT(*) FROM staff;" 2>$null
        
        Write-Host "    [OK] Import complete" -ForegroundColor Green
        Write-Host "      Patients: $($patientCount.Trim())" -ForegroundColor Gray
        Write-Host "      Staff: $($staffCount.Trim())" -ForegroundColor Gray
    } else {
        Write-Host "    [X] Import failed" -ForegroundColor Red
    }
    
    $clinicNum++
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Multi-Clinic Sync Complete!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Local Databases Created:" -ForegroundColor Yellow
Write-Host "  1. clinic_db_clinic_001" -ForegroundColor White
Write-Host "  2. clinic_db_clinic_002" -ForegroundColor White
Write-Host "  3. clinic_db_clinic_003 (DPH)" -ForegroundColor White
Write-Host ""
Write-Host "Database User: AdminPetOps" -ForegroundColor Cyan
Write-Host "Password: )(**(098890)" -ForegroundColor Cyan
Write-Host ""
Write-Host "Next Steps:" -ForegroundColor Yellow
Write-Host "1. Your app will need to connect to the appropriate clinic database" -ForegroundColor White
Write-Host "2. Based on tenant/clinic ID, switch database connection" -ForegroundColor White
Write-Host "3. Example connection strings:" -ForegroundColor White
Write-Host "   postgresql://AdminPetOps:)(**(098890)@localhost:5432/clinic_db_clinic_001" -ForegroundColor Gray
Write-Host "   postgresql://AdminPetOps:)(**(098890)@localhost:5432/clinic_db_clinic_002" -ForegroundColor Gray
Write-Host "   postgresql://AdminPetOps:)(**(098890)@localhost:5432/clinic_db_clinic_003" -ForegroundColor Gray
Write-Host ""
Write-Host "Backups saved to: $backupDir" -ForegroundColor Gray
Write-Host ""
