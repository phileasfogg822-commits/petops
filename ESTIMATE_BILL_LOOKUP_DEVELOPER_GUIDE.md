# Estimate Bill Lookup Integration - Developer Guide

## 🔧 Implementation Overview

The estimate bill lookup feature has been integrated into the **Patient Tab** (PatientsScreen) with minimal changes to existing code.

## 📁 Files Modified

### `client/screens/PatientsScreen.tsx`

**Changes Made**:

#### 1. New Imports
```typescript
import { getEstimateByReference } from '@/lib/estimateBillUtils';
import { ThemedText } from '@/components/ThemedText';
import { Alert, ScrollView } from 'react-native';
```

#### 2. New State Variables
```typescript
const [estimateBillResult, setEstimateBillResult] = useState<any>(null);
const [showEstimateCard, setShowEstimateCard] = useState(false);
```

#### 3. New Function: `handleSearchChange`
Replaces direct `setSearchQuery` with intelligent search:

```typescript
const handleSearchChange = async (text: string) => {
  setSearchQuery(text);
  setShowEstimateCard(false);
  setEstimateBillResult(null);

  // Check if input matches estimate reference pattern
  const estimateRefPattern = /^[A-Z]{4}-[A-Z]{3}-EST-\d{3}$/i;
  if (estimateRefPattern.test(text.trim())) {
    try {
      const estimate = await getEstimateByReference(text.trim().toUpperCase());
      if (estimate) {
        setEstimateBillResult(estimate);
        setShowEstimateCard(true);
      }
    } catch (error) {
      console.error('Error fetching estimate:', error);
    }
  }
};
```

**Logic**:
- Takes search input
- Clears previous estimate result
- Tests against regex pattern: `^[A-Z]{4}-[A-Z]{3}-EST-\d{3}$`
- If matches: converts to uppercase and queries estimate
- If found: stores in state and shows card
- If not found: no error, just shows patient results

#### 4. New Function: `renderEstimateResult`

Renders a card showing estimate details:

```typescript
const renderEstimateResult = () => {
  if (!showEstimateCard || !estimateBillResult) return null;

  const items = estimateBillResult.items || [];
  const total = estimateBillResult.total || 0;
  const date = estimateBillResult.date || '';
  const responsible = estimateBillResult.responsible || 'N/A';

  return (
    <View style={{ /* Card styles */ }}>
      {/* Header with reference and checkmark */}
      {/* Details: Date, Staff, Items */}
      {/* Total amount */}
      {/* "View Full Details" button */}
    </View>
  );
};
```

#### 5. Updated SearchInput Call
```typescript
<SearchInput
  value={searchQuery}
  onChangeText={handleSearchChange}  // Changed from setSearchQuery
  placeholder="Search patients or enter bill ref (e.g., PETP-JAN-EST-001)..."
/>
```

#### 6. Updated ListHeaderComponent
```typescript
<ListHeaderComponent={
  <>
    <SearchInput {...props} />
    {renderEstimateResult()}  // Added estimate card
  </>
}
```

## 🔍 Pattern Matching Logic

### Regex Pattern
```
/^[A-Z]{4}-[A-Z]{3}-EST-\d{3}$/i
```

**Breakdown**:
- `^` - Start of string
- `[A-Z]{4}` - Exactly 4 letters (clinic)
- `-` - Literal hyphen
- `[A-Z]{3}` - Exactly 3 letters (month)
- `-` - Literal hyphen
- `EST` - Literal "EST"
- `-` - Literal hyphen
- `\d{3}` - Exactly 3 digits (sequence)
- `$` - End of string
- `i` flag - Case-insensitive matching

### Valid Inputs
```
PETP-JAN-EST-001    ✓
petp-jan-est-001    ✓ (case-insensitive)
ANIM-FEB-EST-042    ✓
VETC-MAR-EST-003    ✓
```

### Invalid Inputs
```
petp-jan-est-01     ✗ (2 digits instead of 3)
PETP-J-EST-001      ✗ (1 letter instead of 3)
PETP-JAN-001        ✗ (missing EST)
PETE-JAN-EST-001    ✗ (5 letters instead of 4)
```

## 🎨 Card UI Structure

### Estimate Result Card
```
┌─────────────────────────────────────┐
│ ✓ Estimate Bill Found        [icon] │
│ Reference: PETP-JAN-EST-001        │
├─────────────────────────────────────┤
│ Date: 2025-01-28                    │
│ Staff: Dr. Sarah Johnson            │
│ Items: 3                            │
├─────────────────────────────────────┤
│ Total: Rs 525.00                    │
├─────────────────────────────────────┤
│     [ View Full Details ]           │
└─────────────────────────────────────┘
```

### Styling Details
- **Background**: `theme.backgroundSecondary`
- **Border**: 4px left border in `theme.primary` color
- **Text colors**: Mix of `theme.text` and `theme.textSecondary`
- **Button**: `theme.primary` background with white text
- **Spacing**: Consistent with theme constants

## 🔗 Data Flow

```
User Types Reference
        ↓
handleSearchChange()
        ↓
Regex Pattern Test
        ├─ No match? → Update searchQuery, show patient results
        │
        └─ Match? → Convert to uppercase
                ↓
            getEstimateByReference()
                ↓
            Queries storage
                ├─ Found? → setEstimateBillResult, showEstimateCard=true
                │
                └─ Not found? → Show patient results only
```

## 📊 State Management

### States
```typescript
searchQuery         // Current search text
estimateBillResult  // Estimate object if found
showEstimateCard    // Boolean to show/hide card
```

### Transitions
```
Initial: searchQuery='', estimateBillResult=null, showEstimateCard=false

User types patient name:
  → searchQuery='Max'
  → estimateBillResult=null
  → showEstimateCard=false
  → Shows filtered patient list

User types estimate ref:
  → searchQuery='PETP-JAN-EST-001'
  → estimateBillResult={...estimate data}
  → showEstimateCard=true
  → Shows estimate card + patient list

User clears search:
  → searchQuery=''
  → estimateBillResult=null
  → showEstimateCard=false
  → Shows all patients
```

## 🚀 Performance Considerations

### Optimization Points
1. **Regex check first** - Avoids database query for non-matching input
2. **Uppercase before query** - Normalizes input to match stored format
3. **Try-catch wrapper** - Prevents crashes on storage errors
4. **Async operation** - Doesn't block UI during lookup
5. **Lazy rendering** - Card only renders if needed

### Potential Improvements
```typescript
// Could add debouncing to prevent too many queries
const [debounceTimer, setDebounceTimer] = useState<NodeJS.Timeout | null>(null);

const handleSearchChange = (text: string) => {
  if (debounceTimer) clearTimeout(debounceTimer);
  
  setSearchQuery(text);
  
  if (/* matches pattern */) {
    setDebounceTimer(
      setTimeout(() => {
        getEstimateByReference(text.toUpperCase());
      }, 300)
    );
  }
};
```

## 🧪 Testing

### Unit Tests
```typescript
// Test pattern matching
test('recognizes valid estimate reference', () => {
  expect(/^[A-Z]{4}-[A-Z]{3}-EST-\d{3}$/i.test('PETP-JAN-EST-001')).toBe(true);
});

test('rejects invalid references', () => {
  expect(/^[A-Z]{4}-[A-Z]{3}-EST-\d{3}$/i.test('invalid')).toBe(false);
});
```

### Integration Tests
```typescript
test('shows estimate card when valid reference entered', async () => {
  const { getByPlaceholderText } = render(<PatientsScreen />);
  const input = getByPlaceholderText(/Search patients/);
  
  fireEvent.changeText(input, 'PETP-JAN-EST-001');
  
  await waitFor(() => {
    expect(getByText(/Estimate Bill Found/)).toBeVisible();
  });
});
```

### Manual Testing Checklist
- [ ] Search patient name - shows patients
- [ ] Type partial reference - shows patients (not estimate)
- [ ] Type valid reference - shows estimate card
- [ ] Type invalid format - shows patients, no card
- [ ] Clear search - removes card
- [ ] Estimate not in storage - shows patients only
- [ ] Estimate exists - shows all details
- [ ] Click "View Full Details" - shows alert

## 🔄 Integration Points

### With Storage Layer
- Uses `getEstimateByReference()` from `estimateBillUtils.ts`
- Depends on estimates being stored via `storage.addEstimate()`

### With Billing Tab
- Estimate reference can be copied and used in Billing Tab
- Same `getEstimateByReference()` function available there

### With Auth Context
- Uses authenticated user's clinic name for generating references
- Clinic name needed for initial estimate creation

## 📝 Code Examples

### Adding to Different Component
```typescript
// In another component needing estimate lookup:
import { getEstimateByReference } from '@/lib/estimateBillUtils';

const [estimateResult, setEstimateResult] = useState<any>(null);

const handleLookup = async (refNumber: string) => {
  const estimate = await getEstimateByReference(refNumber);
  if (estimate) {
    setEstimateResult(estimate);
  }
};
```

### Getting Full Details
```typescript
const estimate = await getEstimateByReference('PETP-JAN-EST-001');

if (estimate) {
  console.log(estimate.items);           // Line items array
  console.log(estimate.total);           // Total amount
  console.log(estimate.discountPercent); // Discount %
  console.log(estimate.taxPercent);      // Tax %
}
```

## 🐛 Error Handling

### Current Error Handling
```typescript
try {
  const estimate = await getEstimateByReference(text.trim().toUpperCase());
  if (estimate) {
    setEstimateBillResult(estimate);
    setShowEstimateCard(true);
  }
} catch (error) {
  console.error('Error fetching estimate:', error);
  // No user-facing error - just shows patient results
}
```

### Could be Enhanced With
```typescript
// Show toast notification
Toast.show({
  type: 'error',
  text1: 'Error',
  text2: 'Failed to load estimate bill'
});

// Or add error state
const [searchError, setSearchError] = useState<string | null>(null);
```

## 🎯 Future Enhancements

1. **Barcode Scanning**
   - Scan estimate reference code
   - Auto-populates search field

2. **Quick Conversion**
   - "Convert to Invoice" button on card
   - Navigates to Billing Tab with data

3. **Recent Estimates**
   - Show recently viewed estimates
   - Recent list below search

4. **Advanced Search**
   - Filter by date range
   - Filter by staff member
   - Filter by amount range

5. **Estimated Bill History**
   - Show related bills for same pet
   - Related invoices created from estimate

## 📚 Documentation

Related docs:
- [ESTIMATE_BILL_LOOKUP_USER_GUIDE.md](ESTIMATE_BILL_LOOKUP_USER_GUIDE.md) - User-facing guide
- [ESTIMATE_BILL_IMPLEMENTATION_SUMMARY.md](ESTIMATE_BILL_IMPLEMENTATION_SUMMARY.md) - Implementation overview
- [estimateBillUtils.ts](../client/lib/estimateBillUtils.ts) - Utility functions
