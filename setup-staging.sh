#!/bin/bash
# Setup Staging Environment - Run this on VPS as deploy user
# Usage: bash setup-staging.sh

set -e

echo "🚀 Setting up staging environment..."

# Create staging directory
echo "📁 Creating staging directory..."
mkdir -p /opt/apps/app1-staging/dist
cd /opt/apps/app1-staging

# Create staging server script
echo "📝 Creating staging server script..."
cat > staging-server.js << 'EOF'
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
  console.log(`📁 Serving files from: ${path.join(__dirname, 'dist')}`);
  console.log(`🔗 API calls go to production backend on port 5000`);
});
EOF

# Initialize npm and install dependencies
echo "📦 Installing dependencies..."
npm init -y
npm install express

# Create systemd service
echo "⚙️ Creating systemd service..."
sudo tee /etc/systemd/system/clinic-staging.service > /dev/null << EOF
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
EOF

# Enable and start service
echo "🔄 Enabling and starting staging service..."
sudo systemctl daemon-reload
sudo systemctl enable clinic-staging
sudo systemctl start clinic-staging

# Configure firewall
echo "🔥 Configuring firewall..."
sudo ufw allow 5001/tcp

# Check status
echo ""
echo "✅ Staging environment setup complete!"
echo ""
echo "📊 Status:"
sudo systemctl status clinic-staging --no-pager
echo ""
echo "🌐 Staging URL: http://$(hostname -I | awk '{print $1}'):5001"
echo "📊 Production URL: http://$(hostname -I | awk '{print $1}'):5000"
echo ""
echo "📝 Next steps:"
echo "  1. Deploy to staging from your local machine:"
echo "     ./deploy-staging.ps1"
echo ""
echo "  2. Test on: http://72.61.115.120:5001"
echo ""
echo "  3. Promote to production when ready:"
echo "     ./promote-to-production.ps1"
