#!/bin/bash
# VPS Multi-Database Migration Script
# This applies the Drizzle schema to all 10 clinic databases

# Database credentials
DB_USER="AdminPetOps"
DB_PASSWORD=")(**(098890)"
DB_HOST="localhost"
DB_PORT="5432"

# Encode password for URL
URL_ENCODED_PASSWORD="%29%28%2A%2A%28098890%29"

# Array of all clinic databases
DATABASES=(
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

echo "🚀 Starting multi-database migration..."
echo "This will apply the schema to all 10 clinic databases"
echo ""

# Change to app directory
cd /opt/apps/app1

# Loop through all databases and run migrations
for DB_NAME in "${DATABASES[@]}"; do
  echo "📦 Migrating database: $DB_NAME"
  
  # Set DATABASE_URL for this specific database
  export DATABASE_URL="postgresql://${DB_USER}:${URL_ENCODED_PASSWORD}@${DB_HOST}:${DB_PORT}/${DB_NAME}"
  
  # Run drizzle-kit push
  npm run db:push
  
  if [ $? -eq 0 ]; then
    echo "✅ Successfully migrated $DB_NAME"
  else
    echo "❌ Failed to migrate $DB_NAME"
    exit 1
  fi
  
  echo ""
done

echo "🎉 All databases migrated successfully!"
echo ""
echo "Next steps:"
echo "1. Import data for each clinic"
echo "2. Set up tenants table in PetOps database"
echo "3. Test login with admin@clinic-001"
