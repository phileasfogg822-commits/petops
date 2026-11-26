# Super Admin System Setup Guide

## Overview
The super admin system allows a superuser to monitor all clinic activities, view platform-wide metrics, and manage clinic accounts across all tenants.

## Phase 2 Implementation Complete ✅

### What's Implemented

#### 1. **Authentication System**
- Location: `server/adminAuth.ts`
- Hardcoded super admin with environment-based credentials
- Session tokens with 24-hour expiry
- Middleware protection for admin routes

#### 2. **Admin Routes** (5 endpoints)
- Location: Added to `server/routes.ts` (lines 213-426)

##### Login
```http
POST /api/admin/auth/login
Content-Type: application/json

{
  "username": "superadmin",
  "password": "your_password_here"
}

Response:
{
  "success": true,
  "token": "uuid-token-here",
  "username": "superadmin"
}
```

##### Logout
```http
POST /api/admin/auth/logout
Authorization: Bearer <token>

Response:
{
  "success": true
}
```

##### Platform Dashboard (Aggregated Metrics)
```http
GET /api/admin/dashboard
Authorization: Bearer <token>

Response:
{
  "success": true,
  "data": {
    "totalClinics": 10,
    "activeClinics": 8,
    "totalPatients": 1250,
    "totalAppointments": 4500,
    "totalVaccinations": 2300,
    "totalDewormings": 1800,
    "totalBills": 3200,
    "totalRevenue": 125000.50,
    "timestamp": "2024-01-15T14:30:00.000Z"
  }
}
```

##### All Clinics with Metrics
```http
GET /api/admin/clinics
Authorization: Bearer <token>

Response:
{
  "success": true,
  "data": [
    {
      "id": "clinic-001",
      "name": "Main Clinic",
      "username": "clinic001",
      "isActive": true,
      "createdAt": "2024-01-01T00:00:00Z",
      "lastLoginAt": "2024-01-15T14:00:00Z",
      "totalPatients": 125,
      "totalAppointments": 450,
      "totalVaccinations": 230,
      "totalBills": 320,
      "totalRevenue": 12500.00
    }
  ]
}
```

##### Single Clinic Detail
```http
GET /api/admin/clinics/:clinicId
Authorization: Bearer <token>

Response:
{
  "success": true,
  "data": {
    "id": "clinic-001",
    "name": "Main Clinic",
    "username": "clinic001",
    "isActive": true,
    "createdAt": "2024-01-01T00:00:00Z",
    "lastLoginAt": "2024-01-15T14:00:00Z",
    "metrics": {
      "totalPatients": 125,
      "totalAppointments": 450,
      "totalVaccinations": 230,
      "totalDewormings": 180,
      "totalStaff": 15,
      "totalBills": 320,
      "totalRevenue": 12500.00
    }
  }
}
```

#### 3. **Metrics Module**
- Location: `server/adminMetrics.ts`
- Queries all clinic databases simultaneously
- Aggregates metrics across platform
- Handles database connection failures gracefully

## Environment Setup

### Required Environment Variables

Add these to your `.env` file:

```bash
# Super Admin Credentials (for initial setup)
SUPER_ADMIN_USERNAME=superadmin
SUPER_ADMIN_PASSWORD=ChangeThisPassword123!

# Optional: For production, use bcrypt hash instead of plaintext
# SUPER_ADMIN_PASSWORD_HASH=<bcrypt_hash_here>
```

### Setting Up Password Hash (Production)

1. Generate hash using Node.js:
```bash
node -e "require('bcrypt').hash('YourPassword123!', 10).then(h => console.log(h))"
```

2. Add to `.env`:
```bash
SUPER_ADMIN_PASSWORD_HASH=$2b$10$...generated_hash...
```

3. Remove plaintext password:
```bash
# Comment out or remove:
# SUPER_ADMIN_PASSWORD=ChangeThisPassword123!
```

## Testing the API

### 1. Login and Get Token

```bash
curl -X POST http://localhost:5000/api/admin/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "username": "superadmin",
    "password": "ChangeThisPassword123!"
  }'
```

**Expected Response:**
```json
{
  "success": true,
  "token": "550e8400-e29b-41d4-a716-446655440000",
  "username": "superadmin"
}
```

Save the token for next requests.

### 2. View Platform Dashboard

```bash
export TOKEN="550e8400-e29b-41d4-a716-446655440000"

curl -X GET http://localhost:5000/api/admin/dashboard \
  -H "Authorization: Bearer $TOKEN"
```

### 3. List All Clinics with Metrics

```bash
curl -X GET http://localhost:5000/api/admin/clinics \
  -H "Authorization: Bearer $TOKEN"
```

### 4. Get Single Clinic Detail

```bash
curl -X GET http://localhost:5000/api/admin/clinics/clinic-001 \
  -H "Authorization: Bearer $TOKEN"
```

### 5. Logout

```bash
curl -X POST http://localhost:5000/api/admin/auth/logout \
  -H "Authorization: Bearer $TOKEN"
```

## Database Schema

Four new tables added to **PetOps** database:

### super_admin_accounts
```sql
id: UUID PRIMARY KEY
username: VARCHAR(255) UNIQUE
email: VARCHAR(255)
password: VARCHAR(255)
name: VARCHAR(255)
role: VARCHAR(50)
isActive: BOOLEAN
lastLoginAt: TIMESTAMP
createdAt: TIMESTAMP
updatedAt: TIMESTAMP
```

### activityLogs
```sql
id: UUID PRIMARY KEY
clinicId: VARCHAR(255)
actionType: VARCHAR(100) -- 'create', 'update', 'delete', 'login', etc
actionUser: VARCHAR(255)
entityType: VARCHAR(50) -- 'patient', 'appointment', 'bill', etc
entityId: VARCHAR(255)
description: TEXT
ipAddress: VARCHAR(45)
userAgent: TEXT
timestamp: TIMESTAMP
createdAt: TIMESTAMP
```

### dailyReports
```sql
id: UUID PRIMARY KEY
reportDate: DATE
clinicId: VARCHAR(255)
metricsData: JSONB -- {totalPatients, totalAppointments, totalBills, totalRevenue, etc}
createdAt: TIMESTAMP
```

### AdminSessions
```sql
id: UUID PRIMARY KEY
adminId: VARCHAR(255)
sessionToken: VARCHAR(255) UNIQUE
ipAddress: VARCHAR(45)
userAgent: TEXT
expiresAt: TIMESTAMP
createdAt: TIMESTAMP
```

## Deployment Steps

### Local Development

1. **Add environment variables** to `.env`:
```bash
SUPER_ADMIN_USERNAME=superadmin
SUPER_ADMIN_PASSWORD=TestPassword123!
```

2. **Rebuild server**:
```bash
npm run server:build
```

3. **Restart server**:
```bash
npm run dev
```

4. **Test login**:
```bash
curl -X POST http://localhost:5000/api/admin/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"superadmin","password":"TestPassword123!"}'
```

### Docker Deployment

1. **Update .env in container or docker-compose**:
```yaml
services:
  app:
    environment:
      SUPER_ADMIN_USERNAME: superadmin
      SUPER_ADMIN_PASSWORD: SecurePassword123!
```

2. **Rebuild and restart**:
```bash
docker-compose up -d --build
```

3. **Verify in logs**:
```bash
docker logs clinic-companion-app
```

### VPS Deployment

1. **SSH into VPS**:
```bash
ssh deploy@72.61.115.120
cd /opt/apps/app1
```

2. **Update environment**:
```bash
# Edit .env file in container or use docker exec
docker exec clinic-companion-app bash -c 'echo "SUPER_ADMIN_PASSWORD=SecurePassword123!" >> /app/.env'
```

3. **Rebuild**:
```bash
docker exec clinic-companion-app npm run server:build
docker restart clinic-companion-app
```

4. **Test via HTTPS**:
```bash
curl -X POST https://petops.net/api/admin/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"superadmin","password":"SecurePassword123!"}'
```

## Remaining Work (Phase 3 & 4)

### Phase 3: Advanced Features
- [ ] Activity logging middleware (tracks create/update/delete)
- [ ] Daily aggregation scheduled job (runs at 00:00)
- [ ] Clinic password reset endpoint
- [ ] Create new clinic account endpoint
- [ ] Report export (CSV/Excel)
- [ ] Activity logs REST API

### Phase 4: Admin UI
- [ ] React admin dashboard at `/admin`
- [ ] Login page with token storage
- [ ] Dashboard view with charts
- [ ] Clinics management page
- [ ] Activity logs viewer
- [ ] Report generator

## Security Notes

⚠️ **Important for Production:**

1. **Never commit plaintext passwords** - Use `SUPER_ADMIN_PASSWORD_HASH` instead
2. **HTTPS only** - All admin requests must use HTTPS in production
3. **Token storage** - Store tokens securely in httpOnly cookies on frontend
4. **Session timeout** - Currently 24 hours; reduce for higher security
5. **Rate limiting** - Add rate limiting to `/api/admin/auth/login` endpoint
6. **IP whitelisting** - Consider whitelisting admin IPs
7. **Audit logging** - Implement comprehensive activity logging

## Troubleshooting

### "Invalid username or password"
- Verify `SUPER_ADMIN_USERNAME` and `SUPER_ADMIN_PASSWORD` in `.env`
- Ensure environment was reloaded (restart server)

### "Missing or invalid authorization header"
- Token missing from request
- Format should be: `Authorization: Bearer <token>`

### "Session expired"
- Token is older than 24 hours
- Login again to get new token

### "Clinic not found" (404)
- Clinic ID doesn't exist in PetOps.clinics table
- Verify clinic has been provisioned

## Files Modified/Created

```
✅ server/adminAuth.ts — Authentication module (NEW)
✅ server/adminMetrics.ts — Metrics aggregation (NEW)
✅ shared/schema.ts — Added 4 admin tables (MODIFIED)
✅ server/routes.ts — Added admin endpoints (MODIFIED)
```

## Architecture Diagram

```
┌─────────────────────────────────────────────────────┐
│           Super Admin API Routes                     │
├─────────────────────────────────────────────────────┤
│                                                       │
│ POST   /api/admin/auth/login       → Auth login      │
│ POST   /api/admin/auth/logout      → Auth logout     │
│ GET    /api/admin/dashboard        → Platform stats  │
│ GET    /api/admin/clinics          → All clinics     │
│ GET    /api/admin/clinics/:id      → Single clinic   │
│                                                       │
├─────────────────────────────────────────────────────┤
│           Admin Auth Middleware                      │
├─────────────────────────────────────────────────────┤
│ Validates Bearer token from Authorization header     │
│ Attaches adminId & adminUsername to request        │
│ Returns 401 on invalid/expired token                │
├─────────────────────────────────────────────────────┤
│         Metrics Aggregation Engine                   │
├─────────────────────────────────────────────────────┤
│ Queries all clinic databases in parallel            │
│ Aggregates: patients, appointments, bills, revenue  │
│ Handles connection failures gracefully              │
├─────────────────────────────────────────────────────┤
│              PetOps Database                         │
├─────────────────────────────────────────────────────┤
│ • super_admin_accounts (admin auth)                 │
│ • activityLogs (audit trail)                        │
│ • dailyReports (aggregated metrics)                 │
│ • AdminSessions (auth tokens)                       │
│ • clinics (tenant list)                             │
├─────────────────────────────────────────────────────┤
│      Tenant Databases (clinic_db_clinic_001...)     │
├─────────────────────────────────────────────────────┤
│ Queried for: patients, appointments, bills, etc     │
└─────────────────────────────────────────────────────┘
```

## Next Steps

1. **Set environment variables** in your deployment
2. **Test login endpoint** with curl
3. **Verify metrics** are aggregating correctly
4. **Monitor performance** - aggregating 10 clinics should complete in < 2 seconds
5. **Plan Phase 3** - Activity logging and scheduling

---

**Status**: Phase 2 ✅ Complete | Phase 3-4 ⏳ Pending
