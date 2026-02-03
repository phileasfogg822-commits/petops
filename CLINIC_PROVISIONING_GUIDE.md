# 🏥 CLINIC COMPANION - MULTI-CLINIC PROVISIONING GUIDE

## Overview

This guide explains how to provision multiple clinics with isolated databases. Each clinic gets:
- Its own PostgreSQL database (`clinic_db_clinic-00X`)
- A registration entry in the main `tenants` table
- An admin user with initial credentials

## System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│  CLIENT (React Native/Web)                                  │
│  - Select clinic from dropdown                              │
│  - Clinic ID stored in AsyncStorage                         │
└─────────────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────────────┐
│  BACKEND (Express.js)                                       │
│  - Middleware extracts clinicId from request                │
│  - getTenantDb(clinicId) retrieves tenant-specific pool     │
│  - All queries execute against tenant database              │
└─────────────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────────────┐
│  POSTGRESQL (Multi-Tenant Architecture)                     │
│                                                             │
│  Main Database: clinic_db                                   │
│  ├── tenants (clinic_id → db_name mapping)                 │
│  └── clinics (admin users only)                            │
│                                                             │
│  Tenant Databases:                                          │
│  ├── clinic_db_clinic-001 (pets, staff, bills, etc.)       │
│  ├── clinic_db_clinic-002                                  │
│  ├── clinic_db_clinic-003                                  │
│  └── ... clinic_db_clinic-010                              │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

## Prerequisites

- Docker running with PostgreSQL container
- PostgreSQL client tools (`psql`) installed locally OR access to container
- Python 3.x for provisioning script (or use PowerShell/Bash scripts)

### Verify Prerequisites

```bash
# Check PostgreSQL is running
docker ps | grep postgres

# Check psql is available
psql --version

# Test connection
psql -h localhost -U clinic_user -d clinic_db -c "SELECT version();"
```

## Option 1: Provision All 10 Clinics at Once (Recommended)

### Using Python Script (Cross-Platform)

```bash
# Navigate to project root
cd ~/Projects/Clinic-Companion

# Run provisioning script
python provision-all-clinics.py

# Or with custom settings
python provision-all-clinics.py --num-clinics 10 --db-host localhost --db-port 5432
```

### Using PowerShell (Windows)

```powershell
# Navigate to project root
cd "C:\Users\Grafixers\Downloads\Compressed\Clinic-Companion"

# Run provisioning script
.\provision-clinic.ps1 -ClinicId "clinic-001" -ClinicName "Main Street Veterinary"

# Repeat for all 10 clinics, or wrap in a loop:
for ($i = 1; $i -le 10; $i++) {
    $id = "clinic-{0:D3}" -f $i
    $name = "Clinic $i"
    .\provision-clinic.ps1 -ClinicId $id -ClinicName $name
}
```

### Using Bash (Linux/macOS)

```bash
# Make script executable
chmod +x provision-clinic.sh

# Run for each clinic
for i in {1..10}; do
    clinic_id=$(printf "clinic-%03d" $i)
    clinic_name="Clinic $i"
    ./provision-clinic.sh "$clinic_id" "$clinic_name"
done
```

## Option 2: Manual Provisioning

If scripts fail, provision manually using these SQL commands:

### Step 1: Create Tenant Database

```bash
# Via Docker container
docker exec -it clinic-companion-postgres psql -U clinic_user -d postgres -c \
  "CREATE DATABASE clinic_db_clinic-001 OWNER clinic_user;"

# Via local psql
psql -h localhost -U clinic_user -d postgres -c \
  "CREATE DATABASE clinic_db_clinic-001 OWNER clinic_user;"
```

### Step 2: Initialize Schema

```bash
# Via Docker container
docker exec -i clinic-companion-postgres psql -U clinic_user -d clinic_db_clinic-001 < init.sql

# Via local psql
psql -h localhost -U clinic_user -d clinic_db_clinic-001 -f init.sql
```

### Step 3: Register in Tenants Table

```sql
INSERT INTO tenants (clinic_id, db_name, username) 
VALUES ('clinic-001', 'clinic_db_clinic-001', 'admin@clinic-001')
ON CONFLICT (clinic_id) DO NOTHING;
```

### Step 4: Create Clinic Admin User

```sql
-- First, connect to the tenant database (clinic_db_clinic-001)
-- Then run:
INSERT INTO clinics (id, name, username, password, is_active)
VALUES (
    'clinic-001',
    'Clinic One',
    'admin@clinic-001',
    '$2b$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcg7b3XeKeUxWDeS5b.0HUK2DW6',  -- "password123" placeholder
    true
);
```

## Verification

### Verify All Tenants Registered

```bash
# View all registered clinics
psql -h localhost -U clinic_user -d clinic_db -c "SELECT * FROM tenants;"

# Expected output:
# clinic_id    | db_name               | username              | created_at | updated_at
# clinic-001   | clinic_db_clinic-001  | admin@clinic-001      | ...        | ...
# clinic-002   | clinic_db_clinic-002  | admin@clinic-002      | ...        | ...
# ...
# clinic-010   | clinic_db_clinic-010  | admin@clinic-010      | ...        | ...
```

### Verify Database Exists

```bash
# List all clinic databases
psql -h localhost -U clinic_user -d postgres -c "
  SELECT datname FROM pg_database 
  WHERE datname LIKE 'clinic_db_clinic%' 
  ORDER BY datname;
"

# Expected output: 10 databases
```

### Verify Clinic Admin Users

```bash
# Check clinics table in first tenant database
psql -h localhost -U clinic_user -d clinic_db_clinic-001 -c "SELECT id, name, username FROM clinics;"

# Check schema in tenant database
psql -h localhost -U clinic_user -d clinic_db_clinic-001 -c "\dt"
```

### Verify Data Isolation

```bash
# Insert test data in clinic-001
psql -h localhost -U clinic_user -d clinic_db_clinic-001 -c "
  INSERT INTO clinics (id, name, username, password, is_active) 
  VALUES ('test-clinic-001', 'Test Clinic 1', 'test1@clinic-001', '...', true);
"

# Verify it's NOT visible in clinic-002
psql -h localhost -U clinic_user -d clinic_db_clinic-002 -c "
  SELECT COUNT(*) FROM clinics WHERE name = 'Test Clinic 1';
"
# Should return 0 (data not leaked)
```

## Testing the Multi-Clinic System

### 1. Test Login Flow

```bash
# Login to clinic-001
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username": "admin@clinic-001", "password": "password123"}'

# Response should include:
# {
#   "token": "...",
#   "clinicId": "clinic-001",
#   "userId": "...",
#   "clinicName": "Clinic One"
# }
```

### 2. Test Clinic-Scoped API Endpoints

```bash
# Get staff from clinic-001
curl -X GET http://localhost:3000/api/staff/clinic-001 \
  -H "Authorization: Bearer <token>"

# Get pets from clinic-002
curl -X GET http://localhost:3000/api/pets/clinic-002 \
  -H "Authorization: Bearer <token>"
```

### 3. Load Test with Multiple Clinics

```bash
# Quick load test script
for clinic in clinic-{001..010}; do
  echo "Testing $clinic..."
  curl -s http://localhost:3000/api/staff/$clinic | jq '.length'
done
```

## Troubleshooting

### Database Connection Refused

```bash
# Check if PostgreSQL is running
docker logs clinic-companion-postgres

# Check connection string
echo $DATABASE_URL

# Verify credentials
psql -h localhost -U clinic_user -d clinic_db -c "SELECT 1;"
```

### Tenants Table Not Found

```bash
# Ensure init.sql has been run on clinic_db
psql -h localhost -U clinic_user -d clinic_db -c "\dt tenants"

# If not found, re-run init.sql
psql -h localhost -U clinic_user -d clinic_db -f init.sql
```

### Clinic Database Not Found

```bash
# Check if database exists
psql -h localhost -U clinic_user -d postgres -c "
  SELECT datname FROM pg_database WHERE datname = 'clinic_db_clinic-001';
"

# Create if missing
psql -h localhost -U clinic_user -d postgres -c \
  "CREATE DATABASE clinic_db_clinic-001 OWNER clinic_user;"

# Run init.sql
psql -h localhost -U clinic_user -d clinic_db_clinic-001 -f init.sql
```

### Login Fails with "Unknown Clinic"

```bash
# Verify clinic is registered in tenants table
psql -h localhost -U clinic_user -d clinic_db -c \
  "SELECT * FROM tenants WHERE clinic_id = 'clinic-001';"

# Should return 1 row with correct db_name and username
```

### API Returns "Invalid or unknown clinic ID"

```bash
# Check middleware is working
# Verify clinicId is being passed in URL params:
# GET /api/pets/clinic-001 ✓ Correct
# GET /api/pets (without clinicId) ✗ Incorrect

# Verify clinic exists in tenants table
psql -h localhost -U clinic_user -d clinic_db -c "SELECT * FROM tenants;"
```

## Connection Pooling Details

### How Connection Pooling Works

1. **First request from clinic-001** → New pool created, stored in cache
2. **Second request from clinic-001** → Pool reused from cache
3. **Request from clinic-002** → Different pool created and cached
4. **Response sent** → Pool reference count decremented
5. **Pool reaches 0 refs** → Pool closes automatically (saves resources)
6. **New request from clinic-001** → New pool created (old one is closed)

### Max Connections Per Pool

- **Pool Size**: 5 connections per clinic
- **Total Max**: 10 clinics × 5 connections = 50 connections
- **Configurable**: Edit `server/tenantDb.ts` to adjust

### Monitoring Connections

```bash
# Check active connections per database
psql -h localhost -U clinic_user -d clinic_db -c "
  SELECT 
    datname, 
    count(*) as connections 
  FROM pg_stat_activity 
  GROUP BY datname 
  ORDER BY datname;
"

# Expected: 1 connection for clinic_db, up to 5 for each active clinic_db_clinic-*
```

## Security Notes

⚠️ **IMPORTANT**: The placeholder password hash `$2b$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcg7b3XeKeUxWDeS5b.0HUK2DW6` decodes to `password123`.

### Change Initial Passwords

```bash
# Generate new bcrypt hash (use bcrypt library or online generator)
# For example, "secure_password_123" -> $2b$10$...

# Update password in tenant database
psql -h localhost -U clinic_user -d clinic_db_clinic-001 -c "
  UPDATE clinics 
  SET password = '<new_bcrypt_hash>' 
  WHERE username = 'admin@clinic-001';
"
```

### Network Security

- Run PostgreSQL in Docker with private network only
- Use encrypted connections for remote access
- Implement rate limiting on login endpoint
- Monitor for suspicious multi-clinic access patterns

## Next Steps

1. ✅ **Run provisioning script** (all 10 clinics)
2. ✅ **Verify all databases exist** (list databases)
3. ✅ **Test login flow** (one clinic)
4. ✅ **Test API endpoints** (clinic-scoped)
5. ✅ **Change initial passwords** (security)
6. ✅ **Create real clinic data** (populate with actual info)
7. ✅ **Load testing** (multiple concurrent clinics)
8. ✅ **Data isolation verification** (no cross-clinic leaks)

## References

- [server/tenantDb.ts](server/tenantDb.ts) - Tenant database resolver with pool caching
- [server/routes.ts](server/routes.ts) - API routes with clinic detection middleware
- [init.sql](init.sql) - Database schema including tenants table
- [MULTI_CLINIC_DB_SETUP.md](MULTI_CLINIC_DB_SETUP.md) - Architecture documentation
