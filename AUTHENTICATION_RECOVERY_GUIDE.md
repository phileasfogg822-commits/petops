# 🔐 CLINIC AUTHENTICATION RECOVERY - COMPLETE GUIDE

## 📊 Database Architecture

Your system uses a **multi-tenant architecture**:

1. **Admin Database (PetOps)** - Central registry
   - Table: `tenants`
   - Maps: clinic_id → clinic_db_name
   - Contains: clinic-001 through clinic-010 + DPH
   - ✅ Already populated

2. **Clinic-Specific Databases** (clinic_db_clinic_001, clinic_db_clinic_002, etc.)
   - Table: `clinics` (in each database)
   - Contains: Admin user credentials with bcrypt password hash
   - ❌ Password table was EMPTY after database recovery
   - 🔧 This is what we need to restore

## 🔑 Original Credentials (From Backups)

### clinics-001 through clinic-003 (Confirmed from backups)
```
clinic-001: admin@clinic-001 / $2b$10$B7GQTW2Gv.0MtwvdredxsemTrZuB6DZzca9uSBJh4h0t3wTxx1H2G
clinic-002: admin@clinic-002 / $2b$10$F7aVsf7WRPyEIc4v0l0Fuut4ffn127wEop.aB82QnvjM/GKqGH5NO
clinic-003: DPH / $2b$10$C1nejLsS3jccLYn77Bss9.2dIuMNA2zdr4OMbnbxMsY5dojvjV1Xy
```

### clinics-002 through clinic-010 (Plaintext from credentials file)
```
clinic-002: admin@clinic-002 / j1J8n7AOlgaDtfkm
clinic-003: admin@clinic-003 / PrBMz6Fk2eaOnc0J
clinic-004: admin@clinic-004 / aLePCtgf2lwbz4WG
clinic-005: admin@clinic-005 / HXfCMRD1Kd42bxyJ
clinic-006: admin@clinic-006 / hFAz5uS2kVvtTyxG
clinic-007: admin@clinic-007 / CWKRIM9jUzsci8Go
clinic-008: admin@clinic-008 / aH10omYXGBWA8CTq
clinic-009: admin@clinic-009 / iK3hnZd0alAU8Pp2
clinic-010: admin@clinic-010 / guXeINyzSGCVdirn
```

## 🚀 Restoration Steps

### Option 1: Restore Using Backup SQL Dumps (Recommended)

If .dump files exist at `/opt/apps/backups/solidbasebackup/databases/`:

```bash
# Check what backups exist
ls -lah /opt/apps/backups/solidbasebackup/databases/

# For each clinic database backup:
docker exec -i clinic-companion-postgres pg_restore -U AdminPetOps \
  < /opt/apps/backups/solidbasebackup/databases/clinic_db_clinic_001_*.dump

# This will restore the entire clinic database WITH passwords
```

### Option 2: Direct Password Restoration (Fast)

Run in SSH on your VPS:

```bash
cd /opt/apps/app1
bash restore-clinic-auth.sh
```

Or manually in steps:

```bash
# ===== CLINIC-001 =====
docker exec clinic-companion-postgres psql -U AdminPetOps -d clinic_db_clinic_001 << 'EOF'
CREATE TABLE IF NOT EXISTS public.clinics (
    id varchar PRIMARY KEY,
    name text,
    username text UNIQUE NOT NULL,
    password text NOT NULL,
    email text,
    phone text,
    address text,
    is_active boolean DEFAULT true,
    created_at timestamp DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp DEFAULT CURRENT_TIMESTAMP
);
INSERT INTO clinics (id, name, username, password, is_active)
VALUES ('clinic-001', 'Clinic 001', 'admin@clinic-001', '$2b$10$B7GQTW2Gv.0MtwvdredxsemTrZuB6DZzca9uSBJh4h0t3wTxx1H2G', true)
ON CONFLICT (id) DO UPDATE SET password = EXCLUDED.password;
EOF

# ===== CLINIC-002 =====
docker exec clinic-companion-postgres psql -U AdminPetOps -d clinic_db_clinic_002 << 'EOF'
CREATE TABLE IF NOT EXISTS public.clinics (... same schema ...);
INSERT INTO clinics (id, name, username, password, is_active)
VALUES ('clinic-002', 'Clinic 002', 'admin@clinic-002', '$2b$10$F7aVsf7WRPyEIc4v0l0Fuut4ffn127wEop.aB82QnvjM/GKqGH5NO', true)
ON CONFLICT (id) DO UPDATE SET password = EXCLUDED.password;
EOF

# ===== CLINIC-003 (DPH) =====
docker exec clinic-companion-postgres psql -U AdminPetOps -d clinic_db_clinic_003 << 'EOF'
CREATE TABLE IF NOT EXISTS public.clinics (... same schema ...);
INSERT INTO clinics (id, name, username, password, is_active)
VALUES ('DPH', 'Clinic 003', 'DPH', '$2b$10$C1nejLsS3jccLYn77Bss9.2dIuMNA2zdr4OMbnbxMsY5dojvjV1Xy', true)
ON CONFLICT (id) DO UPDATE SET password = EXCLUDED.password;
EOF
```

## 🧪 Testing Authentication

After restoration, test with curl:

```bash
curl -X POST https://petops.net/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username": "admin@clinic-001", "password": "<test123 or original>"}'
```

Expected response:
```json
{
  "success": true,
  "doctor": {
    "id": "clinic-001",
    "name": "Clinic 001",
    "username": "admin@clinic-001",
    "isActive": true,
    "clinicId": "clinic-001"
  },
  "token": "session_..."
}
```

## 📂 Backup Files Location

**Locally (on your PC):**
- `/backup/clinics/clinic_db_clinic_001.sql` - Contains original passwords
- `/backup/clinics/clinic_db_clinic_002.sql`
- `/backup/clinics/clinic_db_clinic_003.sql`
- `clinic-admin-credentials.txt` - Plaintext passwords for clinics 002-010

**On VPS (expected):**
- `/opt/apps/backups/solidbasebackup/databases/petops_admin_db_*.dump`
- `/opt/apps/backups/solidbasebackup/databases/clinic_db_clinic_003_*.dump`

## 🔍 How Authentication Works

1. ✅ User submits: `admin@clinic-001` / `password`
2. ✅ Extract clinic ID: `clinic-001`
3. ✅ Query admin DB `tenants` table → get `db_name` = `clinic_db_clinic_001`
4. ❌ Connect to clinic DB `clinic_db_clinic_001`
5. ❌ Query `clinics` table → find matching username
6. ❌ Compare bcrypt hashes → **FAILS because table was empty**
7. ✅ Return 401 "Invalid credentials"

## ✅ What's Already Done

- ✅ Admin database `PetOps` restored
- ✅ `tenants` table populated (maps clinics to databases)
- ✅ Patient and appointment data in clinic databases
- ✅ Frontend serving at https://petops.net
- ✅ Backend API responding (but auth failing)
- ✅ Nginx/HTTPS working correctly

## 🔧 What Needs Doing

1. **Restore clinic databases** (`clinic_db_clinic_001`, `clinic_db_clinic_002`, `clinic_db_clinic_003`)
   - Create `clinics` table
   - Insert admin user with bcrypt password hash
   
2. **Verify login works** at https://petops.net

3. **Test patient notifications** via Google Calendar

## 📝 Files Created for You

- `VPS_DIRECT_COMMANDS.sh` - Ready-to-run commands for VPS
- `restore-clinic-auth.sh` - Bash script to automate restoration
- `generate_clinic_hashes.py` - Python script to generate bcrypt hashes
- `populate-clinic-databases.sql` - Raw SQL for direct execution

---

**Next Step:** Run the restoration commands on your VPS to populate the clinic databases!
