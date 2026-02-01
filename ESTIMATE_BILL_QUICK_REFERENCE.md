# Estimate Bill Reference - Quick Reference

## What Changed?

The Estimate Bill Screen now automatically generates **non-editable** reference numbers in a standardized format.

## Reference Number Format

**`CLINIC-MONTH-EST-NUMBER`**

| Part | Example | Description |
|------|---------|-------------|
| CLINIC | `PETP` | First 4 letters of clinic name (uppercase) |
| MONTH | `JAN` | Current month abbreviation (3 letters) |
| EST | `EST` | Fixed identifier for Estimate bills |
| NUMBER | `001` | Auto-incrementing sequence (3 digits) |

**Full Example:** `PETP-JAN-EST-001`

## How It Works

### When Creating an Estimate:
1. Open "Create New Estimate" screen
2. Reference number auto-generates and displays (non-editable)
3. Fill in all other details (staff, items, discount, tax, etc.)
4. Save the estimate
5. Reference number is stored with complete bill details

### When Retrieving from Billing Tab:
```typescript
import { getEstimateByReference } from '@/lib/estimateBillUtils';

// User enters or scans: PETP-JAN-EST-001
const estimate = await getEstimateByReference('PETP-JAN-EST-001');

// Returns complete estimate with all details:
// - All line items
// - Discount percentage and amount
// - Tax percentage
// - Total amount
// - Staff member responsible
// - Notes and other metadata
```

## Key Rules

✅ **Auto-generated** - Cannot be edited by user
✅ **Unique** - Never duplicates
✅ **Sequential** - Increments by 1 per estimate
✅ **Monthly reset** - Sequence restarts each month
✅ **Clinic-specific** - Each clinic has own prefix
✅ **Complete storage** - All form details saved with estimate

## Monthly Sequence Examples

**January (Clinic: Pet Paradise)**
- First estimate: `PETP-JAN-EST-001`
- Second estimate: `PETP-JAN-EST-002`
- Third estimate: `PETP-JAN-EST-003`

**February (same clinic)**
- First estimate: `PETP-FEB-EST-001` ← Resets to 001
- Second estimate: `PETP-FEB-EST-002`

**January (different clinic: Animal Hospital)**
- First estimate: `ANIM-JAN-EST-001` ← Different prefix
- Second estimate: `ANIM-JAN-EST-002`

## Data Stored With Each Estimate

```javascript
{
  ref: "PETP-JAN-EST-001",           // Auto-generated reference
  date: "2025-01-29",                // Estimate date
  status: "draft",                   // draft | issued | paid | etc.
  responsible: "Dr. Sarah Johnson",  // Staff member
  
  // Line items
  items: [
    {
      description: "Consultation",
      quantity: 1,
      unitPrice: 500,
      category: "service"
    },
    // ... more items
  ],
  
  // Billing details
  discountPercent: 10,               // Discount percentage
  discountAmount: 50,                // Calculated discount amount
  taxPercent: 5,                     // Tax percentage
  subtotal: 500,                     // Before discount
  total: 525,                        // Final amount (subtotal - discount + tax)
  
  // Optional
  payments: [],                      // Payment entries if partial paid
  notes: "See patient next week",    // Additional notes
  petId: "pet-123"                   // Associated pet
}
```

## Files Modified

1. **New:** `client/lib/estimateBillUtils.ts`
   - All reference generation and retrieval logic
   
2. **Updated:** `client/screens/EstimateBillScreen.tsx`
   - Auto-generate reference on load
   - Display as non-editable field
   - Save complete estimate data

## Using in Billing Tab

To recall an estimate in the Billing Tab:

```typescript
import { getEstimateByReference } from '@/lib/estimateBillUtils';

// Search/lookup function
async function loadEstimateByRef(refNumber: string) {
  const estimate = await getEstimateByReference(refNumber);
  
  if (estimate) {
    // Populate form fields from estimate data
    setDate(estimate.date);
    setItems(estimate.items);
    setDiscountPercent(estimate.discountPercent);
    setTaxPercent(estimate.taxPercent);
    setNotes(estimate.notes);
    // ... populate other fields
  }
}
```

## Examples

### First estimate of January
- Clinic: Pet Paradise
- Reference: `PETP-JAN-EST-001`

### Fifth estimate in February
- Clinic: Vet Care Plus
- Reference: `VETC-FEB-EST-005`

### Next month, sequence resets
- March, Pet Paradise
- Reference: `PETP-MAR-EST-001`

## Important Notes

⚠️ **Cannot be changed** - Reference is auto-generated and locked
⚠️ **No manual entry** - Users cannot type or edit the reference
⚠️ **Monthly reset** - Each month's count starts fresh from 001
⚠️ **Complete save** - All estimate details saved when estimate is created
