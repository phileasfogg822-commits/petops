# Walk-In Customer Field Implementation

## Overview
Added a walk-in customer toggle field to the patient registration system. This allows distinguishing between walk-in customers and registered patients throughout the application.

## Changes Made

### 1. Database Schema (`shared/schema.ts`)
- Added `isWalkIn: boolean("is_walk_in").default(false)` to `patients` table
- Added `isWalkIn: boolean("is_walk_in").default(false)` to `archivedPatients` table
- Default value is `false` (registered patient)

### 2. TypeScript Types (`client/types/index.ts`)
- Added `isWalkIn?: boolean` to the `Pet` interface

### 3. Add Patient Form (`client/screens/AddPetScreen.tsx`)
- Added state: `const [isWalkIn, setIsWalkIn] = useState(false)`
- Added toggle UI in the Pet Information section (after Vaccination Status)
- Included `isWalkIn` in the pet object when saving

### 4. Pet Info Tab (`client/screens/PetInfoTab.tsx`)
- Added "Walk-In Customer" toggle field in the right column
- Shows "✓ Walk-In Customer" or "Registered Patient" when not editing
- Allows changing the walk-in status when editing patient info

### 5. Walk-In Invoice Screen (`client/screens/WalkinInvoiceScreen.tsx`)
- Automatically sets `isWalkIn: true` when creating patients from walk-in invoices
- This ensures walk-in customers are properly tagged in the system

### 6. Database Migration (`migrate-add-walkin-field.sql`)
- Created migration script to add `is_walk_in` column to existing databases
- Supports both `patients` and `archived_patients` tables
- Uses `IF NOT EXISTS` for safe idempotent execution

## How to Apply Migration

### For All Clinic Databases
Run this PowerShell script to apply the migration to all clinic databases:

```powershell
# Apply migration to all clinic databases
$clinics = @("clinic_db_clinic_001", "clinic_db_clinic_002", "clinic_db_clinic_003", 
             "clinic_db_clinic_004", "clinic_db_clinic_005", "clinic_db_clinic_006", 
             "clinic_db_clinic_007", "clinic_db_clinic_008", "clinic_db_clinic_009", 
             "clinic_db_clinic_010")

foreach ($clinic in $clinics) {
    Write-Host "Migrating $clinic..." -ForegroundColor Cyan
    Get-Content migrate-add-walkin-field.sql | docker compose exec -T postgres psql -U AdminPetOps -d $clinic
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✓ $clinic migrated successfully" -ForegroundColor Green
    } else {
        Write-Host "✗ $clinic migration failed" -ForegroundColor Red
    }
}

Write-Host "`nMigration complete!" -ForegroundColor Green
```

### To Verify the Migration
```powershell
# Check if the column exists in a clinic database
docker compose exec postgres psql -U AdminPetOps -d clinic_db_clinic_001 -c "\d patients"
```

You should see `is_walk_in | boolean | | default false` in the patients table.

## Usage

### Adding a New Patient
1. Navigate to "Add Patient" screen (from dashboard quick action or patients tab)
2. Scroll to the "Walk-In Customer" toggle in the Pet Information section
3. Toggle to "Yes" if the patient is a walk-in customer
4. Toggle to "No" (default) if the patient is a registered patient
5. Save the patient

### Editing Patient Walk-In Status
1. Open a patient's detail screen
2. Click "Edit" button
3. Navigate to the "Overview" tab
4. Find "Walk-In Customer" toggle in the right column
5. Change the toggle as needed
6. Click "Save"

### Walk-In Invoices
- Patients created from the Walk-In Invoice screen are automatically marked as walk-in customers
- No manual toggle action needed

## Filtering Patients

The `isWalkIn` field can now be used to filter patients:

**Walk-in customers:**
```typescript
const walkinPatients = pets.filter(pet => pet.isWalkIn === true);
```

**Registered patients:**
```typescript
const registeredPatients = pets.filter(pet => !pet.isWalkIn);
```

## Future Enhancements

This field enables:
1. **Split view in Patients tab** - Display walk-in vs registered patients in separate columns
2. **Reporting** - Generate reports showing walk-in customer statistics
3. **Filtering** - Add filter buttons to show only walk-in or registered patients
4. **Analytics** - Track conversion rate from walk-in to registered patients

## Files Modified

1. `shared/schema.ts` - Database schema
2. `client/types/index.ts` - TypeScript interface
3. `client/screens/AddPetScreen.tsx` - Add patient form
4. `client/screens/PetInfoTab.tsx` - Edit patient info
5. `client/screens/WalkinInvoiceScreen.tsx` - Walk-in invoice handling
6. `migrate-add-walkin-field.sql` - Database migration (new)

## Testing Checklist

- [ ] Migration runs successfully on all clinic databases
- [ ] Add new patient with walk-in toggle set to "Yes"
- [ ] Add new patient with walk-in toggle set to "No" (default)
- [ ] Edit existing patient and change walk-in status
- [ ] Create walk-in invoice and verify patient is marked as walk-in
- [ ] Verify data persists after page refresh
- [ ] Check that walk-in field is included in server API calls
- [ ] Verify database shows correct `is_walk_in` values

## Notes

- The field defaults to `false` (not a walk-in customer) for backward compatibility
- Existing patients will have `isWalkIn = false` until manually updated
- The server routes automatically handle the field through `req.body` spreading
- The `serializePetForApi` function includes `isWalkIn` via the spread operator
