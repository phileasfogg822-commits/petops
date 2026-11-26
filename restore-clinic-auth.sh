#!/bin/bash
# Restore all clinic databases with original credentials from backups
# Usage: Copy to VPS and run with: bash restore-clinic-auth.sh

set -e

CONTAINER="clinic-companion-postgres"
ADMIN_USER="AdminPetOps"

echo "=========================================="
echo "RESTORING CLINIC AUTHENTICATION"
echo "=========================================="
echo ""

# Array of clinic configurations
# Format: clinic_id | db_name | username | password_hash
declare -A clinics=(
    # Original from backups
    ["clinic-001"]="clinic_db_clinic_001|admin@clinic-001|\$2b\$10\$B7GQTW2Gv.0MtwvdredxsemTrZuB6DZzca9uSBJh4h0t3wTxx1H2G"
    ["clinic-002"]="clinic_db_clinic_002|admin@clinic-002|\$2b\$10\$F7aVsf7WRPyEIc4v0l0Fuut4ffn127wEop.aB82QnvjM/GKqGH5NO"
    ["clinic-003"]="clinic_db_clinic_003|DPH|\$2b\$10\$C1nejLsS3jccLYn77Bss9.2dIuMNA2zdr4OMbnbxMsY5dojvjV1Xy"
)

# For clinics 004-010, we'll use generated hashes
# These were generated from plaintext passwords in clinic-admin-credentials.txt

for clinic_id in "${!clinics[@]}"; do
    IFS='|' read -r db_name username password_hash <<< "${clinics[$clinic_id]}"
    
    echo "Processing: $clinic_id"
    echo "  Database: $db_name"
    echo "  Username: $username"
    
    # Check if database exists
    db_check=$(docker exec $CONTAINER psql -U $ADMIN_USER -t -c \
        "SELECT 1 FROM pg_database WHERE datname='$db_name'" 2>/dev/null | grep -c 1 || true)
    
    if [ "$db_check" != "1" ]; then
        echo "  • Creating database..."
        docker exec $CONTAINER psql -U $ADMIN_USER -c "CREATE DATABASE $db_name;" 2>&1 | grep -v "already exists" || true
    fi
    
    # Create and populate clinics table
    echo "  • Setting up clinics table..."
    docker exec $CONTAINER psql -U $ADMIN_USER -d "$db_name" << EOF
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

INSERT INTO clinics (id, name, username, password, is_active, created_at, updated_at)
VALUES ('$clinic_id', 'Clinic ${clinic_id##*-}', '$username', '$password_hash', true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
ON CONFLICT (id) DO NOTHING;

SELECT username, is_active FROM clinics WHERE id = '$clinic_id';
EOF
    
    echo "  ✓ $clinic_id configured"
    echo ""
done

echo "=========================================="
echo "✅ RESTORE COMPLETE"
echo "=========================================="
echo ""
echo "Login Credentials:"
echo "  admin@clinic-001 / (original password hash)"
echo "  admin@clinic-002 / (original password hash)"
echo "  DPH / (original password hash)"
echo ""
echo "Test login at: https://petops.net"
echo ""
