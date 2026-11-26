# Super Admin System - Quick Start Guide

## ⚡ 30-Second Start

```powershell
# 1. Ensure Docker is running
docker ps

# 2. Build backend (from workspace root)
npm run server:build

# 3. Start backend server
$env:NODE_ENV='development'
node server_dist/index.js

# Server will start on: http://localhost:5000
```

---

## 🔑 Default Admin Credentials

```
Username:  superadmin
Password:  YourSecurePassword123!
```

⚠️ **Change these credentials in production!**

---

## 📋 Quick API Test Commands

### 1. Login (Get Token)
```powershell
$response = Invoke-RestMethod -Uri 'http://localhost:5000/api/admin/auth/login' `
  -Method Post `
  -ContentType 'application/json' `
  -Body '{"username":"superadmin","password":"YourSecurePassword123!"}'

$token = $response.token
Write-Host "Token: $token"
```

### 2. Get Dashboard Metrics
```powershell
$token = 'YOUR_TOKEN_HERE'
Invoke-RestMethod -Uri 'http://localhost:5000/api/admin/dashboard' `
  -Method Get `
  -Headers @{'Authorization'="Bearer $token"} | ConvertTo-Json
```

### 3. Get All Clinics
```powershell
Invoke-RestMethod -Uri 'http://localhost:5000/api/admin/clinics' `
  -Method Get `
  -Headers @{'Authorization'="Bearer $token"} | ConvertTo-Json
```

### 4. Get Activity Summary
```powershell
Invoke-RestMethod -Uri 'http://localhost:5000/api/admin/activity/summary' `
  -Method Get `
  -Headers @{'Authorization'="Bearer $token"} | ConvertTo-Json
```

### 5. Get Activity Logs
```powershell
Invoke-RestMethod -Uri 'http://localhost:5000/api/admin/activity/logs' `
  -Method Get `
  -Headers @{'Authorization'="Bearer $token"} | ConvertTo-Json
```

---

## 📱 Frontend Testing with Expo

```powershell
# Start Expo development server
npm start

# This will show options:
# - Press 'i' for iOS simulator
# - Press 'a' for Android emulator
# - Press 'w' for web browser
```

Then tap the "Admin Dashboard" button in the login screen to access the admin UI.

---

## 🗄️ Database Management

### Check Docker Container Status
```powershell
docker ps
```

Expected output:
```
clinic-companion-app       5000→5000/tcp, 8081→8081/tcp
clinic-companion-postgres  5432→5432/tcp
```

### Connect to Database Directly
```powershell
docker exec -it clinic-companion-postgres psql -U AdminPetOps -d PetOps
```

Then run SQL commands:
```sql
SELECT COUNT(*) FROM public.clinics;
SELECT * FROM admin.activitylogs LIMIT 10;
SELECT * FROM admin.adminsessions;
```

---

## 🔧 Database Schema Maintenance

### Add Missing Columns (if needed)
```powershell
docker exec clinic-companion-postgres psql -U AdminPetOps -d PetOps -c "
  ALTER TABLE public.clinics 
  ADD COLUMN IF NOT EXISTS last_login_at timestamp NULL;
"
```

### Reset Database
```powershell
docker exec clinic-companion-postgres psql -U AdminPetOps -d PetOps -c "
  DELETE FROM admin.activitylogs;
  DELETE FROM admin.adminsessions;
  DELETE FROM admin.dailyreports;
" 
```

---

## 📊 Admin Endpoint Reference

| Endpoint | Method | Auth | Purpose |
|----------|--------|------|---------|
| /api/admin/auth/login | POST | ❌ | Get JWT token |
| /api/admin/dashboard | GET | ✅ | Platform metrics |
| /api/admin/clinics | GET | ✅ | List all clinics |
| /api/admin/activity/summary | GET | ✅ | Last 7 days activity |
| /api/admin/activity/logs | GET | ✅ | Full activity log |

### Query Parameters

**Activity Logs**:
- `limit`: Number of records (default: 50)
- `offset`: Pagination offset (default: 0)
- `action`: Filter by action (create, update, delete, login)
- `clinicId`: Filter by clinic

Example:
```
GET /api/admin/activity/logs?action=create&limit=10&clinicId=clinic-001
```

---

## ✅ Health Check

```powershell
Invoke-RestMethod -Uri 'http://localhost:5000/api/health' -Method Get
```

Expected response:
```json
{
  "status": "ok",
  "timestamp": "2026-03-06T21...",
  "database": "connected"
}
```

---

## 🐛 Troubleshooting

### Backend won't start
**Check 1**: Docker is running?
```powershell
docker ps
```

**Check 2**: Port 5000 is free?
```powershell
Get-NetTCPConnection -LocalPort 5000 -ErrorAction SilentlyContinue
# If found, kill it:
Get-Process node | Stop-Process -Force
```

**Check 3**: Environment variables set?
```powershell
$env:NODE_ENV='development'
$env:DATABASE_URL='postgresql://AdminPetOps:..@localhost:5432/PetOps'
```

### Dashboard returns "Internal server error"
Check server logs for column errors:
```powershell
# Run this SQL to add missing columns:
docker exec clinic-companion-postgres psql -U AdminPetOps -d PetOps -c "
  ALTER TABLE public.clinics 
  ADD COLUMN IF NOT EXISTS last_login_at timestamp NULL;
"
```

### Authentication fails
1. Verify credentials are correct (superadmin/YourSecurePassword123!)
2. Check server is running: `curl http://localhost:5000/api/health`
3. Try fresh login to get new token

### Cannot connect to PostgreSQL
1. Verify Docker containers running: `docker ps`
2. Test connection: `Test-NetConnection -ComputerName localhost -Port 5432`
3. If failed, restart Docker: `docker-compose restart postgres`

---

## 📝 Log Files

Backend logs appear in terminal where `node server_dist/index.js` is running.

Look for errors like:
- `[TENANT-MIDDLEWARE]` - Request middleware logs
- `Dashboard error:` - Dashboard endpoint errors
- `Error: connect ECONNREFUSED` - Database connection issues

---

## 🚀 Production Deployment

Before deploying to production:

1. **Change default credentials**:
   ```sql
   UPDATE admin.superadminaccounts 
   SET password = 'NEW_SECURE_PASSWORD' 
   WHERE username = 'superadmin';
   ```

2. **Upgrade password hashing** (currently plaintext in demo):
   - Update adminAuth.ts to use bcrypt
   - Rebuild: `npm run server:build`

3. **Enable HTTPS**:
   - Generate SSL certificates
   - Update server to use createSecureServer

4. **Add rate limiting**:
   ```typescript
   const rateLimit = require('express-rate-limit');
   const loginLimiter = rateLimit({
     windowMs: 15 * 60 * 1000, // 15 minutes
     max: 5 // 5 attempts per window
   });
   app.post('/api/admin/auth/login', loginLimiter, ...);
   ```

5. **Configure environment secrets**:
   - Move to .env.production
   - Use secrets manager for sensitive data
   - Never commit secrets to repository

---

## 📞 Support

For issues or questions:
1. Check SUPER_ADMIN_SYSTEM_TEST_REPORT.md for detailed test results
2. Review server logs for error messages
3. Verify Docker containers are running
4. Check database connectivity

---

Last Updated: March 6, 2026
