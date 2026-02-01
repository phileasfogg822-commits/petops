# QUICK START - Critical Fixes Before Deployment

## TL;DR - Do These 4 Things First

### 1. Fix Dockerfile (Wrong for Production)
**File:** `Dockerfile`

Change:
```dockerfile
CMD ["npm", "run", "server:dev"]
```

To:
```dockerfile
RUN npm run server:build
CMD ["npm", "run", "server:prod"]
```

### 2. Fix CORS (Won't Work on Hostinger)
**File:** `server/index.ts` - Replace CORS setup

Current behavior: Only allows Replit domains
New behavior: Use `ALLOWED_ORIGINS` env var

```typescript
const allowedOrigins = (process.env.ALLOWED_ORIGINS || '')
  .split(',')
  .filter(Boolean);

if (origin && allowedOrigins.includes(origin)) {
  res.header("Access-Control-Allow-Origin", origin);
  // ... rest of headers
}
```

### 3. Fix Database Connection (Docker → VPS)
**File:** `.env`

Change:
```env
DATABASE_URL=postgresql://clinic_user:clinic_pass@postgres:5432/clinic_db
```

To (on VPS):
```env
DATABASE_URL=postgresql://clinic_user:strong_password@127.0.0.1:5432/clinic_db
```

### 4. Remove Hardcoded Demo Password
**File:** `seed.js`

Use bcrypt to hash password:
```javascript
const hashedPassword = await bcrypt.hash('petclinic123', 10);
```

---

## Deployment Commands (Copy & Paste)

### Step 1: VPS Setup (1 command)
```bash
sudo apt update && sudo apt upgrade -y && \
sudo apt install -y build-essential python3 curl git wget nginx postgresql certbot python3-certbot-nginx && \
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash - && \
sudo apt install -y nodejs && \
sudo npm install -g pm2
```

### Step 2: PostgreSQL Setup
```bash
sudo systemctl start postgresql

# Create user and database
sudo -u postgres createuser clinic_user
sudo -u postgres psql -c "ALTER USER clinic_user WITH PASSWORD 'YOUR_STRONG_PASSWORD';"
sudo -u postgres createdb -O clinic_user clinic_db
```

### Step 3: App Setup
```bash
cd /var/www/petclinic

# Create .env with correct values
cat > .env << 'EOF'
NODE_ENV=production
PORT=5000
DATABASE_URL=postgresql://clinic_user:YOUR_STRONG_PASSWORD@127.0.0.1:5432/clinic_db
EXPO_PUBLIC_DOMAIN=https://yourdomain.com
ALLOWED_ORIGINS=https://yourdomain.com,https://www.yourdomain.com
EOF

# Install and build
npm install
npm run db:push
npm run server:build
```

### Step 4: Start with PM2
```bash
pm2 start npm --name petclinic -- run server:prod
pm2 startup
pm2 save
```

### Step 5: Nginx + SSL
```bash
# Get SSL certificate
sudo certbot certonly --standalone -d yourdomain.com

# Create nginx config (see audit doc for full config)
# Enable and restart
sudo systemctl restart nginx
```

### Step 6: Test
```bash
curl https://yourdomain.com/api/health
```

---

## Critical Issues Summary

| # | Issue | File | Severity | Fix |
|---|---|---|---|---|
| 1 | Docker uses dev server | Dockerfile | 🔴 CRITICAL | Change CMD to server:prod |
| 2 | CORS blocks VPS domain | server/index.ts | 🔴 CRITICAL | Use ALLOWED_ORIGINS env var |
| 3 | Database localhost invalid | .env | 🔴 CRITICAL | Change postgres:5432 → 127.0.0.1:5432 |
| 4 | Demo password hardcoded | seed.js | 🔴 CRITICAL | Hash with bcrypt |
| 5 | No health check at startup | server/index.ts | 🟠 HIGH | Add DB check before listen |
| 6 | No process manager setup | — | 🟠 HIGH | Install PM2 |
| 7 | No Nginx reverse proxy | — | 🟠 HIGH | Add Nginx config |
| 8 | No rate limiting | — | 🟡 MEDIUM | Add express-rate-limit |

---

## Files to Review

1. **PRODUCTION_DEPLOYMENT_AUDIT.md** - Full 50-page audit
2. **Dockerfile** - Update CMD line
3. **server/index.ts** - Update CORS setup
4. **.env** - Update DATABASE_URL for VPS
5. **seed.js** - Hash demo password

---

## What NOT to Do

❌ Don't deploy without fixing the 4 critical issues  
❌ Don't use Docker CMD `server:dev` in production  
❌ Don't commit `.env` to git  
❌ Don't expose API on port 5000 directly (use Nginx)  
❌ Don't skip database setup  
❌ Don't use the hardcoded `petclinic123` password in production  

---

## Support

All deployment steps documented in **PRODUCTION_DEPLOYMENT_AUDIT.md**

Estimated time to production: **2-3 hours**

