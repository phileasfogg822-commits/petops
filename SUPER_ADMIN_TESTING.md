# Super Admin API Testing Reference

## Quick Start

### 1. Environment Setup

Add to `.env`:
```bash
SUPER_ADMIN_USERNAME=superadmin
SUPER_ADMIN_PASSWORD=YourSecurePassword123!
```

### 2. Rebuild & Restart

```bash
npm run server:build
npm run dev
```

### 3. Get Access Token

```bash
# Save response token for use in other requests
RESPONSE=$(curl -X POST http://localhost:5000/api/admin/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "username": "superadmin",
    "password": "YourSecurePassword123!"
  }')

echo $RESPONSE | jq .token
# Copy the token value
```

---

## Full API Reference

### 1. Login (POST /api/admin/auth/login)

**Request:**
```bash
curl -X POST http://localhost:5000/api/admin/auth/login \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -d '{
    "username": "superadmin",
    "password": "YourSecurePassword123!"
  }'
```

**Success Response (200):**
```json
{
  "success": true,
  "token": "550e8400-e29b-41d4-a716-446655440000",
  "username": "superadmin"
}
```

**Error Response (401):**
```json
{
  "error": "Invalid username or password"
}
```

---

### 2. Get Platform Dashboard (GET /api/admin/dashboard)

Aggregated metrics across all clinics.

**Request:**
```bash
export TOKEN="550e8400-e29b-41d4-a716-446655440000"

curl -X GET http://localhost:5000/api/admin/dashboard \
  -H "Authorization: Bearer $TOKEN" \
  -H "Accept: application/json"
```

**Success Response (200):**
```json
{
  "success": true,
  "data": {
    "totalClinics": 3,
    "activeClinics": 3,
    "totalPatients": 285,
    "totalAppointments": 1240,
    "totalVaccinations": 680,
    "totalDewormings": 420,
    "totalBills": 950,
    "totalRevenue": 45250.75,
    "timestamp": "2024-01-15T14:35:22.450Z"
  }
}
```

**Error Response (401):**
```json
{
  "error": "Missing or invalid authorization header"
}
```

---

### 3. Get All Clinics (GET /api/admin/clinics)

List all clinics with their individual metrics.

**Request:**
```bash
curl -X GET http://localhost:5000/api/admin/clinics \
  -H "Authorization: Bearer $TOKEN" \
  -H "Accept: application/json"
```

**Success Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "clinic-001",
      "name": "Main Veterinary Clinic",
      "username": "clinic001",
      "isActive": true,
      "createdAt": "2024-01-01T00:00:00Z",
      "lastLoginAt": "2024-01-15T14:30:00Z",
      "totalPatients": 125,
      "totalAppointments": 450,
      "totalVaccinations": 280,
      "totalBills": 350,
      "totalRevenue": 15250.00
    },
    {
      "id": "clinic-002",
      "name": "Downtown Clinic",
      "username": "clinic002",
      "isActive": true,
      "createdAt": "2024-01-05T08:30:00Z",
      "lastLoginAt": "2024-01-15T13:45:00Z",
      "totalPatients": 95,
      "totalAppointments": 380,
      "totalVaccinations": 210,
      "totalBills": 280,
      "totalRevenue": 12100.50
    }
  ]
}
```

---

### 4. Get Single Clinic Detail (GET /api/admin/clinics/:clinicId)

Detailed metrics for a specific clinic.

**Request:**
```bash
curl -X GET http://localhost:5000/api/admin/clinics/clinic-001 \
  -H "Authorization: Bearer $TOKEN" \
  -H "Accept: application/json"
```

**Success Response (200):**
```json
{
  "success": true,
  "data": {
    "id": "clinic-001",
    "name": "Main Veterinary Clinic",
    "username": "clinic001",
    "isActive": true,
    "createdAt": "2024-01-01T00:00:00Z",
    "lastLoginAt": "2024-01-15T14:30:00Z",
    "metrics": {
      "totalPatients": 125,
      "totalAppointments": 450,
      "totalVaccinations": 280,
      "totalDewormings": 150,
      "totalStaff": 12,
      "totalBills": 350,
      "totalRevenue": 15250.00
    }
  }
}
```

**Error Response (404):**
```json
{
  "error": "Clinic not found"
}
```

---

### 5. Logout (POST /api/admin/auth/logout)

Invalidate the current session token.

**Request:**
```bash
curl -X POST http://localhost:5000/api/admin/auth/logout \
  -H "Authorization: Bearer $TOKEN" \
  -H "Accept: application/json"
```

**Success Response (200):**
```json
{
  "success": true
}
```

**Error Response (401):**
```json
{
  "error": "Missing or invalid authorization header"
}
```

---

## Testing Scenarios

### Scenario 1: Complete Login Flow

```bash
# 1. Login
TOKEN=$(curl -s -X POST http://localhost:5000/api/admin/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "username": "superadmin",
    "password": "YourSecurePassword123!"
  }' | jq -r '.token')

echo "Token: $TOKEN"

# 2. Verify token works by getting dashboard
curl -X GET http://localhost:5000/api/admin/dashboard \
  -H "Authorization: Bearer $TOKEN"

# 3. Get all clinics
curl -X GET http://localhost:5000/api/admin/clinics \
  -H "Authorization: Bearer $TOKEN"

# 4. Get specific clinic
curl -X GET http://localhost:5000/api/admin/clinics/clinic-001 \
  -H "Authorization: Bearer $TOKEN"

# 5. Logout
curl -X POST http://localhost:5000/api/admin/auth/logout \
  -H "Authorization: Bearer $TOKEN"

# 6. Try to use token after logout (should fail)
curl -X GET http://localhost:5000/api/admin/dashboard \
  -H "Authorization: Bearer $TOKEN"
```

### Scenario 2: Test Error Handling

```bash
# Wrong password
curl -X POST http://localhost:5000/api/admin/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "username": "superadmin",
    "password": "WrongPassword"
  }'

# Missing authorization header
curl -X GET http://localhost:5000/api/admin/dashboard

# Invalid token
curl -X GET http://localhost:5000/api/admin/dashboard \
  -H "Authorization: Bearer invalid-token-12345"

# Non-existent clinic
curl -X GET http://localhost:5000/api/admin/clinics/clinic-999 \
  -H "Authorization: Bearer $TOKEN"
```

### Scenario 3: Performance Testing

```bash
# Test dashboard aggregation with timing
time curl -X GET http://localhost:5000/api/admin/dashboard \
  -H "Authorization: Bearer $TOKEN" | jq .data.totalClinics

# Expected: < 2 seconds for 10 clinics
```

---

## Postman Collection

Import this collection into Postman for easy API testing:

### Auth - Login
```
POST http://localhost:5000/api/admin/auth/login
Headers:
  Content-Type: application/json

Body:
{
  "username": "superadmin",
  "password": "YourSecurePassword123!"
}
```

### Admin - Dashboard
```
GET http://localhost:5000/api/admin/dashboard
Headers:
  Authorization: Bearer {{token}}
```

### Admin - Get All Clinics
```
GET http://localhost:5000/api/admin/clinics
Headers:
  Authorization: Bearer {{token}}
```

### Admin - Get Clinic Detail
```
GET http://localhost:5000/api/admin/clinics/clinic-001
Headers:
  Authorization: Bearer {{token}}
```

### Auth - Logout
```
POST http://localhost:5000/api/admin/auth/logout
Headers:
  Authorization: Bearer {{token}}
```

---

## Verification Checklist

Use this checklist to verify the admin system is working:

- [ ] Login endpoint returns token successfully
- [ ] Token is valid (UUID format)
- [ ] Dashboard endpoint returns with token
- [ ] Dashboard shows totalClinics > 0
- [ ] Clinics list endpoint returns array
- [ ] Each clinic has metrics data
- [ ] Single clinic endpoint works with valid ID
- [ ] Single clinic endpoint returns 404 with invalid ID
- [ ] Logout invalidates token
- [ ] Using invalidated token fails with 401

---

## Troubleshooting

### Issue: "Invalid username or password"

**Cause**: Wrong credentials or not set in environment

**Fix**:
```bash
# Check .env has correct values
cat .env | grep SUPER_ADMIN

# Restart server to reload env
npm run dev
```

### Issue: "Missing or invalid authorization header"

**Cause**: Token not provided or format incorrect

**Fix**:
```bash
# Correct format
Authorization: Bearer <token>

# NOT valid:
Authorization: <token>
Authorization: token <token>
```

### Issue: Sessions expire too quickly

**Current**: 24 hours

To change session expiry, edit `server/adminAuth.ts`:
```typescript
const SESSION_EXPIRY_MS = 24 * 60 * 60 * 1000; // Change this value
// For 1 hour: 60 * 60 * 1000
// For 7 days: 7 * 24 * 60 * 60 * 1000
```

### Issue: Metrics aggregation is slow

**Solution**:
1. Check database connections are healthy
2. Monitor CPU/memory during queries
3. Add indexes to frequently queried columns:
   ```sql
   CREATE INDEX idx_clinics_active ON clinics(isActive);
   CREATE INDEX idx_patients_clinic ON patients(clinic_id);
   CREATE INDEX idx_bills_status ON bills(status);
   ```

---

## Load Testing Example

```bash
#!/bin/bash
# Load test the dashboard endpoint

TOKEN=$(curl -s -X POST http://localhost:5000/api/admin/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "username": "superadmin",
    "password": "YourSecurePassword123!"
  }' | jq -r '.token')

echo "Testing dashboard endpoint with 100 requests..."

for i in {1..100}; do
  curl -s -X GET http://localhost:5000/api/admin/dashboard \
    -H "Authorization: Bearer $TOKEN" > /dev/null
  echo "Request $i/100 completed"
done

echo "Load test complete!"
```

---

## Next Steps

After verifying these endpoints:

1. **Phase 3**: Implement activity logging
2. **Phase 4**: Build React admin UI
3. **Security**: Add rate limiting and IP whitelisting
4. **Monitoring**: Setup alerts for failed logins
