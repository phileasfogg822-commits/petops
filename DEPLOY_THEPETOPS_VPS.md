# ThePetOps VPS Deployment

This is the clean production deployment for `www.thepetops.com` on a Linux VPS using:

- PostgreSQL in Docker
- App container serving backend + built frontend
- Nginx on the VPS host
- Let's Encrypt SSL via Certbot

## 1. DNS

Create these DNS records first:

- `A` record: `thepetops.com` -> `YOUR_VPS_IP`
- `A` record: `www.thepetops.com` -> `YOUR_VPS_IP`

Wait until both resolve before requesting the certificate.

## 2. VPS Packages

Ubuntu/Debian:

```bash
sudo apt update
sudo apt install -y docker.io docker-compose-plugin nginx certbot python3-certbot-nginx
sudo systemctl enable docker
sudo systemctl start docker
sudo systemctl enable nginx
sudo systemctl start nginx
```

## 3. App Directory

```bash
sudo mkdir -p /opt/thepetops
sudo chown -R $USER:$USER /opt/thepetops
cd /opt/thepetops
```

Upload or clone the repo into `/opt/thepetops/app2`.

## 4. Production Environment

Create `/opt/thepetops/app2/.env`:

```env
POSTGRES_USER=AdminPetOps
POSTGRES_PASSWORD=CHANGE_THIS_TO_A_LONG_RANDOM_PASSWORD
POSTGRES_DB=PetOps

DATABASE_URL=postgresql://AdminPetOps:CHANGE_THIS_TO_A_LONG_RANDOM_PASSWORD@postgres:5432/PetOps
ADMIN_DATABASE_URL=postgresql://AdminPetOps:CHANGE_THIS_TO_A_LONG_RANDOM_PASSWORD@postgres:5432/admindb

NODE_ENV=production
PORT=5000
ALLOWED_ORIGINS=https://thepetops.com,https://www.thepetops.com
EXPO_PUBLIC_API_URL=https://www.thepetops.com

SUPER_ADMIN_USERNAME=superadmin
SUPER_ADMIN_PASSWORD=CHANGE_THIS_TOO
```

Use the same password in both `POSTGRES_PASSWORD`, `DATABASE_URL`, and `ADMIN_DATABASE_URL`.

## 5. Start PostgreSQL + App

```bash
cd /opt/thepetops/app2/deploy
docker compose -f docker-compose.vps.yml up -d --build
```

Check:

```bash
docker compose -f docker-compose.vps.yml ps
docker compose -f docker-compose.vps.yml logs -f app
curl http://127.0.0.1:5000/api/health
```

Expected health response:

```json
{"status":"ok","timestamp":"...","database":"connected"}
```

## 6. Nginx Site

Copy the provided config:

```bash
sudo cp /opt/thepetops/app2/deploy/nginx/thepetops.com.conf /etc/nginx/sites-available/thepetops.com
sudo ln -sf /etc/nginx/sites-available/thepetops.com /etc/nginx/sites-enabled/thepetops.com
sudo nginx -t
sudo systemctl reload nginx
```

If the default site is still enabled, remove it:

```bash
sudo rm -f /etc/nginx/sites-enabled/default
sudo nginx -t
sudo systemctl reload nginx
```

## 7. SSL Certificate

Request a certificate for both apex and www:

```bash
sudo certbot --nginx -d thepetops.com -d www.thepetops.com
```

Choose the redirect option when prompted.

Test renewal:

```bash
sudo certbot renew --dry-run
```

## 8. Firewall

If UFW is enabled:

```bash
sudo ufw allow OpenSSH
sudo ufw allow 'Nginx Full'
sudo ufw enable
```

Do not expose PostgreSQL publicly.

## 9. Deploy Updates

From the app directory:

```bash
cd /opt/thepetops/app2
git pull
cd deploy
docker compose -f docker-compose.vps.yml up -d --build
```

## 10. Verification Checklist

- `https://www.thepetops.com` loads the web app
- `https://www.thepetops.com/api/health` returns `status: ok`
- Login works
- File uploads work through Nginx
- Insurance attachments and diagnosis attachments open correctly
- Billing print/report routes work

## Notes

- This app serves frontend and backend from the same Node container on port `5000`.
- Nginx is only a reverse proxy and SSL terminator.
- PostgreSQL stays internal to Docker.
- `thepetops.com` redirects to `www.thepetops.com`.