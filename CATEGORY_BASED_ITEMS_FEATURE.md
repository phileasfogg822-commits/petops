# Estimate Form - Category-Based Item Selection Feature

## Overview

The EstimateForm component has been enhanced with category-based item selection. Instead of a generic "Add Line Item" button, users can now click on specific category buttons (Medicine, Procedure, Vaccination) to select pre-configured items from inventory with their prices and details.

## New Features

### 1. **Three Category Buttons**
Replace the generic "Add Line Item" button with three specific buttons:
- **Medicine** (Package icon) - Select from medicine inventory
- **Procedure** (Activity icon) - Select from procedure inventory  
- **Vaccination** (Shield icon) - Select from vaccination inventory
- **+ Add Custom Item** - Generic fallback for manual entry

### 2. **Category-Based Dropdown Modal**
When clicking any category button, a bottom sheet modal opens with:
- Search field to filter items by name
- Filterable list of inventory items
- Price display for each item
- Stock quantity information
- Click to add item to the form

### 3. **Per-Item Discount Options**
Each line item now has its own discount section with:
- **Discount Percentage** field (0-100%)
- **Discount Amount** field (in Rs)
- Both options available independently
- Users can set either percentage or fixed amount
- Default is 0 (no discount)

### 4. **Enhanced Line Item Structure**
Each item now includes:
- Description
- Quantity
- Unit Price
- **Discount % (NEW)**
- **Discount Amount in Rs (NEW)**
- Automatic line total calculation with discount

## How It Works

### Adding an Item from Category

1. **Click a Category Button**
   - Medicine / Procedure / Vaccination
   - Modal opens with items from that category

2. **Search (Optional)**
   - Type in the search field to filter items
   - Real-time filtering by name

3. **Select an Item**
   - Click on any item in the list
   - Item is added to the form with:
     - Pre-filled name and price
     - Quantity set to 1
     - Discount fields at 0

4. **Edit as Needed**
   - Modify quantity
   - Adjust unit price
   - Set discount percentage or amount
   - Item automatically removed from list after selection

### Per-Item Discount Logic

**Example:**
- Item: Medicine
- Quantity: 2
- Unit Price: 100 Rs
- Subtotal: 200 Rs

**Option 1: Discount by Percentage**
- Set Discount % to 10
- Automatic: 10% of 200 = 20 Rs discount
- Final: 180 Rs

**Option 2: Discount by Amount**
- Set Discount Amount to 30 Rs
- Final: 200 - 30 = 170 Rs

**Option 3: No Discount**
- Leave both at 0
- Final: 200 Rs (full price)

## UI Components

### Category Button Styling
```
┌─────────────────────────────────────┐
│  ┌──────┐  ┌──────┐  ┌──────┐      │
│  │ Pkg  │  │ Actv │  │Shield│      │
│  │Medic │  │Proced│  │Vaccin│      │
│  └──────┘  └──────┘  └──────┘      │
│                                     │
│  ┌────────────────────────────┐   │
│  │   + Add Custom Item        │   │
│  └────────────────────────────┘   │
└─────────────────────────────────────┘
```

### Line Item with Per-Item Discount
```
┌─────────────────────────────────────┐
│ Description: [_____________] [🗑️]  │
│                                     │
│ Qty: [__] | Unit Price: [_______]  │
│                                     │
│ ┌─── Item Discount ───────────────┐│
│ │ Discount %: [__]                ││
│ │ Discount Amount (Rs): [____]    ││
│ └─────────────────────────────────┘│
│                                     │
│ Line total: Rs 180.00              │
└─────────────────────────────────────┘
```

### Category Modal
```
┌─────────────────────────────────┐
│  Select Medicine                │
│  [Search medicine...]           │
│                                 │
│  ┌─────────────────────────┐   │
│  │ Paracetamol             │   │
│  │ Fever reducer           │Rs100│
│  │                 Stock: 50│   │
│  └─────────────────────────┘   │
│                                 │
│  ┌─────────────────────────┐   │
│  │ Cough Syrup             │   │
│  │ Cough and cold relief   │Rs80 │
│  │                 Stock: 30│   │
│  └─────────────────────────┘   │
└─────────────────────────────────┘
```

## Type Updates

### BillLineItem Interface (Updated)
```typescript
export interface BillLineItem {
  id: string;
  description: string;
  category: 'consultation' | 'procedure' | 'medication' | 'service' | 'other' | string;
  quantity: number;
  unitPrice: number;
  lineTotal?: number;
  notes?: string;
  discountPercent?: number;    // NEW: Per-item discount %
  discountAmount?: number;     // NEW: Per-item discount amount
}
```

## Implementation Details

### State Management
```typescript
// Category-based item selection
const [showAddItemModal, setShowAddItemModal] = useState(false);
const [selectedCategory, setSelectedCategory] = useState<'medicine' | 'procedure' | 'vaccination' | null>(null);
const [inventory, setInventory] = useState<any[]>([]);
const [filteredInventory, setFilteredInventory] = useState<any[]>([]);
const [searchQuery, setSearchQuery] = useState('');
```

### Key Functions

**loadInventory()**
- Loads all inventory items from storage on component mount
- Handles errors gracefully

**addCategoryItem(inventoryItem)**
- Creates new line item from selected inventory item
- Pre-fills name, price, category
- Adds to items array
- Closes modal and resets state

**updateLine(id, updates)**
- Updates any field of a line item
- Handles partial updates
- Supports discount calculations

**Filtering Logic**
- Filters by category (medicine, procedure, vaccination)
- Applies search query in real-time
- Case-insensitive matching

## Benefits

✅ **Faster Data Entry** - Pre-configured items with prices
✅ **Fewer Errors** - No manual price entry for inventory items
✅ **Flexible Discounting** - Per-item discount control
✅ **Better UX** - Clear category organization
✅ **Consistent Pricing** - Single source of truth for prices
✅ **Search Capability** - Find items quickly in large inventories

## Integration

The feature is fully integrated into:
- EstimateBillScreen (quick action from home)
- BillingTab (billing management - invoices & estimates)

Both use the same EstimateForm component with identical functionality.

## Future Enhancements

Potential improvements:
- Batch discount application
- Recently used items
- Favorite items bookmarking
- Category-level discount templates
- Inventory sync with server
- Item image thumbnails in modal

---

**Status:** ✅ Complete and production-ready
**Testing:** All compilation checks pass
**Type Safety:** Full TypeScript support
