# Clinic-Companion VPS Deployment Guide

## Build Status
✅ **Production build completed successfully**
- Generated: `dist/` folder
- Size: ~3.5 MB JavaScript bundle + 36 asset images
- Format: Web (HTML + CSS + JS)
- Status: Ready for deployment

## Files to Deploy

### Main Deployment Folder: `dist/`
Copy the entire `dist/` folder to your VPS:
```
dist/
├── index.html              (Main HTML file)
├── favicon.ico            (Browser icon)
├── metadata.json          (App metadata)
├── _expo/static/js/web/   (Production JavaScript bundle)
└── assets/                (All images and font files)
```

## Deployment Steps

### Option 1: Using SCP (Linux/Mac/PowerShell)
```powershell
# From your local machine
scp -r dist/* username@your-vps-ip:/var/www/clinic-companion/

# If using SSH key
scp -i your-key.pem -r dist/* username@your-vps-ip:/var/www/clinic-companion/
```

### Option 2: Using SFTP
1. Connect to your VPS via SFTP client (WinSCP, Filezilla, etc.)
2. Navigate to your web root directory `/var/www/clinic-companion/`
3. Upload all files from `dist/` folder

### Option 3: Using Git
```bash
# Push your code to your Git repository
git add dist/
git commit -m "Production build: [date]"
git push origin main

# On VPS, pull and serve
cd /var/www/clinic-companion/
git pull origin main
```

## VPS Web Server Configuration

### For Nginx
```nginx
server {
    listen 80;
    server_name your-domain.com;
    
    root /var/www/clinic-companion;
    index index.html;
    
    location / {
        try_files $uri $uri/ /index.html;
    }
    
    location /_expo/ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
    
    location /assets/ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
}
```

### For Apache
```apache
<Directory /var/www/clinic-companion>
    RewriteEngine On
    RewriteBase /
    RewriteRule ^index\.html$ - [L]
    RewriteCond %{REQUEST_FILENAME} !-f
    RewriteCond %{REQUEST_FILENAME} !-d
    RewriteRule . /index.html [L]
</Directory>
```

## API Configuration

Make sure your `.env` file on VPS has correct backend URL:
```
REACT_APP_API_URL=https://your-api-domain.com
EXPO_PUBLIC_API_URL=https://your-api-domain.com
```

Update in your VPS environment:
```bash
# On VPS, set environment variables or create .env.production
echo "EXPO_PUBLIC_API_URL=https://your-api-domain.com" >> /etc/environment
```

## SSL/HTTPS Setup

### Using Let's Encrypt with Certbot (Nginx)
```bash
sudo apt install certbot python3-certbot-nginx
sudo certbot certonly --nginx -d your-domain.com
sudo systemctl reload nginx
```

### Using Let's Encrypt with Certbot (Apache)
```bash
sudo apt install certbot python3-certbot-apache
sudo certbot certonly --apache -d your-domain.com
sudo systemctl reload apache2
```

## Verification Checklist

After deployment, verify:
- [ ] Files uploaded to correct directory
- [ ] Web server is running and configured
- [ ] Access your domain in browser: `https://your-domain.com`
- [ ] App loads without errors (check browser console F12)
- [ ] API calls work (network tab shows successful requests)
- [ ] All buttons are clickable (Add Vaccination, Add Appointment, etc.)
- [ ] Database backend connection works

## Troubleshooting

### App loads but API calls fail
- Check CORS settings on backend
- Verify EXPO_PUBLIC_API_URL environment variable
- Check browser console for errors

### WhiteScreen after deployment
- Clear browser cache and cookies
- Check JavaScript console for errors
- Verify all files uploaded correctly

### 404 on refresh
- Ensure SPA routing is configured (try_files in Nginx, RewriteRule in Apache)
- Restart web server

### Performance issues
- Enable gzip compression on web server
- Cache static assets (CSS won't change, 1 year expiry)
- Monitor server CPU/memory usage

## Post-Deployment

1. Monitor error logs
2. Test all features on mobile + desktop
3. Get user feedback
4. Keep backup of previous version before updates

## Quick Commands for VPS

```bash
# SSH into VPS
ssh -i key.pem username@your-vps-ip

# Deploy latest build
scp -i key.pem -r dist/* username@your-vps-ip:/var/www/clinic-companion/

# Restart web server (Nginx)
sudo systemctl restart nginx

# Restart web server (Apache)
sudo systemctl restart apache2

# View logs
sudo tail -f /var/log/nginx/error.log    # Nginx
sudo tail -f /var/log/apache2/error.log  # Apache

# Check disk space
df -h
```

---

**Build Date**: February 18, 2026  
**Build Version**: Production Web Export  
**Ready to Deploy**: Yes ✅
