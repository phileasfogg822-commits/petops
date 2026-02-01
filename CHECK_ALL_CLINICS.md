# Check All Clinics Login Credentials

## Quick View - All Clinic Credentials

```sql
SELECT id, name, username, password, is_active 
FROM clinics;
```

This shows:
- **id**: Clinic unique identifier
- **name**: Clinic name
- **username**: Login username
- **password**: Login password
- **is_active**: Whether clinic can login (true/false)

---

## Connect to Database & Check Credentials

### Option 1: Using Docker (Recommended)

```bash
# Connect to database inside Docker
docker exec -it clinic-companion-postgres psql -U clinic_user -d clinic_db

# Once connected, run:
psql=# SELECT id, name, username, password, is_active FROM clinics;

# Exit
psql=# \q
```

### Option 2: Direct PostgreSQL Connection

```bash
# Connect to database
psql -h localhost -U clinic_user -d clinic_db
# Password: clinic_pass

# Once connected, run:
psql=# SELECT id, name, username, password, is_active FROM clinics;

# Exit
psql=# \q
```

---

## Different Views of Clinic Credentials

### 1. **All Clinics with Full Details**
```sql
SELECT 
  id, 
  name, 
  username, 
  password, 
  is_active, 
  created_at, 
  last_login_at
FROM clinics;
```

### 2. **Only Active Clinics**
```sql
SELECT id, name, username, password 
FROM clinics 
WHERE is_active = true;
```

### 3. **Clinics by Name (Easiest to Read)**
```sql
SELECT 
  name as "Clinic Name",
  username as "Login Username",
  password as "Password",
  is_active as "Active"
FROM clinics
ORDER BY name;
```

### 4. **Just the Count**
```sql
SELECT COUNT(*) as total_clinics FROM clinics;
```

### 5. **Export as Formatted Table**
```sql
\x on  -- Turn on expanded display (easier to read)

SELECT * FROM clinics;

\x off -- Turn off expanded display
```

### 6. **Show Credentials for Specific Clinic**
```sql
-- Replace 'clinic2' with actual username
SELECT id, name, username, password, is_active 
FROM clinics 
WHERE username = 'clinic2';
```

---

## 📋 Example Output (With 2 Clinics)

When you run `SELECT id, name, username, password, is_active FROM clinics;`, you'll see:

```
                  id                  |        name        | username |      password      | is_active
--------------------------------------+--------------------+----------+--------------------+----------
 f47ac10b-58cc-4372-a567-0e02b2c3d479 | Main Clinic        | doctor   | password123        | t
 a47ac10b-58cc-4372-a567-0e02b2c3d481 | Happy Paws Vet     | happy_paws | HappyPaws@2024   | t
(2 rows)
```

---

## 🔑 Use These Credentials to Login

### Clinic 1:
```json
{
  "username": "doctor",
  "password": "password123"
}
```

### Clinic 2:
```json
{
  "username": "happy_paws",
  "password": "HappyPaws@2024"
}
```

---

## Test Login via API

```bash
# Clinic 1 Login
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username": "doctor", "password": "password123"}'

# Clinic 2 Login
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username": "happy_paws", "password": "HappyPaws@2024"}'
```

---

## 📊 Check Data Separation (Verify Each Clinic Has Separate Data)

```sql
-- Count staff per clinic
SELECT 
  c.name as clinic_name,
  c.username,
  COUNT(s.id) as staff_count
FROM clinics c
LEFT JOIN staff s ON c.id = s.clinic_id
GROUP BY c.id, c.name, c.username;

-- Count patients per clinic
SELECT 
  c.name as clinic_name,
  c.username,
  COUNT(p.id) as patient_count
FROM clinics c
LEFT JOIN patients p ON c.id = p.clinic_id
GROUP BY c.id, c.name, c.username;

-- Count appointments per clinic
SELECT 
  c.name as clinic_name,
  c.username,
  COUNT(a.id) as appointment_count
FROM clinics c
LEFT JOIN appointments a ON c.id = a.clinic_id
GROUP BY c.id, c.name, c.username;
```

---

## Complete Clinic Info Dashboard

```sql
SELECT 
  c.id,
  c.name,
  c.username,
  c.is_active,
  COUNT(DISTINCT s.id) as staff_count,
  COUNT(DISTINCT p.id) as patient_count,
  c.created_at
FROM clinics c
LEFT JOIN staff s ON c.id = s.clinic_id
LEFT JOIN patients p ON c.id = p.clinic_id
GROUP BY c.id, c.name, c.username, c.is_active, c.created_at
ORDER BY c.created_at DESC;
```

This shows a complete overview of all clinics with their staff and patient counts.

---

## Save Credentials to File (Export)

```bash
# Export to CSV file
psql -h localhost -U clinic_user -d clinic_db -c \
"COPY (SELECT id, name, username, password, is_active FROM clinics) 
TO STDOUT WITH CSV HEADER" > clinics_credentials.csv

# View the file
cat clinics_credentials.csv
```

---

## ⚠️ Security Warning

**DO NOT share the credentials.csv file or display passwords in unsecured environments!**

Consider:
- Hashing passwords with bcrypt
- Using environment variables for sensitive data
- Restricting database access by IP address
- Regular password rotation
- Audit logging of credential changes

