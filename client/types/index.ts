export interface Doctor {
  id: string;
  username?: string;
  name: string;
  email: string;
  phone?: string;
  phoneNumber?: string;
  specialization: string;
  clinicName: string;
  workingHours: string;
  contactInfo: string;
  photoUrl?: string;
  avatarUrl?: string;
  clinicId?: string;
  /** Desktop: true when signed in to the built-in demo clinic. */
  isDemo?: boolean;
  /** Phase B (§5): the signed-in user's role. 'demo' for the
   *  passwordless demo session (a pseudo-role, not a users row). */
  role?: 'admin' | 'doctor' | 'cashier' | 'demo';
  /** Phase B (§5): the signed-in users-row id (NULL for demo). */
  userId?: string;
  /** Phase B (§5): true when an admin set a temporary password and the
   *  user must pick their own password before continuing. */
  mustChangePassword?: boolean;
}

export interface Pet {
  id: string;
  number: string;
  name: string;
  species: 'dog' | 'cat' | 'bird' | 'rabbit' | 'other';
  breed: string;
  // ISO date for DOB if available
  dob?: string;
  // Human readable age (kept for compatibility)
  age: string;
  gender: 'male' | 'female' | 'unknown';
  owner: string;
  ownerPhone: string;
  ownerEmail: string;
  ownerAddress?: string;
  ownerAddressStructured?: {
    street?: string;
    city?: string;
    state?: string;
    postalCode?: string;
    country?: string;
  };
  emergencyContact?: { name: string; phone: string };
  color?: string;
  microchipId?: string;
  neutered?: boolean;
  weight?: number;
  weightUnit?: 'kg' | 'lb';
  lastVisit?: string;
  // Next due visit derived (computed)
  nextDueVisit?: string;
  medicalAlerts?: string[];
  allergies?: string[];
  chronicConditions?: string[];
  behavioralWarnings?: string[];
  vaccinated?: boolean;
  dewormingLastDate?: string;
  dewormingNotes?: string;
  insurance?: { provider?: string; policyNumber?: string; expiryDate?: string };
  photoUrl?: string;
  // Administrative metadata
  registrationDate?: string;
  clinic?: string;
  assignedVet?: { id?: string; name?: string };
  status?: 'active' | 'inactive' | 'archived' | 'deceased';
  isWalkIn?: boolean; // Walk-in customer flag
}

export interface InsurancePolicy {
  id: string;
  petId: string;
  providerName: string;
  policyNumber: string;
  coverageType?: string;
  startDate?: string;
  endDate?: string;
  claimContactEmail?: string;
  policyDocumentUrl?: string;
  attachments?: InsuranceAttachment[];
  notes?: string;
  /** INTEGER cents (5050 = £50.50). */
  deductibleAmount?: number;
  /** INTEGER cents (100000 = £1000.00). */
  annualLimit?: number;
  /** INTEGER hundredths of a percent (1000 = 10.00%). */
  coPayPercentage?: number;
  activeStatus?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface InsuranceAttachment {
  id: string;
  type: 'image' | 'document';
  uri: string;
  name: string;
}

export interface InsuranceClaim {
  id: string;
  petId: string;
  visitId?: string;
  insuranceId?: string;
  billId?: string;
  claimDate?: string;
  /** INTEGER cents. */
  claimAmount?: number;
  claimStatus?: 'Draft' | 'Submitted' | 'Approved' | 'Rejected' | 'Paid' | string;
  claimDocumentUrl?: string;
  createdAt?: string;
}

export interface Appointment {
  id: string;
  petId: string;
  petName: string;
  petSpecies: string;
  ownerName: string;
  date: string;
  time: string;
  type: 'checkup' | 'procedure' | 'vaccination' | 'deworming' | 'surgery' | 'dental' | 'emergency' | 'followup' | string;
  status: 'scheduled' | 'completed' | 'cancelled' | 'in_progress' | 'no-show' | string;
  assignedStaff?: string;
  notes?: string;
}

export interface BillLineItem {
  id: string;
  description: string;
  category: 'consultation' | 'procedure' | 'medication' | 'service' | 'other' | string;
  quantity: number;
  /** INTEGER cents. */
  unitPrice: number;
  /** INTEGER cents (optional override). */
  lineTotal?: number; // optional override
  notes?: string;
  /** INTEGER hundredths of a percent (1000 = 10.00%). */
  discountPercent?: number; // per-item discount percentage (0-100)
  /** INTEGER cents. */
  discountAmount?: number; // per-item fixed discount amount
  inventoryItemId?: string; // optional link to inventory for stock tracking
}

export interface PaymentEntry {
  id: string;
  date: string;
  method: 'cash' | 'card' | 'online' | 'insurance' | string;
  /** INTEGER cents. */
  amount: number;
  reference?: string;
  notes?: string;
}

export interface Bill {
  id: string;
  petId: string;
  patientName?: string;
  ownerName?: string;
  ref?: string;
  date: string; // invoice/billing date
  time?: string; // invoice/billing time (HH:MM format)
  status: 'draft' | 'issued' | 'paid' | 'partially_paid' | 'cancelled' | string;
  type?: 'invoice' | 'estimate' | string;
  staffId?: string; // staff ID (UUID)
  responsible?: string; // staff name (legacy, kept for backwards compatibility)
  items: BillLineItem[];
  /** INTEGER cents. */
  subtotal?: number;
  /** INTEGER cents (legacy fixed discount). */
  discount?: number; // fixed discount (legacy)
  /** INTEGER cents. */
  discountAmount?: number; // fixed discount
  /** INTEGER hundredths of a percent (1000 = 10.00%). */
  discountPercent?: number; // percent discount (0-100)
  /** INTEGER cents (legacy tax amount). */
  tax?: number; // tax amount (legacy)
  /** INTEGER hundredths of a percent (1000 = 10.00%). */
  taxPercent?: number; // percent
  /** INTEGER cents. */
  total?: number;
  payments?: PaymentEntry[];
  
  // Payment tracking fields
  paymentStatus?: 'issued' | 'paid' | 'partially_paid' | 'due'; // payment status
  /** INTEGER cents. */
  paidAmount?: number; // total amount paid
  /** INTEGER cents. */
  balanceAmount?: number; // remaining balance (total - paidAmount)
  paymentMode?: 'Cash' | 'PayPal' | 'Bank Transfer' | 'Card' | 'Other' | string;
  isInsuranceClaim?: boolean;
  insurancePolicyId?: string;
  insuranceProviderName?: string;
  /** INTEGER hundredths of a percent. */
  insuranceCoveragePercent?: number;
  /** INTEGER cents. */
  insuranceClaimAmount?: number;
  
  notes?: string;
}

export interface CheckupAttachment {
  id: string;
  type: 'image' | 'video' | 'xray' | 'document' | 'audio';
  uri: string;
  name: string;
}

export interface Checkup {
  id: string;
  petId: string;
  date: string;
  symptoms: string;
  diagnosis: string;
  notes: string;
  doctorId: string;
  attachments?: CheckupAttachment[];
}

export interface PrescriptionAttachment {
  id: string;
  type: 'image' | 'video' | 'xray' | 'document';
  uri: string;
  name: string;
}

export interface Prescription {
  id: string;
  petId: string;
  medicine: string;
  dosage: string;
  duration: string;
  instructions: string;
  date: string;
  time?: string; // HH:MM format
  attachments?: PrescriptionAttachment[];
  prescribedBy?: string;
  linkedDiagnosisId?: string;
  status?: 'active' | 'completed';
}

export interface Medication {
  id: string;
  name: string;
  form?: 'tablet' | 'syrup' | 'injection' | 'topical' | 'other';
  strength?: string;
  dosage?: string; // e.g. '1 tablet'
  qty?: string; // e.g. 'quantity prescribed'
  frequency?: string; // e.g. 'twice daily'
  durationDays?: number;
  route?: string; // oral, IM, SC, topical
  instructions?: string;
  clinicalNotes?: string;
  // Optional link to an `InventoryItem` (id) for stock tracking
  inventoryId?: string;
  // Optional captured inventory price at prescription time — INTEGER cents.
  price?: number;
}

// Backwards-compatible: Prescription.medications is optional; older records may have simple medicine field
export interface Prescription {
  medications?: Medication[];
}

export interface InventoryItem {
  id: string;
  name: string;
  category: string;
  species?: string[];
  manufacturer?: string;
  barcode?: string;
  /** INTEGER cents. */
  price?: number;
  stock?: number;
  stockQty?: number;
  minStock?: number;
  expiryDate?: string;
  type?: 'medicine' | 'procedure' | 'vaccine' | 'deworming' | 'store' | 'supply' | 'other';
}

export interface Vaccination {
  id: string;
  petId: string;
  name?: string;
  // Backwards-compatible single-item fields
  vaccineId?: string;
  vaccineName?: string;
  // Multi-item support
  items?: {
    vaccineId: string;
    vaccineName: string;
    quantity?: number;
    /** INTEGER cents. */
    cost?: number;
    description?: string;
    dosage?: string;
    process?: string;
    passage?: string;
  }[];
  category: 'Core' | 'Non-Core' | 'Optional';
  species: string;
  manufacturer?: string;
  batchNumber?: string;
  expiryDate?: string;
  administeredDate?: string;
  staffId?: string;
  direction?: string; // e.g., 'IM', 'SC', 'PO'
  injectionSite?: string;
  notes?: string;
  nextDueDate?: string;
  reminderEnabled?: boolean;
  reminderInterval?: '1y' | '3y' | 'custom' | string;
  customInterval?: string;
  billable?: boolean;
  /** INTEGER cents. */
  cost?: number;
  /** INTEGER cents. */
  adminFee?: number;
  /** INTEGER cents. */
  total?: number;
  quantity?: number;
  billRef?: string;
  status?: 'given' | 'scheduled' | 'overdue';
}

export interface DewormingRecord {
  id: string;
  petId: string;
  items?: {
    productId: string;
    productName: string;
    quantity?: number;
    /** INTEGER cents. */
    cost?: number;
    description?: string;
    dosage?: string;
    process?: string;
    passage?: string;
  }[];
  // Backwards-compatible single-item fields
  productId?: string;
  productName?: string;
  date?: string;
  staffId?: string;
  direction?: string; // e.g., 'oral', 'topical'
  notes?: string;
  quantity?: number;
  billRef?: string;
  nextDueDate?: string;
  status?: 'given' | 'scheduled' | 'overdue';
}

export interface Reminder {
  id: string;
  petId: string;
  type: 'vaccination' | 'followup' | 'medicine' | 'checkup' | 'inventory' | 'billing' | 'task' | 'custom';
  title: string;
  dueDate: string;
  completed: boolean;
  notificationsEnabled: boolean;
  tomorrow?: boolean;
  responsibleStaff?: string;
  time?: string;
  details?: string;
  tasks?: string[];
}

export interface Broadcast {
  id: string;
  clinicId: string;
  title: string;
  description?: string;
  imageUrl?: string;
  type: 'offer' | 'announcement' | 'news' | 'emergency' | 'other';
  startDate: string;
  endDate?: string;
  active: boolean;
  createdAt: string;
  updatedAt?: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  petId?: string;
}

export interface Conversation {
  id: string;
  customerName: string;
  petName: string;
  status: 'in_progress' | 'completed';
  category: 'hot_lead' | 'warm_lead' | 'cold_lead';
  startTime: string;
  duration: string;
  messageCount: number;
  tags: string[];
  sentiment: 'positive' | 'neutral' | 'urgent';
  lastMessage: string;
  messages: { role: string; content: string; timestamp: string }[];
}

export interface ReportsData {
  totalContacts: number;
  aiResponses: number;
  scheduledAppointments: number;
  hotLeads: number;
  warmLeads: number;
  coldLeads: number;
  returningCustomers: number;
  newCustomers: number;
  lostLeads: number;
  conversionRate: number;
  avgResponseTime: number;
  monthlyTrends: { month: string; contacts: number; conversions: number }[];
}
export interface DiagnosisAttachment {
  id: string;
  type: 'image' | 'document';
  uri: string;
  name: string;
}

export interface Diagnosis {
  id: string;
  petId: string;
  date: string;
  time?: string;
  diagnosedAt?: string;
  diagnosis: string;
  issueType: 'Acute' | 'Chronic' | 'Follow-up';
  diagnosedBy: string;
  notes?: string;
  attachments?: DiagnosisAttachment[];
  // Visit context
  visitType?: 'Consult' | 'Follow-up' | 'Emergency' | 'Telemedicine' | 'Other';
  reasonForVisit?: string;
  // Subjective findings reported by owner
  subjective?: {
    ownerReported?: string;
    duration?: string;
    behavioralChanges?: string;
    appetiteActivity?: string;
  };
  // Objective findings from exam
  objective?: {
    examNotes?: string;
    vitalsSummary?: string;
    vitals?: string;
    observableSigns?: string;
  };
  // Assessment details
  differentials?: string[];
  diagnosticCertainty?: 'low' | 'medium' | 'high' | string;
}

export interface Procedure {
  id: string;
  petId: string;
  date: string; // ISO date
  time?: string; // HH:MM format
  performedBy?: string; // staff id or name
  category?: string;
  name: string;
  description?: string;
  durationMinutes?: number;
  outcome?: string;
  followUpNotes?: string;
  clinicalNotes?: string;
  procedureItems?: { id: string; name: string; inventoryId?: string; category?: string; /** INTEGER cents (stored verbatim by the server). */ price?: number }[];
  // Inventory items used during the procedure (inventory item ids)
  usedInventoryIds?: string[];
}

export interface Staff {
  id: string;
  name: string;
  role: 'doctor' | 'veterinarian' | 'nurse' | 'attendant' | 'surgeon' | 'admin' | string;
  email?: string;
  phone?: string;
  qualifications?: string[];
  licenseNumber?: string;
  workingHours?: string;
  photoUrl?: string;
  notes?: string;
}
