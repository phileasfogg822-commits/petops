# Billing System - Quick Reference Guide

## Reference Format
```
PETP-JAN-EST-001
│    │   │   └─ Sequence (001-999, resets monthly)
│    │   └────── Type (EST=Estimate, INV=Invoice)
│    └────────── Month (JAN, FEB, MAR, etc.)
└─────────────── Clinic Name (first 4 letters)
```

## How It Works

### 1. Creating Estimates/Invoices
**EstimateBillScreen** (Quick Action):
- Reference **automatically generated**
- **Non-editable** display
- Example: `PETP-JAN-EST-001`

**BillingTab**:
- Can create or edit manually
- Reference is **editable** in edit mode
- Can modify if needed

### 2. Searching Bills
**Search Bar in BillingTab**:
```
Type: PETP          → Shows all PETP bills
Type: PETP-JAN      → Shows all January bills
Type: PETP-JAN-EST  → Shows all January estimates
Type: PETP-JAN-EST-001 → Shows exact bill
```
- Search is **instant** (no need to press enter)
- Case-insensitive
- Supports **partial matching**

### 3. Viewing Bill Details
Click **"View"** button to see:
- Reference number and date
- All items with descriptions
- Quantity, unit price, line total
- Per-item discounts (% and amount)
- Form-level discount and tax
- Final total

## File Changes

| File | Change | Purpose |
|------|--------|---------|
| `estimateBillUtils.ts` | Enhanced reference generation | Support both EST and INV types |
| `EstimateForm.tsx` | Non-editable reference display | Display auto-generated refs |
| `EstimateBillScreen.tsx` | Added route parameter support | Support INV and EST modes |
| `BillingTab.tsx` | Added search and View button | Instant search and bill viewing |

## Key Functions

### Generate Reference
```typescript
import { generateBillReference } from '@/lib/estimateBillUtils';

// For Estimate
const ref = await generateBillReference("Pet Paradise", "EST");
// Returns: PETP-JAN-EST-001

// For Invoice
const ref = await generateBillReference("Pet Paradise", "INV");
// Returns: PETP-JAN-INV-001
```

### Search Bills
```typescript
import { searchBillByReference } from '@/lib/estimateBillUtils';

// Partial search
const results = await searchBillByReference("PETP-JAN", false);

// Exact search
const results = await searchBillByReference("PETP-JAN-EST-001", true);
```

## Monthly Reset Example

```
January Bills Created:
✓ PETP-JAN-EST-001  (Estimate)
✓ PETP-JAN-EST-002  (Estimate)
✓ PETP-JAN-INV-001  (Invoice)
✓ PETP-JAN-INV-002  (Invoice)

February (Auto-Reset):
✓ PETP-FEB-EST-001  (Sequence resets to 001)
✓ PETP-FEB-INV-001  (Sequence resets to 001)
```

## Status

✅ **Reference Generation**: Working
✅ **Auto-Increment**: Working
✅ **Monthly Reset**: Working
✅ **Instant Search**: Working
✅ **View Bills**: Working
✅ **Database Storage**: Working

## Common Tasks

### Display a Bill Reference
```tsx
<ThemedText>{bill.ref}</ThemedText>
// Output: PETP-JAN-EST-001
```

### Format Display with Date
```tsx
<ThemedText>{bill.ref} • {bill.date}</ThemedText>
// Output: PETP-JAN-EST-001 • 2026-01-29
```

### Check Reference Format
```typescript
// Valid format check
const isValid = /^[A-Z]{4}-[A-Z]{3}-(EST|INV)-\d{3}$/.test(ref);
// PETP-JAN-EST-001 → true
```

## Notes

- References are **unique within each month and type**
- Each clinic has its own reference sequence
- Sequences **never overlap** between EST and INV
- Search is **case-insensitive**
- View modal shows **all bill details** in formatted view
- Bills are **immediately stored** in database after save

---
**Last Updated**: January 30, 2026
