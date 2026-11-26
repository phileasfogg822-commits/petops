#!/bin/bash
# Comprehensive backup script for Clinic Companion app
# Run this daily to maintain backup copies

BACKUP_DIR="/opt/backups/clinic-companion"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)
APP_DIR="/opt/apps/app1"

# Create backup directory
mkdir -p $BACKUP_DIR

echo "Starting comprehensive backup at $(date)..."

# 1. Backup PostgreSQL Database
echo "[1/4] Backing up PostgreSQL database..."
docker exec clinic-companion-postgres pg_dump -U postgres -d clinic_companion > \
  $BACKUP_DIR/clinic_db_${TIMESTAMP}.sql

# Compress it
gzip $BACKUP_DIR/clinic_db_${TIMESTAMP}.sql

echo "✓ Database backed up to: clinic_db_${TIMESTAMP}.sql.gz"

# 2. Backup SSL Certificates (Let's Encrypt)
echo "[2/4] Backing up SSL certificates..."
mkdir -p $BACKUP_DIR/letsencrypt_${TIMESTAMP}
docker cp clinic-companion-nginx:/etc/letsencrypt $BACKUP_DIR/letsencrypt_${TIMESTAMP}/

echo "✓ SSL certificates backed up"

# 3. Backup Configuration Files
echo "[3/4] Backing up configuration files..."
mkdir -p $BACKUP_DIR/config_${TIMESTAMP}
cp $APP_DIR/docker-compose.yml $BACKUP_DIR/config_${TIMESTAMP}/
cp $APP_DIR/nginx.conf $BACKUP_DIR/config_${TIMESTAMP}/
cp $APP_DIR/.env $BACKUP_DIR/config_${TIMESTAMP}/ 2>/dev/null || echo "  (No .env file found)"
cp $APP_DIR/MULTI_DOMAIN_SETUP.md $BACKUP_DIR/config_${TIMESTAMP}/

echo "✓ Configuration files backed up"

# 4. Backup Source Code
echo "[4/4] Backing up source code..."
mkdir -p $BACKUP_DIR/source_${TIMESTAMP}
docker cp clinic-companion-app-5001:/app $BACKUP_DIR/source_${TIMESTAMP}/ 2>/dev/null || \
docker cp clinic-companion-app:/app $BACKUP_DIR/source_${TIMESTAMP}/

echo "✓ Source code backed up"

# Create summary file
cat > $BACKUP_DIR/BACKUP_SUMMARY_${TIMESTAMP}.txt << EOF
CLINIC COMPANION BACKUP SUMMARY
================================
Timestamp: $(date)

Backup Contents:
1. Database: clinic_db_${TIMESTAMP}.sql.gz
2. SSL Certs: letsencrypt_${TIMESTAMP}/
3. Config: config_${TIMESTAMP}/
4. Source: source_${TIMESTAMP}/

Important Files:
- docker-compose.yml
- nginx.conf (SSL-enabled)
- .env (environment variables)
- MULTI_DOMAIN_SETUP.md (deployment guide)

Restore Instructions:
1. Database: docker exec clinic-companion-postgres psql -U postgres < backup.sql
2. SSL: docker cp letsencrypt/ clinic-companion-nginx:/etc/
3. Config: Copy files back to /opt/apps/app1/
4. Source: Copy app directory to /opt/apps/app1/

Backup Location: $BACKUP_DIR
EOF

echo ""
echo "================================"
echo "✓ BACKUP COMPLETE!"
echo "================================"
echo "Backup Location: $BACKUP_DIR"
echo "Files:"
ls -lh $BACKUP_DIR/ | grep $TIMESTAMP
echo ""
echo "Total backup size:"
du -sh $BACKUP_DIR/

echo ""
echo "Next Step: scp -r $BACKUP_DIR backup-user@your-local-machine:/path/to/backups/"
