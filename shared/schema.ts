import { sql } from "drizzle-orm";
import {
  pgTable,
  text,
  varchar,
  boolean,
  timestamp,
  integer,
  jsonb,
  numeric,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

/* ============================
   CLINIC (AUTH ROOT)
============================ */

export const clinics = pgTable("clinics", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  isActive: boolean("is_active").default(true),
  // Desktop (Phase A): true for the built-in demo clinic (clinic-demo).
  // Demo sessions are bound to this clinic only and can never see real rows.
  isDemo: boolean("is_demo").default(false).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  lastLoginAt: timestamp("last_login_at"),
});

/* ============================
   LOCAL SESSIONS (desktop login)
   One row per login; token is a random 32-byte hex string.
   Replaces the old unsigned `session_<id>_<Date.now()>` tokens.
============================ */
export const localSessions = pgTable("local_sessions", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  token: varchar("token").notNull().unique(),
  clinicId: varchar("clinic_id").notNull(),
  isDemo: boolean("is_demo").default(false).notNull(),
  expiresAt: timestamp("expires_at").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const appConfig = pgTable("app_config", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  clinicId: varchar("clinic_id").notNull(),
  clinicName: text("clinic_name"),
  logoUrl: text("logo_url"),
  theme: text("theme"),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const homeAnnouncements = pgTable("home_announcements", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  clinicId: varchar("clinic_id").notNull(),
  title: text("title"),
  message: text("message"),
  priority: integer("priority").default(0),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

/* ============================
   STAFF (Doctors, Nurses, etc.)
============================ */

export const staff = pgTable("staff", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  clinicId: varchar("clinic_id").notNull(),
  name: text("name").notNull(),
  role: text("role").notNull(), // doctor | nurse | surgeon | attendant
  email: text("email"),
  phone: text("phone"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

/* ============================
   PATIENTS (Pets)
============================ */

export const patients = pgTable("patients", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  clinicId: varchar("clinic_id").notNull(),

  petName: text("pet_name").notNull(),
  species: text("species").notNull(),
  breed: text("breed"),
  dob: text("dob"),
  age: text("age"),
  gender: text("gender"),
  weight: text("weight"),
  weightUnit: text("weight_unit"),
  color: text("color"),
  microchipId: text("microchip_id"),
  neutered: boolean("neutered"),

  ownerName: text("owner_name").notNull(),
  ownerPhone: text("owner_phone"),
  ownerEmail: text("owner_email"),
  ownerAddress: text("owner_address"),
  ownerAddressStructured: jsonb("owner_address_structured"),
  emergencyContact: jsonb("emergency_contact"),

  assignedStaffId: varchar("assigned_staff_id").notNull(), // MANDATORY

  registrationDate: text("registration_date"),
  clinic: text("clinic"),
  photoUrl: text("photo_url"),

  medicalAlerts: jsonb("medical_alerts"),
  allergies: jsonb("allergies"),
  chronicConditions: jsonb("chronic_conditions"),
  behavioralWarnings: jsonb("behavioral_warnings"),
  vaccinated: boolean("vaccinated"),
  dewormingLastDate: text("deworming_last_date"),
  dewormingNotes: text("deworming_notes"),
  insurance: jsonb("insurance"),

  isWalkIn: boolean("is_walk_in").default(false), // Walk-in customer flag

  status: text("status").default("active"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const archivedPatients = pgTable("archived_patients", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  clinicId: varchar("clinic_id").notNull(),

  petName: text("pet_name").notNull(),
  species: text("species").notNull(),
  breed: text("breed"),
  dob: text("dob"),
  age: text("age"),
  gender: text("gender"),
  weight: text("weight"),
  weightUnit: text("weight_unit"),
  color: text("color"),
  microchipId: text("microchip_id"),
  neutered: boolean("neutered"),

  ownerName: text("owner_name").notNull(),
  ownerPhone: text("owner_phone"),
  ownerEmail: text("owner_email"),
  ownerAddress: text("owner_address"),
  ownerAddressStructured: jsonb("owner_address_structured"),
  emergencyContact: jsonb("emergency_contact"),

  assignedStaffId: varchar("assigned_staff_id").notNull(),

  registrationDate: text("registration_date"),
  clinic: text("clinic"),
  photoUrl: text("photo_url"),

  medicalAlerts: jsonb("medical_alerts"),
  allergies: jsonb("allergies"),
  chronicConditions: jsonb("chronic_conditions"),
  behavioralWarnings: jsonb("behavioral_warnings"),
  vaccinated: boolean("vaccinated"),
  dewormingLastDate: text("deworming_last_date"),
  dewormingNotes: text("deworming_notes"),
  insurance: jsonb("insurance"),

  isWalkIn: boolean("is_walk_in").default(false), // Walk-in customer flag

  status: text("status").default("archived"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

/* ============================
   INVENTORY
============================ */

export const inventoryItems = pgTable("inventory_items", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  clinicId: varchar("clinic_id").notNull(),

  type: text("type").notNull(), // medicine | test | surgery | procedure
  name: text("name").notNull(),
  category: text("category"),
  barcode: text("barcode"),
  price: numeric("price", { precision: 10, scale: 2 }).notNull(),

  stockQty: integer("stock_qty").default(0),
  minStock: integer("min_stock").default(0),
  isActive: boolean("is_active").default(true),

  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

/* ============================
   PRESCRIPTIONS (Rx)
============================ */

export const prescriptions = pgTable("prescriptions", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  clinicId: varchar("clinic_id").notNull(),
  patientId: varchar("patient_id").notNull(),
  medicineName: text("medicine_name").notNull(),
  dosage: text("dosage"),
  frequency: text("frequency"),
  duration: text("duration"),
  staffId: varchar("staff_id").notNull(),
  date: text("prescription_date"),
  status: text("status"),
  medications: jsonb("medications"),

  diagnosis: text("diagnosis"),
  notes: text("notes"),

  createdAt: timestamp("created_at").defaultNow(),
});

export const archivedPrescriptions = pgTable("archived_prescriptions", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  clinicId: varchar("clinic_id").notNull(),
  patientId: varchar("patient_id").notNull(),
  medicineName: text("medicine_name").notNull(),
  dosage: text("dosage"),
  frequency: text("frequency"),
  duration: text("duration"),
  staffId: varchar("staff_id").notNull(),
  date: text("prescription_date"),
  status: text("status"),
  medications: jsonb("medications"),

  diagnosis: text("diagnosis"),
  notes: text("notes"),

  createdAt: timestamp("created_at").defaultNow(),
  archivedAt: timestamp("archived_at").defaultNow(),
});

/* ============================
   APPOINTMENTS
============================ */

export const appointments = pgTable("appointments", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  clinicId: varchar("clinic_id").notNull(),
  patientId: varchar("patient_id").notNull(),
  scheduledAt: timestamp("scheduled_at"),
  type: text("type"),
  assignedStaff: text("assigned_staff"),
  notes: text("notes"),
  status: text("status").default("pending"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const archivedAppointments = pgTable("archived_appointments", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  clinicId: varchar("clinic_id").notNull(),
  patientId: varchar("patient_id").notNull(),
  scheduledAt: timestamp("scheduled_at"),
  type: text("type"),
  assignedStaff: text("assigned_staff"),
  notes: text("notes"),
  status: text("status").default("pending"),
  createdAt: timestamp("created_at").defaultNow(),
  archivedAt: timestamp("archived_at").defaultNow(),
});

export const prescriptionItems = pgTable("prescription_items", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  prescriptionId: varchar("prescription_id").notNull(),
  inventoryItemId: varchar("inventory_item_id").notNull(),

  qty: integer("qty").default(1),
  unitPrice: numeric("unit_price", { precision: 10, scale: 2 }).notNull(),
  lineTotal: numeric("line_total", { precision: 10, scale: 2 }).notNull(),
});

export const archivedPrescriptionItems = pgTable("archived_prescription_items", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  prescriptionId: varchar("prescription_id").notNull(),
  inventoryItemId: varchar("inventory_item_id").notNull(),

  qty: integer("qty").default(1),
  unitPrice: numeric("unit_price", { precision: 10, scale: 2 }).notNull(),
  lineTotal: numeric("line_total", { precision: 10, scale: 2 }).notNull(),
  archivedAt: timestamp("archived_at").defaultNow(),
});

/* ============================
   BILLING
============================ */

export const bills = pgTable("bills", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),

  clinicId: varchar("clinic_id").notNull(),
  patientId: varchar("patient_id").notNull(),
  staffId: varchar("staff_id").notNull(),

  subtotal: numeric("subtotal", { precision: 10, scale: 2 }).notNull(),
  discount: numeric("discount", { precision: 10, scale: 2 }).default("0"),
  discountPercent: numeric("discount_percent", { precision: 5, scale: 2 }).default("0"),
  tax: numeric("tax", { precision: 10, scale: 2 }).default("0"),
  taxPercent: numeric("tax_percent", { precision: 5, scale: 2 }).default("0"),
  total: numeric("total", { precision: 10, scale: 2 }).notNull(),
  billable: boolean("billable").default(true),

  status: text("status"),
  paidAmount: numeric("paid_amount", { precision: 10, scale: 2 }),
  balanceAmount: numeric("balance_amount", { precision: 10, scale: 2 }),
  ref: text("ref"),
  date: text("date"),
  time: text("time"),
  notes: text("notes"),
  paymentMode: text("payment_mode"),
  isInsuranceClaim: boolean("is_insurance_claim").default(false),
  insurancePolicyId: varchar("insurance_policy_id"),
  insuranceProviderName: text("insurance_provider_name"),
  insuranceCoveragePercent: numeric("insurance_coverage_percent", { precision: 5, scale: 2 }),
  insuranceClaimAmount: numeric("insurance_claim_amount", { precision: 10, scale: 2 }),

  pdfUrl: text("pdf_url"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const billItems = pgTable("bill_items", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  billId: varchar("bill_id").notNull(),

  inventoryItemId: varchar("inventory_item_id").notNull(),
  description: text("description"),
  category: text("category"),
  qty: integer("qty").default(1),
  unitPrice: numeric("unit_price", { precision: 10, scale: 2 }).notNull(),
  discountPercent: numeric("discount_percent", { precision: 5, scale: 2 }).default("0"),
  discountAmount: numeric("discount_amount", { precision: 10, scale: 2 }).default("0"),
  lineTotal: numeric("line_total", { precision: 10, scale: 2 }).notNull(),
});

export const archivedBillItems = pgTable("archived_bill_items", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  billId: varchar("bill_id").notNull(),

  inventoryItemId: varchar("inventory_item_id").notNull(),
  description: text("description"),
  category: text("category"),
  qty: integer("qty").default(1),
  unitPrice: numeric("unit_price", { precision: 10, scale: 2 }).notNull(),
  discountPercent: numeric("discount_percent", { precision: 5, scale: 2 }).default("0"),
  discountAmount: numeric("discount_amount", { precision: 10, scale: 2 }).default("0"),
  lineTotal: numeric("line_total", { precision: 10, scale: 2 }).notNull(),
  archivedAt: timestamp("archived_at").defaultNow(),
});

export const archivedBills = pgTable("archived_bills", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),

  clinicId: varchar("clinic_id").notNull(),
  patientId: varchar("patient_id").notNull(),
  staffId: varchar("staff_id").notNull(),

  subtotal: numeric("subtotal", { precision: 10, scale: 2 }).notNull(),
  discount: numeric("discount", { precision: 10, scale: 2 }).default("0"),
  discountPercent: numeric("discount_percent", { precision: 5, scale: 2 }).default("0"),
  tax: numeric("tax", { precision: 10, scale: 2 }).default("0"),
  taxPercent: numeric("tax_percent", { precision: 5, scale: 2 }).default("0"),
  total: numeric("total", { precision: 10, scale: 2 }).notNull(),
  billable: boolean("billable").default(true),

  status: text("status"),
  paidAmount: numeric("paid_amount", { precision: 10, scale: 2 }),
  balanceAmount: numeric("balance_amount", { precision: 10, scale: 2 }),
  ref: text("ref"),
  date: text("date"),
  time: text("time"),
  notes: text("notes"),
  paymentMode: text("payment_mode"),
  isInsuranceClaim: boolean("is_insurance_claim").default(false),
  insurancePolicyId: varchar("insurance_policy_id"),
  insuranceProviderName: text("insurance_provider_name"),
  insuranceCoveragePercent: numeric("insurance_coverage_percent", { precision: 5, scale: 2 }),
  insuranceClaimAmount: numeric("insurance_claim_amount", { precision: 10, scale: 2 }),

  pdfUrl: text("pdf_url"),
  createdAt: timestamp("created_at").defaultNow(),
  archivedAt: timestamp("archived_at").defaultNow(),
});

/* ============================
   WALK-IN INVOICES (Non-Patient Invoices)
============================ */

export const walkinInvoices = pgTable("walkin_invoices", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),

  clinicId: varchar("clinic_id").notNull(),
  clientName: text("client_name").notNull(), // Name of walk-in client
  staffId: varchar("staff_id").notNull(),

  subtotal: numeric("subtotal", { precision: 10, scale: 2 }).notNull(),
  discount: numeric("discount", { precision: 10, scale: 2 }).default("0"),
  discountPercent: numeric("discount_percent", { precision: 5, scale: 2 }).default("0"),
  tax: numeric("tax", { precision: 10, scale: 2 }).default("0"),
  taxPercent: numeric("tax_percent", { precision: 5, scale: 2 }).default("0"),
  total: numeric("total", { precision: 10, scale: 2 }).notNull(),

  status: text("status").default("issued"), // issued | partially_paid | paid | cancelled
  paidAmount: numeric("paid_amount", { precision: 10, scale: 2 }).default("0"),
  balanceAmount: numeric("balance_amount", { precision: 10, scale: 2 }).default("0"),
  ref: text("ref"),
  date: text("date"),
  time: text("time"),
  notes: text("notes"),
  paymentMode: text("payment_mode"),
  isInsuranceClaim: boolean("is_insurance_claim").default(false),
  insurancePolicyId: varchar("insurance_policy_id"),
  insuranceProviderName: text("insurance_provider_name"),
  insuranceCoveragePercent: numeric("insurance_coverage_percent", { precision: 5, scale: 2 }),
  insuranceClaimAmount: numeric("insurance_claim_amount", { precision: 10, scale: 2 }),

  registeredPatientId: varchar("registered_patient_id"), // If the client was registered as a patient after invoice creation

  pdfUrl: text("pdf_url"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const walkinInvoiceItems = pgTable("walkin_invoice_items", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  invoiceId: varchar("invoice_id").notNull(),

  inventoryItemId: varchar("inventory_item_id").notNull(),
  description: text("description"),
  category: text("category"), // medication | procedure | vaccination | deworming | service | other
  quantity: integer("quantity").default(1),
  unitPrice: numeric("unit_price", { precision: 10, scale: 2 }).notNull(),
  discountPercent: numeric("discount_percent", { precision: 5, scale: 2 }).default("0"),
  discountAmount: numeric("discount_amount", { precision: 10, scale: 2 }).default("0"),
  lineTotal: numeric("line_total", { precision: 10, scale: 2 }).notNull(),
});

/* ============================
   WALK-IN ESTIMATES
============================ */

export const walkinEstimates = pgTable("walkin_estimates", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),

  clinicId: varchar("clinic_id").notNull(),
  clientName: text("client_name").notNull(), // Name of walk-in client
  staffId: varchar("staff_id").notNull(),

  subtotal: numeric("subtotal", { precision: 10, scale: 2 }).notNull(),
  discount: numeric("discount", { precision: 10, scale: 2 }).default("0"),
  discountPercent: numeric("discount_percent", { precision: 5, scale: 2 }).default("0"),
  tax: numeric("tax", { precision: 10, scale: 2 }).default("0"),
  taxPercent: numeric("tax_percent", { precision: 5, scale: 2 }).default("0"),
  total: numeric("total", { precision: 10, scale: 2 }).notNull(),

  status: text("status").default("draft"), // draft | quoted | accepted | rejected | cancelled
  ref: text("ref"),
  date: text("date"),
  time: text("time"),
  notes: text("notes"),

  registeredPatientId: varchar("registered_patient_id"), // If the client was registered as a patient after estimate creation

  pdfUrl: text("pdf_url"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const walkinEstimateItems = pgTable("walkin_estimate_items", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  estimateId: varchar("estimate_id").notNull(),

  inventoryItemId: varchar("inventory_item_id").notNull(),
  description: text("description"),
  category: text("category"), // medication | procedure | vaccination | deworming | service | other
  quantity: integer("quantity").default(1),
  unitPrice: numeric("unit_price", { precision: 10, scale: 2 }).notNull(),
  discountPercent: numeric("discount_percent", { precision: 5, scale: 2 }).default("0"),
  discountAmount: numeric("discount_amount", { precision: 10, scale: 2 }).default("0"),
  lineTotal: numeric("line_total", { precision: 10, scale: 2 }).notNull(),
});

/* ============================
   VACCINATIONS
============================ */

export const vaccinations = pgTable("vaccinations", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  clinicId: varchar("clinic_id").notNull(),
  patientId: varchar("patient_id").notNull(),
  staffId: varchar("staff_id").notNull(),

  vaccineId: varchar("vaccine_id"), // Reference to inventory item
  vaccineName: text("vaccine_name").notNull(),
  category: text("category").default("Core"), // Core | Non-Core | Optional
  adminDate: text("admin_date"),
  batch: text("batch"),
  expiryDate: text("expiry_date"),
  injectionSite: text("injection_site"),
  notes: text("notes"),
  nextDueDate: text("next_due_date"),
  reminderEnabled: boolean("reminder_enabled").default(true),
  reminderInterval: text("reminder_interval"), // 1y | 3y | custom
  customInterval: text("custom_interval"),
  billable: boolean("billable").default(true),
  cost: numeric("cost", { precision: 10, scale: 2 }).default("0"),
  adminFee: numeric("admin_fee", { precision: 10, scale: 2 }).default("0"),
  total: numeric("total", { precision: 10, scale: 2 }).default("0"),
  quantity: integer("quantity").default(0),
  billRef: text("bill_ref"),
  status: text("status"),
  items: jsonb("items"),

  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const archivedVaccinations = pgTable("archived_vaccinations", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  clinicId: varchar("clinic_id").notNull(),
  patientId: varchar("patient_id").notNull(),
  staffId: varchar("staff_id").notNull(),

  vaccineId: varchar("vaccine_id"),
  vaccineName: text("vaccine_name").notNull(),
  category: text("category").default("Core"),
  adminDate: text("admin_date"),
  batch: text("batch"),
  expiryDate: text("expiry_date"),
  injectionSite: text("injection_site"),
  notes: text("notes"),
  nextDueDate: text("next_due_date"),
  reminderEnabled: boolean("reminder_enabled").default(true),
  reminderInterval: text("reminder_interval"),
  customInterval: text("custom_interval"),
  billable: boolean("billable").default(true),
  cost: numeric("cost", { precision: 10, scale: 2 }).default("0"),
  adminFee: numeric("admin_fee", { precision: 10, scale: 2 }).default("0"),
  total: numeric("total", { precision: 10, scale: 2 }).default("0"),
  quantity: integer("quantity").default(0),
  billRef: text("bill_ref"),
  status: text("status"),
  items: jsonb("items"),

  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
  archivedAt: timestamp("archived_at").defaultNow(),
});

/* ============================
   DEWORMINGS
============================ */

export const dewormings = pgTable("dewormings", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  clinicId: varchar("clinic_id").notNull(),
  patientId: varchar("patient_id").notNull(),
  staffId: varchar("staff_id").notNull(),

  dewormingId: varchar("deworming_id"), // Reference to inventory item
  productName: text("product_name").notNull(),
  dewormingName: text("deworming_name").notNull(),
  type: text("type").default("Oral"), // Oral | Injection | Topical
  adminDate: text("admin_date"),
  batch: text("batch"),
  expiryDate: text("expiry_date"),
  notes: text("notes"),
  nextDueDate: text("next_due_date"),
  reminderEnabled: boolean("reminder_enabled").default(true),
  reminderInterval: text("reminder_interval"), // Monthly | Quarterly | Custom
  billable: boolean("billable").default(true),
  cost: numeric("cost", { precision: 10, scale: 2 }).default("0"),
  adminFee: numeric("admin_fee", { precision: 10, scale: 2 }).default("0"),
  items: jsonb("items"),

  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const archivedDewormings = pgTable("archived_dewormings", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  clinicId: varchar("clinic_id").notNull(),
  patientId: varchar("patient_id").notNull(),
  staffId: varchar("staff_id").notNull(),

  dewormingId: varchar("deworming_id"),
  productName: text("product_name").notNull(),
  dewormingName: text("deworming_name").notNull(),
  type: text("type").default("Oral"),
  adminDate: text("admin_date"),
  batch: text("batch"),
  expiryDate: text("expiry_date"),
  notes: text("notes"),
  nextDueDate: text("next_due_date"),
  reminderEnabled: boolean("reminder_enabled").default(true),
  reminderInterval: text("reminder_interval"),
  billable: boolean("billable").default(true),
  cost: numeric("cost", { precision: 10, scale: 2 }).default("0"),
  adminFee: numeric("admin_fee", { precision: 10, scale: 2 }).default("0"),
  items: jsonb("items"),

  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
  archivedAt: timestamp("archived_at").defaultNow(),
});

/* ============================
   DIAGNOSES
============================ */

export const diagnoses = pgTable("diagnoses", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  clinicId: varchar("clinic_id").notNull(),
  patientId: varchar("patient_id").notNull(),
  diagnosisName: text("diagnosis_name").notNull(),
  diagnosis: text("diagnosis"),
  date: text("diagnosis_date"),
  time: text("diagnosis_time"),
  issueType: text("issue_type"),
  diagnosedBy: text("diagnosed_by"),
  visitType: text("visit_type"),
  reasonForVisit: text("reason_for_visit"),
  subjective: jsonb("subjective"),
  objective: jsonb("objective"),
  differentials: jsonb("differentials"),
  diagnosticCertainty: text("diagnostic_certainty"),
  attachments: jsonb("attachments"),
  notes: text("notes"),
  diagnosedAt: timestamp("diagnosed_at").defaultNow(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const archivedDiagnoses = pgTable("archived_diagnoses", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  clinicId: varchar("clinic_id").notNull(),
  patientId: varchar("patient_id").notNull(),
  diagnosisName: text("diagnosis_name").notNull(),
  diagnosis: text("diagnosis"),
  date: text("diagnosis_date"),
  time: text("diagnosis_time"),
  issueType: text("issue_type"),
  diagnosedBy: text("diagnosed_by"),
  visitType: text("visit_type"),
  reasonForVisit: text("reason_for_visit"),
  subjective: jsonb("subjective"),
  objective: jsonb("objective"),
  differentials: jsonb("differentials"),
  diagnosticCertainty: text("diagnostic_certainty"),
  attachments: jsonb("attachments"),
  notes: text("notes"),
  diagnosedAt: timestamp("diagnosed_at").defaultNow(),
  createdAt: timestamp("created_at").defaultNow(),
  archivedAt: timestamp("archived_at").defaultNow(),
});

/* ============================
   PROCEDURES
============================ */

export const procedures = pgTable("procedures", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  clinicId: varchar("clinic_id").notNull(),
  patientId: varchar("patient_id").notNull(),
  procedureName: text("procedure_name").notNull(),
  performedBy: text("performed_by"),
  category: text("category"),
  description: text("description"),
  followUpNotes: text("follow_up_notes"),
  clinicalNotes: text("clinical_notes"),
  procedureItems: jsonb("procedure_items"),
  usedInventoryIds: jsonb("used_inventory_ids"),
  durationMinutes: integer("duration_minutes"),
  outcome: text("outcome"),
  notes: text("notes"),
  scheduledAt: timestamp("scheduled_at"),
  status: text("status").default("scheduled"), // scheduled | completed | cancelled
  createdAt: timestamp("created_at").defaultNow(),
});

export const archivedProcedures = pgTable("archived_procedures", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  clinicId: varchar("clinic_id").notNull(),
  patientId: varchar("patient_id").notNull(),
  procedureName: text("procedure_name").notNull(),
  performedBy: text("performed_by"),
  category: text("category"),
  description: text("description"),
  followUpNotes: text("follow_up_notes"),
  clinicalNotes: text("clinical_notes"),
  procedureItems: jsonb("procedure_items"),
  usedInventoryIds: jsonb("used_inventory_ids"),
  durationMinutes: integer("duration_minutes"),
  outcome: text("outcome"),
  notes: text("notes"),
  scheduledAt: timestamp("scheduled_at"),
  status: text("status").default("scheduled"),
  createdAt: timestamp("created_at").defaultNow(),
  archivedAt: timestamp("archived_at").defaultNow(),
});

/* ============================
   REMINDERS
============================ */

export const reminders = pgTable("reminders", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  clinicId: varchar("clinic_id").notNull(),
  patientId: varchar("patient_id").notNull(),
  reminderType: text("reminder_type").notNull(),
  reminderDate: timestamp("reminder_date").notNull(),
  message: text("message"),
  tomorrow: boolean("tomorrow").default(false),
  status: text("status").default("pending"), // pending | sent | completed
  createdAt: timestamp("created_at").defaultNow(),
});

export const archivedReminders = pgTable("archived_reminders", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  clinicId: varchar("clinic_id").notNull(),
  patientId: varchar("patient_id").notNull(),
  reminderType: text("reminder_type").notNull(),
  reminderDate: timestamp("reminder_date").notNull(),
  message: text("message"),
  tomorrow: boolean("tomorrow").default(false),
  status: text("status").default("pending"),
  createdAt: timestamp("created_at").defaultNow(),
  archivedAt: timestamp("archived_at").defaultNow(),
});

/* ============================
   BROADCASTS / NOTIFICATIONS
============================ */

export const broadcasts = pgTable("broadcasts", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  clinicId: varchar("clinic_id").notNull(),
  title: text("title").notNull(),
  description: text("description"),
  imageUrl: text("image_url"),
  type: text("type").default("announcement"), // offer | announcement | news | emergency | other
  startDate: timestamp("start_date").notNull().defaultNow(),
  endDate: timestamp("end_date"),
  active: boolean("active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

/* ============================
   GOOGLE CALENDAR
============================ */

export const googleCalendarTokens = pgTable("google_calendar_tokens", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  clinicId: varchar("clinic_id").notNull(),
  accessToken: text("access_token"),
  refreshToken: text("refresh_token"),
  scope: text("scope"),
  tokenType: text("token_type"),
  expiryDate: timestamp("expiry_date"),
  calendarId: text("calendar_id"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const googleCalendarEvents = pgTable("google_calendar_events", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  clinicId: varchar("clinic_id").notNull(),
  sourceType: text("source_type").notNull(),
  sourceId: text("source_id").notNull(),
  eventId: text("event_id").notNull(),
  calendarId: text("calendar_id").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

/* ============================
   ESTIMATES
============================ */

export const estimates = pgTable("estimates", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  clinicId: varchar("clinic_id").notNull(),
  patientId: varchar("patient_id").notNull(),
  total: numeric("total", { precision: 10, scale: 2 }).notNull(),
  status: text("status").default("draft"), // draft | approved | rejected
  createdAt: timestamp("created_at").defaultNow(),
});

export const archivedEstimates = pgTable("archived_estimates", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  clinicId: varchar("clinic_id").notNull(),
  patientId: varchar("patient_id").notNull(),
  total: numeric("total", { precision: 10, scale: 2 }).notNull(),
  status: text("status").default("draft"),
  createdAt: timestamp("created_at").defaultNow(),
  archivedAt: timestamp("archived_at").defaultNow(),
});

/* ============================
   SUPER ADMIN TABLES (PetOps Only)
============================ */

export const superAdminAccounts = pgTable("super_admin_accounts", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  email: text("email"),
  password: text("password").notNull(),
  name: text("name"),
  role: text("role").default("super_admin"),
  isActive: boolean("is_active").default(true),
  lastLoginAt: timestamp("last_login_at"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const activityLogs = pgTable("activity_logs", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  clinicId: varchar("clinic_id").notNull(),
  actionType: text("action_type").notNull(), // login | create_patient | create_appointment | create_bill | update_bill | delete_patient | etc
  actionUser: text("action_user"), // Clinic username or staff name
  entityType: text("entity_type"), // patient | appointment | bill | staff | etc
  entityId: varchar("entity_id"),
  description: text("description"),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  timestamp: timestamp("timestamp").defaultNow(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const dailyReports = pgTable("daily_reports", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  reportDate: text("report_date").notNull(), // YYYY-MM-DD
  clinicId: varchar("clinic_id"), // NULL for platform-wide aggregate
  metricsData: jsonb("metrics_data").notNull(), // {totalPatients, newPatients, totalAppointments, newAppointments, totalVaccinations, totalDewormings, totalBills, totalRevenue, ...}
  createdAt: timestamp("created_at").defaultNow(),
});

export const AdminSessions = pgTable("admin_sessions", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  adminId: varchar("admin_id").notNull(),
  sessionToken: text("session_token").notNull().unique(),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  expiresAt: timestamp("expires_at").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

/* ============================
   ZOD SCHEMAS
============================ */

export const loginSchema = z.object({
  username: z.string().min(1),
  password: z.string().min(1),
});

export const insertClinicSchema = createInsertSchema(clinics).omit({
  id: true,
  createdAt: true,
  lastLoginAt: true,
});

export const insertStaffSchema = createInsertSchema(staff).omit({
  id: true,
  createdAt: true,
});

export const insertPatientSchema = createInsertSchema(patients).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertInventorySchema = createInsertSchema(inventoryItems).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertPrescriptionSchema = createInsertSchema(prescriptions).omit({
  id: true,
  createdAt: true,
});

export const insertBillSchema = createInsertSchema(bills).omit({
  id: true,
  createdAt: true,
});
export const insertVaccinationSchema = createInsertSchema(vaccinations).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertDewormingSchema = createInsertSchema(dewormings).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});