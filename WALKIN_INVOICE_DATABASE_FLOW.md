# Walk-In Invoice Database Flow - Complete Documentation

## 📍 Quick Action Location

**Dashboard Screen** → **Quick Actions Section** → **"New Invoice" Button**

- **File**: [client/screens/DashboardScreen.tsx](client/screens/DashboardScreen.tsx#L637-L647)
- **Navigation**: Routes to `WalkinInvoice` screen
- **UI Element**: Green "file-text" icon with "New Invoice" label

```tsx
<Pressable
  style={[styles.quickAction, { backgroundColor: theme.successLight }]}
  onPress={() => navigation.navigate("WalkinInvoice")}
>
  <View style={[styles.quickActionIcon, { backgroundColor: theme.success }]}>
    <Feather name="file-text" size={18} color="#FFFFFF" />
  </View>
  <ThemedText type="small" style={{ fontWeight: "500", fontSize: 11 }}>
    New Invoice
  </ThemedText>
</Pressable>
```

---

## 🗂️ Database Schema & Tables

### **Primary Table**: `walkin_invoices`

| Column Name | Data Type | Constraints | Description |
|------------|-----------|-------------|-------------|
| **id** | `varchar` | PRIMARY KEY, UUID | Auto-generated invoice ID |
| **clinicId** | `varchar` | NOT NULL | Clinic identifier (multi-tenant) |
| **clientName** | `text` | NOT NULL | Name of walk-in client/patient |
| **staffId** | `varchar` | NOT NULL | Staff member who created invoice |
| **subtotal** | `numeric(10,2)` | NOT NULL | Sum of all line items before discount |
| **discount** | `numeric(10,2)` | DEFAULT 0 | Total discount amount in Rs |
| **discountPercent** | `numeric(5,2)` | DEFAULT 0 | Discount percentage (0-100) |
| **tax** | `numeric(10,2)` | DEFAULT 0 | Tax amount in Rs |
| **taxPercent** | `numeric(5,2)` | DEFAULT 0 | Tax percentage (0-100) |
| **total** | `numeric(10,2)` | NOT NULL | Final total (subtotal - discount + tax) |
| **status** | `text` | DEFAULT 'issued' | Payment status: issued, partially_paid, paid, cancelled |
| **paidAmount** | `numeric(10,2)` | DEFAULT 0 | Amount already paid |
| **balanceAmount** | `numeric(10,2)` | DEFAULT 0 | Remaining balance due |
| **ref** | `text` | NULLABLE | Invoice reference number (e.g., PETP-JAN-INV-001) |
| **date** | `text` | NULLABLE | Invoice date (ISO string) |
| **time** | `text` | NULLABLE | Invoice time |
| **notes** | `text` | NULLABLE | Additional notes |
| **paymentMode** | `text` | NULLABLE | Payment method: cash, card, bank_transfer, cheque, upi |
| **registeredPatientId** | `varchar` | NULLABLE | Links to patient if walk-in later registered |
| **pdfUrl** | `text` | NULLABLE | URL to PDF invoice (if generated) |
| **createdAt** | `timestamp` | DEFAULT NOW() | Record creation timestamp |

**Schema Location**: [shared/schema.ts](shared/schema.ts#L369-L398)

---

### **Line Items Table**: `walkin_invoice_items`

| Column Name | Data Type | Constraints | Description |
|------------|-----------|-------------|-------------|
| **id** | `varchar` | PRIMARY KEY, UUID | Auto-generated item ID |
| **invoiceId** | `varchar` | NOT NULL | Foreign key to `walkin_invoices.id` |
| **inventoryItemId** | `varchar` | NOT NULL | Links to inventory item |
| **description** | `text` | NULLABLE | Item name/description |
| **category** | `text` | NULLABLE | medication, procedure, vaccination, deworming, service, other |
| **quantity** | `integer` | DEFAULT 1 | Quantity of item |
| **unitPrice** | `numeric(10,2)` | NOT NULL | Price per unit in Rs |
| **discountPercent** | `numeric(5,2)` | DEFAULT 0 | Item-level discount percentage |
| **discountAmount** | `numeric(10,2)` | DEFAULT 0 | Item-level discount amount in Rs |
| **lineTotal** | `numeric(10,2)` | NOT NULL | Total for this line (qty × price - discount) |

**Schema Location**: [shared/schema.ts](shared/schema.ts#L400-L414)

---

## 🔄 Complete Data Flow

### **Step 1: User Clicks "New Invoice"**
📍 **File**: [client/screens/DashboardScreen.tsx](client/screens/DashboardScreen.tsx#L638)

```tsx
onPress={() => navigation.navigate("WalkinInvoice")}
```

### **Step 2: WalkinInvoiceScreen Loads**
📍 **File**: [client/screens/WalkinInvoiceScreen.tsx](client/screens/WalkinInvoiceScreen.tsx#L15-L48)

**State Variables**:
- `clientName` - Patient/client name (required)
- `ownerName` - Optional owner name
- `phoneNumber` - Contact phone
- `emailAddress` - Contact email
- `notes` - Additional notes
- `paymentStatus` - issued | partially_paid | paid
- `paymentMode` - cash | card | bank_transfer | cheque | upi
- `paidAmount` - Amount paid
- `selectedPetId` - If existing patient selected
- `generatedRef` - Auto-generated reference number

**Auto-Generated Reference**:
```tsx
const generateRef = async () => {
  const ref = await generateBillReference('WI', 'INV');
  setGeneratedRef(ref); // e.g., "WI-MAR-INV-001"
};
```

### **Step 3: User Fills Form**
📍 **Component**: [client/components/EstimateForm.tsx](client/components/EstimateForm.tsx)

**EstimateForm Props**:
- `isEstimateMode={false}` - Invoice mode
- `autoGenerateRef={true}` - Reference auto-filled
- `generatedRef={generatedRef}` - Pre-generated reference
- `staff={staff}` - List of staff members
- `onSave={handleSave}` - Callback when form submitted

**Form Data Collected**:
```tsx
{
  id: string;           // Auto-generated
  ref: string;          // Auto-generated reference
  date: string;         // Selected date
  staffId: string;      // Selected responsible staff
  items: BillLineItem[]; // Line items array
  subtotal: number;     // Calculated from items
  discountPercent: number;
  discountAmount: number;
  taxPercent: number;
  tax: number;
  total: number;        // Final calculated total
  paymentStatus: string;
  paymentMode: string;
  paidAmount: number;
  balanceAmount: number;
  notes: string;
}
```

**Each Line Item**:
```tsx
{
  id: string;
  description: string;
  category: string;     // medication | procedure | vaccination | deworming | service
  quantity: number;
  unitPrice: number;
  discountPercent: number;
  discountAmount: number;
  lineTotal: number;
  inventoryItemId: string;
}
```

### **Step 4: User Clicks Save**
📍 **File**: [client/screens/WalkinInvoiceScreen.tsx](client/screens/WalkinInvoiceScreen.tsx#L64-L128)

**handleSave Function**:

```tsx
const handleSave = async (bill: Bill) => {
  // 1. Validate client name
  if (!clientName.trim()) {
    Alert.alert('Validation Error', 'Patient name is required.');
    return;
  }

  // 2. Get staff member
  const staffList = await storage.getStaff();
  const firstStaff = staffList[0];

  // 3. Handle patient registration
  let patientId: string | undefined = selectedPetId;
  
  if (!patientId) {
    // Create walk-in patient record
    const newPet: any = {
      id: `walkin-${Date.now()}`,
      name: clientName,
      species: 'other',
      breed: 'Unknown',
      age: 'Unknown',
      gender: 'unknown',
      owner: ownerName || clientName,
      ownerPhone: phoneNumber || 'N/A',
      ownerEmail: emailAddress || 'N/A',
      assignedVet: { id: staffId, name: staffName },
      status: 'active',
      isWalkIn: true, // IMPORTANT: Marks as walk-in
    };
    
    await storage.addPet(newPet);
    const pets = await storage.getPets();
    const createdPet = pets.find(p => p.name === clientName && p.isWalkIn === true);
    patientId = createdPet.id;
  }

  // 4. Build invoice object
  const walkinInvoice = {
    ...bill,                          // Form data
    clientName: clientName.trim(),    // Client name
    registeredPatientId: patientId,   // Patient link
    staffId: bill.staffId || staffId, // Staff
    notes: notes,                     // Additional notes
    paymentStatus: bill.paymentStatus || paymentStatus,
    paymentMode: bill.paymentMode || paymentMode,
    paidAmount: bill.paidAmount ?? calculatedPaidAmount,
    balanceAmount: bill.balanceAmount ?? calculatedBalanceAmount,
  };

  // 5. Save to local storage + sync to server
  await storage.addWalkinInvoice(walkinInvoice);
  
  // 6. Queue for background sync
  await sync.enqueueCreate('walkinInvoices', walkinInvoice);
  
  // 7. Navigate back and show success
  navigation.goBack();
  Alert.alert('Success', 'Invoice saved successfully!');
};
```

### **Step 5: Client-Side Storage**
📍 **File**: [client/lib/storage.ts](client/lib/storage.ts#L705-L718)

```tsx
async addWalkinInvoice(invoice: any): Promise<any> {
  const token = await getToken();
  
  // Make API request with clinic ID
  const result = await withClinicIdOrQueue(
    { endpoint: '/walkin-invoices', method: 'POST', payload: invoice },
    async (clinicId) => {
      return await api.rawRequest('/walkin-invoices', {
        method: 'POST',
        headers: { 
          Authorization: `Bearer ${token}`, 
          'Content-Type': 'application/json' 
        },
        body: JSON.stringify({ ...invoice, clinicId }),
      });
    },
    invoice
  );
  
  return result;
}
```

**What Happens**:
1. Gets authentication token
2. Adds clinic ID to invoice data
3. Makes POST request to backend API
4. If offline, queues for later sync
5. Returns server response

### **Step 6: Backend API Endpoint**
📍 **File**: [server/routes.ts](server/routes.ts) (compiled in server_dist/index.js:3988)

**Route**: `POST /api/walkin-invoices`

**Request Processing**:

```javascript
app.post("/api/walkin-invoices", async (req, res) => {
  const database = req.tenantDb || db; // Multi-tenant DB
  const body = req.body;
  
  // 1. Calculate financial values
  const subtotal = toFiniteNumber(body.subtotal, 0);
  const discountAmount = toFiniteNumber(body.discountAmount ?? body.discount, 0);
  const discountPercent = toFiniteNumber(body.discountPercent, 0);
  const taxPercent = toFiniteNumber(body.taxPercent, 0);
  
  const preTax = Math.max(0, subtotal - discountAmount);
  const computedTax = Math.max(0, preTax * (taxPercent / 100));
  const taxAmount = toFiniteNumber(body.tax ?? body.taxAmount, computedTax);
  const totalAmount = toFiniteNumber(body.total, Math.max(0, preTax + taxAmount));
  
  const paymentStatus = body.paymentStatus || body.status || "issued";
  const paidAmount = toFiniteNumber(body.paidAmount, 0);
  const balanceAmount = toFiniteNumber(body.balanceAmount, Math.max(0, totalAmount - paidAmount));
  
  // 2. Insert invoice record
  const inserted = await database.insert(walkinInvoices).values({
    clientName: body.clientName,
    staffId: body.staffId || req.staffId,
    clinicId: body.clinicId || req.clinicId,
    subtotal,
    discount: discountAmount,
    discountPercent,
    tax: taxAmount,
    taxPercent,
    total: totalAmount,
    ref: body.ref || null,
    date: body.date || new Date().toISOString(),
    time: body.time || null,
    notes: body.notes || null,
    paymentMode: body.paymentMode || null,
    paidAmount,
    balanceAmount,
    registeredPatientId: body.registeredPatientId || null,
    status: paymentStatus
  }).returning();
  
  const invoice = inserted[0];
  
  // 3. Insert line items
  if (Array.isArray(body.items) && body.items.length > 0) {
    await database.insert(walkinInvoiceItems).values(
      body.items.map((item, index) => {
        const quantity = item.quantity || 1;
        const unitPrice = toFiniteNumber(item.unitPrice ?? item.price, 0);
        const baseTotal = quantity * unitPrice;
        
        const itemDiscountPercent = toFiniteNumber(item.discountPercent, 0);
        const itemDiscountAmount = toFiniteNumber(item.discountAmount, 0);
        
        const percentDiscount = itemDiscountPercent > 0 
          ? baseTotal * (itemDiscountPercent / 100) 
          : 0;
        const appliedDiscount = itemDiscountAmount > 0 
          ? itemDiscountAmount 
          : percentDiscount;
        
        const lineTotal = toFiniteNumber(
          item.lineTotal, 
          Math.max(0, baseTotal - appliedDiscount)
        );
        
        return {
          invoiceId: invoice.id,
          inventoryItemId: item.inventoryItemId || item.id || `misc-${invoice.id}-${index}`,
          description: item.description,
          category: item.category,
          quantity,
          unitPrice,
          discountPercent: itemDiscountPercent,
          discountAmount: itemDiscountAmount,
          lineTotal
        };
      })
    );
  }
  
  // 4. Return saved invoice
  res.json(invoice);
});
```

---

## 📊 Field Mapping Summary

### **walkin_invoices Table Fields**

| Form Field | Database Column | Source | Notes |
|-----------|----------------|--------|-------|
| `clientName` | `client_name` | User input (required) | Walk-in patient name |
| `registeredPatientId` | `registered_patient_id` | Auto-created or selected | Links to patients table |
| `bill.staffId` | `staff_id` | Form selection | Responsible staff member |
| `clinicId` | `clinic_id` | Auto-added by middleware | Current clinic |
| `bill.subtotal` | `subtotal` | Calculated from items | Sum of all line totals |
| `bill.discountAmount` | `discount` | Form input | Fixed discount amount |
| `bill.discountPercent` | `discount_percent` | Form input | Percentage discount (0-100) |
| `bill.tax` | `tax` | Calculated or form input | Tax amount |
| `bill.taxPercent` | `tax_percent` | Form input | Tax percentage (0-100) |
| `bill.total` | `total` | Calculated | Final total amount |
| `bill.ref` | `ref` | Auto-generated | Invoice reference (WI-MAR-INV-001) |
| `bill.date` | `date` | Form input or NOW() | Invoice date |
| `bill.time` | `time` | Form input | Invoice time |
| `notes` | `notes` | User input (optional) | Additional notes |
| `paymentMode` | `payment_mode` | Form selection | cash, card, bank_transfer, etc. |
| `bill.paymentStatus` | `status` | Form selection | issued, partially_paid, paid |
| `bill.paidAmount` | `paid_amount` | Form input | Amount paid |
| `bill.balanceAmount` | `balance_amount` | Calculated | total - paidAmount |
| - | `pdf_url` | NULL (not used) | Future PDF generation |
| - | `created_at` | AUTO (timestamp) | Record creation time |

### **walkin_invoice_items Table Fields**

| Form Field | Database Column | Source | Notes |
|-----------|----------------|--------|-------|
| `item.id` | `id` | Auto-generated UUID | Primary key |
| `invoice.id` | `invoice_id` | Parent invoice | Foreign key |
| `item.inventoryItemId` | `inventory_item_id` | Inventory selection | Links to inventory |
| `item.description` | `description` | Inventory or user input | Item name |
| `item.category` | `category` | Auto-determined | medication, procedure, etc. |
| `item.quantity` | `quantity` | Form input (default 1) | Quantity |
| `item.unitPrice` | `unit_price` | Inventory or user input | Price per unit |
| `item.discountPercent` | `discount_percent` | Form input | Item-level discount % |
| `item.discountAmount` | `discount_amount` | Form input | Item-level discount Rs |
| `item.lineTotal` | `line_total` | Calculated | (qty × price) - discount |

---

## 🔍 Key Features

### **Multi-Tenant Support**
- Each clinic has separate database (`clinic_db_clinic_002`, `clinic_db_clinic_003`, etc.)
- `clinicId` automatically added by tenant middleware
- Data isolated per clinic

### **Financial Calculations**
- **Subtotal**: Sum of all `lineTotal` values from items
- **Discount**: Can be percentage OR fixed amount
- **Tax**: Applied AFTER discount: `(subtotal - discount) × taxPercent`
- **Total**: `subtotal - discount + tax`
- **Balance**: `total - paidAmount`

### **Patient Handling**
- If **existing patient selected** → Uses their ID
- If **walk-in (no selection)** → Creates temporary patient with `isWalkIn: true`
- Patient stored in `patients` table with flag `is_walk_in = true`
- Invoice links via `registeredPatientId`

### **Reference Number Format**
- **Pattern**: `WI-{MONTH}-INV-{COUNTER}`
- **Example**: `WI-MAR-INV-001`, `WI-MAR-INV-002`
- **Auto-increments** per month
- **Read-only** in form (cannot be edited)

### **Status Workflow**
1. **issued** - Invoice created, no payment
2. **partially_paid** - Some payment received (`0 < paidAmount < total`)
3. **paid** - Fully paid (`paidAmount >= total`)
4. **cancelled** - Invoice voided (optional)

---

## 📁 File References

### **Frontend**
- **Quick Action Button**: [client/screens/DashboardScreen.tsx](client/screens/DashboardScreen.tsx#L637-L647)
- **Invoice Screen**: [client/screens/WalkinInvoiceScreen.tsx](client/screens/WalkinInvoiceScreen.tsx)
- **Form Component**: [client/components/EstimateForm.tsx](client/components/EstimateForm.tsx)
- **Storage Layer**: [client/lib/storage.ts](client/lib/storage.ts#L705-L718)
- **Sync Queue**: [client/lib/sync.ts](client/lib/sync.ts)

### **Backend**
- **API Routes**: `server/routes.ts` (POST `/api/walkin-invoices`)
- **Compiled**: [server_dist/index.js](server_dist/index.js#L3988-L4080)

### **Schema**
- **Database Schema**: [shared/schema.ts](shared/schema.ts#L369-L414)
- **Type Definitions**: [shared/types.ts](shared/types.ts)

---

## 🎯 Testing the Flow

### **Test Steps**:
1. Open app at http://localhost:8081
2. Login to clinic account
3. Click **Dashboard** → **"New Invoice"** (quick action)
4. Fill **Patient Name** (e.g., "John Doe")
5. Select **Responsible Staff**
6. Add line items using category buttons
7. Set **Discount %** and **Tax %**
8. Choose **Payment Status** and **Payment Mode**
9. Enter **Paid Amount** if partially paid
10. Click **Save**
11. Navigate back to dashboard

### **Database Verification**:
```sql
-- Check invoice was created
SELECT * FROM walkin_invoices 
WHERE client_name = 'John Doe' 
ORDER BY created_at DESC LIMIT 1;

-- Check line items
SELECT * FROM walkin_invoice_items 
WHERE invoice_id = 'invoice-id-from-above';

-- Check patient record
SELECT * FROM patients 
WHERE name = 'John Doe' 
AND is_walk_in = true;
```

---

## 🚀 Summary

**Walk-in Invoice Data Flow**:
```
Dashboard Quick Action
    ↓
WalkinInvoiceScreen loads
    ↓
User fills EstimateForm (patient name, items, payment)
    ↓
Click Save → handleSave()
    ↓
Create/Find patient record (isWalkIn: true)
    ↓
Build walkinInvoice object
    ↓
storage.addWalkinInvoice() → POST /api/walkin-invoices
    ↓
Backend inserts into walkin_invoices table
    ↓
Backend inserts items into walkin_invoice_items table
    ↓
Returns saved invoice to client
    ↓
Success alert shown to user
```

**Total Tables Used**: **3**
- `walkin_invoices` - Main invoice record
- `walkin_invoice_items` - Line items
- `patients` - Patient record (if walk-in created)

**Total Fields Saved**: **19 invoice fields + 9 item fields per line item**

---

**Document Status**: ✅ Complete & Production-Ready  
**Last Updated**: February 28, 2026
