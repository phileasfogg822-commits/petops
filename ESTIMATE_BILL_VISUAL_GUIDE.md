# Estimate Bill Reference System - Visual Guide

## Flow Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                     EstimateBillScreen                          │
│                                                                 │
│  1. User opens screen                                          │
│  2. useEffect triggers                                         │
│     ├─> loadStaff()                                            │
│     └─> generateReference()                                    │
│                                                                │
│  generateReference() calls:                                    │
│  ┌──────────────────────────────────────────────┐             │
│  │ generateEstimateBillReference(clinicName)    │             │
│  │                                              │             │
│  │ 1. Extract clinic initials (first 4 letters) │             │
│  │ 2. Get current month (3-letter abbr.)       │             │
│  │ 3. Query all existing estimates             │             │
│  │ 4. Filter by CLINIC-MONTH-EST-*            │             │
│  │ 5. Find highest sequence number             │             │
│  │ 6. Increment by 1                          │             │
│  │ 7. Format with leading zeros                │             │
│  │ 8. Return: CLINIC-MONTH-EST-NUMBER         │             │
│  └──────────────────────────────────────────────┘             │
│                                                                │
│  Reference displayed in non-editable view                      │
│  Example: PETP-JAN-EST-001                                    │
│                                                                │
│  User fills in:                                                │
│  ├─ Date                                                       │
│  ├─ Responsible Staff                                          │
│  ├─ Line Items (desc, qty, price)                             │
│  ├─ Discount %                                                 │
│  ├─ Tax %                                                      │
│  └─ Notes                                                      │
│                                                                │
│  On Save:                                                      │
│  ├─> Create payload with all details                          │
│  ├─> Include auto-generated reference                         │
│  ├─> Call storage.addEstimate(payload)                        │
│  └─> Show success with reference number                       │
└─────────────────────────────────────────────────────────────────┘
```

## Reference Number Generation Example

```
Clinic Name: "Pet Paradise"
Current Date: January 29, 2025

STEP 1: Extract clinic initials
"Pet Paradise" → Remove spaces → "PetParadise"
Get first 4 chars → "PetP"
Uppercase → "PETP"
(Already 4 chars, no padding needed)

STEP 2: Get month
new Date().getMonth() → 0 (January)
monthNames[0] → "JAN"

STEP 3: Query existing estimates
[
  { ref: "PETP-JAN-EST-001", ... },
  { ref: "PETP-JAN-EST-002", ... },
  { ref: "PETP-DEC-EST-001", ... }  // Different month, ignored
]

STEP 4: Filter by month and clinic
"PETP-JAN-EST-*" matches:
  - PETP-JAN-EST-001 ✓
  - PETP-JAN-EST-002 ✓
  (Others don't match)

STEP 5: Extract sequence numbers
001 → 1
002 → 2
Max: 2

STEP 6: Increment
nextSequence = 2 + 1 = 3

STEP 7: Format with zeros
String(3).padStart(3, '0') → "003"

RESULT: PETP-JAN-EST-003
```

## Data Storage Structure

```
AsyncStorage
└─ '@petclinic/bills:estimates' (Array of Bill objects)
   │
   ├─ [0] {
   │  "id": "est-1234567890",
   │  "ref": "PETP-JAN-EST-001",
   │  "petId": "pet-123",
   │  "date": "2025-01-28",
   │  "status": "draft",
   │  "responsible": "Dr. Sarah Johnson",
   │  "items": [
   │    {
   │      "id": "line-001",
   │      "description": "Consultation",
   │      "category": "service",
   │      "quantity": 1,
   │      "unitPrice": 500,
   │      "lineTotal": 500
   │    }
   │  ],
   │  "subtotal": 500,
   │  "discountPercent": 10,
   │  "discountAmount": 50,
   │  "taxPercent": 5,
   │  "total": 525,
   │  "payments": [],
   │  "notes": "Follow up next week"
   │ }
   │
   ├─ [1] {
   │  "id": "est-1234567891",
   │  "ref": "PETP-JAN-EST-002",
   │  ... (same structure)
   │ }
   │
   └─ [2] {
      "id": "est-1234567892",
      "ref": "PETP-FEB-EST-001",  ← Different month, sequence resets
      ... (same structure)
     }
```

## Retrieval Flow (Billing Tab)

```
┌─────────────────────────────────────────────────────┐
│              BillingTab / Billing Screen            │
│                                                     │
│  User enters estimate reference:                    │
│  Input: "PETP-JAN-EST-001"                         │
│                                                     │
│  ┌─────────────────────────────────────────────┐  │
│  │ await getEstimateByReference(refNumber)     │  │
│  │                                             │  │
│  │ 1. Get all estimates from storage           │  │
│  │ 2. Find estimate matching ref               │  │
│  │ 3. If found, return complete object         │  │
│  │ 4. If not found, return null                │  │
│  └─────────────────────────────────────────────┘  │
│                                                     │
│  Returned data:                                     │
│  {                                                  │
│    id: "est-1234567890",                           │
│    ref: "PETP-JAN-EST-001",                       │
│    items: [...],                                   │
│    discountPercent: 10,                            │
│    taxPercent: 5,                                  │
│    total: 525,                                     │
│    ... (all details)                               │
│  }                                                  │
│                                                     │
│  Populate form fields:                              │
│  ├─ setItems(estimate.items)                       │
│  ├─ setDiscountPercent(estimate.discountPercent)  │
│  ├─ setTaxPercent(estimate.taxPercent)            │
│  ├─ setNotes(estimate.notes)                       │
│  └─ ... (other fields)                             │
│                                                     │
│  User can now:                                      │
│  ├─ Review estimate details                        │
│  ├─ Modify if needed                              │
│  ├─ Convert to invoice                            │
│  └─ Process payment                                │
└─────────────────────────────────────────────────────┘
```

## Monthly Sequence Reset Pattern

```
JANUARY 2025 - Pet Paradise (PETP)
├─ PETP-JAN-EST-001
├─ PETP-JAN-EST-002
├─ PETP-JAN-EST-003
└─ PETP-JAN-EST-004

FEBRUARY 2025 - Pet Paradise (PETP)
├─ PETP-FEB-EST-001  ← Resets to 001
├─ PETP-FEB-EST-002
└─ PETP-FEB-EST-003

MARCH 2025 - Pet Paradise (PETP)
├─ PETP-MAR-EST-001  ← Resets to 001
└─ PETP-MAR-EST-002

        ↓ DIFFERENT CLINIC ↓

JANUARY 2025 - Animal Hospital (ANIM)
├─ ANIM-JAN-EST-001  ← Different prefix
└─ ANIM-JAN-EST-002
```

## File Dependencies

```
client/
├─ lib/
│  ├─ estimateBillUtils.ts          ← NEW: Reference generation & retrieval
│  └─ storage.ts                    ← UPDATED: Save estimate data
│
├─ screens/
│  ├─ EstimateBillScreen.tsx        ← UPDATED: Auto-generate reference
│  ├─ PetBillingTab.tsx
│  └─ tabs/
│     └─ BillingTab.tsx              ← Can use getEstimateByReference()
│
├─ contexts/
│  └─ AuthContext.tsx               ← Provides clinic name via doctor object
│
└─ types/
   └─ index.ts                       ← Bill interface definitions
```

## Function Call Sequence

### Creating an Estimate

```
EstimateBillScreen Opens
    ↓
useEffect() hook runs
    ├─ loadStaff() ─→ storage.getStaff()
    └─ generateReference()
        ↓
    generateEstimateBillReference(clinicName)
        ├─ Extract clinic initials: "PETP"
        ├─ Get month: "JAN"
        ├─ Get estimates from storage: [est1, est2, ...]
        ├─ Filter: "PETP-JAN-EST-*"
        ├─ Find max sequence: 2
        ├─ Increment: 3
        └─ Return: "PETP-JAN-EST-003"
    ↓
Display reference (non-editable)
    ↓
User fills form and clicks Save
    ↓
handleSave()
    ├─ Create payload with all data
    ├─ Include ref: "PETP-JAN-EST-003"
    └─ storage.addEstimate(payload)
        ↓
    AsyncStorage saves complete estimate
```

### Retrieving an Estimate

```
BillingTab User enters reference
    ↓
"PETP-JAN-EST-001"
    ↓
loadEstimateByReference(ref)
    ↓
getEstimateByReference(ref)
    ├─ Get all estimates from storage
    ├─ Find matching estimate
    └─ Return complete estimate object
    ↓
Populate form fields
    ├─ Date, Items, Discount, Tax, etc.
    └─ Display estimate details
```

## Reference Format Breakdown

```
PETP   -   JAN   -   EST   -   001
 │         │        │        │
 │         │        │        └─ Sequence (3 digits, auto-incrementing)
 │         │        └───────── Fixed identifier for Estimate bills
 │         └────────────────── Month (3 letters: JAN, FEB, ..., DEC)
 └──────────────────────────── Clinic (4 letters from clinic name)
```

## Example References

```
Clinic: Pet Paradise
├─ Jan 1st:  PETP-JAN-EST-001
├─ Jan 2nd:  PETP-JAN-EST-002
├─ Jan 3rd:  PETP-JAN-EST-003
└─ Feb 1st:  PETP-FEB-EST-001 ← Reset to 001

Clinic: Vet Care Plus  
├─ Jan 1st:  VETC-JAN-EST-001
├─ Jan 2nd:  VETC-JAN-EST-002
└─ Feb 1st:  VETC-FEB-EST-001 ← Reset to 001

Clinic: Animal Hospital (4+ chars, uses first 4)
├─ Jan 1st:  ANIM-JAN-EST-001
└─ Feb 1st:  ANIM-FEB-EST-001

Clinic: Vet (less than 4 chars, padded with X)
├─ Jan 1st:  VETX-JAN-EST-001
└─ Feb 1st:  VETX-FEB-EST-001
```
