# Estimate Bill Lookup in Patient Tab - User Guide

## 🎯 Feature Overview

The Patient Tab now has an **enhanced search bar** that can:
1. **Search for patients** by name, owner, phone number, or breed (existing functionality)
2. **Lookup estimate bills** by reference number (NEW feature)

## 📍 Where to Find It

- **Screen**: Patient Tab (first screen in the main navigation)
- **Component**: Search bar at the top of the patient list
- **Updated placeholder**: "Search patients or enter bill ref (e.g., PETP-JAN-EST-001)..."

## 🔍 How to Use

### Option 1: Search for Patients (Existing)
```
1. Open Patient Tab
2. Type patient name, owner name, phone, or breed
3. Results filter in real-time
```

**Examples**:
- Type "Max" → Shows all pets named Max
- Type "John" → Shows all pets owned by John
- Type "Labrador" → Shows all Labrador breeds

### Option 2: Lookup Estimate Bill (NEW)
```
1. Open Patient Tab
2. Enter estimate reference number in the format: XXXX-XXX-EST-NNN
3. Card appears showing estimate details
```

**Example**:
- Type "PETP-JAN-EST-001" → Shows estimate bill card with details

## 📋 Reference Number Format

The search recognizes estimates in this exact format:

```
PETP-JAN-EST-001
│    │   │   │
│    │   │   └─ Sequence: 3 digits (001, 002, etc.)
│    │   └───── Fixed: "EST"
│    └────────── Month: 3 letters (JAN, FEB, MAR, etc.)
└─────────────── Clinic: 4 letters (first 4 of clinic name)
```

### Valid Examples:
- `PETP-JAN-EST-001` ✓
- `ANIM-FEB-EST-042` ✓
- `VETC-MAR-EST-003` ✓

### Invalid Examples (won't trigger lookup):
- `petp-jan-est-001` (case matters - must be UPPERCASE)
- `PETP-JANUARY-EST-001` (must be 3-letter month)
- `PTP-JAN-EST-001` (must be 4-letter clinic)
- `EST-001` (missing parts)

## 💡 What You See

When you enter a valid estimate reference, a card appears showing:

```
┌─────────────────────────────────┐
│ ✓ Estimate Bill Found           │
│ Reference: PETP-JAN-EST-001    │
├─────────────────────────────────┤
│ Date: 2025-01-28                │
│ Staff: Dr. Sarah Johnson        │
│ Items: 3                        │
│ Total: Rs 525.00                │
├─────────────────────────────────┤
│    [ View Full Details ]         │
└─────────────────────────────────┘
```

**Card Details**:
- ✓ Shows green checkmark if estimate found
- Reference number displayed
- Creation date
- Responsible staff member
- Number of items in estimate
- Total amount

## 🔘 "View Full Details" Button

Click this button to see:
- Complete reference number
- All items included
- Total amount
- Confirmation that it can be converted to invoice in Billing Tab

## 🔄 How It Works

### Search Algorithm:
1. **User types** in search bar
2. **System checks** if it matches pattern: `XXXX-XXX-EST-NNN` (case-insensitive)
3. **If valid pattern**:
   - Converts to uppercase
   - Queries stored estimates
   - Shows card if found
4. **Meanwhile** also filters patient list by search term
5. **If not a valid pattern**: Just shows patient search results

### Behavior:
- **Real-time lookup**: Estimate appears instantly when valid format detected
- **No error dialogs**: If estimate not found, just shows patient results
- **Easy clearing**: Tap X button to clear search
- **Case flexible**: Accepts lowercase or uppercase input (converts to uppercase)

## 📝 Use Cases

### Scenario 1: Find an Estimate to Convert to Invoice
```
1. Patient says: "Can you look up my bill reference PETP-JAN-EST-005?"
2. You type: PETP-JAN-EST-005
3. Card appears showing estimate details
4. You can view full details and note the amount
5. Later use in Billing Tab to convert to invoice
```

### Scenario 2: Verify an Estimate
```
1. Need to confirm an estimate was created
2. Type the reference number
3. Card shows it exists with all details
4. Confirm date, staff, and amount
```

### Scenario 3: Quick Lookup While on Phone
```
1. Customer calls asking about estimate
2. They give reference: ANIM-FEB-EST-003
3. You type it in Patient Tab
4. Card shows items and total immediately
5. You can confirm details to customer
```

## ⚙️ Technical Details

### Pattern Matching:
The search looks for this regex pattern:
```
/^[A-Z]{4}-[A-Z]{3}-EST-\d{3}$/i
```

This matches:
- Exactly 4 letters (clinic)
- Hyphen
- Exactly 3 letters (month)
- Hyphen
- "EST" (case-insensitive)
- Hyphen
- Exactly 3 digits (sequence)

### Data Retrieved:
When found, the card displays:
- `ref`: Reference number
- `date`: Creation date
- `responsible`: Staff member
- `items.length`: Number of line items
- `total`: Total amount

## 🎨 Visual Design

- **Card Location**: Below search bar, above patient list
- **Color**: Uses app's primary color for accent
- **Border**: Green left border indicating found result
- **Icons**: Checkmark circle indicating success
- **Styling**: Matches theme (light/dark mode supported)

## 🚀 Tips & Tricks

### Quick Copy
If you have a reference:
1. Copy from customer message or previous estimate
2. Paste into search bar
3. Instantly see estimate details

### Partial Match (Patient Search)
Note: Bill reference search is **exact match only**, but patient search is **partial match**:

```
Type "JAN" → Won't find bill reference
Type "PETP-JAN-EST-001" → Finds the bill
Type "Max" → Finds patient "Max" or pets with Max in name
```

### Clear Search
Tap the **X button** in search bar to:
- Clear search text
- Remove estimate card
- Show full patient list again

## 🔗 Integration with Billing Tab

Once you find an estimate:
1. Note the reference number
2. Go to Billing Tab
3. Use "Load Estimate" feature with the reference
4. All estimate details auto-populate
5. Can convert to invoice or view details

## ⚠️ Important Notes

- **Estimate must exist**: Reference must be for an estimate that was previously created
- **Exact format**: Must match `XXXX-XXX-EST-NNN` format
- **Case-insensitive input**: But format must be valid
- **Patient search is unaffected**: Normal patient search continues to work alongside

## 🎓 Training Notes

When training staff:

**Before**: "To find an estimate, I had to search through the list"
**After**: "Type the reference number in the search bar and it appears instantly"

Key talking points:
- ✓ One unified search for both patients and estimates
- ✓ Real-time instant lookup
- ✓ Shows key estimate information immediately
- ✓ Easy way to verify estimates exist
- ✓ Quick reference when on phone with customers

## 🆘 Troubleshooting

### Estimate not showing?
- Check reference spelling (case-sensitive format)
- Verify estimate exists (was previously created)
- Ensure format is exactly `XXXX-XXX-EST-NNN`

### Seeing patient results instead?
- Your search might not be in bill reference format
- It's searching for patients instead
- Enter full reference if you want bill lookup

### Can't clear search?
- Tap the **X button** on the right side of search bar
- This clears all search results

## 📱 Mobile Tips

- **Copy-paste**: Works great for pasting reference numbers
- **Scanning**: If you add barcode scanning later, scanned codes would auto-populate here
- **One-handed**: Search bar accessible from thumb
- **Keyboard**: Auto-closes after selection on some phones

---

## Summary

✅ **Open Patient Tab** → **Type or paste estimate reference** → **See estimate card** → **View details or use in Billing Tab**

The estimate bill lookup is now seamlessly integrated into the existing patient search interface!
