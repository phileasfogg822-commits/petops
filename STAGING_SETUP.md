# Staging Environment Setup

This allows you to run a **staging version** of your app on port **5001** while keeping production on port **5000**.

## Architecture

- **Production (Port 5000)**: Full app (frontend + backend API)
- **Staging (Port 5001)**: Staging frontend only → uses same backend API on port 5000

## Quick Setup on VPS

### 1. Create Staging Directory
```bash
ssh deploy@72.61.115.120

# Create staging folder
mkdir -p /opt/apps/app1-staging/dist
cd /opt/apps/app1-staging
```

### 2. Create Staging Server Script
```bash
# Create staging-server.js
cat > /opt/apps/app1-staging/staging-server.js << 'EOF'
const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.STAGING_PORT || 5001;

app.use(express.static(path.join(__dirname, 'dist')));

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'dist', 'index.html'));
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 Staging server running on http://0.0.0.0:${PORT}`);
});
EOF

# Install dependencies
npm init -y
npm install express
```

### 3. Create Systemd Service (Auto-start on boot)
```bash
sudo nano /etc/systemd/system/clinic-staging.service
```

Paste this:
```ini
[Unit]
Description=Clinic Companion Staging Server
After=network.target

[Service]
Type=simple
User=deploy
WorkingDirectory=/opt/apps/app1-staging
ExecStart=/usr/bin/node staging-server.js
Restart=always
RestartSec=10
Environment=NODE_ENV=production
Environment=STAGING_PORT=5001

[Install]
WantedBy=multi-user.target
```

Enable and start:
```bash
sudo systemctl daemon-reload
sudo systemctl enable clinic-staging
sudo systemctl start clinic-staging
sudo systemctl status clinic-staging
```

### 4. Configure Firewall
```bash
sudo ufw allow 5001/tcp
```

## Local Development Workflow

### Deploy to Staging
```powershell
# 1. Build your changes locally
npx expo export --platform web --output-dir dist

# 2. Upload to STAGING (port 5001)
scp -r dist/* deploy@72.61.115.120:/opt/apps/app1-staging/dist/

# 3. Set permissions
ssh deploy@72.61.115.120 "sudo chmod -R a+rX /opt/apps/app1-staging/dist"

# 4. Restart staging server
ssh deploy@72.61.115.120 "sudo systemctl restart clinic-staging"
```

### Promote Staging to Production
```powershell
# Once you've tested staging and it looks good:

# 1. SSH to VPS
ssh deploy@72.61.115.120

# 2. Copy staging to production
sudo cp -r /opt/apps/app1-staging/dist/* /opt/apps/app1/dist/
sudo chmod -R a+rX /opt/apps/app1/dist

# 3. Restart production app
docker restart clinic-companion-app
```

## Access URLs

- **Production**: http://72.61.115.120:5000
- **Staging**: http://72.61.115.120:5001

Both use the **same backend/API/database** (port 5000).

## Quick Commands

```powershell
# Deploy to staging only
npx expo export --platform web && scp -r dist/* deploy@72.61.115.120:/opt/apps/app1-staging/dist/ && ssh deploy@72.61.115.120 "sudo systemctl restart clinic-staging"

# Check staging logs
ssh deploy@72.61.115.120 "sudo journalctl -u clinic-staging -f"

# Stop staging
ssh deploy@72.61.115.120 "sudo systemctl stop clinic-staging"

# Restart staging
ssh deploy@72.61.115.120 "sudo systemctl restart clinic-staging"
```

## Benefits

✅ Test changes on port 5001 before going live  
✅ Same backend/database - no duplication  
✅ Zero downtime deployments  
✅ Easy rollback - just restart production  
✅ Auto-starts on server reboot
