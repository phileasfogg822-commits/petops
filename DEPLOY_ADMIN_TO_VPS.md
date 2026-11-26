# Safe Admin Database Deployment to VPS

## 🎯 Goal
Deploy admin database functionality to VPS at `petops.net/admin` **without touching any existing clinic data**.

---

## ⚠️ CRITICAL: Data Safety First

### Pre-Deployment Checklist
- [ ] **Full database backup created**
- [ ] **Application backup created**
- [ ] **Tested locally first**
- [ ] **Maintenance window scheduled**
- [ ] **Rollback plan ready**

---

## 📦 Files to Upload

### 1. Backend Files (Server)

**Core Admin Files:**
```
server/
├── adminDb.ts                    # NEW - Admin database connection
├── routes.ts                     # MODIFIED - Admin routes added
└── index.ts                      # MODIFIED - Admin middleware
```

**Database Schema:**
```
shared/
└── schema.ts                     # MODIFIED - Admin tables added
```

**Build Output:**
```
server_dist/
└── index.js                      # Built bundle with all changes
```

### 2. Frontend Files (Client)

**Admin Screens:**
```
client/screens/admin/
├── AdminLoginScreen.tsx          # NEW - Admin login
├── AdminDashboardScreen.tsx      # NEW - Dashboard
├── AdminClinicsScreen.tsx        # NEW - Clinics management
├── AdminPatientsScreen.tsx       # NEW - Patients viewer
├── AdminActivityLogsScreen.tsx   # NEW - Activity logs
└── index.ts                      # NEW - Exports
```

**Components:**
```
client/components/
└── AdminNavBar.tsx               # NEW - Admin navigation
```

**Navigation:**
```
client/navigation/
└── AdminStackNavigator.tsx       # NEW - Admin navigation stack
```

**App Entry:**
```
client/App.tsx                    # MODIFIED - URL-based admin routing
```

### 3. Database Migration Files

**Admin Schema Setup:**
```
sql/
└── create-admindb.sql            # NEW - Admin database schema
```

### 4. Environment Configuration

**Required .env addition:**
```
ADMIN_DATABASE_URL=postgresql://user:pass@localhost:5432/admindb
```

---

## 🔒 Safe Deployment Process

### Phase 1: Backup Everything (15 mins)

#### Step 1.1: Backup All Databases
```bash
# SSH into VPS
ssh user@petops.net

# Backup main PetOps database
pg_dump -h localhost -U your_db_user -d PetOps > ~/backups/petops_$(date +%Y%m%d_%H%M%S).sql

# Backup each clinic database
pg_dump -h localhost -U your_db_user -d clinic_db_clinic_001 > ~/backups/clinic001_$(date +%Y%m%d_%H%M%S).sql
pg_dump -h localhost -U your_db_user -d clinic_db_clinic_002 > ~/backups/clinic002_$(date +%Y%m%d_%H%M%S).sql
pg_dump -h localhost -U your_db_user -d clinic_db_clinic_003 > ~/backups/clinic003_$(date +%Y%m%d_%H%M%S).sql
# ... repeat for all clinics
```

#### Step 1.2: Backup Application
```bash
# Backup current application
cd /var/www/petops  # or your app directory
tar -czf ~/backups/petops_app_$(date +%Y%m%d_%H%M%S).tar.gz .
```

#### Step 1.3: Verify Backups
```bash
# Check backup files exist
ls -lh ~/backups/

# Verify backup size (should be reasonable)
du -sh ~/backups/*
```

---

### Phase 2: Create Admin Database (10 mins)

#### Step 2.1: Create admindb Database
```bash
# Connect to PostgreSQL
sudo -u postgres psql

# Create admin database
CREATE DATABASE admindb;

# Grant permissions to your application user
GRANT ALL PRIVILEGES ON DATABASE admindb TO your_db_user;

# Exit psql
\q
```

#### Step 2.2: Create Admin Database Schema

Create file: `/tmp/create-admindb.sql`
```sql
-- Admin Database Schema
-- This creates ONLY the admin tables, does NOT touch clinic databases

-- Connect to admindb
\c admindb

-- Create activity_logs table
CREATE TABLE IF NOT EXISTS activity_logs (
  id SERIAL PRIMARY KEY,
  clinic_id VARCHAR(50) NOT NULL,
  action VARCHAR(50) NOT NULL,
  performed_by VARCHAR(100) NOT NULL,
  entity_type VARCHAR(50),
  entity_id VARCHAR(100),
  description TEXT,
  metadata JSONB,
  ip_address VARCHAR(45),
  user_agent TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for performance
CREATE INDEX idx_activity_logs_clinic_id ON activity_logs(clinic_id);
CREATE INDEX idx_activity_logs_created_at ON activity_logs(created_at);
CREATE INDEX idx_activity_logs_action ON activity_logs(action);
CREATE INDEX idx_activity_logs_entity ON activity_logs(entity_type, entity_id);

-- Create admin_sessions table
CREATE TABLE IF NOT EXISTS admin_sessions (
  id SERIAL PRIMARY KEY,
  username VARCHAR(100) NOT NULL,
  token VARCHAR(255) NOT NULL UNIQUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  expires_at TIMESTAMP NOT NULL,
  last_activity TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_admin_sessions_token ON admin_sessions(token);
CREATE INDEX idx_admin_sessions_expires ON admin_sessions(expires_at);

-- Grant permissions
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO your_db_user;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO your_db_user;
```

#### Step 2.3: Run Admin Schema
```bash
# Apply admin schema
psql -h localhost -U your_db_user -d admindb -f /tmp/create-admindb.sql
```

#### Step 2.4: Create Super Admin User

Create file: `/tmp/create-superadmin.sql`
```sql
-- Connect to PetOps main database (NOT admindb)
\c PetOps

-- Create super admin in clinics table if not exists
INSERT INTO clinics (id, name, username, password, "isActive", "createdAt")
VALUES (
  'super-admin',
  'Super Administrator',
  'superadmin',
  '$2b$10$YOUR_HASHED_PASSWORD_HERE',  -- See note below
  true,
  CURRENT_TIMESTAMP
)
ON CONFLICT (id) DO NOTHING;
```

**Generate password hash:**
```bash
# On your local machine or VPS with Node.js
node -e "const bcrypt = require('bcrypt'); bcrypt.hash('YourSecurePassword123!', 10, (err, hash) => console.log(hash));"
```

Then replace `$2b$10$YOUR_HASHED_PASSWORD_HERE` with the generated hash.

```bash
# Apply super admin creation
psql -h localhost -U your_db_user -d PetOps -f /tmp/create-superadmin.sql
```

---

### Phase 3: Deploy Backend (20 mins)

#### Step 3.1: Upload Backend Files

**From your local machine:**
```bash
# Build the backend first
cd C:\Users\Grafixers\Downloads\Compressed\Clinic-Companion
npm run server:build

# Upload backend files
scp -r server/ user@petops.net:/var/www/petops/
scp -r shared/ user@petops.net:/var/www/petops/
scp server_dist/index.js user@petops.net:/var/www/petops/server_dist/
```

#### Step 3.2: Update Environment Variables

**On VPS:**
```bash
ssh user@petops.net
cd /var/www/petops

# Backup current .env
cp .env .env.backup

# Add admin database URL
echo "ADMIN_DATABASE_URL=postgresql://your_db_user:your_password@localhost:5432/admindb" >> .env
```

**Verify .env file:**
```bash
cat .env
# Should see:
# DATABASE_URL=postgresql://...        (existing - untouched)
# ADMIN_DATABASE_URL=postgresql://... (new)
```

#### Step 3.3: Restart Backend Service

**If using PM2:**
```bash
pm2 restart petops
pm2 logs petops  # Check for errors
```

**If using systemd:**
```bash
sudo systemctl restart petops
sudo systemctl status petops
```

**Test backend is running:**
```bash
curl http://localhost:5000/health  # or your health endpoint
```

---

### Phase 4: Deploy Frontend (15 mins)

#### Step 4.1: Build Frontend

**On local machine:**
```bash
cd C:\Users\Grafixers\Downloads\Compressed\Clinic-Companion

# Build production frontend
npm run expo:static:build
```

#### Step 4.2: Upload Frontend Files

```bash
# Upload admin screens
scp -r client/screens/admin/ user@petops.net:/var/www/petops/client/screens/

# Upload admin components
scp client/components/AdminNavBar.tsx user@petops.net:/var/www/petops/client/components/

# Upload admin navigation
scp client/navigation/AdminStackNavigator.tsx user@petops.net:/var/www/petops/client/navigation/

# Upload modified App.tsx
scp client/App.tsx user@petops.net:/var/www/petops/client/

# Upload modified LoginScreen.tsx
scp client/screens/LoginScreen.tsx user@petops.net:/var/www/petops/client/screens/

# Upload built dist folder (if using static build)
scp -r dist/ user@petops.net:/var/www/petops/dist/
```

#### Step 4.3: Update Nginx Configuration

**Add admin route to Nginx config:**
```bash
ssh user@petops.net
sudo nano /etc/nginx/sites-available/petops.net
```

**Add this inside the server block:**
```nginx
# Admin panel routing
location /admin {
    try_files $uri $uri/ /index.html;
}

location /api/admin {
    proxy_pass http://localhost:5000;
    proxy_http_version 1.1;
    proxy_set_header Upgrade $http_upgrade;
    proxy_set_header Connection 'upgrade';
    proxy_set_header Host $host;
    proxy_cache_bypass $http_upgrade;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
}
```

**Test and reload Nginx:**
```bash
sudo nginx -t
sudo systemctl reload nginx
```

---

### Phase 5: Testing (15 mins)

#### Test 5.1: Verify Clinic Functionality (CRITICAL)
```bash
# Test clinic login - should work normally
curl -X POST http://petops.net/api/login \
  -H "Content-Type: application/json" \
  -d '{"username":"clinic001","password":"their_password"}'

# Should return success with token
```

**Manual Test:**
1. Visit `https://petops.net`
2. Login with clinic credentials
3. Verify all clinic features work
4. **CRITICAL**: Ensure patient data loads correctly

#### Test 5.2: Verify Admin Access
```bash
# Test admin login
curl -X POST http://petops.net/api/admin/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"superadmin","password":"YourSecurePassword123!"}'

# Should return admin token
```

**Manual Test:**
1. Visit `https://petops.net/admin`
2. Should see admin login screen
3. Login with super admin credentials
4. Verify dashboard loads
5. Check clinics tab shows all clinics
6. Verify activity tracking works

#### Test 5.3: Database Isolation Check
```bash
# Verify admin queries don't affect clinic databases
psql -h localhost -U your_db_user -d admindb -c "SELECT COUNT(*) FROM activity_logs;"

# Verify clinic databases unchanged
psql -h localhost -U your_db_user -d clinic_db_clinic_001 -c "SELECT COUNT(*) FROM patients;"
```

---

## 🚨 Rollback Plan (If Issues Occur)

### If Admin Doesn't Work (Safe)
```bash
# Just remove admin frontend files - clinics unaffected
ssh user@petops.net
cd /var/www/petops
git checkout client/App.tsx client/screens/LoginScreen.tsx
rm -rf client/screens/admin client/navigation/AdminStackNavigator.tsx
pm2 restart petops
```

### If Backend Has Issues
```bash
# Restore backend
cd /var/www/petops
git checkout server/routes.ts server/index.ts
rm server/adminDb.ts
npm run server:build
pm2 restart petops
```

### If Database Issues
```bash
# Drop admindb (safe - isolated from clinics)
sudo -u postgres psql -c "DROP DATABASE admindb;"

# Restore from backup
psql -h localhost -U your_db_user -d PetOps < ~/backups/petops_TIMESTAMP.sql
```

---

## 📋 Post-Deployment Checklist

- [ ] Admin panel accessible at `petops.net/admin`
- [ ] Super admin can login
- [ ] Dashboard shows correct clinic count
- [ ] Clinics tab displays all clinics with metrics
- [ ] Patients tab works correctly
- [ ] Activity logs recording
- [ ] **CRITICAL**: All clinic logins work normally
- [ ] **CRITICAL**: Clinic patient data loads correctly
- [ ] **CRITICAL**: No errors in backend logs
- [ ] **CRITICAL**: No errors in browser console

---

## 🔍 Monitoring After Deployment

### Check Backend Logs
```bash
# PM2 logs
pm2 logs petops --lines 100

# Look for errors related to admin routes
pm2 logs petops | grep -i admin
pm2 logs petops | grep -i error
```

### Check Database Connections
```bash
# Monitor active connections
psql -h localhost -U your_db_user -d postgres -c "
SELECT datname, count(*) 
FROM pg_stat_activity 
GROUP BY datname;"

# Should see connections to PetOps, admindb, and clinic databases
```

### Monitor Response Times
```bash
# Test admin API response
time curl -X POST http://petops.net/api/admin/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"superadmin","password":"YourSecurePassword123!"}'
```

---

## 📁 Complete File Upload Checklist

### Backend Files to Upload:
- [ ] `server/adminDb.ts` (new)
- [ ] `server/routes.ts` (modified)
- [ ] `server/index.ts` (modified)
- [ ] `shared/schema.ts` (modified)
- [ ] `server_dist/index.js` (built bundle)

### Frontend Files to Upload:
- [ ] `client/App.tsx` (modified)
- [ ] `client/screens/LoginScreen.tsx` (modified)
- [ ] `client/screens/admin/AdminLoginScreen.tsx` (new)
- [ ] `client/screens/admin/AdminDashboardScreen.tsx` (new)
- [ ] `client/screens/admin/AdminClinicsScreen.tsx` (new)
- [ ] `client/screens/admin/AdminPatientsScreen.tsx` (new)
- [ ] `client/screens/admin/AdminActivityLogsScreen.tsx` (new)
- [ ] `client/screens/admin/index.ts` (new)
- [ ] `client/components/AdminNavBar.tsx` (new)
- [ ] `client/navigation/AdminStackNavigator.tsx` (new)
- [ ] `dist/` folder (built static files)

### Configuration Files:
- [ ] `.env` (add ADMIN_DATABASE_URL)
- [ ] `/etc/nginx/sites-available/petops.net` (add admin routes)

### SQL Scripts to Run:
- [ ] `create-admindb.sql` (create admin database schema)
- [ ] `create-superadmin.sql` (create super admin user)

---

## ⚡ Quick Deployment Commands

**One-line backup:**
```bash
ssh user@petops.net "pg_dump -U your_db_user PetOps > ~/backups/petops_$(date +%Y%m%d_%H%M%S).sql && tar -czf ~/backups/app_$(date +%Y%m%d_%H%M%S).tar.gz -C /var/www/petops ."
```

**One-line upload (after building locally):**
```bash
cd C:\Users\Grafixers\Downloads\Compressed\Clinic-Companion && scp -r server/ shared/ server_dist/ client/ user@petops.net:/var/www/petops/
```

**One-line deploy:**
```bash
ssh user@petops.net "cd /var/www/petops && pm2 restart petops && sudo nginx -t && sudo systemctl reload nginx"
```

---

## 🆘 Support & Troubleshooting

### Issue: Admin login returns 404
**Solution:**
```bash
# Check backend logs
pm2 logs petops | grep "/api/admin/auth/login"

# Verify route is registered
curl http://localhost:5000/api/admin/clinics -H "Authorization: Bearer test"
# Should return 401, not 404
```

### Issue: "ADMIN_DATABASE_URL not set"
**Solution:**
```bash
# Verify .env file
cat /var/www/petops/.env | grep ADMIN

# If missing, add it:
echo "ADMIN_DATABASE_URL=postgresql://user:pass@localhost:5432/admindb" >> /var/www/petops/.env
pm2 restart petops
```

### Issue: Clinic login broken
**Solution (ROLLBACK IMMEDIATELY):**
```bash
# Restore from backup
cd /var/www/petops
tar -xzf ~/backups/app_TIMESTAMP.tar.gz
pm2 restart petops
```

---

## ✅ Success Indicators

You've successfully deployed when:

1. ✅ `https://petops.net` shows clinic login (no admin button)
2. ✅ `https://petops.net/admin` shows admin login
3. ✅ Admin can login and see dashboard
4. ✅ All clinics visible in admin panel
5. ✅ **Clinic functionality completely unchanged**
6. ✅ No errors in logs
7. ✅ Activity logging works
8. ✅ Patient data loads correctly in admin view

---

**Last Updated**: March 7, 2026  
**Deployment Type**: Zero-Downtime, Safe Migration  
**Risk Level**: Low (admin isolated from clinic databases)  
**Estimated Time**: 75 minutes total
