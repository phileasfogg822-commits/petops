#!/bin/bash
# Import data into all 10 clinic databases on VPS
# Run this script on the VPS after uploading the exported data

DB_USER="AdminPetOps"
IMPORT_DIR="/tmp/vps-exports"

echo "📦 Starting data import into all clinic databases..."
echo ""

# Extract the uploaded tarball
if [ -f "/tmp/vps-data.tar.gz" ]; then
    echo "📂 Extracting data files..."
    cd /tmp
    tar -xzf vps-data.tar.gz
    echo "✅ Extraction complete"
    echo ""
fi

# Check if import directory exists
if [ ! -d "$IMPORT_DIR" ]; then
    echo "❌ Error: Import directory $IMPORT_DIR not found"
    echo "Please upload vps-data.tar.gz to /tmp/ first"
    exit 1
fi

# Array of all clinic databases
databases=(
    "clinic_db_clinic_001"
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

# Import data for each database
for db in "${databases[@]}"; do
    sql_file="$IMPORT_DIR/${db}.sql"
    
    if [ ! -f "$sql_file" ]; then
        echo "⚠️  Warning: $sql_file not found, skipping..."
        continue
    fi
    
    echo "📥 Importing data into $db..."
    
    # Import using psql with the docker exec command
    docker exec -i infra-postgres psql -U "$DB_USER" -d "$db" < "$sql_file"
    
    if [ $? -eq 0 ]; then
        echo "  ✅ Successfully imported $db"
    else
        echo "  ❌ Failed to import $db"
        exit 1
    fi
    
    echo ""
done

echo "🎉 All imports complete!"
echo ""
echo "Next step: Test login at http://72.61.115.120"
echo "Use credentials: admin@clinic-001 / test123"
