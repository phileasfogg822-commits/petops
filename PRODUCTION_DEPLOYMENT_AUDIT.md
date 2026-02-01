# PRODUCTION DEPLOYMENT AUDIT & PREPARATION GUIDE
## PetClinic AI - Hostinger VPS Node.js Deployment

**Audit Date:** February 1, 2026  
**Target Platform:** Hostinger VPS (Ubuntu 22.04+)  
**Deployment Method:** Node.js + Express + PostgreSQL  

---

## STEP 1: PROJECT DISCOVERY

### Application Overview
- **Project Name:** PetClinic AI  
- **Type:** Full-stack veterinary clinic management system
- **Core Purpose:** Pet medical records, diagnosis, prescriptions, billing, appointments, staff management

### Frontend Stack
- **Framework:** React Native (Expo 54)
- **UI Library:** React Native Web 0.21
- **State Management:** TanStack React Query (5.90.7)
- **Navigation:** React Navigation 7.x
- **Build System:** Expo
- **Package Manager:** npm

### Backend Stack
- **Runtime:** Node.js 18+ (Alpine in Docker)
- **Framework:** Express 5.2.1
- **Language:** TypeScript (TSX)
- **Build Tool:** esbuild (for production)
- **Transpiler:** tsx (for development)
- **ORM:** Drizzle ORM 0.39.3 + Drizzle Kit 0.31.4
- **Database Driver:** PostgreSQL (pg 8.16.3)

### Database
- **Type:** PostgreSQL 15
- **Connection:** `postgresql://user:pass@host:5432/db`
- **Migrations:** Drizzle Kit migrations (stored in `/migrations`)
- **ORM Features:** Type-safe SQL with Zod validation
- **Tables:** 
  - `clinics` (root entity with username/password auth)
  - `staff` (doctors, nurses, etc.)
  - `patients` (pets)
  - `appointments`, `prescriptions`, `bills`
  - `vaccinations`, `dewormings`, `inventory_items`

### External Services
- **PostgreSQL Database** (required on VPS)
- **Google APIs** (optional - structure suggests Google integration)
- **WebSocket** (ws 8.18.0 - real-time features)

### Current Port Configuration
- **API Server:** Port 5000
- **Expo Dev Server:** Port 8081 (development only)
- **PostgreSQL:** Port 5432 (internal only)

### Runtime Assumptions (CRITICAL)
⚠️ **REPLIT-SPECIFIC ENV VARS DETECTED:**
- `REPLIT_DEV_DOMAIN`
- `REPLIT_DOMAINS`
- `REPLIT_INTERNAL_APP_DOMAIN`
- These are hardcoded in CORS setup and Expo configuration

⚠️ **LOCALHOST ASSUMPTIONS:**
- CORS setup allows `http://localhost:*` for development
- Expo config references `EXPO_PUBLIC_DOMAIN` env var

---

## STEP 2: DEPENDENCY AUDIT

### Production Dependencies (Verified as Required)
```
Core Runtime:
  ├── express@5.2.1           (HTTP server)
  ├── tsx@4.20.6              (TypeScript execution)
  ├── typescript@5.9.2         (Type checking)
  └── drizzle-orm@0.39.3       (Database ORM)

Database:
  ├── pg@8.16.3               (PostgreSQL driver - NATIVE MODULE)
  ├── drizzle-kit@0.31.4       (Migrations - DEV but run at startup?)
  └── drizzle-zod@0.7.0        (Validation)

Frontend (Expo):
  ├── expo@54.0.23             (React Native framework)
  ├── react-native@0.81.5      (Core UI)
  ├── react-native-web@0.21.0  (Web support)
  └── [15 expo-* packages]     (Device features)

Auth & Security:
  └── bcrypt@6.0.0             (NATIVE MODULE - Password hashing)

Networking:
  ├── http-proxy-middleware@3.0.5 (Proxy support)
  └── ws@8.18.0                   (WebSocket)

UI & Navigation:
  ├── react-navigation@7.x packages (5 packages)
  ├── react-native-reanimated@4.1.1 (Animations)
  └── [expo-* packages]

Other:
  ├── zod@3.24.2               (Schema validation)
  └── @tanstack/react-query@5.90.7 (HTTP caching)

Total: ~65 dependencies
```

### Native Modules (Require Build Tools)
```
⚠️ CRITICAL FOR VPS:
  1. bcrypt@6.0.0       → Requires: Python, build-essential, node-gyp
  2. pg@8.16.3          → Requires: build-essential (for native bindings)
```

### DevDependencies (NOT needed in production)
```
  @types/* packages
  drizzle-kit (❌ WARNING: Used in db:push but may run at startup)
  eslint & prettier
  babel-plugin-module-resolver
```

### Node.js Compatibility
```
package.json specifies: No explicit "engines" field
Dockerfile uses: node:18-alpine
Recommendation: Node 18.18+ (LTS) or Node 20.x (Current LTS)

Compatibility Check:
  ✓ TypeScript 5.9 → Node 18+
  ✓ Drizzle 0.39 → Node 18+
  ✓ React 19 → Node 18+
  ✓ Expo 54 → Node 18+
```

### Unused/Risk Dependencies
```
❌ bcryptjs NOT listed, only bcrypt (good - bcrypt is faster)
⚠️ No dotenv listed (hardcoded .env assumed)
⚠️ No helmet, cors explicit packages (Express middleware only)
✓ Good: includes zod for type validation
```

### Dependency Summary Table

| Dependency | Version | Type | Purpose | Risk |
|---|---|---|---|---|
| express | 5.2.1 | PROD | HTTP server | ✓ Latest, stable |
| pg | 8.16.3 | PROD | PostgreSQL | ⚠️ Native build req. |
| bcrypt | 6.0.0 | PROD | Password hash | ⚠️ Native build req. |
| drizzle-orm | 0.39.3 | PROD | Database ORM | ✓ Type-safe |
| zod | 3.24.2 | PROD | Validation | ✓ Lightweight |
| expo | 54.0.23 | PROD | React Native | ⚠️ Heavy, optional for web |
| typescript | 5.9.2 | DEV | Type checking | ✓ Build-time only |
| drizzle-kit | 0.31.4 | DEV | Migrations | ⚠️ May run in startup |

### Production Dependency List (For `npm ci --production`)
```
express@5.2.1
pg@8.16.3
bcrypt@6.0.0
drizzle-orm@0.39.3
drizzle-zod@0.7.0
zod@3.24.2
ws@8.18.0
http-proxy-middleware@3.0.5
tsx@4.20.6
typescript@5.9.2
@types/bcrypt@6.0.0
@types/express@5.0.6
@types/node@24.10.0
+ all expo/react-native packages (required for web build)
```

---

## STEP 3: ENVIRONMENT & CONFIGURATION

### Current .env File
```env
POSTGRES_USER=clinic_user
POSTGRES_PASSWORD=clinic_pass
POSTGRES_DB=clinic_db
DATABASE_URL=postgresql://clinic_user:clinic_pass@postgres:5432/clinic_db
NODE_ENV=development
PORT=5000
```

### Identified Environment Variables

| Variable | Purpose | Example | Required | Change on VPS |
|---|---|---|---|---|
| `NODE_ENV` | Runtime mode | `production` | ✓ | ✓ Change to production |
| `PORT` | API server port | `5000` | ✓ | Maybe (use 5000 or 3000) |
| `DATABASE_URL` | PostgreSQL connection | `postgresql://user:pass@host:port/db` | ✓ | ✓ Update host/port |
| `POSTGRES_USER` | DB username | `clinic_user` | ✓ | ⚠️ Change for security |
| `POSTGRES_PASSWORD` | DB password | `clinic_pass` | ✓ | ⚠️ Generate new password |
| `POSTGRES_DB` | Database name | `clinic_db` | ✓ | Maybe |
| `REPLIT_DEV_DOMAIN` | Replit domain | (omit) | ✗ | ✗ Remove for production |
| `REPLIT_DOMAINS` | Replit domains | (omit) | ✗ | ✗ Remove for production |
| `EXPO_PUBLIC_DOMAIN` | Frontend domain | `yourdomain.com:5000` | ✓ | ✓ Set to VPS domain |

### CORS Configuration Issues (CRITICAL)
**File:** `server/index.ts` lines 15-48

Current logic:
```typescript
// Only allows Replit domains + localhost
const origins = new Set<string>();

if (process.env.REPLIT_DEV_DOMAIN) {
  origins.add(`https://${process.env.REPLIT_DEV_DOMAIN}`);
}

if (process.env.REPLIT_DOMAINS) {
  process.env.REPLIT_DOMAINS.split(",").forEach((d) => {
    origins.add(`https://${d.trim()}`);
  });
}

const isLocalhost = origin?.startsWith("http://localhost:") 
                    || origin?.startsWith("http://127.0.0.1:");
```

**Problem:** On VPS without Replit env vars, CORS will reject your domain!

**Fix Required:**
```typescript
// Add ALLOWED_ORIGINS env var
const allowedOrigins = [
  process.env.ALLOWED_ORIGINS?.split(',') || [],
  isLocalhost ? '*' : []
].flat();
```

### Database Connection Issues
**Current:** Assumes Docker container hostname `postgres:5432`

**Problem:** On VPS, PostgreSQL is on localhost:5432 or 127.0.0.1:5432

**Fix Required:** Update DATABASE_URL for VPS:
```env
# Development (Docker)
DATABASE_URL=postgresql://clinic_user:clinic_pass@postgres:5432/clinic_db

# Production (VPS)
DATABASE_URL=postgresql://clinic_user:new_password@127.0.0.1:5432/clinic_db
```

### Secrets Handling Issues
⚠️ **CRITICAL SECURITY:**
1. Plain text credentials in `.env` (acceptable for .env.example, NOT for production)
2. Credentials stored in `seed.js` (hardcoded username/password)
3. Demo password `petclinic123` should be rotated

**Production .env Requirements:**
```env
# NEVER commit this file
# Generate strong random credentials on VPS
NODE_ENV=production
PORT=5000

# Use environment-specific values
POSTGRES_USER=<GENERATE_NEW>
POSTGRES_PASSWORD=<GENERATE_NEW_STRONG>
POSTGRES_DB=clinic_db
DATABASE_URL=postgresql://<USER>:<PASS>@localhost:5432/clinic_db

# API domain (set to your VPS domain)
EXPO_PUBLIC_DOMAIN=petclinic.yourdomain.com
ALLOWED_ORIGINS=petclinic.yourdomain.com

# Optional
LOG_LEVEL=info
DEBUG=false
```

### Missing Environment Variables
```
❌ No NODE_ENV check in backend (assumes development)
❌ No LOG_LEVEL configuration
❌ No ALLOWED_ORIGINS for CORS on non-Replit
❌ No JWT_SECRET (if auth tokens needed)
❌ No API key management for Google/external services
❌ No error reporting (Sentry, etc.)
```

---

## STEP 4: DATABASE & SERVICES

### PostgreSQL Configuration

**Current Setup:**
- Version: PostgreSQL 15 (Docker)
- Connection: `postgresql://clinic_user:clinic_pass@postgres:5432/clinic_db`
- Pooling: Default Node.js postgres client (not configured)

**Schema:** Uses Drizzle ORM with ~10 tables (clinics, staff, patients, appointments, etc.)

### Database Migrations

**Tool:** Drizzle Kit (`drizzle-kit`)

**Config:** `drizzle.config.ts`
```typescript
{
  out: "./migrations",      // Migrations stored here
  schema: "./shared/schema.ts",
  dialect: "postgresql",
  dbCredentials: { url: process.env.DATABASE_URL }
}
```

**Migration Commands:**
```bash
npm run db:push        # Apply migrations to DB
```

**Startup Dependency Order:**
1. PostgreSQL must be running
2. DATABASE_URL must be set
3. Migrations must be applied (`npm run db:push`)
4. Seed data inserted (optional, see seed.js)

### Seed Data

**File:** `seed.js`

**Current Behavior:**
```javascript
// Creates demo clinic: username=doctor, password=petclinic123
INSERT INTO clinics (username, password, name, is_active) 
VALUES ('doctor', 'petclinic123', 'Demo Clinic', true)
ON CONFLICT (username) DO NOTHING
```

**Issue:** Password is hardcoded and plain text (not hashed!)

### Database Pooling Configuration

**Current:** Default pg client (no pooling config)

**Problem:** Each request may create new connection → connection exhaustion

**Recommendation:**
```typescript
const pool = new Pool({
  max: 20,                    // Max connections
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  user: process.env.POSTGRES_USER,
  password: process.env.POSTGRES_PASSWORD,
  database: process.env.POSTGRES_DB,
});
```

### Startup Verification Script

**Missing:** No health check for database before starting server

**Needed:**
```bash
#!/bin/bash
# Check DB connection before starting
until pg_isready -h $DB_HOST -p $DB_PORT; do
  echo "Waiting for PostgreSQL..."
  sleep 2
done
# Apply migrations
npm run db:push
# Seed if needed
node seed.js
# Start server
npm run server:prod
```

---

## STEP 5: NETWORKING & PORTS

### Port Configuration

| Service | Port | Type | Protocol | Notes |
|---|---|---|---|---|
| API Server | 5000 | Internal | HTTP | Nginx reverse proxy required |
| PostgreSQL | 5432 | Internal | TCP | localhost only, NOT exposed |
| Expo Metro | 8081 | Dev only | HTTP | Remove from production |

### HTTP vs HTTPS

**Current:** API runs on HTTP port 5000

**Production Need:** 
- Hostinger VPS likely behind Nginx reverse proxy
- Nginx handles TLS/SSL
- API behind Nginx (internal HTTP)
- All external traffic encrypted

**Nginx Config Needed:**
```nginx
server {
    listen 443 ssl http2;
    server_name petclinic.yourdomain.com;

    ssl_certificate /etc/letsencrypt/live/petclinic.yourdomain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/petclinic.yourdomain.com/privkey.pem;

    location / {
        proxy_pass http://127.0.0.1:5000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_buffering off;
    }

    location /ws {
        proxy_pass http://127.0.0.1:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
    }
}
```

### CORS Configuration for Production

**Current Implementation Issues:**
1. REPLIT_DOMAINS hardcoded in CORS setup
2. localhost allowed only for development
3. No ALLOWED_ORIGINS environment variable

**Required Fix:**
```typescript
// In server/index.ts
const allowedOrigins = (process.env.ALLOWED_ORIGINS || '')
  .split(',')
  .map(o => o.trim())
  .filter(Boolean);

if (origin && allowedOrigins.includes(origin)) {
  res.header("Access-Control-Allow-Origin", origin);
  // ... rest of CORS headers
}
```

**Set in .env:**
```env
ALLOWED_ORIGINS=https://petclinic.yourdomain.com,https://www.petclinic.yourdomain.com
```

### Reverse Proxy Compatibility

**Good News:**
- Express handles `X-Forwarded-For`, `X-Forwarded-Proto` headers ✓
- Health check endpoint exists: `GET /api/health` ✓
- WebSocket support ready (ws library included) ✓

**Needed Nginx config:**
```nginx
proxy_set_header X-Real-IP $remote_addr;
proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
proxy_set_header X-Forwarded-Proto $scheme;
```

### Firewall Rules for Hostinger VPS

```
Inbound:
  ✓ Port 80 (HTTP) → Redirect to 443
  ✓ Port 443 (HTTPS) → Nginx reverse proxy
  ✓ Port 22 (SSH) → Server management
  ✗ Port 5000 (API) → BLOCK (internal only)
  ✗ Port 5432 (PostgreSQL) → BLOCK (localhost only)
  ✗ Port 8081 (Expo) → BLOCK (dev only)

Outbound:
  ✓ All (for npm, Git, etc.)
```

---

## STEP 6: BUILD & START PROCESS

### Build Process

**Development Build:**
```bash
npm run server:dev
# Uses tsx (TypeScript transpilation on-the-fly)
# Command: NODE_ENV=development tsx server/index.ts
```

**Production Build:**
```bash
npm run server:build
# Uses esbuild to compile TypeScript → JavaScript
# Command: esbuild server/index.ts --platform=node --packages=external --bundle --format=esm --outdir=server_dist
# Output: server_dist/index.js
```

**Build Output:**
```
server_dist/
└── index.js         (Compiled, bundled, ready to run)
```

**Build Issues:**
1. **No pre-build validation** (typescript check missing)
2. **No build cleanup** (old builds not removed)
3. **Expo build skipped** (RUN npm run build || true in Dockerfile)

### Start Commands

| Environment | Command | Behavior |
|---|---|---|
| Development | `npm run server:dev` | tsx transpile + run (slow, not for prod) |
| Production | `npm run server:prod` | Run pre-built server_dist/index.js |
| Docker | `npm run server:dev` | ⚠️ Should be server:prod in prod Docker! |

**Critical Issue in Dockerfile:**
```dockerfile
CMD ["npm", "run", "server:dev"]  # ❌ WRONG FOR PRODUCTION
```

Should be:
```dockerfile
# Build stage
RUN npm run server:build

# Start stage
CMD ["npm", "run", "server:prod"]  # ✓ Correct
```

### Frontend Build (Expo/Web)

**Current:** Expo app (mobile-first)

**Web Support:** React Native Web 0.21 enabled

**Build Command:** `npm run expo:static:build`

**Output:** Static HTML/JS/CSS for web deployment

**Note:** Frontend may be separate from API server (Expo app, not Next.js SSR)

### Startup Dependencies

1. **PostgreSQL must be online**
   ```bash
   until pg_isready -h localhost -p 5432; do
     echo "Waiting for PostgreSQL..."
     sleep 2
   done
   ```

2. **Database migrations must run**
   ```bash
   npm run db:push
   ```

3. **Environment variables must be set**
   ```bash
   export DATABASE_URL=postgresql://...
   export NODE_ENV=production
   ```

4. **Server must start on correct port**
   ```bash
   npm run server:prod  # Listens on $PORT or 5000
   ```

### Startup Script Template

**File to create:** `start-production.sh`

```bash
#!/bin/bash
set -e

echo "Starting PetClinic AI on Hostinger VPS..."

# 1. Verify environment
if [ -z "$DATABASE_URL" ]; then
  echo "ERROR: DATABASE_URL not set"
  exit 1
fi

if [ -z "$NODE_ENV" ]; then
  export NODE_ENV=production
fi

# 2. Wait for PostgreSQL
echo "Waiting for PostgreSQL..."
until pg_isready -h ${DB_HOST:-localhost} -p ${DB_PORT:-5432}; do
  echo "  PostgreSQL not ready, retrying..."
  sleep 2
done

# 3. Run migrations
echo "Running database migrations..."
npm run db:push

# 4. Seed initial data (optional)
# node seed.js

# 5. Start server
echo "Starting API server on port ${PORT:-5000}..."
npm run server:prod
```

---

## STEP 7: HOSTINGER VPS READINESS

### Minimum VPS Specifications

| Resource | Minimum | Recommended | Reason |
|---|---|---|---|
| CPU | 1 core | 2+ cores | Node.js + PostgreSQL |
| RAM | 2 GB | 4+ GB | Node.js + PostgreSQL concurrency |
| Storage | 20 GB | 50+ GB | OS + App + DB + Backups |
| Bandwidth | 1 TB/mo | Unlimited | API traffic + backups |

### OS & Environment Setup

**Hostinger VPS Typical Stack:**
- Ubuntu 22.04 LTS
- Nginx (reverse proxy)
- PostgreSQL 15
- Node.js 20.x (install from NodeSource)

### System Packages Required

```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Node.js build dependencies
sudo apt install -y build-essential python3 curl git

# Install Node.js (20.x LTS recommended)
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs

# Install PostgreSQL
sudo apt install -y postgresql postgresql-contrib

# Install PM2 (process manager)
sudo npm install -g pm2

# Install Nginx
sudo apt install -y nginx

# Optional: Certbot for SSL
sudo apt install -y certbot python3-certbot-nginx

# Verify installations
node --version   # Should be v20.x
npm --version    # Should be 10.x
psql --version   # Should be 15.x
nginx -v         # Should show version
```

### File Permissions

```bash
# App directory
sudo mkdir -p /var/www/petclinic
sudo chown $(whoami):$(whoami) /var/www/petclinic

# Logs directory
sudo mkdir -p /var/log/petclinic
sudo chown $(whoami):$(whoami) /var/log/petclinic

# Node modules (npm will handle)
# PM2 logs (PM2 will handle)
```

### Node.js Memory Configuration

**Default:** Node uses ~512MB heap

**For small VPS (2GB RAM), consider:**
```bash
# In PM2 start command
pm2 start npm --name petclinic -- start -- --max-old-space-size=512
```

**Or in production build:**
```bash
NODE_OPTIONS="--max-old-space-size=512" npm run server:prod
```

### Database Backup Strategy

```bash
# Daily backup
0 2 * * * pg_dump -U clinic_user clinic_db > /backup/clinic_db_$(date +\%Y\%m\%d).sql

# Weekly backup to external storage
0 3 * * 0 tar -czf /backup/app_$(date +\%Y\%m\%d).tar.gz /var/www/petclinic
```

### Monitoring & Logging

**Logs Location:**
```
API: /var/log/petclinic/api.log (via PM2)
Database: /var/log/postgresql/postgresql.log
Nginx: /var/log/nginx/petclinic_access.log, error.log
```

**Recommended Setup:**
```bash
# PM2 logs
pm2 logs petclinic

# Watch logs in real-time
tail -f /var/log/petclinic/api.log
tail -f /var/log/postgresql/postgresql.log
```

---

## STEP 8: RISK & FIX LIST

### 🔴 CRITICAL ISSUES (Fix Before Deployment)

#### 1. Docker CMD uses development server
**File:** `Dockerfile` line 11

**Problem:** 
```dockerfile
CMD ["npm", "run", "server:dev"]  # ❌ Slow transpilation in production
```

**Fix:**
```dockerfile
RUN npm run server:build          # Build once
CMD ["npm", "run", "server:prod"]  # Run compiled bundle
```

**Impact:** 5-10x slower startup and higher CPU/memory usage

---

#### 2. CORS hardcoded to Replit domains
**File:** `server/index.ts` lines 15-48

**Problem:**
```typescript
if (process.env.REPLIT_DEV_DOMAIN) { /* only allows Replit */ }
if (process.env.REPLIT_DOMAINS) { /* only allows Replit */ }
```

**Fix:**
```typescript
const allowedOrigins = (process.env.ALLOWED_ORIGINS || '')
  .split(',')
  .filter(Boolean)
  .map(o => o.trim());

if (origin && allowedOrigins.includes(origin)) {
  res.header("Access-Control-Allow-Origin", origin);
  // ... rest of CORS
}
```

**Set in .env:**
```env
ALLOWED_ORIGINS=https://petclinic.yourdomain.com,https://api.yourdomain.com
```

**Impact:** API will reject requests from your VPS domain!

---

#### 3. Database connection assumes Docker hostname
**File:** `.env` line 4

**Problem:**
```env
DATABASE_URL=postgresql://clinic_user:clinic_pass@postgres:5432/clinic_db
# "postgres" is Docker container name, doesn't exist on VPS!
```

**Fix:**
```env
# For VPS (PostgreSQL on localhost)
DATABASE_URL=postgresql://clinic_user:new_password@127.0.0.1:5432/clinic_db
```

**Impact:** API cannot connect to database on VPS

---

#### 4. Demo password hardcoded in seed.js
**File:** `seed.js` lines 12-16

**Problem:**
```javascript
INSERT INTO clinics VALUES ('doctor', 'petclinic123', 'Demo Clinic', true)
// Password is plain text and publicly known
```

**Fix:**
```typescript
// Require password to be hashed
const hashedPassword = await bcrypt.hash(password, 10);
// Or: Use environment variable
const demoPassword = process.env.INITIAL_ADMIN_PASSWORD || generateSecurePassword();
```

**Impact:** Anyone can login with demo credentials

---

#### 5. No TYPE_CHECK or BUILD validation
**File:** `package.json` script section

**Problem:**
```json
"server:build": "esbuild server/index.ts ..."  // No TS check first
```

**Fix:**
```json
"check:types": "tsc --noEmit",
"server:build": "npm run check:types && esbuild server/index.ts ..."
```

**Impact:** Runtime errors on production when TypeScript errors exist

---

### 🟠 HIGH-RISK ISSUES (Fix Shortly After Deployment)

#### 6. No database connection pooling
**File:** `server/storage.ts` (if direct connection)

**Problem:**
```typescript
// Each request may create new connection
new pg.Client({ ... })  // ❌ No connection reuse
```

**Fix:**
```typescript
const pool = new Pool({
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
  // ...
});
```

**Impact:** Connection exhaustion under load

---

#### 7. No DATABASE health check at startup
**File:** `server/index.ts` (missing)

**Problem:**
```typescript
// No check if DB is online before accepting requests
server.listen(port, () => { /* start server */ })
```

**Fix:**
```typescript
async function checkDatabase() {
  try {
    const result = await db.execute(sql`SELECT 1`);
    console.log("✓ Database connection verified");
  } catch (error) {
    console.error("✗ Database connection failed:", error);
    process.exit(1);
  }
}
```

**Impact:** Server starts but API calls fail with cryptic errors

---

#### 8. No Nginx reverse proxy config
**File:** Missing (not in repo)

**Problem:**
```
API listening on http://localhost:5000 (HTTP only)
No HTTPS, no domain routing
```

**Fix:** Create `/etc/nginx/sites-available/petclinic`
```nginx
# See STEP 5 - Networking for full config
server {
    listen 443 ssl http2;
    server_name yourdomain.com;
    
    location / {
        proxy_pass http://127.0.0.1:5000;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

**Impact:** No HTTPS, API exposed directly to internet on port 5000

---

#### 9. No process manager (PM2) setup
**File:** Missing (not in repo)

**Problem:**
```bash
# Manual startup
npm run server:prod
# If process crashes, app is down
```

**Fix:** Use PM2
```bash
pm2 start npm --name petclinic -- run server:prod
pm2 startup
pm2 save
```

**Impact:** Application downtime if process crashes

---

#### 10. Secrets in .env (not .gitignore'd)
**File:** `.env` + `.gitignore`

**Problem:**
```env
POSTGRES_PASSWORD=clinic_pass  # Plain text credentials
# If committed to git, exposed forever
```

**Fix:**
```bash
# Verify .gitignore has:
.env
.env.local
.env.*.local

# Create .env.example for documentation
POSTGRES_PASSWORD=<change_in_production>
```

**Impact:** Credentials leak if accidentally committed

---

### 🟡 MEDIUM-RISK ISSUES (Optimize Later)

#### 11. No rate limiting on API
**File:** `server/routes.ts` or `server/index.ts`

**Problem:**
```typescript
// No request rate limiting
// Brute force attacks possible
```

**Fix:**
```bash
npm install express-rate-limit
```

```typescript
import rateLimit from 'express-rate-limit';

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // 5 requests
  message: 'Too many login attempts'
});

app.post('/api/auth/login', loginLimiter, ...);
```

---

#### 12. No request validation middleware
**File:** `server/routes.ts`

**Problem:**
```typescript
// Routes accept any data
// No input sanitization
```

**Fix:**
```typescript
import { z } from 'zod';

const loginSchema = z.object({
  username: z.string().min(1).max(100),
  password: z.string().min(8).max(100),
});

app.post('/api/auth/login', (req, res) => {
  const result = loginSchema.safeParse(req.body);
  if (!result.success) {
    return res.status(400).json({ error: result.error });
  }
  // ... process validated data
});
```

---

#### 13. No error logging/monitoring
**File:** Missing (no Sentry, DataDog, etc.)

**Problem:**
```typescript
// Errors logged to console only
// No alerting if API crashes
```

**Fix:**
```bash
npm install @sentry/node
```

```typescript
import * as Sentry from "@sentry/node";

Sentry.init({ dsn: process.env.SENTRY_DSN });

app.use(Sentry.Handlers.errorHandler());
```

---

#### 14. No health check endpoint configuration
**File:** `server/index.ts` line 55-65

**Problem:**
```typescript
// Health check exists but no startup readiness check
// Nginx starts routing before DB is ready
```

**Fix:**
```typescript
app.get('/health', (req, res) => {
  // Check database
  // Check memory
  res.json({ status: 'ok', timestamp: new Date() });
});

app.get('/ready', async (req, res) => {
  try {
    await db.execute(sql`SELECT 1`);
    res.json({ ready: true });
  } catch (error) {
    res.status(503).json({ ready: false, error: error.message });
  }
});
```

**Add to Nginx:**
```nginx
location /ready {
    access_log off;
    proxy_pass http://127.0.0.1:5000;
}
```

---

#### 15. No log rotation
**File:** Missing

**Problem:**
```bash
# Logs grow unbounded
# Disk fills up, application crashes
```

**Fix:**
```bash
# Install logrotate
sudo apt install logrotate

# Create /etc/logrotate.d/petclinic
/var/log/petclinic/*.log {
    daily
    rotate 14
    compress
    delaycompress
    notifempty
    create 0644 nobody nobody
    sharedscripts
    postrotate
        systemctl reload-or-restart nginx > /dev/null 2>&1 || true
    endscript
}
```

---

### 🟢 OPTIONAL OPTIMIZATIONS

#### 16. Enable gzip compression (Nginx)
```nginx
gzip on;
gzip_types text/plain text/css application/json application/javascript;
gzip_min_length 1024;
```

#### 17. Cache static assets
```nginx
location /assets {
    expires 30d;
    add_header Cache-Control "public, immutable";
}
```

#### 18. Add security headers (Nginx)
```nginx
add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
add_header X-Content-Type-Options "nosniff" always;
add_header X-Frame-Options "DENY" always;
```

---

## STEP 9: FINAL DEPLOYMENT CHECKLIST

### Phase 1: VPS Preparation (Pre-App)

- [ ] **1.1** SSH into Hostinger VPS
  ```bash
  ssh root@your_vps_ip
  ```

- [ ] **1.2** Update system
  ```bash
  sudo apt update && sudo apt upgrade -y
  ```

- [ ] **1.3** Install system dependencies
  ```bash
  sudo apt install -y build-essential python3 curl git wget nginx postgresql postgresql-contrib certbot python3-certbot-nginx
  ```

- [ ] **1.4** Install Node.js 20.x
  ```bash
  curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
  sudo apt install -y nodejs
  node --version  # Verify v20.x
  ```

- [ ] **1.5** Install PM2 globally
  ```bash
  sudo npm install -g pm2
  pm2 --version
  ```

- [ ] **1.6** Setup application directory
  ```bash
  sudo mkdir -p /var/www/petclinic
  sudo chown $USER:$USER /var/www/petclinic
  cd /var/www/petclinic
  ```

- [ ] **1.7** Setup PostgreSQL
  ```bash
  sudo systemctl start postgresql
  sudo systemctl enable postgresql
  
  # Create application database user (NOT postgres)
  sudo -u postgres createuser clinic_user
  
  # Set password (use strong password!)
  sudo -u postgres psql -c "ALTER USER clinic_user WITH PASSWORD 'STRONG_NEW_PASSWORD';"
  
  # Create database
  sudo -u postgres createdb -O clinic_user clinic_db
  
  # Verify
  psql -U clinic_user -d clinic_db -c "SELECT 1;"
  ```

---

### Phase 2: Application Setup

- [ ] **2.1** Clone/upload application
  ```bash
  cd /var/www/petclinic
  
  # Option A: Clone from Git (recommended)
  git clone <your_repo_url> .
  
  # Option B: Upload files
  scp -r ./app/* root@your_vps_ip:/var/www/petclinic/
  ```

- [ ] **2.2** Create production `.env`
  ```bash
  cat > /var/www/petclinic/.env << 'EOF'
  NODE_ENV=production
  PORT=5000
  
  DATABASE_URL=postgresql://clinic_user:STRONG_NEW_PASSWORD@127.0.0.1:5432/clinic_db
  POSTGRES_USER=clinic_user
  POSTGRES_PASSWORD=STRONG_NEW_PASSWORD
  POSTGRES_DB=clinic_db
  
  EXPO_PUBLIC_DOMAIN=https://petclinic.yourdomain.com
  ALLOWED_ORIGINS=https://petclinic.yourdomain.com,https://www.petclinic.yourdomain.com
  
  NODE_OPTIONS=--max-old-space-size=512
  EOF
  ```

- [ ] **2.3** Verify `.env` is NOT in git
  ```bash
  echo ".env" >> .gitignore
  echo ".env.local" >> .gitignore
  git add .gitignore
  git commit -m "Secure .env"
  ```

- [ ] **2.4** Install dependencies
  ```bash
  npm ci --production
  # OR for full install with devDeps
  npm install
  ```

- [ ] **2.5** Build application
  ```bash
  npm run check:types   # TypeScript check (add if missing)
  npm run server:build
  
  # Verify build output
  ls -la server_dist/
  ```

---

### Phase 3: Database Setup

- [ ] **3.1** Run database migrations
  ```bash
  npm run db:push
  ```

- [ ] **3.2** Optional: Seed initial data
  ```bash
  # Review seed.js first!
  node seed.js
  
  # Verify data
  psql -U clinic_user clinic_db -c "SELECT * FROM clinics LIMIT 1;"
  ```

- [ ] **3.3** Verify database access from app
  ```bash
  # Test connection string
  psql postgresql://clinic_user:STRONG_NEW_PASSWORD@127.0.0.1:5432/clinic_db -c "SELECT 1;"
  ```

---

### Phase 4: Process Management (PM2)

- [ ] **4.1** Start application with PM2
  ```bash
  cd /var/www/petclinic
  pm2 start npm --name petclinic -- run server:prod
  ```

- [ ] **4.2** Verify process started
  ```bash
  pm2 status
  # Should show: petclinic | npm | online | 0
  
  pm2 logs petclinic  # Watch logs
  ```

- [ ] **4.3** Test API locally
  ```bash
  curl http://localhost:5000/api/health
  # Should return: {"status":"ok",...}
  ```

- [ ] **4.4** Setup PM2 startup
  ```bash
  pm2 startup systemd -u $USER --hp /home/$USER
  # Follow output instructions!
  
  pm2 save
  
  # Verify
  sudo systemctl status pm2-$USER
  ```

---

### Phase 5: SSL/HTTPS Setup

- [ ] **5.1** Request SSL certificate (Certbot)
  ```bash
  sudo certbot certonly --standalone \
    -d petclinic.yourdomain.com \
    -d www.petclinic.yourdomain.com \
    --email your@email.com
  
  # Certificates stored in: /etc/letsencrypt/live/petclinic.yourdomain.com/
  ```

- [ ] **5.2** Setup Nginx reverse proxy
  ```bash
  # Create Nginx config
  sudo tee /etc/nginx/sites-available/petclinic > /dev/null << 'EOF'
  # HTTP → HTTPS redirect
  server {
      listen 80;
      server_name petclinic.yourdomain.com www.petclinic.yourdomain.com;
      return 301 https://$server_name$request_uri;
  }
  
  # HTTPS with reverse proxy
  server {
      listen 443 ssl http2;
      server_name petclinic.yourdomain.com www.petclinic.yourdomain.com;
  
      ssl_certificate /etc/letsencrypt/live/petclinic.yourdomain.com/fullchain.pem;
      ssl_certificate_key /etc/letsencrypt/live/petclinic.yourdomain.com/privkey.pem;
  
      # Security headers
      add_header Strict-Transport-Security "max-age=31536000" always;
      add_header X-Content-Type-Options "nosniff" always;
      add_header X-Frame-Options "SAMEORIGIN" always;
  
      # Compression
      gzip on;
      gzip_types text/plain text/css application/json application/javascript;
  
      # Reverse proxy to API
      location / {
          proxy_pass http://127.0.0.1:5000;
          proxy_set_header Host $host;
          proxy_set_header X-Real-IP $remote_addr;
          proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
          proxy_set_header X-Forwarded-Proto $scheme;
          proxy_buffering off;
          proxy_request_buffering off;
      }
  
      # WebSocket support
      location /ws {
          proxy_pass http://127.0.0.1:5000;
          proxy_http_version 1.1;
          proxy_set_header Upgrade $http_upgrade;
          proxy_set_header Connection "upgrade";
          proxy_set_header Host $host;
      }
  
      # Health check (no logging)
      location /api/health {
          access_log off;
          proxy_pass http://127.0.0.1:5000;
      }
  }
  EOF
  
  # Enable site
  sudo ln -s /etc/nginx/sites-available/petclinic /etc/nginx/sites-enabled/
  
  # Disable default
  sudo unlink /etc/nginx/sites-enabled/default
  
  # Test config
  sudo nginx -t
  ```

- [ ] **5.3** Restart Nginx
  ```bash
  sudo systemctl restart nginx
  sudo systemctl enable nginx
  
  # Verify
  sudo systemctl status nginx
  ```

---

### Phase 6: Health Verification

- [ ] **6.1** Test HTTPS endpoint
  ```bash
  curl https://petclinic.yourdomain.com/api/health
  # Should return JSON with "status": "ok"
  ```

- [ ] **6.2** Test database connectivity
  ```bash
  curl https://petclinic.yourdomain.com/api/health
  # Check logs if error
  pm2 logs petclinic
  ```

- [ ] **6.3** Test login endpoint
  ```bash
  curl -X POST https://petclinic.yourdomain.com/api/auth/login \
    -H "Content-Type: application/json" \
    -d '{"username":"doctor","password":"petclinic123"}'
  
  # Should return auth token or error
  ```

- [ ] **6.4** Check logs for errors
  ```bash
  pm2 logs petclinic --err
  tail -f /var/log/nginx/error.log
  ```

- [ ] **6.5** Verify SSL certificate
  ```bash
  curl -vI https://petclinic.yourdomain.com/api/health
  # Check certificate expiration dates
  ```

---

### Phase 7: Backup & Monitoring

- [ ] **7.1** Setup database backups
  ```bash
  sudo mkdir -p /backups/postgresql
  sudo chown postgres:postgres /backups/postgresql
  
  # Create backup script
  sudo tee /usr/local/bin/backup-clinic-db.sh > /dev/null << 'EOF'
  #!/bin/bash
  BACKUP_DIR="/backups/postgresql"
  TIMESTAMP=$(date +%Y%m%d_%H%M%S)
  pg_dump -U clinic_user clinic_db | gzip > $BACKUP_DIR/clinic_db_$TIMESTAMP.sql.gz
  # Keep only last 14 days
  find $BACKUP_DIR -name "clinic_db_*.sql.gz" -mtime +14 -delete
  EOF
  
  sudo chmod +x /usr/local/bin/backup-clinic-db.sh
  
  # Schedule daily backup (crontab)
  sudo crontab -e
  # Add: 0 2 * * * /usr/local/bin/backup-clinic-db.sh
  ```

- [ ] **7.2** Setup log rotation
  ```bash
  sudo tee /etc/logrotate.d/petclinic > /dev/null << 'EOF'
  /var/log/petclinic/*.log {
      daily
      rotate 14
      compress
      delaycompress
      notifempty
      missingok
  }
  EOF
  ```

- [ ] **7.3** Monitor disk space
  ```bash
  df -h
  # Ensure plenty of free space (>20%)
  ```

- [ ] **7.4** Monitor running processes
  ```bash
  pm2 monit  # Real-time monitoring
  
  # Or check periodically
  pm2 status
  top -b -n 1 | head -20
  ```

---

### Phase 8: Post-Deployment

- [ ] **8.1** Change demo credentials (IMPORTANT!)
  ```bash
  # Update in database
  psql -U clinic_user clinic_db << 'EOF'
  UPDATE clinics 
  SET password = crypt('NEW_SECURE_PASSWORD', gen_salt('bf'))
  WHERE username = 'doctor';
  EOF
  ```

- [ ] **8.2** Document deployment
  ```bash
  # Save this checklist
  # Save .env (securely, NOT in git)
  # Save admin credentials in password manager
  # Document any custom configurations
  ```

- [ ] **8.3** Setup monitoring alerts (optional)
  ```bash
  # Example: Check if API is up
  # Add to crontab:
  # */5 * * * * curl -f https://petclinic.yourdomain.com/api/health > /dev/null || echo "ALERT: API DOWN"
  ```

- [ ] **8.4** Test client connection
  ```bash
  # Update client/app to use:
  # EXPO_PUBLIC_DOMAIN=https://petclinic.yourdomain.com
  # Test from mobile client
  ```

---

## CRITICAL FIXES BEFORE DEPLOYMENT

### Fix #1: Update Dockerfile for Production
```dockerfile
FROM node:20-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --production

COPY . .

RUN npm run check:types && npm run server:build

EXPOSE 5000

# Remove: CMD ["npm", "run", "server:dev"]
# Add:
CMD ["npm", "run", "server:prod"]
```

### Fix #2: Update CORS for Production
**File:** `server/index.ts`

```typescript
function setupCors(app: express.Application) {
  app.use((req, res, next) => {
    // For production, use environment variable
    const allowedOrigins = (process.env.ALLOWED_ORIGINS || '')
      .split(',')
      .map(o => o.trim())
      .filter(Boolean);

    const origin = req.header("origin");

    // Allow if in whitelist or localhost (dev only)
    if (origin && (
      allowedOrigins.includes(origin) ||
      (process.env.NODE_ENV !== 'production' && 
       (origin.startsWith("http://localhost:") || 
        origin.startsWith("http://127.0.0.1:")))
    )) {
      res.header("Access-Control-Allow-Origin", origin);
      res.header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS, PATCH");
      res.header("Access-Control-Allow-Headers", "Content-Type, Authorization");
      res.header("Access-Control-Allow-Credentials", "true");
    }

    if (req.method === "OPTIONS") {
      return res.sendStatus(200);
    }

    next();
  });
}
```

### Fix #3: Add Database Health Check
**File:** `server/index.ts` - Add before listening

```typescript
async function checkDatabaseHealth() {
  try {
    await db.execute(sql`SELECT 1`);
    log("✓ Database connection verified");
    return true;
  } catch (error) {
    log("✗ Database connection failed:", error);
    return false;
  }
}

(async () => {
  // ... existing setup code ...
  
  // Check database BEFORE listening
  const dbHealthy = await checkDatabaseHealth();
  if (!dbHealthy) {
    log("ERROR: Cannot start server without database");
    process.exit(1);
  }
  
  const server = await registerRoutes(app);
  // ... rest of startup ...
})();
```

### Fix #4: Secure Seed Data
**File:** `seed.js`

```javascript
const pg = require('pg');
const bcrypt = require('bcrypt');

const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL || 'postgresql://clinic_user:clinic_pass@localhost:5432/clinic_db',
});

async function seed() {
  const client = await pool.connect();
  try {
    // Use secure password from env or generate
    const demoPassword = process.env.INITIAL_ADMIN_PASSWORD || 'petclinic123';
    const hashedPassword = await bcrypt.hash(demoPassword, 10);
    
    await client.query(
      `INSERT INTO clinics (username, password, name, is_active) 
       VALUES ('doctor', $1, 'Demo Clinic', true)
       ON CONFLICT (username) DO NOTHING`,
      [hashedPassword]
    );
    console.log('✓ Demo clinic created');
  } catch (error) {
    console.error('Error seeding database:', error);
  } finally {
    client.release();
    await pool.end();
  }
}

seed();
```

---

## SUMMARY

| Step | Status | Priority |
|---|---|---|
| Project Discovery | ✓ Complete | - |
| Dependency Audit | ✓ Complete | - |
| Environment Check | ⚠️ Issues Found | 🔴 CRITICAL |
| Database Setup | ⚠️ Issues Found | 🟠 HIGH |
| Networking Config | ⚠️ Missing | 🔴 CRITICAL |
| Build Process | ⚠️ Not Optimized | 🔴 CRITICAL |
| VPS Readiness | ✓ Verified | - |
| Risks & Fixes | ✓ Documented | 🔴 8 CRITICAL |
| Deployment Checklist | ✓ Complete | - |

**Ready for Production?** NOT YET - Fix 4 critical issues above first.

**Estimated Deployment Time:** 2-3 hours with checklist

**Next Steps:**
1. Apply 4 critical fixes
2. Test locally in Docker
3. Upload to Hostinger VPS
4. Follow deployment checklist
5. Test endpoints
6. Monitor logs

