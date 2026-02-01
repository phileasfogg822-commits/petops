# Quick Reference: EstimateForm Integration

## Component Location
```
client/components/EstimateForm.tsx
```

## Import Statement
```typescript
import { EstimateForm } from '@/components/EstimateForm';
```

## Usage in EstimateBillScreen (Full-screen form with auto-generation)
```tsx
<EstimateForm
  isEstimateMode={true}
  autoGenerateRef={true}
  generatedRef={generatedRef}
  staff={staff}
  onSave={handleSave}
  onCancel={handleCancel}
  showAddHistoryButton={true}
  showAddTodaysBillables={true}
/>
```

## Usage in BillingTab (Modal form with manual entry/editing)
```tsx
<EstimateForm
  isEstimateMode={isEstimateMode}
  initialData={editing}
  petId={petId}
  staff={staff}
  autoGenerateRef={false}
  onSave={handleSave}
  onCancel={() => setShowModal(false)}
  showAddHistoryButton={true}
  showAddTodaysBillables={true}
/>
```

## Props Reference

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `isEstimateMode` | boolean | true | Estimate mode vs Invoice mode |
| `initialData` | Bill \| null | null | Bill object for editing |
| `petId` | string | '' | Pet identifier for billables lookup |
| `staff` | string[] | [] | Available staff members |
| `onSave` | function | undefined | Callback when form is saved |
| `onCancel` | function | undefined | Callback when form is canceled |
| `showAddHistoryButton` | boolean | true | Show "Add from History" button |
| `showAddTodaysBillables` | boolean | true | Show "Add Today's Billables" button |
| `autoGenerateRef` | boolean | false | Auto-generate reference (non-editable) |
| `generatedRef` | string | '' | Pre-generated reference value |

## Form Features Included
- ✅ Reference number field (editable or auto-generated)
- ✅ Date selection
- ✅ Responsible staff selection
- ✅ Line item management (add/edit/delete)
- ✅ Discount percentage
- ✅ Tax percentage
- ✅ Notes field
- ✅ Automatic totals calculation
- ✅ Balance display
- ✅ Add from history button
- ✅ Add today's billables button

## Save Callback Signature
```typescript
onSave?: (bill: Bill) => void | Promise<void>
```

The callback receives a complete `Bill` object with all form data:
```typescript
{
  id: string;
  petId: string;
  ref: string;
  date: string;
  status: 'draft' | 'sent' | 'paid';
  responsible: string;
  items: BillLineItem[];
  discountPercent: number;
  taxPercent: number;
  total: number;
  payments: PaymentEntry[];
  notes: string;
  subtotal: number;
  discountAmount: number;
}
```

## When to Use Which Configuration

### ✅ EstimateForm with autoGenerateRef={true}
Use when:
- Creating a new estimate from quick action
- Reference should be non-editable
- Reference is pre-generated on component mount

Example: EstimateBillScreen

### ✅ EstimateForm with autoGenerateRef={false}
Use when:
- Creating or editing invoices/estimates in billing section
- User can enter custom reference
- Editing existing documents
- Both create and edit operations

Example: BillingTab

## Type Definitions

Located in: `client/types/index.ts`

```typescript
interface Bill {
  id: string;
  petId: string;
  ref: string;
  date: string;
  status: 'draft' | 'sent' | 'paid';
  responsible: string;
  items: BillLineItem[];
  discountPercent: number;
  taxPercent: number;
  total: number;
  payments: PaymentEntry[];
  notes?: string;
  subtotal: number;
  discountAmount: number;
}

interface BillLineItem {
  id: string;
  description: string;
  category: 'medication' | 'procedure' | 'service' | 'other';
  quantity: number;
  unitPrice: number;
  lineTotal?: number;
  notes?: string;
}

interface PaymentEntry {
  id: string;
  date: string;
  method: string;
  amount: number;
  reference: string;
  notes?: string;
}
```

---

**Last Updated:** Form unification complete
**Status:** Production ready ✅
