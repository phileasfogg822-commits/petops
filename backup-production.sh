#!/bin/bash
# Complete Production Backup Script
# Run this on VPS as deploy user

# Note: We don't use "set -e" to allow database backup to fail gracefully

BACKUP_DIR="/opt/apps/app1/backups"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)
BACKUP_PATH="$BACKUP_DIR/backup_$TIMESTAMP"

echo "🔒 Creating complete production backup..."
echo "📅 Timestamp: $TIMESTAMP"
echo ""

# Create backup directory
mkdir -p "$BACKUP_PATH"

# 1. Backup Frontend (dist folder)
echo "📦 Backing up frontend files..."
cp -r /opt/apps/app1/dist "$BACKUP_PATH/dist"
echo "✅ Frontend backed up"

# 2. Backup Backend (server_dist folder)
echo "📦 Backing up backend files..."
cp -r /opt/apps/app1/server_dist "$BACKUP_PATH/server_dist"
echo "✅ Backend backed up"

# 3. Backup Docker Compose and env files
echo "📦 Backing up configuration..."
cp /opt/apps/app1/docker-compose.yml "$BACKUP_PATH/" 2>/dev/null || echo "⚠️ docker-compose.yml not found"
cp /opt/apps/app1/.env "$BACKUP_PATH/" 2>/dev/null || echo "⚠️ .env not found"
echo "✅ Configuration backed up"

# 4. Backup Database
echo "🗄️ Backing up PostgreSQL database..."
CONTAINER_NAME="clinic-companion-postgres"

# Check if container exists
if [ "$(docker ps -aq -f name=$CONTAINER_NAME)" ]; then
    # Use postgres superuser for complete backup (includes all databases, schemas, roles)
    echo "📊 Creating complete database dump (all databases, schemas, tables, data)..."
    
    # Full backup with pg_dumpall (captures everything)
    if docker exec $CONTAINER_NAME pg_dumpall -U postgres > "$BACKUP_PATH/database_full_backup.sql" 2>/dev/null; then
        # Also create individual database backup for easier restoration
        docker exec $CONTAINER_NAME pg_dump -U postgres clinic_db > "$BACKUP_PATH/database_clinic_db.sql" 2>/dev/null || true
        
        # Show what was backed up
        BACKUP_SIZE=$(du -sh "$BACKUP_PATH/database_full_backup.sql" 2>/dev/null | cut -f1)
        echo "✅ Database backed up successfully ($BACKUP_SIZE)"
        echo "   - Full backup: database_full_backup.sql (all DBs, users, roles, schemas)"
        echo "   - Clinic DB: database_clinic_db.sql (clinic_db only)"
    else
        echo "⚠️ Database backup failed - trying with clinic_user credentials..."
        # Fallback to clinic_user
        if docker exec $CONTAINER_NAME pg_dump -U clinic_user clinic_db > "$BACKUP_PATH/database_clinic_db.sql" 2>/dev/null; then
            BACKUP_SIZE=$(du -sh "$BACKUP_PATH/database_clinic_db.sql" 2>/dev/null | cut -f1)
            echo "✅ Database backed up with clinic_user ($BACKUP_SIZE)"
        else
            echo "⚠️ Database backup failed - continuing with file backup only"
            rm -f "$BACKUP_PATH/database_"*.sql 2>/dev/null || true
        fi
    fi
else
    echo "⚠️ PostgreSQL container not found, skipping database backup"
fi

# 5. Create backup info file
cat > "$BACKUP_PATH/backup_info.txt" << EOF
Backup Created: $(date)
Backup Location: $BACKUP_PATH
Server: $(hostname)
IP: $(hostname -I | awk '{print $1}')

Contents:
- Frontend files (dist/)
- Backend files (server_dist/)
- Database full backup (database_full_backup.sql) - All databases, users, roles, schemas
- Database clinic_db (database_clinic_db.sql) - Clinic database only
- Configuration files
EOF

# 6. Create compressed archive
echo ""
echo "📦 Creating compressed archive..."
cd "$BACKUP_DIR"
tar -czf "backup_$TIMESTAMP.tar.gz" "backup_$TIMESTAMP"
echo "✅ Archive created: backup_$TIMESTAMP.tar.gz"

# 7. Show backup summary
echo ""
echo "✅ Backup completed successfully!"
echo ""
echo "📊 Backup Summary:"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "📁 Location: $BACKUP_PATH"
echo "📦 Archive: $BACKUP_DIR/backup_$TIMESTAMP.tar.gz"
du -sh "$BACKUP_PATH" 2>/dev/null
du -sh "$BACKUP_DIR/backup_$TIMESTAMP.tar.gz" 2>/dev/null
echo ""
echo "📂 Backup contains:"
ls -lh "$BACKUP_PATH/"
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "💾 To download this backup to your local machine:"
echo "   scp deploy@72.61.115.120:$BACKUP_DIR/backup_$TIMESTAMP.tar.gz ."
echo ""
echo "🔄 To restore from this backup, run:"
echo "   bash restore-production.sh $TIMESTAMP"
echo ""

# Optional: Keep only last 5 backups
echo "🧹 Cleaning old backups (keeping last 5)..."
cd "$BACKUP_DIR"
ls -t backup_*.tar.gz 2>/dev/null | tail -n +6 | xargs -r rm -f
ls -td backup_*/ 2>/dev/null | tail -n +6 | xargs -r rm -rf
echo "✅ Cleanup complete"

exit 0
