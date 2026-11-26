# Multi-Domain Setup Guide

## Current Setup
- **petops.net** → Port 5001 (Clinic Companion App)

## Infrastructure Ready For
- Multiple domains on same VPS
- Shared PostgreSQL database
- Automatic SSL certificates
- Independent app deployments

---

## Quick Start: Deploy Clinic App

### 1. Update DNS
In your domain registrar for **petops.net**:
```
Type: A
Name: @
Value: 72.61.115.120

Type: A
Name: www
Value: 72.61.115.120
```

### 2. Upload Files to VPS
```powershell
scp docker-compose.yml root@72.61.115.120:/opt/apps/app1/
scp nginx-temp.conf root@72.61.115.120:/opt/apps/app1/nginx.conf
scp nginx.conf root@72.61.115.120:/opt/apps/app1/nginx-ssl.conf
```

### 3. Deploy on VPS
```bash
ssh root@72.61.115.120
cd /opt/apps/app1

# Remove old nginx container
docker stop clinic-companion-nginx 2>/dev/null
docker rm clinic-companion-nginx 2>/dev/null
docker rmi nginx:alpine 2>/dev/null

# Start all services
docker-compose up -d

# Verify containers running
docker-compose ps

# Test nginx is working
curl http://localhost
```

### 4. Get SSL Certificate
Wait for DNS to propagate (verify with `nslookup petops.net`), then:

```bash
cd /opt/apps/app1

# Get SSL certificate (replace email)
docker-compose run --rm certbot certonly \
  --webroot \
  --webroot-path=/var/www/certbot \
  --email your-email@example.com \
  --agree-tos \
  --no-eff-email \
  -d petops.net \
  -d www.petops.net

# Enable SSL configuration
cp nginx-ssl.conf nginx.conf
docker-compose exec nginx nginx -s reload
```

### 5. Verify
- **HTTP**: http://petops.net (redirects to HTTPS)
- **HTTPS**: https://petops.net (secure, working app)

---

## Adding New Apps Later

### Example: Add socialmax.com on port 5003

#### Step 1: Update DNS
Add A records for socialmax.com → 72.61.115.120

#### Step 2: Deploy App
```bash
ssh root@72.61.115.120
mkdir -p /opt/apps/socialmax
cd /opt/apps/socialmax

# Upload app files, then create docker-compose.yml:
```

```yaml
services:
  socialmax_app:
    build: .
    container_name: socialmax-app
    restart: unless-stopped
    ports:
      - "5003:5000"
    environment:
      DATABASE_URL: postgresql://user:pass@host.docker.internal:5432/socialmax_db
    extra_hosts:
      - "host.docker.internal:host-gateway"
```

```bash
docker-compose up -d
```

#### Step 3: Add to Nginx Config
Edit `/opt/apps/app1/nginx.conf` and add before the last closing brace:

```nginx
# SocialMax App: socialmax.com → port 5003
server {
    listen 80;
    server_name socialmax.com www.socialmax.com;

    location /.well-known/acme-challenge/ {
        root /var/www/certbot;
    }

    location / {
        return 301 https://$host$request_uri;
    }
}

server {
    listen 443 ssl http2;
    server_name socialmax.com www.socialmax.com;

    ssl_certificate /etc/letsencrypt/live/socialmax.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/socialmax.com/privkey.pem;
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_prefer_server_ciphers on;

    location / {
        proxy_pass http://host.docker.internal:5003;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```

#### Step 4: Get SSL Certificate
```bash
cd /opt/apps/app1
docker-compose run --rm certbot certonly \
  --webroot \
  --webroot-path=/var/www/certbot \
  --email your-email@example.com \
  --agree-tos \
  --no-eff-email \
  -d socialmax.com \
  -d www.socialmax.com

docker-compose exec nginx nginx -s reload
```

---

## Port Allocation

- **5000**: Clinic app (dev mode)
- **5001**: Clinic app (production) → petops.net
- **5003**: SocialMax app → socialmax.com
- **5005**: VideoAuto app → videoauto.com
- **5432**: PostgreSQL (shared database)

---

## Database Management

All apps share PostgreSQL on port 5432. Each app gets its own database:

```sql
-- Connect to postgres
docker exec -it clinic-companion-postgres psql -U postgres

-- Create databases for new apps
CREATE DATABASE socialmax_db;
CREATE DATABASE videoauto_db;

-- Verify
\l
```

---

## Troubleshooting

### Nginx won't start
```bash
# Check logs
docker-compose logs nginx

# Test config syntax
docker-compose exec nginx nginx -t

# Remove and recreate
docker stop clinic-companion-nginx
docker rm clinic-companion-nginx
docker-compose up -d
```

### SSL certificate fails
```bash
# Verify DNS propagated
nslookup petops.net

# Check if port 80 accessible
curl http://petops.net/.well-known/acme-challenge/test

# View certbot logs
docker-compose logs certbot
```

### App not accessible
```bash
# Check if app container running
docker ps | grep socialmax

# Test app directly
curl http://localhost:5003

# Test from nginx container
docker-compose exec nginx wget -O- http://host.docker.internal:5003
```

---

## Summary

✅ **Current**: petops.net on port 5001
📦 **Ready**: Multi-domain infrastructure configured
🔐 **SSL**: Automatic certificates via Let's Encrypt
🗄️ **Database**: Shared PostgreSQL for all apps
🚀 **Future**: Easy to add socialmax.com, videoauto.com, etc.
