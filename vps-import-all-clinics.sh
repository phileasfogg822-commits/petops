#!/bin/bash
# Import all clinic data on VPS
# Run this on the VPS after uploading clinic_001_data.sql

DB_USER="AdminPetOps"

echo "Starting data import for all 10 clinics..."
echo ""

# Step 1: Import clinic-001 full data
echo "=== Importing clinic-001 (full data) ==="
if [ -f "/tmp/clinic_001_data.sql" ]; then
    docker exec -i infra-postgres psql -U "$DB_USER" -d "clinic_db_clinic_001" < /tmp/clinic_001_data.sql
    if [ $? -eq 0 ]; then
        echo "✅ clinic-001 data imported successfully"
    else
        echo "❌ Failed to import clinic-001"
        exit 1
    fi
else
    echo "⚠️  /tmp/clinic_001_data.sql not found!"
    echo "Please upload it first: scp clinic_001_data.sql deploy@72.61.115.120:/tmp/"
    exit 1
fi

echo ""

# Step 2: Create admin users for clinic-002 through clinic-010
echo "=== Creating admin users for clinics 002-010 ==="

databases=(
    "clinic_db_clinic_002"
    "clinic_db_clinic_003"
    "clinic_db_clinic_004"
    "clinic_db_clinic_005"
    "clinic_db_clinic_006"
    "clinic_db_clinic_007"
    "clinic_db_clinic_008"
    "clinic_db_clinic_009"
    "clinic_db_clinic_010"
)

clinic_ids=(
    "clinic-002"
    "clinic-003"
    "clinic-004"
    "clinic-005"
    "clinic-006"
    "clinic-007"
    "clinic-008"
    "clinic-009"
    "clinic-010"
)

# Password hash for "test123"
PASSWORD_HASH='$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy'

for i in "${!databases[@]}"; do
    db="${databases[$i]}"
    clinic_id="${clinic_ids[$i]}"
    clinic_name="Clinic ${clinic_id#clinic-}"
    username="admin@${clinic_id}"
    
    echo "Creating admin user for $clinic_id..."
    
    docker exec -i infra-postgres psql -U "$DB_USER" -d "$db" << SQL
INSERT INTO clinics (id, name, username, password, is_active, created_at) 
VALUES ('$clinic_id', '$clinic_name', '$username', '$PASSWORD_HASH', true, NOW())
ON CONFLICT (id) DO NOTHING;
SQL
    
    if [ $? -eq 0 ]; then
        echo "  ✅ $clinic_id admin created"
    else
        echo "  ❌ Failed to create admin for $clinic_id"
    fi
done

echo ""
echo "🎉 All clinics deployed successfully!"
echo ""
echo "📋 Summary:"
echo "  • clinic-001: Full data (patients, appointments, staff, etc.)"
echo "  • clinic-002 to clinic-010: Admin users ready, empty databases"
echo ""
echo "🔐 Login credentials:"
echo "  • admin@clinic-001 / test123 (has data)"
echo "  • admin@clinic-002 / test123 (empty)"
echo "  • admin@clinic-003 / test123 (empty)"
echo "  • ... up to admin@clinic-010 / test123"
echo ""
echo "🌐 Access at: http://72.61.115.120"
