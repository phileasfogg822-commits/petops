# 📦 Files to Upload to VPS - Quick Checklist

## ✅ Essential Files Only (Minimal Upload)

### 1. Backend Files (Required)
```
✅ server/adminDb.ts                          # NEW file
✅ server/routes.ts                           # MODIFIED file
✅ server/index.ts                            # MODIFIED file (if changed)
✅ shared/schema.ts                           # MODIFIED file (if changed)
✅ server_dist/index.js                       # Built bundle (contains all changes)
```

### 2. Frontend Files (Required)
```
✅ client/App.tsx                             # MODIFIED - URL routing
✅ client/screens/LoginScreen.tsx             # MODIFIED - removed admin button
✅ client/screens/admin/                      # NEW directory - all files
   ├── AdminLoginScreen.tsx
   ├── AdminDashboardScreen.tsx
   ├── AdminClinicsScreen.tsx
   ├── AdminPatientsScreen.tsx
   ├── AdminActivityLogsScreen.tsx
   └── index.ts
✅ client/components/AdminNavBar.tsx          # NEW file
✅ client/navigation/AdminStackNavigator.tsx  # NEW file
✅ dist/                                      # NEW - built static files (if using static build)
```

### 3. SQL Scripts (Run on VPS)
```
✅ sql/create-admindb.sql                     # Create admin database schema
✅ sql/create-superadmin.sql                  # Create super admin user
```

### 4. Configuration Changes
```
✅ .env                                       # ADD: ADMIN_DATABASE_URL
✅ /etc/nginx/sites-available/petops.net      # ADD: /admin routing
```

---

## 📂 Upload Command (SCP)

### One-Line Upload (from Windows/PowerShell)
```powershell
# Build first
npm run server:build

# Upload everything essential
scp -r server/adminDb.ts server/routes.ts server_dist/index.js user@petops.net:/var/www/petops/server/
scp -r client/App.tsx client/screens/LoginScreen.tsx user@petops.net:/var/www/petops/client/
scp -r client/screens/admin user@petops.net:/var/www/petops/client/screens/
scp client/components/AdminNavBar.tsx user@petops.net:/var/www/petops/client/components/
scp client/navigation/AdminStackNavigator.tsx user@petops.net:/var/www/petops/client/navigation/
scp -r sql/ user@petops.net:/tmp/admin-setup/
```

### Or Upload via FTP/SFTP
Use FileZilla or WinSCP to upload these directories:
- `server/` → `/var/www/petops/server/`
- `client/` → `/var/www/petops/client/`
- `sql/` → `/tmp/admin-setup/`
- `server_dist/index.js` → `/var/www/petops/server_dist/index.js`

---

## 🔧 VPS Setup Commands (Run in Order)

### 1. Create Admin Database
```bash
ssh user@petops.net

# Create database
sudo -u postgres psql -c "CREATE DATABASE admindb;"
sudo -u postgres psql -c "GRANT ALL PRIVILEGES ON DATABASE admindb TO your_db_user;"

# Run schema
psql -h localhost -U your_db_user -d admindb -f /tmp/admin-setup/create-admindb.sql
```

### 2. Generate Password Hash
```bash
# Generate bcrypt hash for password
node -e "const bcrypt = require('bcrypt'); bcrypt.hash('YourSecurePassword123!', 10, (err, hash) => console.log(hash));"

# Copy the output hash
```

### 3. Create Super Admin User
```bash
# Edit the SQL file with your password hash
nano /tmp/admin-setup/create-superadmin.sql
# Replace: $2b$10$... with your generated hash

# Run the script
psql -h localhost -U your_db_user -d PetOps -f /tmp/admin-setup/create-superadmin.sql
```

### 4. Update Environment
```bash
# Add admin database URL to .env
echo "ADMIN_DATABASE_URL=postgresql://your_db_user:your_password@localhost:5432/admindb" >> /var/www/petops/.env

# Verify
cat /var/www/petops/.env | grep ADMIN
```

### 5. Update Nginx
```bash
# Edit nginx config
sudo nano /etc/nginx/sites-available/petops.net

# Add these lines inside server block:
#   location /admin {
#       try_files $uri $uri/ /index.html;
#   }
#   location /api/admin {
#       proxy_pass http://localhost:5000;
#       proxy_set_header X-Real-IP $remote_addr;
#   }

# Test and reload
sudo nginx -t
sudo systemctl reload nginx
```

### 6. Restart Application
```bash
# If using PM2
pm2 restart petops
pm2 logs petops --lines 50

# If using systemd
sudo systemctl restart petops
sudo journalctl -u petops -n 50
```

---

## ✅ Verification Tests

### Test 1: Clinic Login (Should Still Work)
```bash
curl -X POST https://petops.net/api/login \
  -H "Content-Type: application/json" \
  -d '{"username":"clinic001","password":"clinic_password"}'
```
✅ Should return: `{"success":true,"token":"...","doctor":{...}}`

### Test 2: Admin Login
```bash
curl -X POST https://petops.net/api/admin/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"superadmin","password":"YourSecurePassword123!"}'
```
✅ Should return: `{"success":true,"token":"...","username":"superadmin"}`

### Test 3: Admin Dashboard
Visit in browser:
- `https://petops.net` → Should show clinic login (no admin button)
- `https://petops.net/admin` → Should show admin login

---

## 🚨 Rollback (If Needed)

### Quick Rollback
```bash
# Restore from backup
cd /var/www/petops
tar -xzf ~/backups/app_backup.tar.gz
pm2 restart petops

# Drop admin database (safe - doesn't affect clinics)
sudo -u postgres psql -c "DROP DATABASE IF EXISTS admindb;"
```

---

## 📋 File Size Reference

Approximate sizes of files being uploaded:

| File/Directory | Size | Type |
|---------------|------|------|
| `server_dist/index.js` | ~300KB | Built bundle |
| `client/screens/admin/` | ~100KB | Admin UI screens |
| `server/adminDb.ts` | ~5KB | Admin DB logic |
| `sql/*.sql` | ~5KB | SQL scripts |
| **Total Upload** | **~500KB** | Very small, quick upload |

---

## ⏱️ Time Estimate

| Phase | Duration |
|-------|----------|
| Upload files | 2-5 minutes |
| Create database | 2 minutes |
| Run SQL scripts | 3 minutes |
| Configure .env | 1 minute |
| Update Nginx | 2 minutes |
| Restart services | 2 minutes |
| Testing | 5 minutes |
| **Total** | **15-20 minutes** |

---

## 📝 Quick Notes

**Safe**: 
- ✅ Admin database is completely isolated
- ✅ No changes to clinic databases
- ✅ Clinic functionality unchanged
- ✅ Easy rollback if needed

**What Gets Created**:
- New database: `admindb`
- New user in PetOps: `super-admin`
- New tables: `activity_logs`, `admin_sessions`
- New routes: `/admin`, `/api/admin/*`

**What Stays the Same**:
- All clinic databases (untouched)
- All clinic data (untouched)
- Clinic login process (works same way)
- All existing features (unchanged)

---

## 🔗 Access After Deployment

**Clinic Access** (unchanged):
- URL: `https://petops.net`
- Credentials: Same as before

**Admin Access** (new):
- URL: `https://petops.net/admin`
- Username: `superadmin`
- Password: (what you set in create-superadmin.sql)

---

**Last Updated**: March 7, 2026  
**Deployment Guide**: [DEPLOY_ADMIN_TO_VPS.md](DEPLOY_ADMIN_TO_VPS.md)
