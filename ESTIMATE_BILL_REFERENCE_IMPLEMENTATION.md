# Estimate Bill Reference System Implementation

## Overview
The Estimate Bill Screen now generates auto-incrementing reference numbers with a standardized format that makes estimates easily retrievable in the Billing Tab.

## Reference Number Format
**Format:** `CLINIC_INITIALS-MONTH_INITIALS-EST-SEQUENCE_NUMBER`

**Example:** `PETP-JAN-EST-001`

### Component Breakdown:
1. **CLINIC_INITIALS** (4 letters): First 4 letters of clinic name (uppercase)
   - "Pet Paradise" → "PETP"
   - "Animal Care" → "ANIM"
   - "Vet" → "VETX" (padded with X if less than 4 chars)

2. **MONTH_INITIALS** (3 letters): Current month abbreviation
   - January → "JAN"
   - February → "FEB"
   - December → "DEC"

3. **EST**: Fixed identifier for Estimate bills

4. **SEQUENCE_NUMBER** (3 digits): Auto-incrementing counter
   - Starts at 001 for the first estimate each month
   - Increments by 1 for each new estimate in the same clinic for that month
   - Resets each month

## Implementation Details

### Files Created/Modified:

#### 1. New Utility File: `client/lib/estimateBillUtils.ts`
Contains all estimate bill reference generation and retrieval logic:

- **`generateEstimateBillReference(clinicName)`** - Generates next reference number
  - Takes clinic name as input
  - Returns formatted reference number string
  - Automatically increments sequence based on existing estimates

- **`getEstimateByReference(referenceNumber)`** - Retrieves estimate by ref
  - Used in Billing Tab to lookup estimate details
  - Returns complete bill object with all details (items, discounts, tax, etc.)
  - Returns null if not found

- **`getEstimatesByClinic(clinicName)`** - Gets all estimates for a clinic
  - Returns array of estimates sorted by date (newest first)
  - Filters by clinic initials

- **`parseEstimateReference(referenceNumber)`** - Parses reference structure
  - Extracts clinic, month, and sequence from reference
  - Useful for validation and UI display

#### 2. Updated: `client/screens/EstimateBillScreen.tsx`
- Reference number is now **auto-generated and non-editable**
- Shows as read-only display field instead of text input
- Reference is generated on screen load
- All form details are saved with the estimate:
  - Line items with descriptions, quantities, unit prices
  - Discount percentage and calculated amount
  - Tax percentage
  - All payment entries
  - Notes and other metadata

#### 3. Updated: `client/lib/storage.ts`
The `addEstimate()` function now stores complete bill details:
```javascript
{
  id: string,
  petId: string,
  ref: string,              // Auto-generated reference
  date: string,
  status: string,           // 'draft', 'issued', 'paid', etc.
  responsible: string,      // Staff member name
  items: BillLineItem[],    // All line items
  discountPercent: number,
  discountAmount: number,
  taxPercent: number,
  subtotal: number,
  total: number,
  payments: PaymentEntry[],
  notes: string,
}
```

## Usage in Billing Tab

### To Retrieve an Estimate by Reference Number:

```typescript
import { getEstimateByReference } from '@/lib/estimateBillUtils';

// In your BillingTab or wherever you need estimate details:
const estimateRef = 'PETP-JAN-EST-001'; // User enters or scans this
const estimate = await getEstimateByReference(estimateRef);

if (estimate) {
  // Use all the estimate details:
  console.log(estimate.items);          // Line items
  console.log(estimate.discountPercent); // Discount %
  console.log(estimate.taxPercent);      // Tax %
  console.log(estimate.total);           // Total amount
  console.log(estimate.responsible);     // Responsible staff
  console.log(estimate.notes);           // Additional notes
} else {
  Alert.alert('Not Found', 'Estimate bill reference not found');
}
```

### To Get All Estimates for a Clinic:

```typescript
import { getEstimatesByClinic } from '@/lib/estimateBillUtils';

const clinicName = 'Pet Paradise';
const allEstimates = await getEstimatesByClinic(clinicName);
// Returns array sorted by date (newest first)
```

### To Parse and Validate a Reference:

```typescript
import { parseEstimateReference } from '@/lib/estimateBillUtils';

const ref = 'PETP-JAN-EST-001';
const parsed = parseEstimateReference(ref);

if (parsed) {
  console.log(parsed.clinic);   // 'PETP'
  console.log(parsed.month);    // 'JAN'
  console.log(parsed.sequence); // 1
} else {
  console.log('Invalid reference format');
}
```

## Database Integration (Future)

When integrating with the backend database, create an `estimate_bills` table:

```sql
CREATE TABLE estimate_bills (
  id VARCHAR PRIMARY KEY,
  clinic_id VARCHAR NOT NULL,
  patient_id VARCHAR NOT NULL,
  reference_number VARCHAR(20) NOT NULL UNIQUE,
  
  -- Form details
  date DATE NOT NULL,
  status VARCHAR(20),
  responsible_staff VARCHAR NOT NULL,
  notes TEXT,
  
  -- Billing details
  subtotal NUMERIC(10,2),
  discount_percent NUMERIC(5,2),
  discount_amount NUMERIC(10,2),
  tax_percent NUMERIC(5,2),
  total NUMERIC(10,2),
  
  -- Line items (can be stored as JSONB or in separate table)
  line_items JSONB,
  payments JSONB,
  
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Index for fast lookups by reference
CREATE INDEX idx_estimate_ref ON estimate_bills(reference_number);
```

## Key Features

✅ **Auto-generated**: Reference number created automatically on screen load
✅ **Non-editable**: Users cannot modify the reference number
✅ **Clinic-specific**: Each clinic has its own prefix
✅ **Monthly reset**: Sequence resets each month
✅ **Unique**: Every estimate has a unique reference number
✅ **Retrievable**: Full estimate details can be recalled from billing tab
✅ **Complete storage**: All form details stored with estimate
✅ **Date-based**: Reference includes month for easy temporal organization

## Testing Checklist

- [ ] Create first estimate of the month → Should be `CLINIC-MONTH-EST-001`
- [ ] Create second estimate same month → Should be `CLINIC-MONTH-EST-002`
- [ ] Create estimate in different month → Sequence should restart at 001
- [ ] Retrieve estimate by reference → Should return all saved details
- [ ] Edit and re-save estimate → Reference should remain unchanged
- [ ] Check estimate appears in billing tab → Should be listed and searchable
- [ ] Convert estimate to bill → Reference should be preserved or mapped

## Notes

- The clinic name is obtained from the authenticated user's doctor object
- Falls back to 'PetClinic' if clinic name not available
- Sequence increments by 1 each time a new estimate is created
- All existing estimates are queried to determine the next sequence number
- Reference is calculated in UTC time (based on new Date().getMonth())
