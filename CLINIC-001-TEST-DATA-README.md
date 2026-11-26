# Clinic-001 Test Data Generation - COMPLETE

## Overview
Complete test dataset for clinic-001 database created in 6 SQL files, spanning January 1 - February 25, 2026.

## Files Created

### Step 1: Foundation Data
**File:** `clinic-001-data-step1-staff-inventory.sql`
- **5 Staff Members**: 2 doctors, 1 surgeon, 1 nurse, 1 attendant
- **20 Inventory Items**: 
  - 8 Medicines (Amoxicillin, Carprofen, Prednisone, Metronidazole, Cephalexin, Doxycycline, Gabapentin, Meloxicam)
  - 5 Tests (CBC, Blood Chemistry, Urinalysis, X-Ray, Fecal)
  - 4 Procedures (Dental Cleaning, Spay/Neuter, Suturing, Nail Trim)
  - 3 Vaccines/Dewormers (DHPP, Rabies, Broad Spectrum Dewormer)

### Step 2: Patients
**File:** `clinic-001-data-step2-patients.sql`
- **20 Patients**: 12 dogs, 8 cats
- Full details including:
  - Pet information (name, breed, age, weight, color, microchip)
  - Owner details (name, phone, email, structured address)
  - Emergency contacts
  - Medical history (allergies, chronic conditions, behavioral warnings)
  - Assigned staff members
  - Registration dates: 2019-2022

### Step 3: Appointments
**File:** `clinic-001-data-step3-appointments.sql`
- **50 Appointments**: January 2 - February 25, 2026
  - 42 Completed (Jan 2 - Feb 15)
  - 8 Pending (Feb 16 - Feb 25)
- Types: Checkup, Follow-up, Vaccination, Surgery, Consultation, Grooming, Dental, Laboratory

### Step 4A: Diagnoses
**File:** `clinic-001-data-step4a-diagnoses.sql`
- **40 Diagnoses**: 2 per patient
- Conditions include:
  - Chronic: Arthritis, Hip Dysplasia, Diabetes, Hyperthyroidism, IVDD, FIV+
  - Acute: Ear infections, Dental disease, Lipomas, Injuries
  - Preventive: Wellness checks, Vaccinations

### Step 4B: Procedures & Prescriptions
**File:** `clinic-001-data-step4b-procedures-prescriptions.sql`
- **20 Procedures**: 
  - Surgeries (lipoma removal, patellar luxation repair)
  - Dental cleanings
  - Laboratory tests (blood work, x-rays, cultures)
  - Post-op care (suture removals)
- **25 Prescriptions**: Linked to diagnoses and procedures

### Step 5A: Vaccinations & Dewormings
**File:** `clinic-001-data-step5a-vaccinations-dewormings.sql`
- **30 Vaccinations**:
  - Dogs: DHPP, Rabies, Bordetella
  - Cats: FVRCP, Rabies
  - Includes batch numbers, manufacturers, next due dates
- **25 Dewormings**:
  - Pyrantel Pamoate (dogs)
  - Fenbendazole (cats and dogs)
  - Dosages based on weight

### Step 5B: Bills & Estimates
**File:** `clinic-001-data-step5b-bills-estimates.sql`
- **35 Bills**: All paid, totaling $6,740
  - Range: $60 - $1,385 per bill
  - Payment methods: Credit Card, Debit Card, Cash
  - All linked to completed appointments
- **85 Bill Items**: Detailed breakdown of charges
  - Services, medicines, tests, procedures, vaccines
  - Quantities and unit prices
- **15 Estimates**: For upcoming procedures
  - Range: $95 - $1,800
  - Status: Approved or Pending
  - Valid for 30-60 days

## Data Summary

| Table | Count |
|-------|-------|
| Staff | 5 |
| Inventory Items | 20 |
| Patients | 20 |
| Appointments | 50 |
| Diagnoses | 40 |
| Procedures | 20 |
| Prescriptions | 25 |
| Vaccinations | 30 |
| Dewormings | 25 |
| Bills | 35 |
| Bill Items | 85 |
| Estimates | 15 |
| **TOTAL RECORDS** | **370** |

## Execution Instructions

### On VPS (SSH as deploy@72.61.115.120)

First, upload all SQL files to the VPS. You can use SCP or copy-paste the content.

Then execute each file in order:

```bash
# Step 1: Staff and Inventory
docker exec -i infra-postgres psql -U "AdminPetOps" -d "clinic_db_clinic_001" < clinic-001-data-step1-staff-inventory.sql

# Step 2: Patients
docker exec -i infra-postgres psql -U "AdminPetOps" -d "clinic_db_clinic_001" < clinic-001-data-step2-patients.sql

# Step 3: Appointments
docker exec -i infra-postgres psql -U "AdminPetOps" -d "clinic_db_clinic_001" < clinic-001-data-step3-appointments.sql

# Step 4A: Diagnoses
docker exec -i infra-postgres psql -U "AdminPetOps" -d "clinic_db_clinic_001" < clinic-001-data-step4a-diagnoses.sql

# Step 4B: Procedures and Prescriptions
docker exec -i infra-postgres psql -U "AdminPetOps" -d "clinic_db_clinic_001" < clinic-001-data-step4b-procedures-prescriptions.sql

# Step 5A: Vaccinations and Dewormings
docker exec -i infra-postgres psql -U "AdminPetOps" -d "clinic_db_clinic_001" < clinic-001-data-step5a-vaccinations-dewormings.sql

# Step 5B: Bills and Estimates
docker exec -i infra-postgres psql -U "AdminPetOps" -d "clinic_db_clinic_001" < clinic-001-data-step5b-bills-estimates.sql
```

### Alternative: Execute All At Once

```bash
# Combine all files and execute
cat clinic-001-data-step*.sql | docker exec -i infra-postgres psql -U "AdminPetOps" -d "clinic_db_clinic_001"
```

## Verification Commands

After execution, verify the data:

```bash
# Check clinic-001 has data
docker exec -i infra-postgres psql -U "AdminPetOps" -d "clinic_db_clinic_001" -c "
SELECT 
  'Patients: ' || COUNT(*) FROM patients WHERE clinic_id = 'clinic-001'
  UNION ALL
  SELECT 'Appointments: ' || COUNT(*) FROM appointments WHERE clinic_id = 'clinic-001'
  UNION ALL
  SELECT 'Bills: ' || COUNT(*) FROM bills WHERE clinic_id = 'clinic-001'
  UNION ALL
  SELECT 'Diagnoses: ' || COUNT(*) FROM diagnoses WHERE clinic_id = 'clinic-001';
"

# Verify tenant isolation - clinic-002 should be empty
docker exec -i infra-postgres psql -U "AdminPetOps" -d "clinic_db_clinic_002" -c "
SELECT COUNT(*) as patient_count FROM patients WHERE clinic_id = 'clinic-002';
"
# Should return 0

# Check clinic-002 admin user exists
docker exec -i infra-postgres psql -U "AdminPetOps" -d "clinic_db_clinic_002" -c "
SELECT username FROM clinics WHERE clinic_id = 'clinic-002';
"
# Should return 'admin@clinic-002'
```

## Application Testing

### Login to Clinic-001
- **URL**: http://72.61.115.120
- **Username**: `admin@clinic-001`
- **Password**: You'll need to set this first or check existing password hash

### Expected Dashboard View
- 20 patients in patient list
- 50 appointments (42 completed, 8 pending)
- Recent bills totaling $6,740
- Upcoming appointments Feb 16-25, 2026
- 15 pending/approved estimates

### Login to Clinic-002 (Verify Isolation)
- **Username**: `admin@clinic-002`
- **Password**: `admin123` (already set)
- **Expected**: Empty dashboard - no patients, appointments, or bills

## Data Relationships

All data is properly linked with foreign keys:
- Every record has `clinic_id = 'clinic-001'`
- Patients → assigned to Staff members
- Appointments → linked to Patients and Staff
- Diagnoses → linked to Patients, Appointments, and Staff
- Prescriptions → linked to Diagnoses and Patients
- Procedures → linked to Appointments and Patients
- Bills → linked to Appointments and Patients
- Bill Items → linked to Bills and Inventory Items
- Vaccinations/Dewormings → linked to Patients and Staff

## Notable Test Cases

### Complex Medical Cases
1. **Max (pat-001-001)**: Hip dysplasia with chronic arthritis
2. **Luna (pat-001-003)**: Hyperthyroidism on medication
3. **Daisy (pat-001-005)**: Diabetes mellitus with insulin management
4. **Whiskers (pat-001-020)**: FIV positive cat under monitoring

### Major Procedures
1. **Rocky (pat-001-006)**: Lipoma removal surgery - $685
2. **Lola (pat-001-013)**: Patellar luxation repair - $1,385
3. **Bella (pat-001-002)**: Dental prophylaxis - $485

### Chronic Conditions Under Management
- Arthritis (Max)
- Hyperthyroidism (Luna)
- Diabetes (Daisy)
- IVDD risk (Sadie)
- Chronic ear infections (Cooper, Toby)
- FIV positive (Whiskers)

## Date Ranges

- **Patient Registration**: 2019-2022 (historical)
- **Old Vaccinations/Dewormings**: Oct-Dec 2025 (before monitoring period)
- **Active Period**: Jan 1 - Feb 15, 2026 (completed appointments)
- **Upcoming**: Feb 16 - Feb 25, 2026 (pending appointments)
- **Estimates**: Valid through Mar-May 2026

## Financial Summary

- **Total Billed**: $6,740
- **Total Paid**: $6,740 (100% collection rate)
- **Average Bill**: $192.57
- **Largest Bill**: $1,385 (Lola's surgery)
- **Smallest Bill**: $60 (Rocky's suture removal)
- **Pending Estimates**: $6,375 (potential future revenue)

This dataset provides comprehensive, realistic test data to demonstrate all features of the PetOps veterinary clinic management system while verifying tenant isolation in the multi-tenant architecture.
