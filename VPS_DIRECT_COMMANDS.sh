# DIRECT VPS RESTORATION COMMANDS
# Copy and paste these commands one at a time into your SSH session

# ============================================
# CLINIC-001 SETUP
# ============================================

docker exec clinic-companion-postgres psql -U AdminPetOps -d clinic_db_clinic_001 << 'SQL_EOL'
CREATE TABLE IF NOT EXISTS public.clinics (
    id character varying NOT NULL PRIMARY KEY,
    name text NOT NULL,
    username text NOT NULL UNIQUE,
    password text NOT NULL,
    email text,
    phone text,
    address text,
    is_active boolean DEFAULT true,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);

DELETE FROM clinics WHERE id = 'clinic-001';

INSERT INTO clinics (id, name, username, password, is_active, created_at, updated_at)
VALUES ('clinic-001', 'Clinic 001', 'admin@clinic-001', '$2b$10$B7GQTW2Gv.0MtwvdredxsemTrZuB6DZzca9uSBJh4h0t3wTxx1H2G', true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);

SELECT 'clinic-001 configured' as status;
SQL_EOL


# ============================================
# CLINIC-002 SETUP
# ============================================

docker exec clinic-companion-postgres psql -U AdminPetOps -d clinic_db_clinic_002 << 'SQL_EOL'
CREATE TABLE IF NOT EXISTS public.clinics (
    id character varying NOT NULL PRIMARY KEY,
    name text NOT NULL,
    username text NOT NULL UNIQUE,
    password text NOT NULL,
    email text,
    phone text,
    address text,
    is_active boolean DEFAULT true,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);

DELETE FROM clinics WHERE id = 'clinic-002';

INSERT INTO clinics (id, name, username, password, is_active, created_at, updated_at)
VALUES ('clinic-002', 'Clinic 002', 'admin@clinic-002', '$2b$10$F7aVsf7WRPyEIc4v0l0Fuut4ffn127wEop.aB82QnvjM/GKqGH5NO', true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);

SELECT 'clinic-002 configured' as status;
SQL_EOL


# ============================================
# CLINIC-003 (DPH) SETUP
# ============================================

docker exec clinic-companion-postgres psql -U AdminPetOps -d clinic_db_clinic_003 << 'SQL_EOL'
CREATE TABLE IF NOT EXISTS public.clinics (
    id character varying NOT NULL PRIMARY KEY,
    name text NOT NULL,
    username text NOT NULL UNIQUE,
    password text NOT NULL,
    email text,
    phone text,
    address text,
    is_active boolean DEFAULT true,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);

DELETE FROM clinics WHERE id = 'DPH';

INSERT INTO clinics (id, name, username, password, is_active, created_at, updated_at)
VALUES ('DPH', 'Clinic 003', 'DPH', '$2b$10$C1nejLsS3jccLYn77Bss9.2dIuMNA2zdr4OMbnbxMsY5dojvjV1Xy', true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);

SELECT 'clinic-003 (DPH) configured' as status;
SQL_EOL


# ============================================
# VERIFY SETUP
# ============================================

echo "Verifying all clinics..."
docker exec clinic-companion-postgres psql -U AdminPetOps -d clinic_db_clinic_001 -c "SELECT id, username, is_active FROM clinics LIMIT 1;"
docker exec clinic-companion-postgres psql -U AdminPetOps -d clinic_db_clinic_002 -c "SELECT id, username, is_active FROM clinics LIMIT 1;"
docker exec clinic-companion-postgres psql -U AdminPetOps -d clinic_db_clinic_003 -c "SELECT id, username, is_active FROM clinics LIMIT 1;"

echo ""
echo "✅ All clinics configured!"
echo ""
echo "Try logging in at: https://petops.net"
