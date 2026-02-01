# Billing Tab Integration - Estimate Bill Reference Lookup

## How to Integrate Estimate Bill Retrieval in Billing Tab

### Step 1: Import the Utility Function

In your BillingTab or similar component:

```typescript
import { getEstimateByReference } from '@/lib/estimateBillUtils';
```

### Step 2: Add a Reference Input Field

Add a field where users can enter or scan the estimate reference:

```typescript
const [estimateRefInput, setEstimateRefInput] = useState('');

// In your JSX:
<TextInput
  value={estimateRefInput}
  onChangeText={setEstimateRefInput}
  placeholder="Enter or scan estimate reference (e.g., PETP-JAN-EST-001)"
  style={{ /* your styles */ }}
/>
```

### Step 3: Create a Function to Load Estimate Details

```typescript
const loadEstimateByReference = async () => {
  if (!estimateRefInput.trim()) {
    Alert.alert('Input Required', 'Please enter an estimate reference number');
    return;
  }

  try {
    const estimate = await getEstimateByReference(estimateRefInput);
    
    if (!estimate) {
      Alert.alert('Not Found', `Estimate reference "${estimateRefInput}" not found`);
      return;
    }

    // Populate form with estimate data
    setDate(estimate.date);
    setItems(estimate.items || []);
    setDiscountPercent(estimate.discountPercent || 0);
    setTaxPercent(estimate.taxPercent || 0);
    setNotes(estimate.notes || '');
    setResponsible(estimate.responsible || '');
    setStatus(estimate.status || 'draft');
    setPayments(estimate.payments || []);
    
    // Pre-fill the reference (read-only)
    setRef(estimate.ref);
    
    // Optional: Show which estimate was loaded
    Alert.alert('Loaded', `Estimate ${estimateRefInput} loaded successfully`);
  } catch (error) {
    console.error('Error loading estimate:', error);
    Alert.alert('Error', 'Failed to load estimate');
  }
};
```

### Step 4: Add Button to Trigger Lookup

```typescript
<Button 
  onPress={loadEstimateByReference}
  variant="secondary"
  style={{ marginVertical: Spacing.md }}
>
  Load Estimate from Reference
</Button>
```

### Full Integration Example

```typescript
import React, { useState } from 'react';
import { View, TextInput, Alert, ScrollView } from 'react-native';
import { Button } from '@/components/Button';
import { ThemedText } from '@/components/ThemedText';
import { getEstimateByReference } from '@/lib/estimateBillUtils';
import { Spacing, BorderRadius } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = { petId?: string };

export default function BillingTab({ petId }: Props) {
  const { theme } = useTheme();
  const [estimateRefInput, setEstimateRefInput] = useState('');
  const [ref, setRef] = useState('');
  const [date, setDate] = useState('');
  const [items, setItems] = useState<any[]>([]);
  const [discountPercent, setDiscountPercent] = useState(0);
  const [taxPercent, setTaxPercent] = useState(0);
  const [notes, setNotes] = useState('');
  const [responsible, setResponsible] = useState('');
  const [status, setStatus] = useState('draft');
  const [payments, setPayments] = useState<any[]>([]);

  const loadEstimateByReference = async () => {
    if (!estimateRefInput.trim()) {
      Alert.alert('Input Required', 'Please enter an estimate reference number');
      return;
    }

    try {
      const estimate = await getEstimateByReference(estimateRefInput);
      
      if (!estimate) {
        Alert.alert('Not Found', `Estimate "${estimateRefInput}" not found`);
        return;
      }

      // Populate form with estimate data
      setDate(estimate.date);
      setItems(estimate.items || []);
      setDiscountPercent(estimate.discountPercent || 0);
      setTaxPercent(estimate.taxPercent || 0);
      setNotes(estimate.notes || '');
      setResponsible(estimate.responsible || '');
      setStatus(estimate.status || 'draft');
      setPayments(estimate.payments || []);
      setRef(estimate.ref);
      
      Alert.alert('Success', `Estimate ${estimateRefInput} loaded`);
    } catch (error) {
      console.error('Error:', error);
      Alert.alert('Error', 'Failed to load estimate');
    }
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: theme.backgroundRoot }}>
      <View style={{ padding: Spacing.lg }}>
        <ThemedText type="h3">Load Estimate Bill</ThemedText>
        
        <View style={{ marginTop: Spacing.lg }}>
          <ThemedText type="small" style={{ marginBottom: Spacing.xs }}>
            Estimate Reference
          </ThemedText>
          <TextInput
            value={estimateRefInput}
            onChangeText={setEstimateRefInput}
            placeholder="e.g., PETP-JAN-EST-001"
            placeholderTextColor={theme.textSecondary}
            style={{
              borderWidth: 1,
              borderColor: theme.border,
              borderRadius: BorderRadius.md,
              padding: Spacing.md,
              color: theme.text,
              backgroundColor: theme.backgroundDefault,
              marginBottom: Spacing.md,
            }}
          />
          <Button 
            onPress={loadEstimateByReference}
            variant="primary"
          >
            Load Estimate
          </Button>
        </View>

        {ref && (
          <View style={{ marginTop: Spacing.lg, padding: Spacing.lg, backgroundColor: theme.backgroundSecondary, borderRadius: BorderRadius.md }}>
            <ThemedText type="h4">Loaded Estimate</ThemedText>
            <ThemedText type="small" style={{ marginTop: Spacing.sm }}>
              Reference: {ref}
            </ThemedText>
            <ThemedText type="small">
              Date: {date}
            </ThemedText>
            <ThemedText type="small">
              Items: {items.length}
            </ThemedText>
            <ThemedText type="small">
              Responsible: {responsible}
            </ThemedText>
            {/* Display more estimate details as needed */}
          </View>
        )}
      </View>
    </ScrollView>
  );
}
```

### Step 5: Handle Barcode/QR Scanning (Optional)

If you want to support barcode scanning:

```typescript
import { BarCodeScanner } from 'expo-barcode-scanner';

// In your component:
const [scanned, setScanned] = useState(false);

const handleBarCodeScanned = ({ data }: any) => {
  setScanned(true);
  // Assume the barcode contains the estimate reference
  setEstimateRefInput(data);
  // Automatically load the estimate
  loadEstimateByReference();
};

// In JSX:
{showBarCodeScanner && (
  <BarCodeScanner
    onBarCodeScanned={scanned ? undefined : handleBarCodeScanned}
    style={{ height: 200 }}
  />
)}
```

## Data Returned by getEstimateByReference

When you retrieve an estimate, you get back:

```typescript
{
  id: string;                    // Estimate ID
  petId: string;                // Associated pet
  ref: string;                  // Reference number (e.g., "PETP-JAN-EST-001")
  date: string;                 // Date created
  status: string;               // draft | issued | paid | etc.
  responsible: string;          // Staff member name
  items: BillLineItem[];        // Array of line items
  discountPercent: number;      // Discount percentage
  discountAmount: number;       // Calculated discount
  taxPercent: number;           // Tax percentage
  subtotal: number;             // Before discount
  total: number;                // Final total
  payments: PaymentEntry[];     // Payment history
  notes: string;                // Additional notes
}
```

## Advanced: Search All Estimates for Clinic

```typescript
import { getEstimatesByClinic } from '@/lib/estimateBillUtils';

const loadClinicEstimates = async (clinicName: string) => {
  const estimates = await getEstimatesByClinic(clinicName);
  // Returns all estimates sorted by date (newest first)
  
  // You can filter, search, or display in a list
  const thisMonthEstimates = estimates.filter(e => {
    const month = new Date(e.date).getMonth();
    return month === new Date().getMonth();
  });
};
```

## Validation: Parse Reference Format

```typescript
import { parseEstimateReference } from '@/lib/estimateBillUtils';

const validateReference = (ref: string): boolean => {
  const parsed = parseEstimateReference(ref);
  return parsed !== null;
};
```

## Tips & Best Practices

1. **Case-insensitive lookup** - Consider making the reference lookup case-insensitive:
   ```typescript
   const estimate = await getEstimateByReference(estimateRefInput.toUpperCase());
   ```

2. **Recent estimates** - Show a list of recent estimates for quick access:
   ```typescript
   const recentEstimates = await storage.getEstimates();
   const last5 = recentEstimates.slice(0, 5);
   ```

3. **Confirmation before loading** - Show what's about to be loaded:
   ```typescript
   Alert.alert(
     'Load Estimate?',
     `Load estimate ${ref}?\n\nItems: ${items.length}\nTotal: Rs ${total}`,
     [
       { text: 'Cancel', onPress: () => {} },
       { text: 'Load', onPress: () => populateForm(estimate) }
     ]
   );
   ```

4. **Error handling** - Handle cases where estimate might be corrupted:
   ```typescript
   if (!estimate.items || !Array.isArray(estimate.items)) {
     Alert.alert('Error', 'Estimate data is corrupted');
     return;
   }
   ```

5. **Track conversion** - When converting estimate to actual bill, preserve the reference or create a mapping
