#!/bin/bash
# Restore Production from Backup
# Usage: bash restore-production.sh TIMESTAMP
# Example: bash restore-production.sh 20260218_143022

set -e

if [ -z "$1" ]; then
    echo "❌ Error: No backup timestamp specified"
    echo ""
    echo "Usage: bash restore-production.sh TIMESTAMP"
    echo ""
    echo "Available backups:"
    ls -lh /opt/apps/app1/backups/backup_*.tar.gz 2>/dev/null || echo "No backups found"
    exit 1
fi

TIMESTAMP=$1
BACKUP_DIR="/opt/apps/app1/backups"
BACKUP_PATH="$BACKUP_DIR/backup_$TIMESTAMP"
ARCHIVE_PATH="$BACKUP_DIR/backup_$TIMESTAMP.tar.gz"

echo "🔄 Restoring production from backup..."
echo "📅 Backup timestamp: $TIMESTAMP"
echo ""

# Check if backup exists
if [ ! -f "$ARCHIVE_PATH" ]; then
    echo "❌ Backup archive not found: $ARCHIVE_PATH"
    echo ""
    echo "Available backups:"
    ls -lh "$BACKUP_DIR"/backup_*.tar.gz 2>/dev/null || echo "No backups found"
    exit 1
fi

# Confirm restore
read -p "⚠️  This will restore production from backup $TIMESTAMP. Continue? (yes/no): " confirm
if [ "$confirm" != "yes" ]; then
    echo "❌ Restore cancelled"
    exit 0
fi

# Extract backup if needed
if [ ! -d "$BACKUP_PATH" ]; then
    echo "📦 Extracting backup archive..."
    cd "$BACKUP_DIR"
    tar -xzf "backup_$TIMESTAMP.tar.gz"
    echo "✅ Archive extracted"
fi

# Stop production app during restore
echo ""
echo "🛑 Stopping production app..."
sudo docker stop clinic-companion-app 2>/dev/null || echo "App already stopped"

# 1. Restore Frontend
echo ""
echo "📦 Restoring frontend files..."
sudo rm -rf /opt/apps/app1/dist/*
sudo cp -r "$BACKUP_PATH/dist/"* /opt/apps/app1/dist/
sudo chmod -R a+rX /opt/apps/app1/dist
echo "✅ Frontend restored"

# 2. Restore Backend
echo "📦 Restoring backend files..."
sudo rm -rf /opt/apps/app1/server_dist/*
sudo cp -r "$BACKUP_PATH/server_dist/"* /opt/apps/app1/server_dist/
echo "✅ Backend restored"

# 3. Restore Database (optional - requires confirmation)
if [ -f "$BACKUP_PATH/database_backup.sql" ]; then
    echo ""
    read -p "🗄️  Restore database? This will OVERWRITE current data! (yes/no): " restore_db
    if [ "$restore_db" = "yes" ]; then
        echo "🗄️ Restoring database..."
        CONTAINER_NAME="clinic-companion-postgres"
        DB_USER=${POSTGRES_USER:-clinic}
        DB_NAME=${POSTGRES_DB:-clinic_db}
        
        if [ "$(sudo docker ps -q -f name=$CONTAINER_NAME)" ]; then
            # Drop and recreate database
            sudo docker exec $CONTAINER_NAME psql -U $DB_USER -d postgres -c "DROP DATABASE IF EXISTS $DB_NAME;"
            sudo docker exec $CONTAINER_NAME psql -U $DB_USER -d postgres -c "CREATE DATABASE $DB_NAME;"
            
            # Restore from backup
            cat "$BACKUP_PATH/database_backup.sql" | sudo docker exec -i $CONTAINER_NAME psql -U $DB_USER -d $DB_NAME
            echo "✅ Database restored"
        else
            echo "⚠️ PostgreSQL container not running, skipping database restore"
        fi
    else
        echo "⏭️  Skipping database restore"
    fi
fi

# 4. Restart production app
echo ""
echo "🔄 Restarting production app..."
sudo docker start clinic-companion-app
sleep 3
sudo docker restart clinic-companion-app

echo ""
echo "✅ Restore completed successfully!"
echo ""
echo "🌐 Production URL: http://72.61.115.120:5000"
echo ""
echo "📊 Check app status:"
echo "   sudo docker ps"
echo "   sudo docker logs clinic-companion-app"
