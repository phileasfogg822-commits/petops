# Billing Reference System - Visual Examples & Flow Diagrams

## Reference Number Format Explained

### Visual Breakdown
```
┌─────────────────────────────────────────────────────────────────┐
│                    PETP-JAN-EST-001                              │
├─────────────────────────────────────────────────────────────────┤
│  PETP          │  JAN          │  EST       │  001               │
├─────────────────────────────────────────────────────────────────┤
│  Clinic Name   │  Month        │  Type      │  Sequence          │
│  (4 chars)     │  (3 chars)    │  (3 chars) │  (3 digits)        │
├─────────────────────────────────────────────────────────────────┤
│  Pet Paradise  │  January      │  Estimate  │  1st Bill This     │
│  → PETP        │  → JAN        │  → EST     │  Month & Type      │
│                │               │            │  → 001             │
└─────────────────────────────────────────────────────────────────┘
```

---

## Example Flow: Creating an Estimate

### Step 1: Open EstimateBillScreen
```
┌─────────────────────────────────────┐
│     Home Screen                     │
│                                     │
│  [New Estimate] [New Invoice]       │
│        ↓                            │
└─────────────────────────────────────┘
```

### Step 2: Reference Generated
```
┌─────────────────────────────────────┐
│   EstimateBillScreen Loading...     │
│                                     │
│   Clinic: "Pet Paradise"            │
│   Generating reference...           │
│                                     │
│   ✓ Query database: PETP-JAN-EST-*  │
│   ✓ Found existing: 001, 002        │
│   ✓ Next sequence: 003              │
│   ✓ Result: PETP-JAN-EST-003        │
│                                     │
│   Loading complete!                 │
└─────────────────────────────────────┘
```

### Step 3: Form Display
```
┌──────────────────────────────────────────────────┐
│        New Estimate                              │
├──────────────────────────────────────────────────┤
│                                                  │
│ Reference (Auto-generated)                       │
│ ┌────────────────────────────────────────────┐  │
│ │ PETP-JAN-EST-003  ← Read-only, non-editable│  │
│ └────────────────────────────────────────────┘  │
│                                                  │
│ Date: [2026-01-29]                              │
│ Responsible Staff: [Dr. Sarah Johnson ▼]        │
│                                                  │
│ ─────────────────────────────────────────────   │
│                                                  │
│ Items:                                           │
│ [💊 Medicine] [🔧 Procedure] [💉 Vaccination]   │
│                                                  │
│ Discount: [0]%                                   │
│ Tax: [18]%                                       │
│                                                  │
│ [Save]  [Cancel]                                │
│                                                  │
└──────────────────────────────────────────────────┘
```

### Step 4: Add Items & Save
```
Items Added:
├─ Aspirin 500mg
│  ├─ Qty: 2
│  ├─ Price: Rs 150 each
│  ├─ Discount: 10% (Rs 30)
│  └─ Line Total: Rs 270
│
└─ Surgical Procedure
   ├─ Qty: 1
   ├─ Price: Rs 5000
   ├─ Discount: 0%
   └─ Line Total: Rs 5000

Form Totals:
├─ Subtotal: Rs 5270
├─ Discount (5%): -Rs 264
├─ Tax (18%): Rs 900
└─ TOTAL: Rs 5906

✓ Save Bill
```

### Step 5: Stored in Database
```
Database Storage:
{
  id: "est-1706567890000",
  ref: "PETP-JAN-EST-003",  ← Reference stored
  date: "2026-01-29",
  items: [ ... ],
  discountPercent: 5,
  taxPercent: 18,
  total: 5906,
  ...
}

✓ Ready for search and view
```

---

## Example Flow: Creating an Invoice

### Difference from Estimate
```
EstimateBillScreen with route parameter:
  isInvoice: false  → Generates EST-XXX
  isInvoice: true   → Generates INV-XXX

Result Comparison:
┌────────────────────────────────────────┐
│  Estimate Mode        │  Invoice Mode   │
├────────────────────────────────────────┤
│  PETP-JAN-EST-001     │  PETP-JAN-INV-001
│  PETP-JAN-EST-002     │  PETP-JAN-INV-002
│  PETP-JAN-EST-003     │  PETP-JAN-INV-001
│    (independent       │    (independent
│     sequence)         │     sequence)
└────────────────────────────────────────┘
```

---

## Example Flow: Searching & Viewing Bills

### Step 1: Open BillingTab
```
┌──────────────────────────────────────────┐
│        BillingTab                        │
│ [Invoices]  [Estimates]                  │
├──────────────────────────────────────────┤
│                                          │
│ Search by Reference                      │
│ ┌──────────────────────────────────────┐ │
│ │ PETP-JAN...                          │ │  (User typing)
│ └──────────────────────────────────────┘ │
│ Found 5 results                          │
│                                          │
│ Bills matching "PETP-JAN":               │
│ ├─ PETP-JAN-EST-001 • 2026-01-01        │
│ ├─ PETP-JAN-EST-002 • 2026-01-05        │
│ ├─ PETP-JAN-EST-003 • 2026-01-10        │
│ ├─ PETP-JAN-INV-001 • 2026-01-15        │
│ └─ PETP-JAN-INV-002 • 2026-01-20        │
│                                          │
└──────────────────────────────────────────┘
```

### Step 2: Search Results Narrowing
```
As user types more:

Search: "PETP-JAN-EST"
Results: 3 matching
├─ PETP-JAN-EST-001
├─ PETP-JAN-EST-002
└─ PETP-JAN-EST-003

Search: "PETP-JAN-EST-001"
Results: 1 matching
└─ PETP-JAN-EST-001  ← Exact match found!
```

### Step 3: Click View Button
```
Bill Card:
┌────────────────────────────────────────────┐
│ PETP-JAN-EST-001 • 2026-01-10              │
│ 2 items • Total: Rs 5906.00                │
│                                            │
│ [👁️ View] [✏️ Edit] [🗑️ Delete]            │
│          ↓ Click View                      │
└────────────────────────────────────────────┘
```

### Step 4: View Modal Opens
```
┌─────────────────────────────────────────────────┐
│ PETP-JAN-EST-001                          [×]   │
├─────────────────────────────────────────────────┤
│                                                  │
│ Date: 2026-01-10       Status: DRAFT            │
│ Responsible: Dr. Sarah Johnson                  │
│                                                  │
│ ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━   │
│ Items (2)                                        │
│                                                  │
│ ┌──────────────────────────────────────────┐   │
│ │ Aspirin 500mg                            │   │
│ │ Qty: 2  |  Price: Rs 150                 │   │
│ │ Discount: 10%  |  - Rs 30                │   │
│ │ Line Total: Rs 270                       │   │
│ └──────────────────────────────────────────┘   │
│                                                  │
│ ┌──────────────────────────────────────────┐   │
│ │ Surgical Procedure                       │   │
│ │ Qty: 1  |  Price: Rs 5000                │   │
│ │ Discount: 0%  |  - Rs 0                  │   │
│ │ Line Total: Rs 5000                      │   │
│ └──────────────────────────────────────────┘   │
│                                                  │
│ ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━   │
│ Subtotal:                    Rs 5270.00        │
│ Discount (5%):              -Rs 264.00         │
│ Tax (18%):                   Rs 900.00         │
│ ─────────────────────────────────────────      │
│ TOTAL:                       Rs 5906.00        │
│                                                  │
│ ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━   │
│ Notes: Follow-up after 3 days                   │
│                                                  │
│                    [Close]                      │
│                                                  │
└─────────────────────────────────────────────────┘
```

---

## Monthly Reset Example

### January Bills
```
Created during January:
┌──────────────────────────┐
│  Date    │   Reference    │
├──────────────────────────┤
│ 01/01    │ PETP-JAN-EST-001
│ 01/05    │ PETP-JAN-EST-002
│ 01/10    │ PETP-JAN-EST-003
│ 01/12    │ PETP-JAN-INV-001
│ 01/20    │ PETP-JAN-INV-002
│ 01/25    │ PETP-JAN-EST-004
└──────────────────────────┘
```

### February Bills (Auto-Reset)
```
Created during February:
┌──────────────────────────┐
│  Date    │   Reference    │
├──────────────────────────┤
│ 02/01    │ PETP-FEB-EST-001  ← Resets to 001
│ 02/03    │ PETP-FEB-EST-002
│ 02/05    │ PETP-FEB-INV-001  ← Resets to 001
│ 02/10    │ PETP-FEB-EST-003
│ 02/15    │ PETP-FEB-INV-002
└──────────────────────────┘

Note: EST and INV sequences reset independently
```

### Key Points
```
✓ January ends with EST-004, INV-002
✓ February starts with EST-001, INV-001 (auto-reset)
✓ No conflicts or overlaps
✓ Clean organization by month
✓ Sequence counters are independent per type
```

---

## Search Matching Examples

### Exact Match
```
Database Bills:
├─ PETP-JAN-EST-001
├─ PETP-JAN-EST-002
├─ PETP-JAN-INV-001
├─ PETP-FEB-EST-001
└─ ABCD-JAN-EST-001

Search: "PETP-JAN-EST-001"
Result: ✓ PETP-JAN-EST-001 (1 match)
```

### Clinic Name Match
```
Search: "PETP"
Results:
├─ PETP-JAN-EST-001  ✓
├─ PETP-JAN-EST-002  ✓
├─ PETP-JAN-INV-001  ✓
├─ PETP-FEB-EST-001  ✓
└─ ABCD-JAN-EST-001  ✗

Matched 4 bills
```

### Clinic + Month Match
```
Search: "PETP-JAN"
Results:
├─ PETP-JAN-EST-001  ✓
├─ PETP-JAN-EST-002  ✓
├─ PETP-JAN-INV-001  ✓
├─ PETP-FEB-EST-001  ✗
└─ ABCD-JAN-EST-001  ✗

Matched 3 bills
```

### Clinic + Month + Type Match
```
Search: "PETP-JAN-EST"
Results:
├─ PETP-JAN-EST-001  ✓
├─ PETP-JAN-EST-002  ✓
├─ PETP-JAN-INV-001  ✗
├─ PETP-FEB-EST-001  ✗
└─ ABCD-JAN-EST-001  ✗

Matched 2 bills
```

---

## Database Storage & Retrieval

### Saved Bill Structure
```
{
  id: "est-1706567890123",
  
  // Reference info
  ref: "PETP-JAN-EST-001",
  
  // Timeline
  date: "2026-01-29",
  
  // Classification
  status: "draft",
  responsible: "Dr. Sarah Johnson",
  
  // Items with per-item discounts
  items: [
    {
      id: "item-1",
      description: "Aspirin 500mg",
      quantity: 2,
      unitPrice: 150,
      lineTotal: 270,
      discountPercent: 10,
      discountAmount: 30
    },
    {
      id: "item-2",
      description: "Surgical Procedure",
      quantity: 1,
      unitPrice: 5000,
      lineTotal: 5000,
      discountPercent: 0,
      discountAmount: 0
    }
  ],
  
  // Form-level discount & tax
  discountPercent: 5,
  discountAmount: 264,
  taxPercent: 18,
  
  // Calculations
  subtotal: 5270,
  total: 5906,
  
  // Additional info
  notes: "Follow-up after 3 days",
  payments: []
}
```

### Retrieval from Database
```
// Search by clinic name
const petParadiseBills = await searchBillByReference("PETP", false);
// Returns all bills starting with PETP

// Search by specific reference
const bill = await searchBillByReference("PETP-JAN-EST-001", true);
// Returns exact bill if exists

// Get all estimates for a pet
const estimates = await storage.getEstimates(petId);
// Returns array of all estimates

// Get all invoices for a pet
const invoices = await storage.getBills(petId);
// Returns array of all invoices
```

---

## Reference Generation Algorithm Flow

### Pseudocode
```
function generateBillReference(clinicName, type) {
  // 1. Extract clinic initials
  clinicInitials = clinicName
    .remove_spaces()
    .substring(0, 4)
    .uppercase()
    .pad_to_4_chars('X')
  // Result: "PETP"
  
  // 2. Get current month
  currentMonth = today_date()
    .get_month_name()
    .substring(0, 3)
    .uppercase()
  // Result: "JAN"
  
  // 3. Query database
  allBills = database.get_all_bills()
  prefix = clinicInitials + "-" + currentMonth + "-" + type + "-"
  matchingBills = filter_bills_by_prefix(prefix)
  
  // 4. Find max sequence
  sequences = extract_sequences(matchingBills)
  // If EST-001 and EST-002 exist, sequences = [1, 2]
  
  // 5. Calculate next
  nextNumber = max(sequences) + 1
  // If max was 2, next is 3
  // If no bills exist, next is 1
  
  // 6. Format with zeros
  paddedSequence = nextNumber.pad_left_zeros(3)
  // Result: "001" or "003"
  
  // 7. Build reference
  reference = clinicInitials + "-" + currentMonth + "-" + type + "-" + paddedSequence
  // Result: "PETP-JAN-EST-003"
  
  return reference
}
```

---

## Real-World Scenario

### Clinic: "Pet Paradise Veterinary Clinic"

#### Week 1 (January)
```
Mon 01/01: PETP-JAN-EST-001 (Estimate for Max)
Wed 01/03: PETP-JAN-EST-002 (Estimate for Bella)
Thu 01/04: PETP-JAN-INV-001 (Invoice for Max)
Fri 01/05: PETP-JAN-INV-002 (Invoice for Bella)

Total: 2 estimates, 2 invoices
```

#### Week 2 (January)
```
Mon 01/08: PETP-JAN-EST-003 (Estimate for Buddy)
Tue 01/09: PETP-JAN-EST-004 (Estimate for Luna)
Wed 01/10: PETP-JAN-INV-003 (Invoice for Max)

Total: 4 estimates, 3 invoices
```

#### Week 1 (February) - Auto-Reset
```
Mon 02/01: PETP-FEB-EST-001 (Estimate for Rocky)
           ↑ Resets to 001, not 005
           
Wed 02/03: PETP-FEB-INV-001 (Invoice for Buddy)
           ↑ Resets to 001, not 004

Benefits:
• Clean monthly organization
• Easy year-end reporting
• Prevents sequence inflation
```

---

**Created**: January 30, 2026
**Status**: ✅ Complete Reference
