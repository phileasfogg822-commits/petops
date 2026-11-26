# VPS Deployment Guide - Update App

## Quick Update Process (Recommended)

### Step 1: Build Locally
```bash
cd C:\Users\Grafixers\Downloads\Compressed\Clinic-Companion
npm install
npx expo export -p web --output-dir dist
```

### Step 2: Upload to VPS
```bash
scp -r dist/* root@72.61.115.120:/opt/apps/app1/dist/
```

### Step 3: Restart Docker Container on VPS
```bash
ssh root@72.61.115.120

# Switch to deploy user
su deploy

# Navigate to app directory
cd /opt/apps/app1

# Restart the container to serve new dist files
sudo docker compose up -d app_replica
```

## Detailed Process (if you need to rebuild on VPS)

### Step 1-2: Same as above (Build & Upload)

### Step 3: Full Rebuild on VPS
```bash
ssh root@72.61.115.120

su deploy
cd /opt/apps/app1

# Remove old dist
sudo rm -rf dist

# Rebuild from source
npm install
npx expo export -p web --output-dir dist

# Rebuild docker image
sudo docker compose build --no-cache app_replica

# Start container
sudo docker compose up -d app_replica
```

## Alternative: Direct Git Push (Most Efficient)

If you have git configured on VPS:

### Step 1: Commit & Push Changes
```bash
cd C:\Users\Grafixers\Downloads\Compressed\Clinic-Companion
git add -A
git commit -m "Update inventory labels, fix amount.toFixed error, add bulk CSV test"
git push origin main
```

### Step 2: Pull & Rebuild on VPS
```bash
ssh root@72.61.115.120

su deploy
cd /opt/apps/app1

# Pull latest code
git pull origin main

# Build
npm install
npx expo export -p web --output-dir dist

# Rebuild docker
sudo docker compose build --no-cache app_replica
sudo docker compose up -d app_replica
```

## Changes Made (Summary for Testing)

✅ Fixed `.toFixed()` error in RemindersScreen - amount type checking
✅ Added inline labels to inventory form fields
✅ Created test CSV for bulk inventory upload
✅ Reminders page: Active/Tomorrow/Done/Overdue columns
✅ Appointment & Pet form two-column layouts

## Verify Deployment

After deployment, check:
```bash
# Check container running
ssh root@72.61.115.120 "sudo docker compose ps"

# Check logs
ssh root@72.61.115.120 "sudo docker compose logs -f app_replica"

# Visit in browser: http://72.61.115.120 or your domain
```

## Rollback (if needed)

```bash
ssh root@72.61.115.120

su deploy
cd /opt/apps/app1

# Restart old container
sudo docker compose up -d app_replica
```
