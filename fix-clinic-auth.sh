#!/bin/bash
# Fix clinic database authentication - populate clinics table in each clinic DB

set -e

# Database credentials (match docker-compose)
DB_USER="AdminPetOps"
DB_PASS="clinic_pass"
DB_HOST="localhost"
POSTGRES_CONTAINER="clinic-companion-postgres"

# Password hash for "test123" - bcrypt
PASSWORD_HASH='$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy'

# Array of clinic IDs and database names
declare -A clinics=(
    ["clinic-001"]="clinic_db_clinic_001"
    ["clinic-002"]="clinic_db_clinic_002"
    ["clinic-003"]="clinic_db_clinic_003"
    ["clinic-004"]="clinic_db_clinic_004"
    ["clinic-005"]="clinic_db_clinic_005"
    ["clinic-006"]="clinic_db_clinic_006"
    ["clinic-007"]="clinic_db_clinic_007"
    ["clinic-008"]="clinic_db_clinic_008"
    ["clinic-009"]="clinic_db_clinic_009"
    ["clinic-010"]="clinic_db_clinic_010"
)

echo "=================================="
echo "Fixing Clinic Database Auth Setup"
echo "=================================="
echo ""

# Function to run SQL in a clinic database
run_sql() {
    local db_name=$1
    local sql=$2
    
    docker exec $POSTGRES_CONTAINER psql -U $DB_USER -d "$db_name" -c "$sql" 2>&1
}

# For each clinic, create the clinics table and insert admin user
for clinic_id in "${!clinics[@]}"; do
    db_name="${clinics[$clinic_id]}"
    username="admin@${clinic_id}"
    clinic_name="Clinic ${clinic_id##*-}"
    
    echo "Processing: $clinic_id -> $db_name..."
    
    # Check if database exists
    db_exists=$(docker exec $POSTGRES_CONTAINER psql -U $DB_USER -t -c \
        "SELECT 1 FROM pg_database WHERE datname='$db_name'" 2>/dev/null | grep -c 1 || true)
    
    if [ "$db_exists" = "0" ]; then
        echo "  ✗ Database doesn't exist: $db_name"
        echo "    Creating database..."
        docker exec $POSTGRES_CONTAINER psql -U $DB_USER -c "CREATE DATABASE $db_name;" 2>&1 | grep -v "already exists" || true
    else
        echo "  ✓ Database exists"
    fi
    
    # Check if clinics table exists
    table_exists=$(docker exec $POSTGRES_CONTAINER psql -U $DB_USER -d "$db_name" -t -c \
        "SELECT 1 FROM information_schema.tables WHERE table_name='clinics'" 2>/dev/null | grep -c 1 || true)
    
    if [ "$table_exists" = "0" ]; then
        echo "  ✗ Table 'clinics' doesn't exist"
        echo "    Creating clinics table..."
        
        # Create clinics table
        create_table_sql="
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
        "
        
        run_sql "$db_name" "$create_table_sql" > /dev/null
        echo "    ✓ Created clinics table"
    else
        echo "  ✓ Table 'clinics' exists"
    fi
    
    # Check if admin user exists
    user_exists=$(docker exec $POSTGRES_CONTAINER psql -U $DB_USER -d "$db_name" -t -c \
        "SELECT COUNT(*) FROM clinics WHERE username='$username'" 2>/dev/null | xargs || echo "0")
    
    if [ "$user_exists" = "0" ]; then
        echo "  ✗ Admin user doesn't exist"
        echo "    Creating admin user: $username..."
        
        # Insert admin user
        insert_sql="
        INSERT INTO clinics (id, name, username, password, is_active, created_at, updated_at)
        VALUES ('$clinic_id', '$clinic_name', '$username', '$PASSWORD_HASH', true, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
        ON CONFLICT (id) DO NOTHING;
        "
        
        run_sql "$db_name" "$insert_sql" > /dev/null
        echo "    ✓ Created admin user"
        echo "    Username: $username"
        echo "    Password: test123"
    else
        echo "  ✓ Admin user exists"
    fi
    
    echo ""
done

echo "=================================="
echo "✅ All clinic databases configured!"
echo "=================================="
echo ""
echo "Login credentials:"
echo "  admin@clinic-001 / test123"
echo "  admin@clinic-002 / test123"
echo "  ... up to admin@clinic-010 / test123"
echo ""
