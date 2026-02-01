# How to Add a Second Clinic

## Overview

Your system is **already designed for multi-clinic support**. Each table has a `clinicId` field that automatically separates data by clinic. To add a second clinic, you simply:

1. Insert a new record in the `clinics` table
2. All related data (staff, patients, appointments, etc.) will be linked via `clinicId`

---

## ✅ Quick Add New Clinic (SQL)

```sql
-- Insert a new clinic
INSERT INTO clinics (name, username, password, is_active)
VALUES (
  'Paws & Whiskers Clinic',      -- Clinic name
  'paws_clinic',                  -- Login username (must be unique)
  'secure_password_123',          -- Login password
  true                            -- Active status
);

-- Verify it was added
SELECT * FROM clinics;

-- Get the clinic ID (you'll need this for staff, patients, etc.)
SELECT id, name, username FROM clinics WHERE username = 'paws_clinic';
```

---

## 📋 Complete Clinic Setup (Recommended)

If you want to properly set up a complete second clinic with initial staff:

### Step 1: Add Clinic
```sql
-- Insert new clinic
INSERT INTO clinics (name, username, password, is_active)
VALUES (
  'Happy Paws Veterinary',
  'happy_paws',
  'HappyPaws@2024',
  true
);

-- Get the clinic ID for the next steps
SELECT id FROM clinics WHERE username = 'happy_paws';
-- Copy this ID, you'll need it next
```

### Step 2: Add Staff (Doctor) for the Clinic
```sql
-- Insert a doctor for the new clinic
-- Replace 'CLINIC_ID_HERE' with the ID from step 1
INSERT INTO staff (clinic_id, name, role, email, phone, is_active)
VALUES (
  'CLINIC_ID_HERE',           -- Use the clinic ID from above
  'Dr. John Vet',             -- Staff name
  'doctor',                   -- Role: doctor | nurse | surgeon | attendant
  'john@happypaws.com',       -- Email
  '+1-555-0123',              -- Phone
  true                        -- Active
);

-- Get the staff ID (you might need this for patients)
SELECT id FROM staff WHERE clinic_id = 'CLINIC_ID_HERE';
```

### Step 3: Add Sample Patient (Pet)
```sql
-- Insert a patient for the clinic
-- Replace CLINIC_ID_HERE and STAFF_ID_HERE with actual values
INSERT INTO patients (
  clinic_id, 
  pet_name, 
  species, 
  breed, 
  age, 
  gender, 
  weight,
  owner_name, 
  owner_phone, 
  owner_email, 
  assigned_staff_id, 
  status
)
VALUES (
  'CLINIC_ID_HERE',           -- Clinic ID
  'Fluffy',                   -- Pet name
  'Cat',                      -- Species
  'Persian',                  -- Breed
  '3',                        -- Age
  'Female',                   -- Gender
  '4.5kg',                    -- Weight
  'Jane Smith',               -- Owner name
  '+1-555-0124',              -- Owner phone
  'jane@email.com',           -- Owner email
  'STAFF_ID_HERE',            -- Assigned doctor ID
  'active'                    -- Status
);
```

---

## 🗃️ Multi-Clinic Architecture Explained

Your system separates clinic data using the `clinicId` field:

| Table | Has clinicId? | Separates By Clinic? |
|-------|---------------|---------------------|
| clinics | ❌ No | Clinic auth only |
| staff | ✅ Yes | Each clinic has own staff |
| patients | ✅ Yes | Each clinic has own patients |
| appointments | ✅ Yes | Each clinic has own appointments |
| inventory_items | ✅ Yes | Each clinic has separate inventory |
| prescriptions | ✅ Yes | Each clinic's prescriptions |
| bills | ✅ Yes | Each clinic's billing records |

**This means:** When Clinic A logs in, they only see data with their `clinicId`. All queries are automatically filtered by clinic.

---

## 🔒 Login as Different Clinics

Once you have 2 clinics:

### Clinic 1:
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username": "clinic_one", "password": "password1"}'
```

### Clinic 2:
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username": "happy_paws", "password": "HappyPaws@2024"}'
```

Each clinic gets a unique session token and only sees their own data.

---

## 📊 Check All Clinics

```sql
-- View all clinics
SELECT id, name, username, is_active, created_at 
FROM clinics;

-- Count how many clinics
SELECT COUNT(*) as total_clinics FROM clinics;

-- Count staff per clinic
SELECT 
  c.name as clinic_name,
  COUNT(s.id) as staff_count
FROM clinics c
LEFT JOIN staff s ON c.id = s.clinic_id
GROUP BY c.id, c.name;

-- Count patients per clinic
SELECT 
  c.name as clinic_name,
  COUNT(p.id) as patient_count
FROM clinics c
LEFT JOIN patients p ON c.id = p.clinic_id
GROUP BY c.id, c.name;
```

---

## 📝 Complete Setup Script (Run All At Once)

Save this as `add_clinic_2.sql` and run it:

```sql
-- ========================================
-- ADD SECOND CLINIC WITH COMPLETE SETUP
-- ========================================

-- Step 1: Add Clinic
INSERT INTO clinics (name, username, password, is_active)
VALUES (
  'Westside Pet Hospital',
  'westside_clinic',
  'WestSide@Clinic2024',
  true
)
RETURNING id;  -- This will show the new clinic ID

-- Note: Copy the returned ID and use it below

-- Step 2: Add Head Doctor (Replace with actual clinic ID)
INSERT INTO staff (clinic_id, name, role, email, phone, is_active)
VALUES (
  '00000000-0000-0000-0000-000000000002',  -- Replace with actual clinic ID
  'Dr. Sarah Mitchell',
  'doctor',
  'sarah@westside.com',
  '+1-555-0200',
  true
);

-- Step 3: Add Nurse (Replace with actual clinic ID)
INSERT INTO staff (clinic_id, name, role, email, phone, is_active)
VALUES (
  '00000000-0000-0000-0000-000000000002',  -- Replace with actual clinic ID
  'Nurse Emma',
  'nurse',
  'emma@westside.com',
  '+1-555-0201',
  true
);

-- Verify all added
SELECT * FROM clinics WHERE username = 'westside_clinic';
SELECT * FROM staff WHERE clinic_id = (SELECT id FROM clinics WHERE username = 'westside_clinic');
```

---

## 🎯 Step-by-Step Instructions (Easy)

### Using psql Terminal:

```bash
# 1. Connect to database
psql -h localhost -U clinic_user -d clinic_db
# Password: clinic_pass

# 2. Insert new clinic
psql=# INSERT INTO clinics (name, username, password, is_active) 
       VALUES ('My Second Clinic', 'clinic2', 'password123', true);

# 3. See the new clinic
psql=# SELECT * FROM clinics;

# 4. Get clinic ID
psql=# SELECT id FROM clinics WHERE username = 'clinic2';

# 5. Exit
psql=# \q
```

---

## ⚠️ Important Notes

1. **Username must be UNIQUE** - Can't have two clinics with same username
2. **clinicId is required** - All staff, patients, appointments must be linked to a clinic
3. **Data is automatically isolated** - Each clinic only sees data with their clinicId
4. **No shared data** - Each clinic has completely separate staff, patients, inventory, etc.

---

## Troubleshooting

| Problem | Solution |
|---------|----------|
| "Duplicate key" error | Username already exists; use a unique username |
| "Not null violation" for clinicId | Make sure you're providing clinicId when adding staff/patients |
| Clinic added but can't login | Check if `isActive = true` and exact username/password match |
| Can't see clinic data | Verify you're logged in as correct clinic and data has matching clinicId |

