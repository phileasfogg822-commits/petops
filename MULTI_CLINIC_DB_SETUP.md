# Multi-Clinic Database Isolation Setup

## Overview

Each clinic now has its own **dedicated PostgreSQL database**. The main `clinic_db` contains a `tenants` table that maps clinic IDs to their database names.

## Architecture

```
┌─────────────────────────────────────┐
│  Main Database (clinic_db)          │
│  ├─ tenants table (maps clinics)    │
│  ├─ clinics table (clinic users)    │
│  └─ (shared auth data)              │
└─────────────────────────────────────┘
              ↓
    Authentication happens here
              ↓
┌─────────────────────────────────────┐
│  Tenant Databases                   │
│  ├─ clinic_db_clinic_001            │
│  │  ├─ staff                        │
│  │  ├─ patients                     │
│  │  ├─ bills                        │
│  │  └─ ... (all clinic data)        │
│  │                                  │
│  ├─ clinic_db_clinic_002            │
│  │  ├─ staff                        │
│  │  ├─ patients                     │
│  │  └─ ... (separate from clinic 1) │
│  └─ clinic_db_clinic_NNN            │
└─────────────────────────────────────┘
```

## Setting Up a New Clinic

### Step 1: Create the Tenant Database

```bash
# Connect to PostgreSQL and create a new database for the clinic
psql -U clinic_user -h localhost

# Inside psql:
CREATE DATABASE clinic_db_clinic_001;
```

### Step 2: Initialize Schema in Tenant Database

```bash
# Apply the schema to the new tenant database
psql -U clinic_user -h localhost -d clinic_db_clinic_001 -f init.sql
```

### Step 3: Register the Clinic in Tenants Table

```bash
# Connect to main clinic_db and register the clinic
psql -U clinic_user -h localhost -d clinic_db

# Inside psql:
INSERT INTO tenants (clinic_id, db_name, username) 
VALUES ('clinic-001', 'clinic_db_clinic_001', 'doctor@clinic1.com')
ON CONFLICT (clinic_id) DO NOTHING;
```

### Step 4: Create the Clinic User

```bash
# In the main clinic_db (clinic_db):
INSERT INTO clinics (id, name, username, password, is_active)
VALUES (
  'clinic-001',
  'Main Street Veterinary Clinic',
  'doctor@clinic1.com',
  '$2b$10$...[bcrypt hash]...',
  true
)
ON CONFLICT (id) DO NOTHING;
```

## How It Works at Runtime

### Login Flow
1. User logs in with `username` and `password`
2. Server queries `main clinic_db` for the username in the `tenants` table
3. Finds the corresponding `db_name` (e.g., `clinic_db_clinic_001`)
4. Switches connection to that tenant database
5. Queries the `clinics` table in the tenant DB
6. Validates password and returns session token

### API Request Flow
1. Client sends API request with clinic-scoped endpoint: `/api/pets/:clinicId`
2. Middleware extracts `clinicId` from URL params
3. Server queries the `tenants` table to find the correct database
4. Loads/caches the tenant DB connection
5. Executes query against tenant DB (e.g., get all pets for that clinic)
6. Returns data (no cross-clinic leakage possible)

## Database Connection Pooling

Connection pools are cached by clinic ID to avoid repeated pool creation:

```typescript
// First request for clinic-001: creates pool, caches it
const db = await getTenantDb('clinic-001');

// Second request for clinic-001: reuses cached pool
const db = await getTenantDb('clinic-001');

// When response finishes: decrements ref count, closes pool if count=0
releaseTenantDb('clinic-001');
```

## Verification Queries

### Check all registered clinics:
```sql
SELECT clinic_id, db_name, username, created_at FROM tenants;
```

### Check clinics in main database:
```sql
SELECT id, name, username FROM clinics;
```

### Check data in a tenant database:
```bash
psql -U clinic_user -h localhost -d clinic_db_clinic_001 -c "SELECT COUNT(*) FROM staff;"
```

## Environment Variables

The `DATABASE_URL` should point to the **main** clinic_db:
```env
DATABASE_URL=postgresql://clinic_user:clinic_pass@postgres:5432/clinic_db
```

Tenant databases are discovered dynamically via the `tenants` table.

## Troubleshooting

### "No tenant database found for clinic: clinic-001"
- The `tenants` table entry doesn't exist
- Check: `SELECT * FROM tenants WHERE clinic_id = 'clinic-001';`
- Solution: Insert the missing row (see Step 3 above)

### "Invalid or unknown clinic ID"
- Request includes a clinic ID that isn't registered
- Solution: Register the clinic via the tenants table

### Connection pooling warnings
- Pools are cached per clinic ID for performance
- Pools auto-close when request finishes (ref counting)
- Max 5 connections per pool (configurable in `tenantDb.ts`)

## Code Files

- **[server/tenantDb.ts](../../server/tenantDb.ts)** - Pool caching & tenant DB resolution
- **[server/routes.ts](../../server/routes.ts)** - Middleware to attach tenant DB to requests
- **[init.sql](../../init.sql)** - Schema including `tenants` table
- **[server/auth/auth.routes.ts](../../server/auth/auth.routes.ts)** - Login logic (queries tenants table)
