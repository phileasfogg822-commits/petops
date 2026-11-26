# ============================================
# Update .env to Match VPS Configuration
# ============================================

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Updating .env with VPS Configuration" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

$envFile = "c:\Users\Grafixers\Downloads\Compressed\Clinic-Companion\.env"
$backupEnv = "c:\Users\Grafixers\Downloads\Compressed\Clinic-Companion\.env.backup"

# Backup existing .env
if (Test-Path $envFile) {
    $timestamp = Get-Date -Format "yyyyMMdd_HHmmss"
    Copy-Item $envFile "$backupEnv.$timestamp"
    Write-Host "[OK] Backed up existing .env to .env.backup.$timestamp" -ForegroundColor Green
}

# New .env content matching VPS
$newEnvContent = @"
# ======================
# DATABASE (PostgreSQL) - Matching VPS Configuration
# ======================
POSTGRES_USER=AdminPetOps
POSTGRES_PASSWORD=)(**(098890)
POSTGRES_DB=PetOps

DATABASE_URL=postgresql://AdminPetOps:%29%28%2A%2A%28098890%29@localhost:5432/PetOps
ALLOWED_ORIGINS=http://localhost:3000,http://localhost:8081,http://localhost:19006,https://clinic-companion.pawsitivepetclinic.com

# ======================
# APP
# ======================
NODE_ENV=development
PORT=5000
EXPO_PUBLIC_API_URL=http://localhost:5000
"@

Set-Content -Path $envFile -Value $newEnvContent
Write-Host "[OK] .env file updated with VPS configuration" -ForegroundColor Green

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Configuration Updated!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Database Configuration:" -ForegroundColor Yellow
Write-Host "  Username: AdminPetOps" -ForegroundColor Cyan
Write-Host "  Password: )(**(098890)" -ForegroundColor Cyan
Write-Host "  Database: PetOps" -ForegroundColor Cyan
Write-Host "  Port: 5432" -ForegroundColor Cyan
Write-Host ""
Write-Host "Your local system is now identical to VPS!" -ForegroundColor Green
Write-Host ""
Write-Host "To test, run:" -ForegroundColor Yellow
Write-Host "  npm run dev" -ForegroundColor Cyan
Write-Host ""
