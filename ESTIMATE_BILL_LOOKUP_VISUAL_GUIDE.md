# Estimate Bill Lookup - Visual Guide

## 🎯 Feature Location

```
┌─────────────────────────────────┐
│     CLINIC COMPANION APP        │
├─────────────────────────────────┤
│ 📅 Dashboard │ 💬 Chat │ ...   │
├─────────────────────────────────┤
│ 🐾 PATIENTS  ← YOU ARE HERE     │
├─────────────────────────────────┤
│                                  │
│  [Search] ← ENHANCED WITH        │
│   "Search patients or enter      │  ESTIMATE LOOKUP
│   bill ref..."                   │
│                                  │
│  ┌──────────────────────────┐   │
│  │ ✓ Estimate Bill Found    │   │  NEW CARD APPEARS
│  │ Reference: ...          │   │  WHEN VALID REF
│  │ Date: 2025-01-28        │   │  IS ENTERED
│  │ Items: 3                │   │
│  │ Total: Rs 525.00        │   │
│  └──────────────────────────┘   │
│                                  │
│  Patient List                    │
│  ├─ Max (Owner: John)           │
│  ├─ Luna (Owner: Sarah)         │
│  └─ ...                         │
│                                  │
└─────────────────────────────────┘
```

## 📱 Screen States

### State 1: Initial - All Patients Visible
```
┌─────────────────────────────────┐
│ 🔍 Search patients or enter...  │
│    [X]                          │
├─────────────────────────────────┤
│ • Max                           │
│   Owner: John Doe              │
│   Breed: Labrador              │
│                                 │
│ • Luna                          │
│   Owner: Sarah Smith           │
│   Breed: Golden Retriever      │
│                                 │
│ • Buddy                         │
│   Owner: Mike Johnson          │
│   Breed: German Shepherd       │
│                                 │
└─────────────────────────────────┘
```

### State 2: Patient Search Active
```
┌─────────────────────────────────┐
│ 🔍 max                          │
│    [X]                          │
├─────────────────────────────────┤
│ • Max                           │
│   Owner: John Doe              │
│   Breed: Labrador              │
│                                 │
│ (No other patients shown)       │
│                                 │
│ (If no matches:)               │
│ No Patients Found              │
│ "max" doesn't match any         │
│ Add Patient                     │
└─────────────────────────────────┘
```

### State 3: Valid Estimate Reference Entered
```
┌─────────────────────────────────┐
│ 🔍 PETP-JAN-EST-001             │
│    [X]                          │
├─────────────────────────────────┤
│ ╔═════════════════════════════╗ │
│ ║ ✓ Estimate Bill Found    ✓  ║ │
│ ║ Reference: PETP-JAN-EST-001 ║ │
│ ╠═════════════════════════════╣ │
│ ║ Date: 2025-01-28            ║ │
│ ║ Staff: Dr. Sarah Johnson    ║ │
│ ║ Items: 3                    ║ │
│ ╠═════════════════════════════╣ │
│ ║ Total: Rs 525.00            ║ │
│ ╠═════════════════════════════╣ │
│ ║     [View Full Details]     ║ │
│ ╚═════════════════════════════╝ │
│                                 │
│ Patient List Below              │
│ (Still filtered if search term) │
│                                 │
└─────────────────────────────────┘
```

### State 4: Invalid Reference Format
```
┌─────────────────────────────────┐
│ 🔍 PETP-JAN-001                 │
│    [X]                          │
├─────────────────────────────────┤
│ (No card appears - doesn't     │
│  match format)                  │
│                                 │
│ Patient Search Results:         │
│ No Patients Found              │
│ No patient matches "PETP-JAN"  │
│                                 │
│ Add Patient                     │
│                                 │
└─────────────────────────────────┘
```

### State 5: Reference Not Found
```
┌─────────────────────────────────┐
│ 🔍 PETP-JAN-EST-999             │
│    [X]                          │
├─────────────────────────────────┤
│ (No card appears - format is   │
│  valid but estimate not found) │
│                                 │
│ Patient Search Results:         │
│ No Patients Found              │
│ No patient matches search      │
│                                 │
│ Add Patient                     │
│                                 │
│ (Estimate might not exist)      │
│                                 │
└─────────────────────────────────┘
```

## 🔍 Search Logic Flow

```
                    User Types Text
                         │
                         ↓
                ┌─────────────────┐
                │ Matches Pattern │
                │ XXXX-XXX-EST-NNN│
                └─────────────────┘
                    /        \
                   /          \
              YES /            \ NO
                 /              \
                ↓                ↓
        ┌──────────────┐   ┌─────────────┐
        │Query Storage │   │Show Patient │
        │for Estimate  │   │Search Only  │
        └──────────────┘   └─────────────┘
                │
                ├─ Found?
                │   ├─ YES → Show Card + Patient List
                │   └─ NO  → Show Patient List Only
```

## 📊 Estimate Card Components

```
┌─────────────────────────────────────┐
│ ✓ Estimate Bill Found         [✓]   │  Header with success icon
├─────────────────────────────────────┤
│ Reference: PETP-JAN-EST-001        │  Auto-generated reference
├─────────────────────────────────────┤
│ Date: 2025-01-28                   │  When estimate was created
│ Staff: Dr. Sarah Johnson           │  Responsible staff member
│ Items: 3                           │  Number of line items
├─────────────────────────────────────┤
│ Total: Rs 525.00                   │  Final amount (formatted)
├─────────────────────────────────────┤
│     [View Full Details]            │  Button for more info
└─────────────────────────────────────┘
```

## 🎨 Visual Styling

### Colors
```
┌─────────────────────────────────┐
│ Light Mode                      │
├─────────────────────────────────┤
│ Background:    White / Light    │
│ Card Bg:       Light Secondary  │
│ Border:        Primary Color    │
│ Text:          Dark/Black       │
│ Accent:        Primary Color    │
│ Button:        Primary Color    │
│ Icon:          Primary Color    │
└─────────────────────────────────┘

┌─────────────────────────────────┐
│ Dark Mode                       │
├─────────────────────────────────┤
│ Background:    Dark             │
│ Card Bg:       Dark Secondary   │
│ Border:        Primary Color    │
│ Text:          Light/White      │
│ Accent:        Primary Color    │
│ Button:        Primary Color    │
│ Icon:          Primary Color    │
└─────────────────────────────────┘
```

### Border & Spacing
```
┌────────────────────────────────────┐  ← Card border
│ ✓ Estimate Bill Found      ✓      │
│                                   │  ← Padding
│ Reference: PETP-JAN-EST-001     │
│                                   │  ← Divider line
├────────────────────────────────────┤
│ Date: 2025-01-28                 │
│ Staff: Dr. Sarah Johnson         │  ← Consistent spacing
│ Items: 3                         │
│                                   │  ← Divider line
├────────────────────────────────────┤
│ Total: Rs 525.00                 │
│                                   │  ← Divider line
├────────────────────────────────────┤
│      [View Full Details]          │
│                                   │  ← Padding
└────────────────────────────────────┘  ← Left border accent (thick)
```

## 🔄 User Interaction Flow

### Scenario 1: Looking up an Estimate
```
1. Open App
   ↓
2. Go to Patient Tab
   ↓
3. See search bar
   ↓
4. Type: PETP-JAN-EST-001
   ↓
5. Card appears instantly
   ↓
6. See: Ref, Date, Staff, Items, Total
   ↓
7. Option: Click "View Full Details"
   ↓
8. Alert shows complete info
```

### Scenario 2: Searching Patients While Viewing Estimate
```
1. Have estimate card visible
   ↓
2. Clear search (click X)
   ↓
3. Type patient name: "Max"
   ↓
4. Card disappears (not matching pattern)
   ↓
5. Patient list filters to "Max"
   ↓
6. Click on patient to view details
```

## 📱 Responsive Design

```
Phone (Portrait)              Tablet (Landscape)
┌──────────────┐           ┌──────────────────────┐
│ Search       │           │ Search              │
├──────────────┤           ├──────────────────────┤
│ Est. Card    │           │ Est. Card            │
│ (Full width) │           │ (Full width)         │
├──────────────┤           │                      │
│ Patient 1    │           ├──────────────────────┤
│ Patient 2    │           │ Patient List        │
│ Patient 3    │           │ ├─ Patient 1        │
│              │           │ ├─ Patient 2        │
└──────────────┘           │ ├─ Patient 3        │
                           │                      │
                           └──────────────────────┘
```

## ✅ Expected Behavior

### When Valid Reference Typed
```
Input: PETP-JAN-EST-001
        ↓
✓ Regex matches: ^[A-Z]{4}-[A-Z]{3}-EST-\d{3}$
        ↓
✓ Converted to uppercase: PETP-JAN-EST-001
        ↓
✓ Query storage
        ↓
✓ Found in storage
        ↓
✓ Card appears with:
  - Reference
  - Date
  - Staff name
  - Item count
  - Total amount
```

### When Invalid Format Typed
```
Input: PETP-JAN-001
        ↓
✗ Regex fails: Missing "EST"
        ↓
✓ Treated as patient search
        ↓
✗ No patient matches "PETP-JAN-001"
        ↓
✓ Shows empty state
```

## 🎯 Reference Format Guide

```
Valid Examples:
┌─────────────────┐
│ PETP-JAN-EST-001│  ✓ Correct
│ ANIM-FEB-EST-042│  ✓ Correct
│ VETC-MAR-EST-003│  ✓ Correct
│ petp-jan-est-001│  ✓ Accepted (case-flexible)
└─────────────────┘

Invalid Examples:
┌──────────────────┐
│ PET-JAN-EST-001  │  ✗ Only 3 letters
│ PETP-J-EST-001   │  ✗ Only 1 letter month
│ PETP-JAN-001     │  ✗ Missing "EST"
│ PETP-JAN-EST-01  │  ✗ Only 2 digit sequence
│ PETP-JANUARY-EST │  ✗ Full month name
└──────────────────┘
```

## 🖼️ Card Layout Breakdown

```
┌─────────────────────────────────────────────┐
│                Header Section               │
│  ✓ Estimate Bill Found           ✓ Icon   │
│                                             │
├─────────────────────────────────────────────┤
│ Reference: PETP-JAN-EST-001                │
│                                             │
├─────────────────────────────────────────────┤
│         Details Section                    │
│ Date: 2025-01-28                          │
│ Staff: Dr. Sarah Johnson                  │
│ Items: 3                                   │
│                                             │
├─────────────────────────────────────────────┤
│         Amount Section                     │
│ Total: Rs 525.00                          │
│ (Highlighted in primary color)            │
│                                             │
├─────────────────────────────────────────────┤
│         Action Section                     │
│     [View Full Details Button]             │
│     (Opens alert with full info)           │
│                                             │
└─────────────────────────────────────────────┘
```

## 🎓 Summary Diagram

```
                    PATIENT TAB
                        │
                        ├─ Search Bar
                        │   │
                        │   ├─ Patient Search (existing)
                        │   │
                        │   └─ Estimate Lookup (NEW)
                        │       ├─ Pattern Detection
                        │       ├─ Storage Query
                        │       └─ Card Display
                        │
                        └─ Patient List
                            ├─ Filtered by search
                            └─ Shown below card
```

---

**The estimate bill lookup is fully integrated and ready to use!**
