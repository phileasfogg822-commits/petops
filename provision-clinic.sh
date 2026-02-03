#!/bin/bash
# Setup script to provision a new clinic with its own database

set -e

if [ $# -lt 2 ]; then
  echo "Usage: $0 <clinic_id> <clinic_name>"
  echo "Example: $0 clinic-001 'Main Street Veterinary'"
  exit 1
fi

CLINIC_ID=$1
CLINIC_NAME=$2
DB_NAME="clinic_db_${CLINIC_ID}"
DB_USER="clinic_user"
DB_PASS="clinic_pass"
DB_HOST="localhost"
DB_PORT="5432"

echo "📋 Provisioning new clinic: $CLINIC_ID"
echo "   Clinic Name: $CLINIC_NAME"
echo "   Database: $DB_NAME"

# Step 1: Create the tenant database
echo ""
echo "1️⃣  Creating database: $DB_NAME..."
PGPASSWORD=$DB_PASS psql -h $DB_HOST -p $DB_PORT -U $DB_USER -d postgres -c "
  CREATE DATABASE $DB_NAME OWNER $DB_USER;
" || echo "   (Database may already exist)"

# Step 2: Initialize schema
echo ""
echo "2️⃣  Initializing schema in $DB_NAME..."
PGPASSWORD=$DB_PASS psql -h $DB_HOST -p $DB_PORT -U $DB_USER -d $DB_NAME -f init.sql

# Step 3: Register in tenants table
echo ""
echo "3️⃣  Registering clinic in tenants table..."
PGPASSWORD=$DB_PASS psql -h $DB_HOST -p $DB_PORT -U $DB_USER -d clinic_db -c "
  INSERT INTO tenants (clinic_id, db_name, username) 
  VALUES ('$CLINIC_ID', '$DB_NAME', 'admin@$CLINIC_ID')
  ON CONFLICT (clinic_id) DO NOTHING;
"

# Step 4: Create clinic user
echo ""
echo "4️⃣  Creating clinic admin user..."
# For now, insert a placeholder. In production, use bcrypted password
PGPASSWORD=$DB_PASS psql -h $DB_HOST -p $DB_PORT -U $DB_USER -d $DB_NAME -c "
  INSERT INTO clinics (id, name, username, password, is_active)
  VALUES (
    '$CLINIC_ID',
    '$CLINIC_NAME',
    'admin@$CLINIC_ID',
    '\$2b\$10\$N9qo8uLOickgx2ZMRZoMyeIjZAgcg7b3XeKeUxWDeS5b.0HUK2DW6', -- placeholder bcrypt
    true
  )
  ON CONFLICT (id) DO NOTHING;
"

echo ""
echo "✅ Clinic provisioned successfully!"
echo ""
echo "📌 Next steps:"
echo "   1. Change password: UPDATE clinics SET password='<bcrypted_password>' WHERE id='$CLINIC_ID';"
echo "   2. Create staff: INSERT INTO staff (clinic_id, name, role, email) VALUES (...);"
echo "   3. Login with username: admin@$CLINIC_ID"
echo ""
echo "🔍 Verify:"
echo "   psql -h $DB_HOST -U $DB_USER -d clinic_db -c \"SELECT * FROM tenants WHERE clinic_id='$CLINIC_ID';\""
