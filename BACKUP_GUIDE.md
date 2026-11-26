# Production Backup & Restore Guide

## Quick Backup (Run from Local Machine)

```powershell
.\create-backup.ps1
```

This will:
- ✅ Backup frontend (dist folder)
- ✅ Backup backend (server_dist folder)
- ✅ Backup PostgreSQL database
- ✅ Backup configuration files
- ✅ Create compressed archive
- ✅ Auto-cleanup old backups (keeps last 5)

## Backup Location on VPS

```
/opt/apps/app1/backups/
├── backup_20260218_143022/
│   ├── dist/                      # Frontend files
│   ├── server_dist/               # Backend files
│   ├── database_backup.sql        # Database dump
│   ├── database_full_backup.sql   # Full DB with users/roles
│   ├── docker-compose.yml         # Docker config
│   ├── .env                       # Environment variables
│   └── backup_info.txt            # Backup metadata
└── backup_20260218_143022.tar.gz  # Compressed archive
```

## Download Backup to Local Machine

```powershell
# List available backups
ssh deploy@72.61.115.120 "ls -lh /opt/apps/app1/backups/"

# Download specific backup (replace timestamp)
scp deploy@72.61.115.120:/opt/apps/app1/backups/backup_20260218_143022.tar.gz .

# Or download latest backup
ssh deploy@72.61.115.120 "ls -t /opt/apps/app1/backups/backup_*.tar.gz | head -1 | xargs -I {} scp {} ." 
```

## Restore from Backup

### On VPS:

```bash
ssh deploy@72.61.115.120

# List available backups
ls -lh /opt/apps/app1/backups/

# Restore from specific backup (replace timestamp)
bash ~/restore-production.sh 20260218_143022
```

The restore script will:
1. ⚠️ Ask for confirmation
2. Stop production app
3. Restore frontend files
4. Restore backend files
5. Ask if you want to restore database (OVERWRITES current data!)
6. Restart production app

## Manual Backup (On VPS)

```bash
ssh deploy@72.61.115.120

# Run backup script
bash ~/backup-production.sh
```

## Manual Database-Only Backup

```bash
ssh deploy@72.61.115.120

# Create database dump
sudo docker exec clinic-companion-postgres pg_dump -U clinic clinic_db > ~/db_backup_$(date +%Y%m%d_%H%M%S).sql
```

## Manual Database-Only Restore

```bash
# Upload SQL file to VPS
scp your_backup.sql deploy@72.61.115.120:~/

# SSH to VPS
ssh deploy@72.61.115.120

# Restore database
cat ~/your_backup.sql | sudo docker exec -i clinic-companion-postgres psql -U clinic -d clinic_db
```

## Backup Schedule Recommendation

- **Before major changes**: Always create backup
- **Daily**: Use cron for automatic backups
- **Before updates**: Create backup before deploying new versions
- **After critical data entry**: Manual backup recommended

## Setup Daily Automatic Backups (Optional)

```bash
ssh deploy@72.61.115.120

# Add cron job (runs daily at 2 AM)
(crontab -l 2>/dev/null; echo "0 2 * * * /home/deploy/backup-production.sh >> /home/deploy/backup.log 2>&1") | crontab -

# Verify cron job
crontab -l
```

## Backup Before Staging Setup

Before setting up staging environment, create a backup:

```powershell
# 1. Create backup
.\create-backup.ps1

# 2. Download backup locally (for extra safety)
scp deploy@72.61.115.120:/opt/apps/app1/backups/backup_*.tar.gz ./backups/

# 3. Now you can safely proceed with staging setup
```

## Troubleshooting

### Backup script permission denied
```bash
chmod +x ~/backup-production.sh
```

### Not enough disk space
```bash
# Check disk space
df -h

# Clean old backups manually
rm /opt/apps/app1/backups/backup_YYYYMMDD_*.tar.gz
```

### Database connection errors
```bash
# Check if PostgreSQL container is running
sudo docker ps | grep postgres

# Restart PostgreSQL container
sudo docker restart clinic-companion-postgres
```

## Emergency Recovery

If everything fails:

```bash
# 1. Stop all containers
sudo docker stop clinic-companion-app clinic-companion-postgres

# 2. Extract backup
cd /opt/apps/app1/backups
tar -xzf backup_TIMESTAMP.tar.gz

# 3. Restore files
sudo cp -r backup_TIMESTAMP/dist/* /opt/apps/app1/dist/
sudo cp -r backup_TIMESTAMP/server_dist/* /opt/apps/app1/server_dist/

# 4. Start containers
sudo docker start clinic-companion-postgres
sleep 5
sudo docker start clinic-companion-app

# 5. Restore database
cat backup_TIMESTAMP/database_backup.sql | sudo docker exec -i clinic-companion-postgres psql -U clinic -d clinic_db
```
