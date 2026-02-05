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
  createdAt: timestamp("created_at").defaultNow(),
  lastLoginAt: timestamp("last_login_at"),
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
  age: text("age"),
  gender: text("gender"),
  weight: text("weight"),

  ownerName: text("owner_name").notNull(),
  ownerPhone: text("owner_phone"),
  ownerEmail: text("owner_email"),

  assignedStaffId: varchar("assigned_staff_id").notNull(), // MANDATORY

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
  age: text("age"),
  gender: text("gender"),
  weight: text("weight"),

  ownerName: text("owner_name").notNull(),
  ownerPhone: text("owner_phone"),
  ownerEmail: text("owner_email"),

  assignedStaffId: varchar("assigned_staff_id").notNull(),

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
  price: numeric("price", { precision: 10, scale: 2 }).notNull(),

  stockQty: integer("stock_qty").default(0),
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

  diagnosis: text("diagnosis"),
  notes: text("notes"),

  createdAt: timestamp("created_at").defaultNow(),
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
  tax: numeric("tax", { precision: 10, scale: 2 }).default("0"),
  total: numeric("total", { precision: 10, scale: 2 }).notNull(),
  billable: boolean("billable").default(true),

  status: text("status"),
  paidAmount: numeric("paid_amount", { precision: 10, scale: 2 }),
  balanceAmount: numeric("balance_amount", { precision: 10, scale: 2 }),
  ref: text("ref"),
  date: text("date"),
  notes: text("notes"),
  paymentMode: text("payment_mode"),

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
  qty: integer("qty").default(1),
  unitPrice: numeric("unit_price", { precision: 10, scale: 2 }).notNull(),
  lineTotal: numeric("line_total", { precision: 10, scale: 2 }).notNull(),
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
  tax: numeric("tax", { precision: 10, scale: 2 }).default("0"),
  total: numeric("total", { precision: 10, scale: 2 }).notNull(),
  billable: boolean("billable").default(true),

  status: text("status"),
  paidAmount: numeric("paid_amount", { precision: 10, scale: 2 }),
  balanceAmount: numeric("balance_amount", { precision: 10, scale: 2 }),
  ref: text("ref"),
  date: text("date"),
  notes: text("notes"),
  paymentMode: text("payment_mode"),

  pdfUrl: text("pdf_url"),
  createdAt: timestamp("created_at").defaultNow(),
  archivedAt: timestamp("archived_at").defaultNow(),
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
  billable: boolean("billable").default(true),
  cost: numeric("cost", { precision: 10, scale: 2 }).default("0"),
  adminFee: numeric("admin_fee", { precision: 10, scale: 2 }).default("0"),
  items: jsonb("items"),

  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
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
  notes: text("notes"),
  scheduledAt: timestamp("scheduled_at"),
  status: text("status").default("scheduled"), // scheduled | completed | cancelled
  createdAt: timestamp("created_at").defaultNow(),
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
  status: text("status").default("pending"),
  createdAt: timestamp("created_at").defaultNow(),
  archivedAt: timestamp("archived_at").defaultNow(),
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