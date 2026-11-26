# Admin Database Setup - Complete Guide

## Overview
This document describes the complete setup of the admin database system for the Clinic Companion platform.

## What Was Created

### 1. **AdminDB Database**
A separate PostgreSQL database (`admindb`) for storing super admin data, isolated from clinic tenant databases.

**Location**: Same PostgreSQL instance (port 5432), same Docker volume (`postgres_data`)

**Tables Created**:
1. `admin_users` - Super admin user accounts
2. `admin_sessions` - Active login sessions (database-backed, replaces in-memory)
3. `clinic_activity_log` - Login/logout tracking for all clinics
4. `clinic_summary` - Aggregated metrics per clinic
5. `patient_registry` - Centralized patient data from all clinics
6. `billing_summary` - Daily billing metrics per clinic
7. `data_sync_log` - Synchronization tracking

### 2. **Database Schema Migration**
File: `database-migrations/create-admindb-schema.sql`

**To run manually**:
```bash
docker exec clinic-companion-postgres psql -U AdminPetOps -d admindb -f /tmp/create-admindb-schema.sql
```

**Already executed**: ✅ Tables and views created successfully

### 3. **Super Admin Account**
**Username**: `superadmin`
**Password**: `YourSecurePassword123!`
**Storage**: Now stored in `admindb.admin_users` table (not .env)

Password is hashed with bcrypt:
```
$2b$10$DdfuAHofT0YW1GhRaLFP9eTwvoqNmMPLIJH.TnVHeLShN/1964DQW
```

### 4. **New Backend Services**

#### server/adminDb.ts
- `authenticateAdminUser()` - Database-backed login
- `validateAdminSession()` - Session validation
- `logoutAdminSession()` - Logout with DB cleanup
- `logClinicActivity()` - Activity logging
- `getClinicActivitySummary()` - Activity retrieval

#### server/dataSyncService.ts
- `syncPatientsFrom()` - Sync patients from clinic DB to admin registry
- `syncBillingSummary()` - Sync billing data
- `updateClinicSummary()` - Update clinic metrics
- `syncClinicData()` - Full sync for one clinic
- `syncAllClinics()` - Sync all clinics

### 5. **New API Endpoints**

#### Authentication (Updated)
- `POST /api/admin/auth/login` - Database-backed login
- `POST /api/admin/auth/logout` - Database-backed logout

#### Data Synchronization
- `POST /api/admin/sync/clinic/:clinicId` - Sync specific clinic
- `POST /api/admin/sync/all` - Sync all clinics
- `GET /api/admin/sync/logs` - View sync history

#### Patient Registry (Centralized, Cross-Clinic)
- `GET /api/admin/registry/patients` - Query centralized patient registry

**Query Parameters**:
- `species` - Filter by pet species
- `breed` - Filter by pet breed (partial match)
- `gender` - Filter by pet gender
- `clinicId` - Filter by specific clinic
- `search` - Search pet name, owner name/phone/email
- `limit` - Pagination limit (default: 20)
- `offset` - Pagination offset (default: 0)

**Response**:
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "clinic_id": "clinic-001",
      "clinic_name": "Clinic 001",
      "patient_id": 123,
      "pet_name": "Max",
      "pet_species": "Dog",
      "pet_breed": "Golden Retriever",
      "pet_gender": "Male",
      "pet_age_years": 3,
      "pet_age_months": 6,
      "owner_name": "John Doe",
      "owner_phone": "555-1234",
      "owner_email": "john@example.com",
      "owner_location": "123 Main St, City",
      "created_at": "2026-01-15T...",
      "updated_at": "2026-03-06T..."
    }
  ],
  "pagination": {
    "total": 150,
    "limit": 20,
    "offset": 0,
    "hasMore": true
  }
}
```

#### Billing Summary
- `GET /api/admin/billing/summary` - Daily billing metrics

**Query Parameters**:
- `clinicId` - Filter by clinic
- `startDate` - Start date (YYYY-MM-DD)
- `endDate` - End date (YYYY-MM-DD)

#### Clinic Overview
- `GET /api/admin/clinics/overview` - Aggregated clinic metrics

## Data Flow

### How Data Syncs from Clinics to AdminDB

```
┌─────────────────────┐
│  Clinic DB          │
│  clinic_db_clinic_001│
│  - patients         │
│  - bills            │
│  - appointments     │
└──────────┬──────────┘
           │
           │ syncPatientsFrom()
           │ syncBillingSummary()
           ▼
┌─────────────────────┐
│  AdminDB            │
│  - patient_registry │
│  - billing_summary  │
│  - clinic_summary   │
└─────────────────────┘
```

### When Does Sync Happen?

**Manual Triggers** (via API):
```bash
# Sync one clinic
POST /api/admin/sync/clinic/clinic-001

# Sync all clinics
POST /api/admin/sync/all
```

**Automatic** (optional - can be added):
- On clinic login
- Scheduled (cron job)
- On data changes (webhooks)

## Patient Registry Fields

Each patient record in `patient_registry` contains:

**Pet Information**:
- `pet_name` - Name of the pet
- `pet_species` - Species (Dog, Cat, etc.)
- `pet_breed` - Breed
- `pet_gender` - Gender (Male/Female)
- `pet_age_years` - Age in years
- `pet_age_months` - Additional months
- `pet_date_of_birth` - Date of birth

**Owner Information**:
- `owner_name` - Owner's full name
- `owner_phone` - Phone number
- `owner_email` - Email address
- `owner_address` - Full address
- `owner_location` - Location for filtering

**Metadata**:
- `clinic_id` - Which clinic owns this patient
- `clinic_name` - Clinic name (for display)
- `patient_id` - Original patient ID in clinic database
- `created_at`, `updated_at`, `last_synced_at`

## Environment Variables

### Updated .env file:
```env
# Existing
DATABASE_URL=postgresql://AdminPetOps:%29%28%2A%2A%28098890%29@localhost:5432/PetOps

# NEW - Admin Database
ADMIN_DATABASE_URL=postgresql://AdminPetOps:%29%28%2A%2A%28098890%29@localhost:5432/admindb
```

## Usage Examples

### 1. Sync All Clinics on First Setup
```bash
curl -X POST http://localhost:5000/api/admin/sync/all \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"
```

### 2. Query All Patients Across All Clinics
```bash
curl http://localhost:5000/api/admin/registry/patients?limit=100 \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"
```

### 3. Filter Patients by Species and Breed
```bash
curl "http://localhost:5000/api/admin/registry/patients?species=Dog&breed=Retriever" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"
```

### 4. Search by Owner
```bash
curl "http://localhost:5000/api/admin/registry/patients?search=john" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"
```

### 5. Get Billing Summary for a Clinic
```bash
curl "http://localhost:5000/api/admin/billing/summary?clinicId=clinic-001" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"
```

## Database Isolation Guarantee

✅ **AdminDB is completely isolated from PetOps and clinic databases**

- Changes to `admindb` do NOT affect clinic data
- Changes to clinic databases do NOT automatically sync (manual trigger required)
- Docker restart is SAFE - all data persists in `postgres_data` volume
- Rebuilding containers is SAFE (as long as you don't use `docker-compose down -v`)

## Next Steps

### 1. Rebuild Backend
```bash
npm run server:build
```

### 2. Start Backend  
```bash
$env:NODE_ENV='development'; node server_dist/index.js
```

### 3. Login as Super Admin
```bash
curl -X POST http://localhost:5000/api/admin/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"superadmin","password":"YourSecurePassword123!"}'
```

### 4. Trigger Initial Data Sync
```bash
curl -X POST http://localhost:5000/api/admin/sync/all \
  -H "Authorization: Bearer TOKEN_FROM_LOGIN"
```

### 5. Query Patient Registry
```bash
curl http://localhost:5000/api/admin/registry/patients \
  -H "Authorization: Bearer TOKEN_FROM_LOGIN"
```

## Files Created/Modified

### New Files:
- `database-migrations/create-admindb-schema.sql`
- `server/adminDb.ts`
- `server/dataSyncService.ts`
- `generate-hash.js` (temporary - can delete)
- `admin-api-routes-to-add.ts` (temporary - can delete)

### Modified Files:
- `server/routes.ts` (updated admin auth, added new routes)
- `.env` (added ADMIN_DATABASE_URL)

## Troubleshooting

### Backend Won't Start
Check error logs - likely database connection issue.

**Fix**: Ensure Docker is running and DATABASE_URL hostname is `localhost` (not `postgres`)

### Sync Fails
Check `data_sync_log` table:
```sql
docker exec clinic-companion-postgres psql -U AdminPetOps -d admindb -c "SELECT * FROM data_sync_log ORDER BY started_at DESC LIMIT 10;"
```

### Session Expired Errors
Sessions are stored in database now. Check `admin_sessions` table:
```sql
docker exec clinic-companion-postgres psql -U AdminPetOps -d admindb -c "SELECT * FROM admin_sessions;"
```

## Security Notes

1. **Password is hashed** - Never stored in plaintext
2. **Sessions have expiry** - 24 hours by default
3. **Token-based auth** - JWT-like random tokens
4. **Database-backed** - Sessions persist across server restarts
5. **Activity logging** - All clinic logins tracked

