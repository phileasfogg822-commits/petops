# Clinic Login Credentials Management Guide

## Database Structure

Your clinic login credentials are stored in the **`clinics`** table in PostgreSQL:

### Clinics Table Schema
```sql
CREATE TABLE public.clinics (
    id varchar DEFAULT gen_random_uuid() PRIMARY KEY,
    name text NOT NULL,
    username text NOT NULL UNIQUE,
    password text NOT NULL,
    isActive boolean DEFAULT true,
    createdAt timestamp DEFAULT now(),
    lastLoginAt timestamp
);
```

### Fields:
- **id**: Unique identifier (auto-generated UUID)
- **name**: Clinic name
- **username**: Login username (UNIQUE)
- **password**: Login password (stored as plain text - consider hashing)
- **isActive**: Whether clinic account is active (true/false)
- **createdAt**: Account creation timestamp
- **lastLoginAt**: Last successful login timestamp

---

## How to Check Clinic Credentials

### 1. **Using Direct SQL Query** (Recommended for quick checks)

```sql
-- View all clinics
SELECT id, name, username, isActive, createdAt, lastLoginAt 
FROM clinics;

-- View specific clinic by username
SELECT * FROM clinics 
WHERE username = 'your_clinic_username';

-- View active clinics only
SELECT id, name, username, createdAt 
FROM clinics 
WHERE isActive = true;
```

### 2. **Using API** (From your application)

The authentication endpoint is already configured:

```
POST /api/auth/login
Content-Type: application/json

{
  "username": "clinic_username",
  "password": "clinic_password"
}
```

**Response on success:**
```json
{
  "success": true,
  "doctor": {
    "id": "uuid",
    "name": "Clinic Name",
    "username": "clinic_username",
    "isActive": true,
    "createdAt": "2024-01-20T10:30:00Z",
    "lastLoginAt": "2024-01-28T15:45:00Z"
  },
  "token": "session_uuid_timestamp"
}
```

**Response on failure:**
```json
{
  "error": "Invalid credentials" | "Account is deactivated"
}
```

---

## How to Update Clinic Credentials

### ⚠️ Important Notes:
- **Passwords are stored in PLAIN TEXT** - Consider implementing bcrypt hashing (as used in `auth.service.ts`)
- Only clinic owner/admin should perform credential updates
- Always backup database before making changes

### 1. **Update Clinic Password** (SQL)

```sql
-- Update password for a clinic
UPDATE clinics 
SET password = 'new_password_here' 
WHERE username = 'clinic_username';

-- Or using clinic ID
UPDATE clinics 
SET password = 'new_password_here' 
WHERE id = 'clinic-uuid';
```

### 2. **Update Clinic Username** (SQL)

```sql
-- Update username (be careful - must be UNIQUE)
UPDATE clinics 
SET username = 'new_username' 
WHERE id = 'clinic-uuid';
```

### 3. **Update Clinic Name**

```sql
UPDATE clinics 
SET name = 'New Clinic Name' 
WHERE id = 'clinic-uuid';
```

### 4. **Reactivate Deactivated Clinic**

```sql
-- Reactivate a deactivated clinic
UPDATE clinics 
SET isActive = true 
WHERE username = 'clinic_username';

-- Deactivate a clinic
UPDATE clinics 
SET isActive = false 
WHERE username = 'clinic_username';
```

### 5. **Batch Updates**

```sql
-- Update multiple clinics at once
UPDATE clinics 
SET isActive = false 
WHERE createdAt < '2023-01-01';
```

---

## Database Connection Methods

### Using your project's database configuration:

**File:** `server/db.ts`

```typescript
import { db } from "./db";
import { clinics } from "@shared/schema";
import { eq, and } from "drizzle-orm";

// Using Drizzle ORM (Recommended - Type-Safe)
const clinic = await db
  .select()
  .from(clinics)
  .where(eq(clinics.username, "clinic_username"))
  .limit(1);

// Update clinic
await db
  .update(clinics)
  .set({ password: "new_password" })
  .where(eq(clinics.username, "clinic_username"));
```

---

## Security Recommendations

### 🔴 Current Issues:
1. **Passwords stored in plain text** - High security risk
2. **No password hashing** - Uses bcrypt in auth.service.ts but not applied to clinics table

### ✅ Recommendations:

1. **Hash passwords using bcrypt** (already available in your project):
```typescript
import bcrypt from "bcrypt";

const hashedPassword = await bcrypt.hash("password", 10);
// Store hashedPassword in database
```

2. **Update login verification**:
```typescript
const isValid = await bcrypt.compare(inputPassword, storedHashedPassword);
```

3. **Add migration** to hash existing passwords:
```sql
-- This is a one-time migration (requires bcrypt hashing in code)
-- Create a function to hash and update all passwords
UPDATE clinics 
SET password = bcrypt_password_here 
WHERE password IS NOT NULL;
```

---

## Common Tasks

### Reset a Clinic's Password
```sql
UPDATE clinics 
SET password = 'temporary_password_123' 
WHERE username = 'clinic_username';
-- Then require clinic to change it on next login
```

### Find All Clinics Not Logged In for 30 Days
```sql
SELECT id, name, username, lastLoginAt 
FROM clinics 
WHERE lastLoginAt < NOW() - INTERVAL '30 days' 
AND isActive = true;
```

### Export All Clinic User Data
```sql
SELECT id, name, username, isActive, createdAt, lastLoginAt 
FROM clinics 
ORDER BY createdAt DESC;
```

### Merge or Delete Clinic Account
```sql
-- Before deletion, ensure no appointments/patients are linked
DELETE FROM clinics 
WHERE id = 'clinic-uuid';
```

---

## Troubleshooting

| Issue | Solution |
|-------|----------|
| Login fails with correct credentials | Check if `isActive = true` |
| "Invalid credentials" error | Verify username/password match exactly (case-sensitive) |
| Can't update username | Username must be UNIQUE; check for duplicates |
| Clinic still appears deleted | Check if records exist in related tables (appointments, patients, staff) |

---

## Files Involved

- **Schema Definition:** `shared/schema.ts` - Defines the `clinics` table
- **Authentication Routes:** `server/auth/auth.routes.ts` - Handles login
- **Database Connection:** `server/db.ts` - Database instance
- **Auth Service:** `server/auth/auth.service.ts` - Authentication logic (includes bcrypt)

---

---

## 🔧 How to Access the Database

### Your Database Configuration:
```
Host: postgres (or localhost if local)
Port: 5432
Username: clinic_user
Password: clinic_pass
Database: clinic_db
Full Connection String: postgresql://clinic_user:clinic_pass@postgres:5432/clinic_db
```

### Option 1: Using Docker (If running in Docker)

```bash
# 1. List running containers
docker ps

# 2. Connect to PostgreSQL inside Docker
docker exec -it clinic-companion-postgres psql -U clinic_user -d clinic_db

# 3. Inside psql, you can now run SQL commands
psql=# SELECT * FROM clinics;
psql=# \dt  # List all tables
psql=# \q   # Exit psql
```

### Option 2: Direct Connection (If PostgreSQL is installed locally)

```bash
# 1. Connect to database
psql -h localhost -U clinic_user -d clinic_db
# When prompted, enter password: clinic_pass

# 2. Common psql commands
psql=# \dt                    # List all tables
psql=# \d clinics             # Show clinics table structure
psql=# SELECT * FROM clinics; # View all clinics
psql=# \q                     # Exit
```

### Option 3: Using pgAdmin (GUI Tool)

1. Download pgAdmin: https://www.pgadmin.org/download/
2. Open pgAdmin in browser (usually http://localhost:5050)
3. Create a server connection with these details:
   - **Host name:** localhost
   - **Port:** 5432
   - **Username:** clinic_user
   - **Password:** clinic_pass
   - **Database:** clinic_db

### Option 4: Using VS Code Database Extension

1. Install extension: "SQLTools" and "SQLTools Driver for PostgreSQL"
2. Create new connection:
   - **Driver:** PostgreSQL
   - **Server:** localhost
   - **Port:** 5432
   - **Username:** clinic_user
   - **Password:** clinic_pass
   - **Database:** clinic_db
3. Execute SQL directly in VS Code

### Option 5: Using DBeaver (Free GUI Tool)

1. Download: https://dbeaver.io/download/
2. Create new Database Connection:
   - **Database:** PostgreSQL
   - **Server Host:** localhost
   - **Port:** 5432
   - **Database:** clinic_db
   - **Username:** clinic_user
   - **Password:** clinic_pass

---

## Useful Commands to Check Database Contents

Once connected, use these commands:

```sql
-- Check all tables
\dt

-- View all clinics
SELECT * FROM clinics;

-- View table structure
\d clinics

-- Count total clinics
SELECT COUNT(*) FROM clinics;

-- View specific clinic
SELECT * FROM clinics WHERE username = 'doctor';

-- View all tables with row counts
SELECT schemaname, tablename, 
       (SELECT COUNT(*) FROM {schemaname}.{tablename}) as rows
FROM pg_tables WHERE schemaname = 'public';

-- Export clinic data to CSV
\copy (SELECT * FROM clinics) TO 'clinics.csv' WITH CSV HEADER;
```

---

## Example: Complete Credential Update Workflow

```bash
# 1. Connect to your database
psql -h localhost -U clinic_user -d clinic_db
# Password: clinic_pass

# 2. View current clinic
SELECT * FROM clinics WHERE username = 'old_clinic_name';

# 3. Update credentials
UPDATE clinics 
SET 
  username = 'new_clinic_username',
  password = 'new_secure_password',
  name = 'Updated Clinic Name'
WHERE username = 'old_clinic_name';

# 4. Verify changes
SELECT id, name, username, isActive FROM clinics WHERE username = 'new_clinic_username';

# 5. Exit database
\q

# 6. Test login via API
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username": "new_clinic_username", "password": "new_secure_password"}'
```
