"use strict";
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));

// server/index.ts
var import_dotenv = __toESM(require("dotenv"));
var import_express3 = __toESM(require("express"));

// server/routes.ts
var import_node_http = require("node:http");

// server/db.ts
var import_node_postgres = require("drizzle-orm/node-postgres");
var import_pg = __toESM(require("pg"));

// shared/schema.ts
var schema_exports = {};
__export(schema_exports, {
  AdminSessions: () => AdminSessions,
  activityLogs: () => activityLogs,
  appointments: () => appointments,
  archivedAppointments: () => archivedAppointments,
  archivedBillItems: () => archivedBillItems,
  archivedBills: () => archivedBills,
  archivedDewormings: () => archivedDewormings,
  archivedDiagnoses: () => archivedDiagnoses,
  archivedEstimates: () => archivedEstimates,
  archivedPatients: () => archivedPatients,
  archivedPrescriptionItems: () => archivedPrescriptionItems,
  archivedPrescriptions: () => archivedPrescriptions,
  archivedProcedures: () => archivedProcedures,
  archivedReminders: () => archivedReminders,
  archivedVaccinations: () => archivedVaccinations,
  billItems: () => billItems,
  bills: () => bills,
  clinics: () => clinics,
  dailyReports: () => dailyReports,
  dewormings: () => dewormings,
  diagnoses: () => diagnoses,
  estimates: () => estimates,
  googleCalendarEvents: () => googleCalendarEvents,
  googleCalendarTokens: () => googleCalendarTokens,
  insertBillSchema: () => insertBillSchema,
  insertClinicSchema: () => insertClinicSchema,
  insertDewormingSchema: () => insertDewormingSchema,
  insertInventorySchema: () => insertInventorySchema,
  insertPatientSchema: () => insertPatientSchema,
  insertPrescriptionSchema: () => insertPrescriptionSchema,
  insertStaffSchema: () => insertStaffSchema,
  insertVaccinationSchema: () => insertVaccinationSchema,
  inventoryItems: () => inventoryItems,
  loginSchema: () => loginSchema,
  patients: () => patients,
  prescriptionItems: () => prescriptionItems,
  prescriptions: () => prescriptions,
  procedures: () => procedures,
  reminders: () => reminders,
  staff: () => staff,
  superAdminAccounts: () => superAdminAccounts,
  vaccinations: () => vaccinations,
  walkinEstimateItems: () => walkinEstimateItems,
  walkinEstimates: () => walkinEstimates,
  walkinInvoiceItems: () => walkinInvoiceItems,
  walkinInvoices: () => walkinInvoices
});
var import_drizzle_orm = require("drizzle-orm");
var import_pg_core = require("drizzle-orm/pg-core");
var import_drizzle_zod = require("drizzle-zod");
var import_zod = require("zod");
var clinics = (0, import_pg_core.pgTable)("clinics", {
  id: (0, import_pg_core.varchar)("id").primaryKey().default(import_drizzle_orm.sql`gen_random_uuid()`),
  name: (0, import_pg_core.text)("name").notNull(),
  username: (0, import_pg_core.text)("username").notNull().unique(),
  password: (0, import_pg_core.text)("password").notNull(),
  isActive: (0, import_pg_core.boolean)("is_active").default(true),
  createdAt: (0, import_pg_core.timestamp)("created_at").defaultNow(),
  lastLoginAt: (0, import_pg_core.timestamp)("last_login_at")
});
var staff = (0, import_pg_core.pgTable)("staff", {
  id: (0, import_pg_core.varchar)("id").primaryKey().default(import_drizzle_orm.sql`gen_random_uuid()`),
  clinicId: (0, import_pg_core.varchar)("clinic_id").notNull(),
  name: (0, import_pg_core.text)("name").notNull(),
  role: (0, import_pg_core.text)("role").notNull(),
  // doctor | nurse | surgeon | attendant
  email: (0, import_pg_core.text)("email"),
  phone: (0, import_pg_core.text)("phone"),
  isActive: (0, import_pg_core.boolean)("is_active").default(true),
  createdAt: (0, import_pg_core.timestamp)("created_at").defaultNow()
});
var patients = (0, import_pg_core.pgTable)("patients", {
  id: (0, import_pg_core.varchar)("id").primaryKey().default(import_drizzle_orm.sql`gen_random_uuid()`),
  clinicId: (0, import_pg_core.varchar)("clinic_id").notNull(),
  petName: (0, import_pg_core.text)("pet_name").notNull(),
  species: (0, import_pg_core.text)("species").notNull(),
  breed: (0, import_pg_core.text)("breed"),
  dob: (0, import_pg_core.text)("dob"),
  age: (0, import_pg_core.text)("age"),
  gender: (0, import_pg_core.text)("gender"),
  weight: (0, import_pg_core.text)("weight"),
  weightUnit: (0, import_pg_core.text)("weight_unit"),
  color: (0, import_pg_core.text)("color"),
  microchipId: (0, import_pg_core.text)("microchip_id"),
  neutered: (0, import_pg_core.boolean)("neutered"),
  ownerName: (0, import_pg_core.text)("owner_name").notNull(),
  ownerPhone: (0, import_pg_core.text)("owner_phone"),
  ownerEmail: (0, import_pg_core.text)("owner_email"),
  ownerAddress: (0, import_pg_core.text)("owner_address"),
  ownerAddressStructured: (0, import_pg_core.jsonb)("owner_address_structured"),
  emergencyContact: (0, import_pg_core.jsonb)("emergency_contact"),
  assignedStaffId: (0, import_pg_core.varchar)("assigned_staff_id").notNull(),
  // MANDATORY
  registrationDate: (0, import_pg_core.text)("registration_date"),
  clinic: (0, import_pg_core.text)("clinic"),
  photoUrl: (0, import_pg_core.text)("photo_url"),
  medicalAlerts: (0, import_pg_core.jsonb)("medical_alerts"),
  allergies: (0, import_pg_core.jsonb)("allergies"),
  chronicConditions: (0, import_pg_core.jsonb)("chronic_conditions"),
  behavioralWarnings: (0, import_pg_core.jsonb)("behavioral_warnings"),
  vaccinated: (0, import_pg_core.boolean)("vaccinated"),
  dewormingLastDate: (0, import_pg_core.text)("deworming_last_date"),
  dewormingNotes: (0, import_pg_core.text)("deworming_notes"),
  insurance: (0, import_pg_core.jsonb)("insurance"),
  isWalkIn: (0, import_pg_core.boolean)("is_walk_in").default(false),
  // Walk-in customer flag
  status: (0, import_pg_core.text)("status").default("active"),
  createdAt: (0, import_pg_core.timestamp)("created_at").defaultNow(),
  updatedAt: (0, import_pg_core.timestamp)("updated_at").defaultNow()
});
var archivedPatients = (0, import_pg_core.pgTable)("archived_patients", {
  id: (0, import_pg_core.varchar)("id").primaryKey().default(import_drizzle_orm.sql`gen_random_uuid()`),
  clinicId: (0, import_pg_core.varchar)("clinic_id").notNull(),
  petName: (0, import_pg_core.text)("pet_name").notNull(),
  species: (0, import_pg_core.text)("species").notNull(),
  breed: (0, import_pg_core.text)("breed"),
  dob: (0, import_pg_core.text)("dob"),
  age: (0, import_pg_core.text)("age"),
  gender: (0, import_pg_core.text)("gender"),
  weight: (0, import_pg_core.text)("weight"),
  weightUnit: (0, import_pg_core.text)("weight_unit"),
  color: (0, import_pg_core.text)("color"),
  microchipId: (0, import_pg_core.text)("microchip_id"),
  neutered: (0, import_pg_core.boolean)("neutered"),
  ownerName: (0, import_pg_core.text)("owner_name").notNull(),
  ownerPhone: (0, import_pg_core.text)("owner_phone"),
  ownerEmail: (0, import_pg_core.text)("owner_email"),
  ownerAddress: (0, import_pg_core.text)("owner_address"),
  ownerAddressStructured: (0, import_pg_core.jsonb)("owner_address_structured"),
  emergencyContact: (0, import_pg_core.jsonb)("emergency_contact"),
  assignedStaffId: (0, import_pg_core.varchar)("assigned_staff_id").notNull(),
  registrationDate: (0, import_pg_core.text)("registration_date"),
  clinic: (0, import_pg_core.text)("clinic"),
  photoUrl: (0, import_pg_core.text)("photo_url"),
  medicalAlerts: (0, import_pg_core.jsonb)("medical_alerts"),
  allergies: (0, import_pg_core.jsonb)("allergies"),
  chronicConditions: (0, import_pg_core.jsonb)("chronic_conditions"),
  behavioralWarnings: (0, import_pg_core.jsonb)("behavioral_warnings"),
  vaccinated: (0, import_pg_core.boolean)("vaccinated"),
  dewormingLastDate: (0, import_pg_core.text)("deworming_last_date"),
  dewormingNotes: (0, import_pg_core.text)("deworming_notes"),
  insurance: (0, import_pg_core.jsonb)("insurance"),
  isWalkIn: (0, import_pg_core.boolean)("is_walk_in").default(false),
  // Walk-in customer flag
  status: (0, import_pg_core.text)("status").default("archived"),
  createdAt: (0, import_pg_core.timestamp)("created_at").defaultNow(),
  updatedAt: (0, import_pg_core.timestamp)("updated_at").defaultNow()
});
var inventoryItems = (0, import_pg_core.pgTable)("inventory_items", {
  id: (0, import_pg_core.varchar)("id").primaryKey().default(import_drizzle_orm.sql`gen_random_uuid()`),
  clinicId: (0, import_pg_core.varchar)("clinic_id").notNull(),
  type: (0, import_pg_core.text)("type").notNull(),
  // medicine | test | surgery | procedure
  name: (0, import_pg_core.text)("name").notNull(),
  category: (0, import_pg_core.text)("category"),
  barcode: (0, import_pg_core.text)("barcode"),
  price: (0, import_pg_core.numeric)("price", { precision: 10, scale: 2 }).notNull(),
  stockQty: (0, import_pg_core.integer)("stock_qty").default(0),
  minStock: (0, import_pg_core.integer)("min_stock").default(0),
  isActive: (0, import_pg_core.boolean)("is_active").default(true),
  createdAt: (0, import_pg_core.timestamp)("created_at").defaultNow(),
  updatedAt: (0, import_pg_core.timestamp)("updated_at").defaultNow()
});
var prescriptions = (0, import_pg_core.pgTable)("prescriptions", {
  id: (0, import_pg_core.varchar)("id").primaryKey().default(import_drizzle_orm.sql`gen_random_uuid()`),
  clinicId: (0, import_pg_core.varchar)("clinic_id").notNull(),
  patientId: (0, import_pg_core.varchar)("patient_id").notNull(),
  medicineName: (0, import_pg_core.text)("medicine_name").notNull(),
  dosage: (0, import_pg_core.text)("dosage"),
  frequency: (0, import_pg_core.text)("frequency"),
  duration: (0, import_pg_core.text)("duration"),
  staffId: (0, import_pg_core.varchar)("staff_id").notNull(),
  date: (0, import_pg_core.text)("prescription_date"),
  status: (0, import_pg_core.text)("status"),
  medications: (0, import_pg_core.jsonb)("medications"),
  diagnosis: (0, import_pg_core.text)("diagnosis"),
  notes: (0, import_pg_core.text)("notes"),
  createdAt: (0, import_pg_core.timestamp)("created_at").defaultNow()
});
var archivedPrescriptions = (0, import_pg_core.pgTable)("archived_prescriptions", {
  id: (0, import_pg_core.varchar)("id").primaryKey().default(import_drizzle_orm.sql`gen_random_uuid()`),
  clinicId: (0, import_pg_core.varchar)("clinic_id").notNull(),
  patientId: (0, import_pg_core.varchar)("patient_id").notNull(),
  medicineName: (0, import_pg_core.text)("medicine_name").notNull(),
  dosage: (0, import_pg_core.text)("dosage"),
  frequency: (0, import_pg_core.text)("frequency"),
  duration: (0, import_pg_core.text)("duration"),
  staffId: (0, import_pg_core.varchar)("staff_id").notNull(),
  date: (0, import_pg_core.text)("prescription_date"),
  status: (0, import_pg_core.text)("status"),
  medications: (0, import_pg_core.jsonb)("medications"),
  diagnosis: (0, import_pg_core.text)("diagnosis"),
  notes: (0, import_pg_core.text)("notes"),
  createdAt: (0, import_pg_core.timestamp)("created_at").defaultNow(),
  archivedAt: (0, import_pg_core.timestamp)("archived_at").defaultNow()
});
var appointments = (0, import_pg_core.pgTable)("appointments", {
  id: (0, import_pg_core.varchar)("id").primaryKey().default(import_drizzle_orm.sql`gen_random_uuid()`),
  clinicId: (0, import_pg_core.varchar)("clinic_id").notNull(),
  patientId: (0, import_pg_core.varchar)("patient_id").notNull(),
  scheduledAt: (0, import_pg_core.timestamp)("scheduled_at"),
  type: (0, import_pg_core.text)("type"),
  assignedStaff: (0, import_pg_core.text)("assigned_staff"),
  notes: (0, import_pg_core.text)("notes"),
  status: (0, import_pg_core.text)("status").default("pending"),
  createdAt: (0, import_pg_core.timestamp)("created_at").defaultNow()
});
var archivedAppointments = (0, import_pg_core.pgTable)("archived_appointments", {
  id: (0, import_pg_core.varchar)("id").primaryKey().default(import_drizzle_orm.sql`gen_random_uuid()`),
  clinicId: (0, import_pg_core.varchar)("clinic_id").notNull(),
  patientId: (0, import_pg_core.varchar)("patient_id").notNull(),
  scheduledAt: (0, import_pg_core.timestamp)("scheduled_at"),
  type: (0, import_pg_core.text)("type"),
  assignedStaff: (0, import_pg_core.text)("assigned_staff"),
  notes: (0, import_pg_core.text)("notes"),
  status: (0, import_pg_core.text)("status").default("pending"),
  createdAt: (0, import_pg_core.timestamp)("created_at").defaultNow(),
  archivedAt: (0, import_pg_core.timestamp)("archived_at").defaultNow()
});
var prescriptionItems = (0, import_pg_core.pgTable)("prescription_items", {
  id: (0, import_pg_core.varchar)("id").primaryKey().default(import_drizzle_orm.sql`gen_random_uuid()`),
  prescriptionId: (0, import_pg_core.varchar)("prescription_id").notNull(),
  inventoryItemId: (0, import_pg_core.varchar)("inventory_item_id").notNull(),
  qty: (0, import_pg_core.integer)("qty").default(1),
  unitPrice: (0, import_pg_core.numeric)("unit_price", { precision: 10, scale: 2 }).notNull(),
  lineTotal: (0, import_pg_core.numeric)("line_total", { precision: 10, scale: 2 }).notNull()
});
var archivedPrescriptionItems = (0, import_pg_core.pgTable)("archived_prescription_items", {
  id: (0, import_pg_core.varchar)("id").primaryKey().default(import_drizzle_orm.sql`gen_random_uuid()`),
  prescriptionId: (0, import_pg_core.varchar)("prescription_id").notNull(),
  inventoryItemId: (0, import_pg_core.varchar)("inventory_item_id").notNull(),
  qty: (0, import_pg_core.integer)("qty").default(1),
  unitPrice: (0, import_pg_core.numeric)("unit_price", { precision: 10, scale: 2 }).notNull(),
  lineTotal: (0, import_pg_core.numeric)("line_total", { precision: 10, scale: 2 }).notNull(),
  archivedAt: (0, import_pg_core.timestamp)("archived_at").defaultNow()
});
var bills = (0, import_pg_core.pgTable)("bills", {
  id: (0, import_pg_core.varchar)("id").primaryKey().default(import_drizzle_orm.sql`gen_random_uuid()`),
  clinicId: (0, import_pg_core.varchar)("clinic_id").notNull(),
  patientId: (0, import_pg_core.varchar)("patient_id").notNull(),
  staffId: (0, import_pg_core.varchar)("staff_id").notNull(),
  subtotal: (0, import_pg_core.numeric)("subtotal", { precision: 10, scale: 2 }).notNull(),
  discount: (0, import_pg_core.numeric)("discount", { precision: 10, scale: 2 }).default("0"),
  discountPercent: (0, import_pg_core.numeric)("discount_percent", { precision: 5, scale: 2 }).default("0"),
  tax: (0, import_pg_core.numeric)("tax", { precision: 10, scale: 2 }).default("0"),
  taxPercent: (0, import_pg_core.numeric)("tax_percent", { precision: 5, scale: 2 }).default("0"),
  total: (0, import_pg_core.numeric)("total", { precision: 10, scale: 2 }).notNull(),
  billable: (0, import_pg_core.boolean)("billable").default(true),
  status: (0, import_pg_core.text)("status"),
  paidAmount: (0, import_pg_core.numeric)("paid_amount", { precision: 10, scale: 2 }),
  balanceAmount: (0, import_pg_core.numeric)("balance_amount", { precision: 10, scale: 2 }),
  ref: (0, import_pg_core.text)("ref"),
  date: (0, import_pg_core.text)("date"),
  time: (0, import_pg_core.text)("time"),
  notes: (0, import_pg_core.text)("notes"),
  paymentMode: (0, import_pg_core.text)("payment_mode"),
  pdfUrl: (0, import_pg_core.text)("pdf_url"),
  createdAt: (0, import_pg_core.timestamp)("created_at").defaultNow()
});
var billItems = (0, import_pg_core.pgTable)("bill_items", {
  id: (0, import_pg_core.varchar)("id").primaryKey().default(import_drizzle_orm.sql`gen_random_uuid()`),
  billId: (0, import_pg_core.varchar)("bill_id").notNull(),
  inventoryItemId: (0, import_pg_core.varchar)("inventory_item_id").notNull(),
  description: (0, import_pg_core.text)("description"),
  category: (0, import_pg_core.text)("category"),
  qty: (0, import_pg_core.integer)("qty").default(1),
  unitPrice: (0, import_pg_core.numeric)("unit_price", { precision: 10, scale: 2 }).notNull(),
  discountPercent: (0, import_pg_core.numeric)("discount_percent", { precision: 5, scale: 2 }).default("0"),
  discountAmount: (0, import_pg_core.numeric)("discount_amount", { precision: 10, scale: 2 }).default("0"),
  lineTotal: (0, import_pg_core.numeric)("line_total", { precision: 10, scale: 2 }).notNull()
});
var archivedBillItems = (0, import_pg_core.pgTable)("archived_bill_items", {
  id: (0, import_pg_core.varchar)("id").primaryKey().default(import_drizzle_orm.sql`gen_random_uuid()`),
  billId: (0, import_pg_core.varchar)("bill_id").notNull(),
  inventoryItemId: (0, import_pg_core.varchar)("inventory_item_id").notNull(),
  description: (0, import_pg_core.text)("description"),
  category: (0, import_pg_core.text)("category"),
  qty: (0, import_pg_core.integer)("qty").default(1),
  unitPrice: (0, import_pg_core.numeric)("unit_price", { precision: 10, scale: 2 }).notNull(),
  discountPercent: (0, import_pg_core.numeric)("discount_percent", { precision: 5, scale: 2 }).default("0"),
  discountAmount: (0, import_pg_core.numeric)("discount_amount", { precision: 10, scale: 2 }).default("0"),
  lineTotal: (0, import_pg_core.numeric)("line_total", { precision: 10, scale: 2 }).notNull(),
  archivedAt: (0, import_pg_core.timestamp)("archived_at").defaultNow()
});
var archivedBills = (0, import_pg_core.pgTable)("archived_bills", {
  id: (0, import_pg_core.varchar)("id").primaryKey().default(import_drizzle_orm.sql`gen_random_uuid()`),
  clinicId: (0, import_pg_core.varchar)("clinic_id").notNull(),
  patientId: (0, import_pg_core.varchar)("patient_id").notNull(),
  staffId: (0, import_pg_core.varchar)("staff_id").notNull(),
  subtotal: (0, import_pg_core.numeric)("subtotal", { precision: 10, scale: 2 }).notNull(),
  discount: (0, import_pg_core.numeric)("discount", { precision: 10, scale: 2 }).default("0"),
  discountPercent: (0, import_pg_core.numeric)("discount_percent", { precision: 5, scale: 2 }).default("0"),
  tax: (0, import_pg_core.numeric)("tax", { precision: 10, scale: 2 }).default("0"),
  taxPercent: (0, import_pg_core.numeric)("tax_percent", { precision: 5, scale: 2 }).default("0"),
  total: (0, import_pg_core.numeric)("total", { precision: 10, scale: 2 }).notNull(),
  billable: (0, import_pg_core.boolean)("billable").default(true),
  status: (0, import_pg_core.text)("status"),
  paidAmount: (0, import_pg_core.numeric)("paid_amount", { precision: 10, scale: 2 }),
  balanceAmount: (0, import_pg_core.numeric)("balance_amount", { precision: 10, scale: 2 }),
  ref: (0, import_pg_core.text)("ref"),
  date: (0, import_pg_core.text)("date"),
  time: (0, import_pg_core.text)("time"),
  notes: (0, import_pg_core.text)("notes"),
  paymentMode: (0, import_pg_core.text)("payment_mode"),
  pdfUrl: (0, import_pg_core.text)("pdf_url"),
  createdAt: (0, import_pg_core.timestamp)("created_at").defaultNow(),
  archivedAt: (0, import_pg_core.timestamp)("archived_at").defaultNow()
});
var walkinInvoices = (0, import_pg_core.pgTable)("walkin_invoices", {
  id: (0, import_pg_core.varchar)("id").primaryKey().default(import_drizzle_orm.sql`gen_random_uuid()`),
  clinicId: (0, import_pg_core.varchar)("clinic_id").notNull(),
  clientName: (0, import_pg_core.text)("client_name").notNull(),
  // Name of walk-in client
  staffId: (0, import_pg_core.varchar)("staff_id").notNull(),
  subtotal: (0, import_pg_core.numeric)("subtotal", { precision: 10, scale: 2 }).notNull(),
  discount: (0, import_pg_core.numeric)("discount", { precision: 10, scale: 2 }).default("0"),
  discountPercent: (0, import_pg_core.numeric)("discount_percent", { precision: 5, scale: 2 }).default("0"),
  tax: (0, import_pg_core.numeric)("tax", { precision: 10, scale: 2 }).default("0"),
  taxPercent: (0, import_pg_core.numeric)("tax_percent", { precision: 5, scale: 2 }).default("0"),
  total: (0, import_pg_core.numeric)("total", { precision: 10, scale: 2 }).notNull(),
  status: (0, import_pg_core.text)("status").default("issued"),
  // issued | partially_paid | paid | cancelled
  paidAmount: (0, import_pg_core.numeric)("paid_amount", { precision: 10, scale: 2 }).default("0"),
  balanceAmount: (0, import_pg_core.numeric)("balance_amount", { precision: 10, scale: 2 }).default("0"),
  ref: (0, import_pg_core.text)("ref"),
  date: (0, import_pg_core.text)("date"),
  time: (0, import_pg_core.text)("time"),
  notes: (0, import_pg_core.text)("notes"),
  paymentMode: (0, import_pg_core.text)("payment_mode"),
  registeredPatientId: (0, import_pg_core.varchar)("registered_patient_id"),
  // If the client was registered as a patient after invoice creation
  pdfUrl: (0, import_pg_core.text)("pdf_url"),
  createdAt: (0, import_pg_core.timestamp)("created_at").defaultNow()
});
var walkinInvoiceItems = (0, import_pg_core.pgTable)("walkin_invoice_items", {
  id: (0, import_pg_core.varchar)("id").primaryKey().default(import_drizzle_orm.sql`gen_random_uuid()`),
  invoiceId: (0, import_pg_core.varchar)("invoice_id").notNull(),
  inventoryItemId: (0, import_pg_core.varchar)("inventory_item_id").notNull(),
  description: (0, import_pg_core.text)("description"),
  category: (0, import_pg_core.text)("category"),
  // medication | procedure | vaccination | deworming | service | other
  quantity: (0, import_pg_core.integer)("quantity").default(1),
  unitPrice: (0, import_pg_core.numeric)("unit_price", { precision: 10, scale: 2 }).notNull(),
  discountPercent: (0, import_pg_core.numeric)("discount_percent", { precision: 5, scale: 2 }).default("0"),
  discountAmount: (0, import_pg_core.numeric)("discount_amount", { precision: 10, scale: 2 }).default("0"),
  lineTotal: (0, import_pg_core.numeric)("line_total", { precision: 10, scale: 2 }).notNull()
});
var walkinEstimates = (0, import_pg_core.pgTable)("walkin_estimates", {
  id: (0, import_pg_core.varchar)("id").primaryKey().default(import_drizzle_orm.sql`gen_random_uuid()`),
  clinicId: (0, import_pg_core.varchar)("clinic_id").notNull(),
  clientName: (0, import_pg_core.text)("client_name").notNull(),
  // Name of walk-in client
  staffId: (0, import_pg_core.varchar)("staff_id").notNull(),
  subtotal: (0, import_pg_core.numeric)("subtotal", { precision: 10, scale: 2 }).notNull(),
  discount: (0, import_pg_core.numeric)("discount", { precision: 10, scale: 2 }).default("0"),
  discountPercent: (0, import_pg_core.numeric)("discount_percent", { precision: 5, scale: 2 }).default("0"),
  tax: (0, import_pg_core.numeric)("tax", { precision: 10, scale: 2 }).default("0"),
  taxPercent: (0, import_pg_core.numeric)("tax_percent", { precision: 5, scale: 2 }).default("0"),
  total: (0, import_pg_core.numeric)("total", { precision: 10, scale: 2 }).notNull(),
  status: (0, import_pg_core.text)("status").default("draft"),
  // draft | quoted | accepted | rejected | cancelled
  ref: (0, import_pg_core.text)("ref"),
  date: (0, import_pg_core.text)("date"),
  time: (0, import_pg_core.text)("time"),
  notes: (0, import_pg_core.text)("notes"),
  registeredPatientId: (0, import_pg_core.varchar)("registered_patient_id"),
  // If the client was registered as a patient after estimate creation
  pdfUrl: (0, import_pg_core.text)("pdf_url"),
  createdAt: (0, import_pg_core.timestamp)("created_at").defaultNow()
});
var walkinEstimateItems = (0, import_pg_core.pgTable)("walkin_estimate_items", {
  id: (0, import_pg_core.varchar)("id").primaryKey().default(import_drizzle_orm.sql`gen_random_uuid()`),
  estimateId: (0, import_pg_core.varchar)("estimate_id").notNull(),
  inventoryItemId: (0, import_pg_core.varchar)("inventory_item_id").notNull(),
  description: (0, import_pg_core.text)("description"),
  category: (0, import_pg_core.text)("category"),
  // medication | procedure | vaccination | deworming | service | other
  quantity: (0, import_pg_core.integer)("quantity").default(1),
  unitPrice: (0, import_pg_core.numeric)("unit_price", { precision: 10, scale: 2 }).notNull(),
  discountPercent: (0, import_pg_core.numeric)("discount_percent", { precision: 5, scale: 2 }).default("0"),
  discountAmount: (0, import_pg_core.numeric)("discount_amount", { precision: 10, scale: 2 }).default("0"),
  lineTotal: (0, import_pg_core.numeric)("line_total", { precision: 10, scale: 2 }).notNull()
});
var vaccinations = (0, import_pg_core.pgTable)("vaccinations", {
  id: (0, import_pg_core.varchar)("id").primaryKey().default(import_drizzle_orm.sql`gen_random_uuid()`),
  clinicId: (0, import_pg_core.varchar)("clinic_id").notNull(),
  patientId: (0, import_pg_core.varchar)("patient_id").notNull(),
  staffId: (0, import_pg_core.varchar)("staff_id").notNull(),
  vaccineId: (0, import_pg_core.varchar)("vaccine_id"),
  // Reference to inventory item
  vaccineName: (0, import_pg_core.text)("vaccine_name").notNull(),
  category: (0, import_pg_core.text)("category").default("Core"),
  // Core | Non-Core | Optional
  adminDate: (0, import_pg_core.text)("admin_date"),
  batch: (0, import_pg_core.text)("batch"),
  expiryDate: (0, import_pg_core.text)("expiry_date"),
  injectionSite: (0, import_pg_core.text)("injection_site"),
  notes: (0, import_pg_core.text)("notes"),
  nextDueDate: (0, import_pg_core.text)("next_due_date"),
  reminderEnabled: (0, import_pg_core.boolean)("reminder_enabled").default(true),
  reminderInterval: (0, import_pg_core.text)("reminder_interval"),
  // 1y | 3y | custom
  customInterval: (0, import_pg_core.text)("custom_interval"),
  billable: (0, import_pg_core.boolean)("billable").default(true),
  cost: (0, import_pg_core.numeric)("cost", { precision: 10, scale: 2 }).default("0"),
  adminFee: (0, import_pg_core.numeric)("admin_fee", { precision: 10, scale: 2 }).default("0"),
  total: (0, import_pg_core.numeric)("total", { precision: 10, scale: 2 }).default("0"),
  quantity: (0, import_pg_core.integer)("quantity").default(0),
  billRef: (0, import_pg_core.text)("bill_ref"),
  status: (0, import_pg_core.text)("status"),
  items: (0, import_pg_core.jsonb)("items"),
  createdAt: (0, import_pg_core.timestamp)("created_at").defaultNow(),
  updatedAt: (0, import_pg_core.timestamp)("updated_at").defaultNow()
});
var archivedVaccinations = (0, import_pg_core.pgTable)("archived_vaccinations", {
  id: (0, import_pg_core.varchar)("id").primaryKey().default(import_drizzle_orm.sql`gen_random_uuid()`),
  clinicId: (0, import_pg_core.varchar)("clinic_id").notNull(),
  patientId: (0, import_pg_core.varchar)("patient_id").notNull(),
  staffId: (0, import_pg_core.varchar)("staff_id").notNull(),
  vaccineId: (0, import_pg_core.varchar)("vaccine_id"),
  vaccineName: (0, import_pg_core.text)("vaccine_name").notNull(),
  category: (0, import_pg_core.text)("category").default("Core"),
  adminDate: (0, import_pg_core.text)("admin_date"),
  batch: (0, import_pg_core.text)("batch"),
  expiryDate: (0, import_pg_core.text)("expiry_date"),
  injectionSite: (0, import_pg_core.text)("injection_site"),
  notes: (0, import_pg_core.text)("notes"),
  nextDueDate: (0, import_pg_core.text)("next_due_date"),
  reminderEnabled: (0, import_pg_core.boolean)("reminder_enabled").default(true),
  reminderInterval: (0, import_pg_core.text)("reminder_interval"),
  customInterval: (0, import_pg_core.text)("custom_interval"),
  billable: (0, import_pg_core.boolean)("billable").default(true),
  cost: (0, import_pg_core.numeric)("cost", { precision: 10, scale: 2 }).default("0"),
  adminFee: (0, import_pg_core.numeric)("admin_fee", { precision: 10, scale: 2 }).default("0"),
  total: (0, import_pg_core.numeric)("total", { precision: 10, scale: 2 }).default("0"),
  quantity: (0, import_pg_core.integer)("quantity").default(0),
  billRef: (0, import_pg_core.text)("bill_ref"),
  status: (0, import_pg_core.text)("status"),
  items: (0, import_pg_core.jsonb)("items"),
  createdAt: (0, import_pg_core.timestamp)("created_at").defaultNow(),
  updatedAt: (0, import_pg_core.timestamp)("updated_at").defaultNow(),
  archivedAt: (0, import_pg_core.timestamp)("archived_at").defaultNow()
});
var dewormings = (0, import_pg_core.pgTable)("dewormings", {
  id: (0, import_pg_core.varchar)("id").primaryKey().default(import_drizzle_orm.sql`gen_random_uuid()`),
  clinicId: (0, import_pg_core.varchar)("clinic_id").notNull(),
  patientId: (0, import_pg_core.varchar)("patient_id").notNull(),
  staffId: (0, import_pg_core.varchar)("staff_id").notNull(),
  dewormingId: (0, import_pg_core.varchar)("deworming_id"),
  // Reference to inventory item
  productName: (0, import_pg_core.text)("product_name").notNull(),
  dewormingName: (0, import_pg_core.text)("deworming_name").notNull(),
  type: (0, import_pg_core.text)("type").default("Oral"),
  // Oral | Injection | Topical
  adminDate: (0, import_pg_core.text)("admin_date"),
  batch: (0, import_pg_core.text)("batch"),
  expiryDate: (0, import_pg_core.text)("expiry_date"),
  notes: (0, import_pg_core.text)("notes"),
  nextDueDate: (0, import_pg_core.text)("next_due_date"),
  reminderEnabled: (0, import_pg_core.boolean)("reminder_enabled").default(true),
  reminderInterval: (0, import_pg_core.text)("reminder_interval"),
  // Monthly | Quarterly | Custom
  billable: (0, import_pg_core.boolean)("billable").default(true),
  cost: (0, import_pg_core.numeric)("cost", { precision: 10, scale: 2 }).default("0"),
  adminFee: (0, import_pg_core.numeric)("admin_fee", { precision: 10, scale: 2 }).default("0"),
  items: (0, import_pg_core.jsonb)("items"),
  createdAt: (0, import_pg_core.timestamp)("created_at").defaultNow(),
  updatedAt: (0, import_pg_core.timestamp)("updated_at").defaultNow()
});
var archivedDewormings = (0, import_pg_core.pgTable)("archived_dewormings", {
  id: (0, import_pg_core.varchar)("id").primaryKey().default(import_drizzle_orm.sql`gen_random_uuid()`),
  clinicId: (0, import_pg_core.varchar)("clinic_id").notNull(),
  patientId: (0, import_pg_core.varchar)("patient_id").notNull(),
  staffId: (0, import_pg_core.varchar)("staff_id").notNull(),
  dewormingId: (0, import_pg_core.varchar)("deworming_id"),
  productName: (0, import_pg_core.text)("product_name").notNull(),
  dewormingName: (0, import_pg_core.text)("deworming_name").notNull(),
  type: (0, import_pg_core.text)("type").default("Oral"),
  adminDate: (0, import_pg_core.text)("admin_date"),
  batch: (0, import_pg_core.text)("batch"),
  expiryDate: (0, import_pg_core.text)("expiry_date"),
  notes: (0, import_pg_core.text)("notes"),
  nextDueDate: (0, import_pg_core.text)("next_due_date"),
  reminderEnabled: (0, import_pg_core.boolean)("reminder_enabled").default(true),
  reminderInterval: (0, import_pg_core.text)("reminder_interval"),
  billable: (0, import_pg_core.boolean)("billable").default(true),
  cost: (0, import_pg_core.numeric)("cost", { precision: 10, scale: 2 }).default("0"),
  adminFee: (0, import_pg_core.numeric)("admin_fee", { precision: 10, scale: 2 }).default("0"),
  items: (0, import_pg_core.jsonb)("items"),
  createdAt: (0, import_pg_core.timestamp)("created_at").defaultNow(),
  updatedAt: (0, import_pg_core.timestamp)("updated_at").defaultNow(),
  archivedAt: (0, import_pg_core.timestamp)("archived_at").defaultNow()
});
var diagnoses = (0, import_pg_core.pgTable)("diagnoses", {
  id: (0, import_pg_core.varchar)("id").primaryKey().default(import_drizzle_orm.sql`gen_random_uuid()`),
  clinicId: (0, import_pg_core.varchar)("clinic_id").notNull(),
  patientId: (0, import_pg_core.varchar)("patient_id").notNull(),
  diagnosisName: (0, import_pg_core.text)("diagnosis_name").notNull(),
  diagnosis: (0, import_pg_core.text)("diagnosis"),
  date: (0, import_pg_core.text)("diagnosis_date"),
  time: (0, import_pg_core.text)("diagnosis_time"),
  issueType: (0, import_pg_core.text)("issue_type"),
  diagnosedBy: (0, import_pg_core.text)("diagnosed_by"),
  visitType: (0, import_pg_core.text)("visit_type"),
  reasonForVisit: (0, import_pg_core.text)("reason_for_visit"),
  subjective: (0, import_pg_core.jsonb)("subjective"),
  objective: (0, import_pg_core.jsonb)("objective"),
  differentials: (0, import_pg_core.jsonb)("differentials"),
  diagnosticCertainty: (0, import_pg_core.text)("diagnostic_certainty"),
  attachments: (0, import_pg_core.jsonb)("attachments"),
  notes: (0, import_pg_core.text)("notes"),
  diagnosedAt: (0, import_pg_core.timestamp)("diagnosed_at").defaultNow(),
  createdAt: (0, import_pg_core.timestamp)("created_at").defaultNow()
});
var archivedDiagnoses = (0, import_pg_core.pgTable)("archived_diagnoses", {
  id: (0, import_pg_core.varchar)("id").primaryKey().default(import_drizzle_orm.sql`gen_random_uuid()`),
  clinicId: (0, import_pg_core.varchar)("clinic_id").notNull(),
  patientId: (0, import_pg_core.varchar)("patient_id").notNull(),
  diagnosisName: (0, import_pg_core.text)("diagnosis_name").notNull(),
  diagnosis: (0, import_pg_core.text)("diagnosis"),
  date: (0, import_pg_core.text)("diagnosis_date"),
  time: (0, import_pg_core.text)("diagnosis_time"),
  issueType: (0, import_pg_core.text)("issue_type"),
  diagnosedBy: (0, import_pg_core.text)("diagnosed_by"),
  visitType: (0, import_pg_core.text)("visit_type"),
  reasonForVisit: (0, import_pg_core.text)("reason_for_visit"),
  subjective: (0, import_pg_core.jsonb)("subjective"),
  objective: (0, import_pg_core.jsonb)("objective"),
  differentials: (0, import_pg_core.jsonb)("differentials"),
  diagnosticCertainty: (0, import_pg_core.text)("diagnostic_certainty"),
  attachments: (0, import_pg_core.jsonb)("attachments"),
  notes: (0, import_pg_core.text)("notes"),
  diagnosedAt: (0, import_pg_core.timestamp)("diagnosed_at").defaultNow(),
  createdAt: (0, import_pg_core.timestamp)("created_at").defaultNow(),
  archivedAt: (0, import_pg_core.timestamp)("archived_at").defaultNow()
});
var procedures = (0, import_pg_core.pgTable)("procedures", {
  id: (0, import_pg_core.varchar)("id").primaryKey().default(import_drizzle_orm.sql`gen_random_uuid()`),
  clinicId: (0, import_pg_core.varchar)("clinic_id").notNull(),
  patientId: (0, import_pg_core.varchar)("patient_id").notNull(),
  procedureName: (0, import_pg_core.text)("procedure_name").notNull(),
  performedBy: (0, import_pg_core.text)("performed_by"),
  category: (0, import_pg_core.text)("category"),
  description: (0, import_pg_core.text)("description"),
  followUpNotes: (0, import_pg_core.text)("follow_up_notes"),
  clinicalNotes: (0, import_pg_core.text)("clinical_notes"),
  procedureItems: (0, import_pg_core.jsonb)("procedure_items"),
  usedInventoryIds: (0, import_pg_core.jsonb)("used_inventory_ids"),
  durationMinutes: (0, import_pg_core.integer)("duration_minutes"),
  outcome: (0, import_pg_core.text)("outcome"),
  notes: (0, import_pg_core.text)("notes"),
  scheduledAt: (0, import_pg_core.timestamp)("scheduled_at"),
  status: (0, import_pg_core.text)("status").default("scheduled"),
  // scheduled | completed | cancelled
  createdAt: (0, import_pg_core.timestamp)("created_at").defaultNow()
});
var archivedProcedures = (0, import_pg_core.pgTable)("archived_procedures", {
  id: (0, import_pg_core.varchar)("id").primaryKey().default(import_drizzle_orm.sql`gen_random_uuid()`),
  clinicId: (0, import_pg_core.varchar)("clinic_id").notNull(),
  patientId: (0, import_pg_core.varchar)("patient_id").notNull(),
  procedureName: (0, import_pg_core.text)("procedure_name").notNull(),
  performedBy: (0, import_pg_core.text)("performed_by"),
  category: (0, import_pg_core.text)("category"),
  description: (0, import_pg_core.text)("description"),
  followUpNotes: (0, import_pg_core.text)("follow_up_notes"),
  clinicalNotes: (0, import_pg_core.text)("clinical_notes"),
  procedureItems: (0, import_pg_core.jsonb)("procedure_items"),
  usedInventoryIds: (0, import_pg_core.jsonb)("used_inventory_ids"),
  durationMinutes: (0, import_pg_core.integer)("duration_minutes"),
  outcome: (0, import_pg_core.text)("outcome"),
  notes: (0, import_pg_core.text)("notes"),
  scheduledAt: (0, import_pg_core.timestamp)("scheduled_at"),
  status: (0, import_pg_core.text)("status").default("scheduled"),
  createdAt: (0, import_pg_core.timestamp)("created_at").defaultNow(),
  archivedAt: (0, import_pg_core.timestamp)("archived_at").defaultNow()
});
var reminders = (0, import_pg_core.pgTable)("reminders", {
  id: (0, import_pg_core.varchar)("id").primaryKey().default(import_drizzle_orm.sql`gen_random_uuid()`),
  clinicId: (0, import_pg_core.varchar)("clinic_id").notNull(),
  patientId: (0, import_pg_core.varchar)("patient_id").notNull(),
  reminderType: (0, import_pg_core.text)("reminder_type").notNull(),
  reminderDate: (0, import_pg_core.timestamp)("reminder_date").notNull(),
  message: (0, import_pg_core.text)("message"),
  tomorrow: (0, import_pg_core.boolean)("tomorrow").default(false),
  status: (0, import_pg_core.text)("status").default("pending"),
  // pending | sent | completed
  createdAt: (0, import_pg_core.timestamp)("created_at").defaultNow()
});
var archivedReminders = (0, import_pg_core.pgTable)("archived_reminders", {
  id: (0, import_pg_core.varchar)("id").primaryKey().default(import_drizzle_orm.sql`gen_random_uuid()`),
  clinicId: (0, import_pg_core.varchar)("clinic_id").notNull(),
  patientId: (0, import_pg_core.varchar)("patient_id").notNull(),
  reminderType: (0, import_pg_core.text)("reminder_type").notNull(),
  reminderDate: (0, import_pg_core.timestamp)("reminder_date").notNull(),
  message: (0, import_pg_core.text)("message"),
  tomorrow: (0, import_pg_core.boolean)("tomorrow").default(false),
  status: (0, import_pg_core.text)("status").default("pending"),
  createdAt: (0, import_pg_core.timestamp)("created_at").defaultNow(),
  archivedAt: (0, import_pg_core.timestamp)("archived_at").defaultNow()
});
var googleCalendarTokens = (0, import_pg_core.pgTable)("google_calendar_tokens", {
  id: (0, import_pg_core.varchar)("id").primaryKey().default(import_drizzle_orm.sql`gen_random_uuid()`),
  clinicId: (0, import_pg_core.varchar)("clinic_id").notNull(),
  accessToken: (0, import_pg_core.text)("access_token"),
  refreshToken: (0, import_pg_core.text)("refresh_token"),
  scope: (0, import_pg_core.text)("scope"),
  tokenType: (0, import_pg_core.text)("token_type"),
  expiryDate: (0, import_pg_core.timestamp)("expiry_date"),
  calendarId: (0, import_pg_core.text)("calendar_id"),
  createdAt: (0, import_pg_core.timestamp)("created_at").defaultNow(),
  updatedAt: (0, import_pg_core.timestamp)("updated_at").defaultNow()
});
var googleCalendarEvents = (0, import_pg_core.pgTable)("google_calendar_events", {
  id: (0, import_pg_core.varchar)("id").primaryKey().default(import_drizzle_orm.sql`gen_random_uuid()`),
  clinicId: (0, import_pg_core.varchar)("clinic_id").notNull(),
  sourceType: (0, import_pg_core.text)("source_type").notNull(),
  sourceId: (0, import_pg_core.text)("source_id").notNull(),
  eventId: (0, import_pg_core.text)("event_id").notNull(),
  calendarId: (0, import_pg_core.text)("calendar_id").notNull(),
  createdAt: (0, import_pg_core.timestamp)("created_at").defaultNow(),
  updatedAt: (0, import_pg_core.timestamp)("updated_at").defaultNow()
});
var estimates = (0, import_pg_core.pgTable)("estimates", {
  id: (0, import_pg_core.varchar)("id").primaryKey().default(import_drizzle_orm.sql`gen_random_uuid()`),
  clinicId: (0, import_pg_core.varchar)("clinic_id").notNull(),
  patientId: (0, import_pg_core.varchar)("patient_id").notNull(),
  total: (0, import_pg_core.numeric)("total", { precision: 10, scale: 2 }).notNull(),
  status: (0, import_pg_core.text)("status").default("draft"),
  // draft | approved | rejected
  createdAt: (0, import_pg_core.timestamp)("created_at").defaultNow()
});
var archivedEstimates = (0, import_pg_core.pgTable)("archived_estimates", {
  id: (0, import_pg_core.varchar)("id").primaryKey().default(import_drizzle_orm.sql`gen_random_uuid()`),
  clinicId: (0, import_pg_core.varchar)("clinic_id").notNull(),
  patientId: (0, import_pg_core.varchar)("patient_id").notNull(),
  total: (0, import_pg_core.numeric)("total", { precision: 10, scale: 2 }).notNull(),
  status: (0, import_pg_core.text)("status").default("draft"),
  createdAt: (0, import_pg_core.timestamp)("created_at").defaultNow(),
  archivedAt: (0, import_pg_core.timestamp)("archived_at").defaultNow()
});
var superAdminAccounts = (0, import_pg_core.pgTable)("super_admin_accounts", {
  id: (0, import_pg_core.varchar)("id").primaryKey().default(import_drizzle_orm.sql`gen_random_uuid()`),
  username: (0, import_pg_core.text)("username").notNull().unique(),
  email: (0, import_pg_core.text)("email"),
  password: (0, import_pg_core.text)("password").notNull(),
  name: (0, import_pg_core.text)("name"),
  role: (0, import_pg_core.text)("role").default("super_admin"),
  isActive: (0, import_pg_core.boolean)("is_active").default(true),
  lastLoginAt: (0, import_pg_core.timestamp)("last_login_at"),
  createdAt: (0, import_pg_core.timestamp)("created_at").defaultNow(),
  updatedAt: (0, import_pg_core.timestamp)("updated_at").defaultNow()
});
var activityLogs = (0, import_pg_core.pgTable)("activity_logs", {
  id: (0, import_pg_core.varchar)("id").primaryKey().default(import_drizzle_orm.sql`gen_random_uuid()`),
  clinicId: (0, import_pg_core.varchar)("clinic_id").notNull(),
  actionType: (0, import_pg_core.text)("action_type").notNull(),
  // login | create_patient | create_appointment | create_bill | update_bill | delete_patient | etc
  actionUser: (0, import_pg_core.text)("action_user"),
  // Clinic username or staff name
  entityType: (0, import_pg_core.text)("entity_type"),
  // patient | appointment | bill | staff | etc
  entityId: (0, import_pg_core.varchar)("entity_id"),
  description: (0, import_pg_core.text)("description"),
  ipAddress: (0, import_pg_core.text)("ip_address"),
  userAgent: (0, import_pg_core.text)("user_agent"),
  timestamp: (0, import_pg_core.timestamp)("timestamp").defaultNow(),
  createdAt: (0, import_pg_core.timestamp)("created_at").defaultNow()
});
var dailyReports = (0, import_pg_core.pgTable)("daily_reports", {
  id: (0, import_pg_core.varchar)("id").primaryKey().default(import_drizzle_orm.sql`gen_random_uuid()`),
  reportDate: (0, import_pg_core.text)("report_date").notNull(),
  // YYYY-MM-DD
  clinicId: (0, import_pg_core.varchar)("clinic_id"),
  // NULL for platform-wide aggregate
  metricsData: (0, import_pg_core.jsonb)("metrics_data").notNull(),
  // {totalPatients, newPatients, totalAppointments, newAppointments, totalVaccinations, totalDewormings, totalBills, totalRevenue, ...}
  createdAt: (0, import_pg_core.timestamp)("created_at").defaultNow()
});
var AdminSessions = (0, import_pg_core.pgTable)("admin_sessions", {
  id: (0, import_pg_core.varchar)("id").primaryKey().default(import_drizzle_orm.sql`gen_random_uuid()`),
  adminId: (0, import_pg_core.varchar)("admin_id").notNull(),
  sessionToken: (0, import_pg_core.text)("session_token").notNull().unique(),
  ipAddress: (0, import_pg_core.text)("ip_address"),
  userAgent: (0, import_pg_core.text)("user_agent"),
  expiresAt: (0, import_pg_core.timestamp)("expires_at").notNull(),
  createdAt: (0, import_pg_core.timestamp)("created_at").defaultNow()
});
var loginSchema = import_zod.z.object({
  username: import_zod.z.string().min(1),
  password: import_zod.z.string().min(1)
});
var insertClinicSchema = (0, import_drizzle_zod.createInsertSchema)(clinics).omit({
  id: true,
  createdAt: true,
  lastLoginAt: true
});
var insertStaffSchema = (0, import_drizzle_zod.createInsertSchema)(staff).omit({
  id: true,
  createdAt: true
});
var insertPatientSchema = (0, import_drizzle_zod.createInsertSchema)(patients).omit({
  id: true,
  createdAt: true,
  updatedAt: true
});
var insertInventorySchema = (0, import_drizzle_zod.createInsertSchema)(inventoryItems).omit({
  id: true,
  createdAt: true,
  updatedAt: true
});
var insertPrescriptionSchema = (0, import_drizzle_zod.createInsertSchema)(prescriptions).omit({
  id: true,
  createdAt: true
});
var insertBillSchema = (0, import_drizzle_zod.createInsertSchema)(bills).omit({
  id: true,
  createdAt: true
});
var insertVaccinationSchema = (0, import_drizzle_zod.createInsertSchema)(vaccinations).omit({
  id: true,
  createdAt: true,
  updatedAt: true
});
var insertDewormingSchema = (0, import_drizzle_zod.createInsertSchema)(dewormings).omit({
  id: true,
  createdAt: true,
  updatedAt: true
});

// server/db.ts
var { Pool } = import_pg.default;
var pool = new Pool({
  connectionString: process.env.DATABASE_URL
});
var db = (0, import_node_postgres.drizzle)(pool, { schema: schema_exports });

// server/routes.ts
var import_drizzle_orm3 = require("drizzle-orm");

// server/auth/auth.routes.ts
var import_express = require("express");
var import_express2 = __toESM(require("express"));
var import_bcrypt = __toESM(require("bcrypt"));
var import_pg2 = __toESM(require("pg"));
function parseConnectionString(connStr) {
  const url = new URL(connStr);
  return {
    user: decodeURIComponent(url.username),
    password: decodeURIComponent(url.password),
    host: url.hostname || "localhost",
    port: parseInt(url.port || "5432", 10),
    database: url.pathname.replace(/^\//, "") || "postgres"
  };
}
function createPoolFromConnString(connStr) {
  const config = parseConnectionString(connStr);
  return new import_pg2.default.Pool({
    user: config.user,
    password: config.password,
    host: config.host,
    port: config.port,
    database: config.database
  });
}
var router = (0, import_express.Router)();
router.use(import_express2.default.json());
router.post("/login", async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ error: "Missing credentials" });
    }
    const clinicId = username.includes("@") ? username.split("@").pop() : username;
    const adminConnStr = process.env.DATABASE_URL || "";
    const adminPool3 = createPoolFromConnString(adminConnStr);
    const adminClient = await adminPool3.connect();
    try {
      const tenantRes = await adminClient.query(
        "SELECT db_name FROM tenants WHERE clinic_id = $1 LIMIT 1",
        [clinicId]
      );
      if (!tenantRes.rows.length) {
        return res.status(401).json({ error: "Invalid credentials" });
      }
      const tenantDb = tenantRes.rows[0].db_name;
      const mainUrl = process.env.DATABASE_URL || "";
      const tenantConn = mainUrl.includes("/") ? mainUrl.replace(/\/[^\/]+$/, `/${tenantDb}`) : `postgresql://clinic_user:clinic_pass@postgres:5432/${tenantDb}`;
      const tenantPool = createPoolFromConnString(tenantConn);
      const tenantClient = await tenantPool.connect();
      try {
        const r = await tenantClient.query(
          "SELECT * FROM clinics WHERE username = $1 LIMIT 1",
          [username]
        );
        const clinic = r.rows[0];
        if (!clinic) {
          return res.status(401).json({ error: "Invalid credentials" });
        }
        const passwordMatch = await import_bcrypt.default.compare(password, clinic.password);
        if (!passwordMatch) {
          return res.status(401).json({ error: "Invalid credentials" });
        }
        if (!clinic.is_active && clinic.isActive !== void 0) {
          return res.status(403).json({ error: "Account is deactivated" });
        }
        const { password: _, ...clinicData } = clinic;
        const doctorPayload = { ...clinicData, clinicId };
        res.json({
          success: true,
          doctor: doctorPayload,
          token: `session_${clinic.id}_${Date.now()}`
        });
        return;
      } finally {
        tenantClient.release();
        await tenantPool.end();
      }
    } finally {
      adminClient.release();
      await adminPool3.end();
    }
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});
var auth_routes_default = router;

// server/tenantDb.ts
var import_pg3 = __toESM(require("pg"));
var import_node_postgres2 = require("drizzle-orm/node-postgres");
var poolCache = /* @__PURE__ */ new Map();
function parseConnectionString2(connStr) {
  try {
    const url = new URL(connStr);
    return {
      user: decodeURIComponent(url.username),
      password: decodeURIComponent(url.password),
      host: url.hostname || "localhost",
      port: parseInt(url.port || "5432", 10),
      database: url.pathname.replace(/^\//, "") || "postgres"
    };
  } catch (error) {
    throw new Error(`Failed to parse DATABASE_URL: ${error}`);
  }
}
var adminPool = null;
var adminDb2 = null;
var adminConfig = null;
function getAdminPool() {
  if (!adminPool) {
    const connStr = process.env.DATABASE_URL || "postgresql://clinic_user:clinic_pass@localhost:5432/PetOps";
    adminConfig = parseConnectionString2(connStr);
    adminPool = new import_pg3.default.Pool({
      user: adminConfig.user,
      password: adminConfig.password,
      host: adminConfig.host,
      port: adminConfig.port,
      database: adminConfig.database,
      max: 5,
      idleTimeoutMillis: 3e4,
      connectionTimeoutMillis: 2e3
    });
    adminDb2 = (0, import_node_postgres2.drizzle)(adminPool, { schema: schema_exports });
  }
  return adminPool;
}
function getAdminConfig() {
  getAdminPool();
  return adminConfig;
}
async function getTenantDb(clinicId) {
  console.log("[getTenantDb] Called with clinicId:", clinicId);
  if (poolCache.has(clinicId)) {
    const cached = poolCache.get(clinicId);
    cached.refCount++;
    console.log("[getTenantDb] Using cached pool for:", clinicId);
    return cached.db;
  }
  console.log("[getTenantDb] Querying tenants table for:", clinicId);
  const adminClient = await getAdminPool().connect();
  try {
    const result = await adminClient.query(
      "SELECT db_name FROM tenants WHERE clinic_id = $1 LIMIT 1",
      [clinicId]
    );
    console.log("[getTenantDb] Query result:", result.rows);
    if (!result.rows.length) {
      throw new Error(`No tenant database found for clinic: ${clinicId}`);
    }
    const dbName = result.rows[0].db_name;
    console.log("[getTenantDb] Found db_name:", dbName);
    const config = getAdminConfig();
    const tenantConfig = {
      user: config.user,
      password: config.password,
      host: config.host,
      port: config.port,
      database: dbName
    };
    const tenantPool = new import_pg3.default.Pool({
      user: tenantConfig.user,
      password: tenantConfig.password,
      host: tenantConfig.host,
      port: tenantConfig.port,
      database: tenantConfig.database,
      max: 5,
      idleTimeoutMillis: 3e4,
      connectionTimeoutMillis: 2e3
    });
    const tenantDb = (0, import_node_postgres2.drizzle)(tenantPool, { schema: schema_exports });
    poolCache.set(clinicId, {
      pool: tenantPool,
      db: tenantDb,
      refCount: 1
    });
    return tenantDb;
  } finally {
    adminClient.release();
  }
}
function releaseTenantDb(clinicId) {
  const cached = poolCache.get(clinicId);
  if (!cached) return;
  cached.refCount = Math.max(0, cached.refCount - 1);
}
async function closeAllPools() {
  const promises = [];
  for (const [clinicId, cached] of poolCache) {
    promises.push(
      cached.pool.end().catch((err) => console.error(`Error closing pool for ${clinicId}:`, err))
    );
  }
  poolCache.clear();
  if (adminPool) {
    promises.push(
      getAdminPool().end().catch((err) => console.error("Error closing admin pool:", err))
    );
  }
  await Promise.all(promises);
}

// server/adminDb.ts
var import_pg4 = __toESM(require("pg"));
var import_bcrypt2 = __toESM(require("bcrypt"));
var { Pool: Pool2 } = import_pg4.default;
function resolveAdminDbUrl() {
  if (process.env.ADMIN_DATABASE_URL) {
    return process.env.ADMIN_DATABASE_URL;
  }
  if (process.env.DATABASE_URL) {
    return process.env.DATABASE_URL.replace(/\/[^/]*$/, "/admindb");
  }
  return "postgresql://AdminPetOps:%29%28%2A%2A%28098890%29@localhost:5432/admindb";
}
var adminPool2 = new Pool2({
  connectionString: resolveAdminDbUrl()
});
var adminDb3 = adminPool2;
async function authenticateAdminUser(username, password) {
  try {
    const userResult = await adminDb3.query(
      "SELECT id, username, password_hash, email, is_active FROM admin_users WHERE username = $1",
      [username]
    );
    if (userResult.rows.length === 0) {
      return { success: false, error: "Invalid username or password" };
    }
    const user = userResult.rows[0];
    if (!user.is_active) {
      return { success: false, error: "Account is disabled" };
    }
    const passwordMatch = await import_bcrypt2.default.compare(password, user.password_hash);
    if (!passwordMatch) {
      return { success: false, error: "Invalid username or password" };
    }
    const token = generateSessionToken();
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1e3);
    await adminDb3.query(
      `INSERT INTO admin_sessions (token, admin_id, expires_at) 
       VALUES ($1, $2, $3)`,
      [token, user.id, expiresAt]
    );
    await adminDb3.query(
      "UPDATE admin_users SET last_login_at = CURRENT_TIMESTAMP WHERE id = $1",
      [user.id]
    );
    return {
      success: true,
      user: {
        id: user.id,
        username: user.username,
        email: user.email
      },
      token
    };
  } catch (error) {
    console.error("[Admin Auth] Error:", error);
    return { success: false, error: "Authentication failed" };
  }
}
async function validateAdminSession(token) {
  try {
    await adminDb3.query("DELETE FROM admin_sessions WHERE expires_at < CURRENT_TIMESTAMP");
    const result = await adminDb3.query(
      `SELECT s.admin_id, u.username 
       FROM admin_sessions s
       JOIN admin_users u ON s.admin_id = u.id
       WHERE s.token = $1 AND s.expires_at > CURRENT_TIMESTAMP AND u.is_active = true`,
      [token]
    );
    if (result.rows.length === 0) {
      return { valid: false };
    }
    await adminDb3.query(
      "UPDATE admin_sessions SET last_activity_at = CURRENT_TIMESTAMP WHERE token = $1",
      [token]
    );
    return {
      valid: true,
      user: {
        id: result.rows[0].admin_id,
        username: result.rows[0].username
      }
    };
  } catch (error) {
    console.error("[Admin Session] Validation error:", error);
    return { valid: false };
  }
}
function generateSessionToken() {
  const crypto = require("crypto");
  return crypto.randomBytes(32).toString("hex");
}
async function logoutAdminSession(token) {
  try {
    await adminDb3.query("DELETE FROM admin_sessions WHERE token = $1", [token]);
  } catch (error) {
    console.error("[Admin Logout] Error:", error);
  }
}

// server/dataSyncService.ts
var import_pg5 = __toESM(require("pg"));
var { Pool: Pool3 } = import_pg5.default;
async function syncPatientsFrom(clinicId, clinicDbName) {
  const startTime = Date.now();
  let recordsSynced = 0;
  try {
    const clinicPool = new Pool3({
      connectionString: `postgresql://AdminPetOps:%29%28%2A%2A%28098890%29@localhost:5432/${clinicDbName}`
    });
    const clinicNameResult = await clinicPool.query(
      "SELECT name FROM clinics WHERE id = $1 LIMIT 1",
      [clinicId]
    );
    const clinicName = clinicNameResult.rows[0]?.name || clinicId;
    const patientsResult = await clinicPool.query(`
      SELECT 
        id as patient_id,
        name as pet_name,
        species as pet_species,
        breed as pet_breed,
        gender as pet_gender,
        age_years as pet_age_years,
        age_months as pet_age_months,
        date_of_birth as pet_date_of_birth,
        owner_name,
        owner_phone,
        owner_email,
        owner_address,
        created_at,
        updated_at
      FROM patients
      WHERE deleted_at IS NULL
    `);
    for (const patient of patientsResult.rows) {
      await adminDb3.query(
        `INSERT INTO patient_registry (
          clinic_id, clinic_name, patient_id,
          pet_name, pet_species, pet_breed, pet_gender,
          pet_age_years, pet_age_months, pet_date_of_birth,
          owner_name, owner_phone, owner_email, owner_address, owner_location,
          created_at, updated_at, last_synced_at
        ) VALUES (
          $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, CURRENT_TIMESTAMP
        )
        ON CONFLICT (clinic_id, patient_id) 
        DO UPDATE SET
          pet_name = EXCLUDED.pet_name,
          pet_species = EXCLUDED.pet_species,
          pet_breed = EXCLUDED.pet_breed,
          pet_gender = EXCLUDED.pet_gender,
          pet_age_years = EXCLUDED.pet_age_years,
          pet_age_months = EXCLUDED.pet_age_months,
          pet_date_of_birth = EXCLUDED.pet_date_of_birth,
          owner_name = EXCLUDED.owner_name,
          owner_phone = EXCLUDED.owner_phone,
          owner_email = EXCLUDED.owner_email,
          owner_address = EXCLUDED.owner_address,
          owner_location = EXCLUDED.owner_location,
          updated_at = EXCLUDED.updated_at,
          last_synced_at = CURRENT_TIMESTAMP
        `,
        [
          clinicId,
          clinicName,
          patient.patient_id,
          patient.pet_name,
          patient.pet_species,
          patient.pet_breed,
          patient.pet_gender,
          patient.pet_age_years,
          patient.pet_age_months,
          patient.pet_date_of_birth,
          patient.owner_name,
          patient.owner_phone,
          patient.owner_email,
          patient.owner_address,
          patient.owner_address,
          // owner_location (same as address for now)
          patient.created_at,
          patient.updated_at
        ]
      );
      recordsSynced++;
    }
    await clinicPool.end();
    const duration = Date.now() - startTime;
    await adminDb3.query(
      `INSERT INTO data_sync_log (clinic_id, sync_type, records_synced, sync_status, started_at, completed_at, duration_ms)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [clinicId, "patients", recordsSynced, "success", new Date(startTime), /* @__PURE__ */ new Date(), duration]
    );
    console.log(`[Data Sync] Synced ${recordsSynced} patients from ${clinicId}`);
    return { success: true, recordsSynced };
  } catch (error) {
    console.error(`[Data Sync] Error syncing patients from ${clinicId}:`, error);
    const duration = Date.now() - startTime;
    await adminDb3.query(
      `INSERT INTO data_sync_log (clinic_id, sync_type, records_synced, sync_status, error_message, started_at, completed_at, duration_ms)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
      [clinicId, "patients", recordsSynced, "failed", String(error), new Date(startTime), /* @__PURE__ */ new Date(), duration]
    );
    return { success: false, recordsSynced, error: String(error) };
  }
}
async function syncBillingSummary(clinicId, clinicDbName) {
  const startTime = Date.now();
  let recordsSynced = 0;
  try {
    const clinicPool = new Pool3({
      connectionString: `postgresql://AdminPetOps:%29%28%2A%2A%28098890%29@localhost:5432/${clinicDbName}`
    });
    const clinicNameResult = await clinicPool.query(
      "SELECT name FROM clinics WHERE id = $1 LIMIT 1",
      [clinicId]
    );
    const clinicName = clinicNameResult.rows[0]?.name || clinicId;
    const billingSummary = await clinicPool.query(`
      SELECT 
        DATE(created_at) as summary_date,
        COUNT(*) as total_bills_generated,
        COALESCE(SUM(total_amount), 0) as total_amount,
        COALESCE(SUM(CASE WHEN payment_status = 'paid' THEN total_amount ELSE 0 END), 0) as total_paid,
        COALESCE(SUM(CASE WHEN payment_status != 'paid' THEN total_amount ELSE 0 END), 0) as total_pending
      FROM bills
      WHERE deleted_at IS NULL
      GROUP BY DATE(created_at)
      ORDER BY summary_date DESC
      LIMIT 90  -- Last 90 days
    `);
    for (const summary of billingSummary.rows) {
      await adminDb3.query(
        `INSERT INTO billing_summary (
          clinic_id, clinic_name, summary_date,
          total_bills_generated, total_amount, total_paid, total_pending
        ) VALUES ($1, $2, $3, $4, $5, $6, $7)
        ON CONFLICT (clinic_id, summary_date)
        DO UPDATE SET
          total_bills_generated = EXCLUDED.total_bills_generated,
          total_amount = EXCLUDED.total_amount,
          total_paid = EXCLUDED.total_paid,
          total_pending = EXCLUDED.total_pending,
          updated_at = CURRENT_TIMESTAMP
        `,
        [
          clinicId,
          clinicName,
          summary.summary_date,
          summary.total_bills_generated,
          summary.total_amount,
          summary.total_paid,
          summary.total_pending
        ]
      );
      recordsSynced++;
    }
    await clinicPool.end();
    const duration = Date.now() - startTime;
    await adminDb3.query(
      `INSERT INTO data_sync_log (clinic_id, sync_type, records_synced, sync_status, started_at, completed_at, duration_ms)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [clinicId, "billing", recordsSynced, "success", new Date(startTime), /* @__PURE__ */ new Date(), duration]
    );
    console.log(`[Data Sync] Synced billing summary for ${clinicId}`);
    return { success: true, recordsSynced };
  } catch (error) {
    console.error(`[Data Sync] Error syncing billing from ${clinicId}:`, error);
    return { success: false, recordsSynced, error: String(error) };
  }
}
async function updateClinicSummary(clinicId, clinicDbName) {
  try {
    const clinicPool = new Pool3({
      connectionString: `postgresql://AdminPetOps:%29%28%2A%2A%28098890%29@localhost:5432/${clinicDbName}`
    });
    const clinicResult = await clinicPool.query(
      "SELECT name FROM clinics WHERE id = $1 LIMIT 1",
      [clinicId]
    );
    const clinicName = clinicResult.rows[0]?.name || clinicId;
    const metricsResult = await clinicPool.query(`
      SELECT 
        (SELECT COUNT(*) FROM patients WHERE deleted_at IS NULL) as total_patients,
        (SELECT COUNT(*) FROM bills WHERE deleted_at IS NULL) as total_bills,
        (SELECT COALESCE(SUM(total_amount), 0) FROM bills WHERE deleted_at IS NULL AND payment_status = 'paid') as total_revenue,
        (SELECT COUNT(*) FROM appointments WHERE deleted_at IS NULL) as total_appointments,
        (SELECT COUNT(*) FROM staff WHERE deleted_at IS NULL) as active_staff
    `);
    const metrics = metricsResult.rows[0];
    await adminDb3.query(
      `INSERT INTO clinic_summary (
        clinic_id, clinic_name, total_patients, total_bills, total_revenue,
        total_appointments, active_staff, last_activity_at, last_synced_at
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
      ON CONFLICT (clinic_id)
      DO UPDATE SET
        clinic_name = EXCLUDED.clinic_name,
        total_patients = EXCLUDED.total_patients,
        total_bills = EXCLUDED.total_bills,
        total_revenue = EXCLUDED.total_revenue,
        total_appointments = EXCLUDED.total_appointments,
        active_staff = EXCLUDED.active_staff,
        last_activity_at = CURRENT_TIMESTAMP,
        last_synced_at = CURRENT_TIMESTAMP,
        updated_at = CURRENT_TIMESTAMP
      `,
      [
        clinicId,
        clinicName,
        metrics.total_patients,
        metrics.total_bills,
        metrics.total_revenue,
        metrics.total_appointments,
        metrics.active_staff
      ]
    );
    await clinicPool.end();
    console.log(`[Data Sync] Updated clinic summary for ${clinicId}`);
  } catch (error) {
    console.error(`[Data Sync] Error updating clinic summary for ${clinicId}:`, error);
  }
}
async function syncClinicData(clinicId, clinicDbName) {
  console.log(`[Data Sync] Starting full sync for ${clinicId}...`);
  const results = {};
  results.patients = await syncPatientsFrom(clinicId, clinicDbName);
  results.billing = await syncBillingSummary(clinicId, clinicDbName);
  await updateClinicSummary(clinicId, clinicDbName);
  results.summary = { success: true };
  const overallSuccess = results.patients.success && results.billing.success;
  console.log(`[Data Sync] Completed sync for ${clinicId}: ${overallSuccess ? "SUCCESS" : "PARTIAL"}`);
  return {
    success: overallSuccess,
    results
  };
}
async function syncAllClinics() {
  try {
    const petOpsPool = new Pool3({
      connectionString: process.env.DATABASE_URL
    });
    const tenantsResult = await petOpsPool.query(
      "SELECT clinic_id, db_name FROM tenants ORDER BY clinic_id"
    );
    await petOpsPool.end();
    console.log(`[Data Sync] Starting sync for ${tenantsResult.rows.length} clinics...`);
    for (const tenant of tenantsResult.rows) {
      await syncClinicData(tenant.clinic_id, tenant.db_name);
    }
    console.log("[Data Sync] Completed sync for all clinics");
  } catch (error) {
    console.error("[Data Sync] Error syncing all clinics:", error);
  }
}

// server/adminActivityLogger.ts
var logAdminActivity = async (clinicId, actionType, actionUser, entityType, entityId, description, req) => {
  try {
    const ipAddress = req?.headers["x-forwarded-for"] || req?.socket?.remoteAddress || "unknown";
    const userAgent = req?.headers["user-agent"] || "unknown";
    await db.insert(activityLogs).values({
      clinicId: clinicId || null,
      actionType,
      actionUser,
      entityType,
      entityId: entityId || null,
      description,
      ipAddress: ipAddress.split(",")[0].trim(),
      userAgent,
      timestamp: /* @__PURE__ */ new Date()
    });
    console.log(
      `[ACTIVITY-LOG] ${actionType}: ${actionUser} on ${entityType}/${entityId}`
    );
  } catch (error) {
    console.error("[ACTIVITY-LOG] Error logging activity:", error);
  }
};
var getActivityLogs = async (options) => {
  try {
    let query = db.select().from(activityLogs);
    const filters = [];
    if (options?.clinicId) {
      filters.push(`clinicId = '${options.clinicId}'`);
    }
    if (options?.actionType) {
      filters.push(`actionType = '${options.actionType}'`);
    }
    if (options?.entityType) {
      filters.push(`entityType = '${options.entityType}'`);
    }
    if (options?.startDate) {
      filters.push(`timestamp >= '${options.startDate.toISOString()}'`);
    }
    if (options?.endDate) {
      filters.push(`timestamp <= '${options.endDate.toISOString()}'`);
    }
    let logs = await query.execute();
    if (options?.clinicId) {
      logs = logs.filter((log2) => log2.clinicId === options.clinicId);
    }
    if (options?.actionType) {
      logs = logs.filter((log2) => log2.actionType === options.actionType);
    }
    if (options?.entityType) {
      logs = logs.filter((log2) => log2.entityType === options.entityType);
    }
    if (options?.startDate) {
      logs = logs.filter((log2) => new Date(log2.timestamp) >= options.startDate);
    }
    if (options?.endDate) {
      logs = logs.filter((log2) => new Date(log2.timestamp) <= options.endDate);
    }
    logs.sort(
      (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    );
    const limit = options?.limit || 100;
    const offset = options?.offset || 0;
    logs = logs.slice(offset, offset + limit);
    return logs;
  } catch (error) {
    console.error("[ACTIVITY-LOG] Error retrieving logs:", error);
    return [];
  }
};
var getClinicActivitySummary = async (clinicId, days = 7) => {
  try {
    const startDate = /* @__PURE__ */ new Date();
    startDate.setDate(startDate.getDate() - days);
    const logs = await getActivityLogs({
      clinicId,
      startDate,
      limit: 1e3
    });
    const actionBreakdown = {};
    logs.forEach((log2) => {
      actionBreakdown[log2.actionType] = (actionBreakdown[log2.actionType] || 0) + 1;
    });
    return {
      totalActions: logs.length,
      actionBreakdown,
      recentActions: logs.slice(0, 10)
    };
  } catch (error) {
    console.error(
      "[ACTIVITY-LOG] Error getting activity summary:",
      error
    );
    return {
      totalActions: 0,
      actionBreakdown: {},
      recentActions: []
    };
  }
};
var getPlatformActivitySummary = async (days = 7) => {
  try {
    const startDate = /* @__PURE__ */ new Date();
    startDate.setDate(startDate.getDate() - days);
    const logs = await getActivityLogs({
      startDate,
      limit: 1e4
    });
    const actionBreakdown = {};
    const clinicActions = {};
    logs.forEach((log2) => {
      actionBreakdown[log2.actionType] = (actionBreakdown[log2.actionType] || 0) + 1;
      if (log2.clinicId) {
        clinicActions[log2.clinicId] = (clinicActions[log2.clinicId] || 0) + 1;
      }
    });
    const topClinics = Object.entries(clinicActions).map(([clinicId, actionCount]) => ({ clinicId, actionCount })).sort((a, b) => b.actionCount - a.actionCount).slice(0, 5);
    return {
      totalActions: logs.length,
      actionBreakdown,
      topClinics,
      recentActions: logs.slice(0, 20)
    };
  } catch (error) {
    console.error(
      "[ACTIVITY-LOG] Error getting platform activity summary:",
      error
    );
    return {
      totalActions: 0,
      actionBreakdown: {},
      topClinics: [],
      recentActions: []
    };
  }
};

// server/googleCalendar.ts
var import_googleapis = require("googleapis");
var import_drizzle_orm2 = require("drizzle-orm");
var CALENDAR_SCOPE = "https://www.googleapis.com/auth/calendar";
var CALENDAR_TIMEZONE = process.env.GOOGLE_CALENDAR_TIMEZONE || "Asia/Karachi";
var CALENDAR_DEBUG = process.env.GOOGLE_CALENDAR_DEBUG === "true";
var toCalendarLocalDateTime = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  const seconds = String(date.getSeconds()).padStart(2, "0");
  return `${year}-${month}-${day}T${hours}:${minutes}:${seconds}`;
};
var encodeState = (state) => Buffer.from(JSON.stringify(state)).toString("base64url");
var decodeState = (state) => {
  if (!state || Array.isArray(state)) return null;
  try {
    const json = Buffer.from(state, "base64url").toString("utf-8");
    return JSON.parse(json);
  } catch {
    return null;
  }
};
var getOauthClient = () => {
  const clientId = process.env.GOOGLE_CALENDAR_CLIENT_ID || "";
  const clientSecret = process.env.GOOGLE_CALENDAR_CLIENT_SECRET || "";
  const redirectUri = process.env.GOOGLE_CALENDAR_REDIRECT_URI || "";
  return new import_googleapis.google.auth.OAuth2(clientId, clientSecret, redirectUri);
};
var buildEventDate = (date, durationMinutes = 30) => {
  const start = new Date(date);
  const end = new Date(date);
  end.setMinutes(end.getMinutes() + durationMinutes);
  return {
    start: { dateTime: toCalendarLocalDateTime(start), timeZone: CALENDAR_TIMEZONE },
    end: { dateTime: toCalendarLocalDateTime(end), timeZone: CALENDAR_TIMEZONE }
  };
};
var buildAllDayEventDate = (date) => {
  const startDate = new Date(date);
  const endDate = new Date(date);
  endDate.setDate(endDate.getDate() + 1);
  return {
    start: { date: startDate.toISOString().split("T")[0] },
    end: { date: endDate.toISOString().split("T")[0] }
  };
};
var parseDate = (value) => {
  if (!value) return null;
  if (value instanceof Date) return value;
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
};
var extractReminderTitle = (message) => {
  if (!message) return "Reminder";
  try {
    const parsed = JSON.parse(message);
    return parsed?.title || parsed?.message || "Reminder";
  } catch {
    return message;
  }
};
var buildGoogleAuthUrl = (clinicId) => {
  const oauthClient = getOauthClient();
  const state = encodeState({ clinicId });
  return oauthClient.generateAuthUrl({
    access_type: "offline",
    prompt: "consent",
    scope: [CALENDAR_SCOPE],
    state
  });
};
var handleGoogleCallback = async (database, code, state) => {
  const parsedState = decodeState(state);
  const clinicId = parsedState?.clinicId;
  if (!clinicId) return { success: false, message: "Missing clinicId" };
  const oauthClient = getOauthClient();
  const { tokens } = await oauthClient.getToken(code);
  const existing = await database.select().from(googleCalendarTokens).where((0, import_drizzle_orm2.eq)(googleCalendarTokens.clinicId, clinicId));
  const existingToken = Array.isArray(existing) ? existing[0] : void 0;
  const refreshToken = tokens.refresh_token || existingToken?.refreshToken || null;
  if (existingToken) {
    await database.update(googleCalendarTokens).set({
      accessToken: tokens.access_token || existingToken.accessToken,
      refreshToken,
      scope: tokens.scope || existingToken.scope,
      tokenType: tokens.token_type || existingToken.tokenType,
      expiryDate: tokens.expiry_date ? new Date(tokens.expiry_date) : existingToken.expiryDate,
      calendarId: existingToken.calendarId || "primary",
      updatedAt: /* @__PURE__ */ new Date()
    }).where((0, import_drizzle_orm2.eq)(googleCalendarTokens.clinicId, clinicId));
  } else {
    await database.insert(googleCalendarTokens).values({
      clinicId,
      accessToken: tokens.access_token || null,
      refreshToken,
      scope: tokens.scope || null,
      tokenType: tokens.token_type || null,
      expiryDate: tokens.expiry_date ? new Date(tokens.expiry_date) : null,
      calendarId: "primary"
    });
  }
  return { success: true, clinicId };
};
var getCalendarClient = async (database, clinicId) => {
  const tokens = await database.select().from(googleCalendarTokens).where((0, import_drizzle_orm2.eq)(googleCalendarTokens.clinicId, clinicId));
  const token = Array.isArray(tokens) ? tokens[0] : void 0;
  if (!token?.refreshToken && !token?.accessToken) return null;
  const oauthClient = getOauthClient();
  oauthClient.setCredentials({
    access_token: token.accessToken || void 0,
    refresh_token: token.refreshToken || void 0,
    scope: token.scope || void 0,
    token_type: token.tokenType || void 0,
    expiry_date: token.expiryDate ? new Date(token.expiryDate).getTime() : void 0
  });
  oauthClient.on("tokens", async (newTokens) => {
    await database.update(googleCalendarTokens).set({
      accessToken: newTokens.access_token || token.accessToken,
      refreshToken: newTokens.refresh_token || token.refreshToken,
      scope: newTokens.scope || token.scope,
      tokenType: newTokens.token_type || token.tokenType,
      expiryDate: newTokens.expiry_date ? new Date(newTokens.expiry_date) : token.expiryDate,
      updatedAt: /* @__PURE__ */ new Date()
    }).where((0, import_drizzle_orm2.eq)(googleCalendarTokens.clinicId, clinicId));
  });
  return {
    calendar: import_googleapis.google.calendar({ version: "v3", auth: oauthClient }),
    calendarId: token.calendarId || "primary"
  };
};
var upsertCalendarEvent = async (database, clinicId, sourceType, sourceId, payload) => {
  const client = await getCalendarClient(database, clinicId);
  if (!client) return;
  const { calendar, calendarId } = client;
  const existing = await database.select().from(googleCalendarEvents).where(
    (0, import_drizzle_orm2.and)(
      (0, import_drizzle_orm2.eq)(googleCalendarEvents.clinicId, clinicId),
      (0, import_drizzle_orm2.eq)(googleCalendarEvents.sourceType, sourceType),
      (0, import_drizzle_orm2.eq)(googleCalendarEvents.sourceId, sourceId)
    )
  );
  const record = Array.isArray(existing) ? existing[0] : void 0;
  if (record?.eventId) {
    if (CALENDAR_DEBUG) {
      console.log("[GoogleCalendar] PATCH", {
        clinicId,
        sourceType,
        sourceId,
        eventId: record.eventId,
        start: payload.start,
        end: payload.end,
        attendees: payload.attendees
      });
    }
    await calendar.events.patch({
      calendarId,
      eventId: record.eventId,
      sendUpdates: "all",
      requestBody: payload
    });
    await database.update(googleCalendarEvents).set({ updatedAt: /* @__PURE__ */ new Date() }).where((0, import_drizzle_orm2.eq)(googleCalendarEvents.id, record.id));
    return;
  }
  if (CALENDAR_DEBUG) {
    console.log("[GoogleCalendar] INSERT", {
      clinicId,
      sourceType,
      sourceId,
      start: payload.start,
      end: payload.end,
      attendees: payload.attendees
    });
  }
  const created = await calendar.events.insert({
    calendarId,
    sendUpdates: "all",
    requestBody: payload
  });
  const eventId = created.data.id;
  if (!eventId) return;
  await database.insert(googleCalendarEvents).values({
    clinicId,
    sourceType,
    sourceId,
    eventId,
    calendarId
  });
};
var deleteCalendarEvent = async (database, clinicId, sourceType, sourceId) => {
  const client = await getCalendarClient(database, clinicId);
  if (!client) return;
  const { calendar, calendarId } = client;
  const existing = await database.select().from(googleCalendarEvents).where(
    (0, import_drizzle_orm2.and)(
      (0, import_drizzle_orm2.eq)(googleCalendarEvents.clinicId, clinicId),
      (0, import_drizzle_orm2.eq)(googleCalendarEvents.sourceType, sourceType),
      (0, import_drizzle_orm2.eq)(googleCalendarEvents.sourceId, sourceId)
    )
  );
  const record = Array.isArray(existing) ? existing[0] : void 0;
  if (!record?.eventId) return;
  await calendar.events.delete({
    calendarId,
    eventId: record.eventId
  });
  await database.delete(googleCalendarEvents).where((0, import_drizzle_orm2.eq)(googleCalendarEvents.id, record.id));
};
var syncAppointmentToCalendar = async (database, clinicId, appointment) => {
  const dateValue = parseDate(appointment?.scheduledAt || appointment?.scheduled_at);
  if (!dateValue) return;
  const attendees = [];
  const addAttendeeIfValid = (email) => {
    if (!email) return;
    const normalized = String(email).trim().toLowerCase();
    if (!normalized) return;
    if (attendees.some((a) => a.email.toLowerCase() === normalized)) return;
    attendees.push({ email: normalized, optional: false });
  };
  const appointmentPatientId = appointment?.patientId || appointment?.patient_id;
  if (appointmentPatientId) {
    const patientRecords = await database.select().from(patients).where((0, import_drizzle_orm2.and)((0, import_drizzle_orm2.eq)(patients.id, appointmentPatientId), (0, import_drizzle_orm2.eq)(patients.clinicId, clinicId)));
    const patient = patientRecords?.[0];
    const ownerEmail = patient?.ownerEmail || patient?.owner_email || patient?.email;
    addAttendeeIfValid(ownerEmail);
    if (CALENDAR_DEBUG) {
      console.log("[GoogleCalendar] Appointment attendee lookup", {
        clinicId,
        appointmentId: appointment?.id,
        appointmentPatientId,
        foundPatient: !!patient,
        ownerEmail
      });
    }
  }
  const assignedStaffValue = appointment?.assignedStaff || appointment?.assigned_staff;
  if (assignedStaffValue) {
    let matchedStaff = null;
    const byId = await database.select().from(staff).where((0, import_drizzle_orm2.and)((0, import_drizzle_orm2.eq)(staff.id, String(assignedStaffValue)), (0, import_drizzle_orm2.eq)(staff.clinicId, clinicId)));
    matchedStaff = byId?.[0];
    if (!matchedStaff) {
      const byName = await database.select().from(staff).where((0, import_drizzle_orm2.and)((0, import_drizzle_orm2.eq)(staff.name, String(assignedStaffValue)), (0, import_drizzle_orm2.eq)(staff.clinicId, clinicId)));
      matchedStaff = byName?.[0];
    }
    const staffEmail = matchedStaff?.email;
    addAttendeeIfValid(staffEmail);
    if (CALENDAR_DEBUG) {
      console.log("[GoogleCalendar] Appointment staff attendee lookup", {
        clinicId,
        appointmentId: appointment?.id,
        assignedStaffValue,
        foundStaff: !!matchedStaff,
        staffEmail
      });
    }
  }
  const payload = {
    summary: `Appointment \u2022 ${appointment?.type || "General"}`,
    description: appointment?.notes || "",
    ...buildEventDate(dateValue, 30),
    ...attendees.length > 0 && { attendees }
  };
  if (CALENDAR_DEBUG) {
    console.log("[GoogleCalendar] Appointment payload", {
      clinicId,
      appointmentId: appointment?.id,
      scheduledAtRaw: appointment?.scheduledAt || appointment?.scheduled_at,
      parsedDateIso: dateValue.toISOString(),
      payloadStart: payload.start,
      payloadEnd: payload.end,
      attendees: payload.attendees
    });
  }
  await upsertCalendarEvent(database, clinicId, "appointment", appointment.id, payload);
};
var deleteAppointmentFromCalendar = async (database, clinicId, id) => {
  await deleteCalendarEvent(database, clinicId, "appointment", id);
};
var syncVaccinationToCalendar = async (database, clinicId, vaccination) => {
  const dateValue = parseDate(vaccination?.nextDueDate || vaccination?.adminDate || vaccination?.admin_date);
  if (!dateValue) return;
  const attendees = [];
  const vaccinationPatientId = vaccination?.patientId || vaccination?.patient_id;
  if (vaccinationPatientId) {
    const patientRecords = await database.select().from(patients).where((0, import_drizzle_orm2.and)((0, import_drizzle_orm2.eq)(patients.id, vaccinationPatientId), (0, import_drizzle_orm2.eq)(patients.clinicId, clinicId)));
    const patient = patientRecords?.[0];
    const ownerEmail = patient?.ownerEmail || patient?.owner_email;
    if (ownerEmail) {
      attendees.push({ email: ownerEmail, optional: false });
    }
  }
  const payload = {
    summary: `Vaccination \u2022 ${vaccination?.vaccineName || "Vaccine"}`,
    description: vaccination?.notes || "",
    ...buildAllDayEventDate(dateValue),
    ...attendees.length > 0 && { attendees }
  };
  await upsertCalendarEvent(database, clinicId, "vaccination", vaccination.id, payload);
};
var deleteVaccinationFromCalendar = async (database, clinicId, id) => {
  await deleteCalendarEvent(database, clinicId, "vaccination", id);
};
var syncDewormingToCalendar = async (database, clinicId, deworming) => {
  const dateValue = parseDate(deworming?.nextDueDate || deworming?.adminDate || deworming?.admin_date);
  if (!dateValue) return;
  const attendees = [];
  const dewormingPatientId = deworming?.patientId || deworming?.patient_id;
  if (dewormingPatientId) {
    const patientRecords = await database.select().from(patients).where((0, import_drizzle_orm2.and)((0, import_drizzle_orm2.eq)(patients.id, dewormingPatientId), (0, import_drizzle_orm2.eq)(patients.clinicId, clinicId)));
    const patient = patientRecords?.[0];
    const ownerEmail = patient?.ownerEmail || patient?.owner_email;
    if (ownerEmail) {
      attendees.push({ email: ownerEmail, optional: false });
    }
  }
  const payload = {
    summary: `Deworming \u2022 ${deworming?.dewormingName || "Deworming"}`,
    description: deworming?.notes || "",
    ...buildAllDayEventDate(dateValue),
    ...attendees.length > 0 && { attendees }
  };
  await upsertCalendarEvent(database, clinicId, "deworming", deworming.id, payload);
};
var deleteDewormingFromCalendar = async (database, clinicId, id) => {
  await deleteCalendarEvent(database, clinicId, "deworming", id);
};
var syncReminderToCalendar = async (database, clinicId, reminder) => {
  const dateValue = parseDate(reminder?.reminderDate || reminder?.reminder_date);
  if (!dateValue) return;
  const payload = {
    summary: extractReminderTitle(reminder?.message),
    description: reminder?.message || "",
    ...buildAllDayEventDate(dateValue)
  };
  await upsertCalendarEvent(database, clinicId, "reminder", reminder.id, payload);
};
var deleteReminderFromCalendar = async (database, clinicId, id) => {
  await deleteCalendarEvent(database, clinicId, "reminder", id);
};
var syncBillToCalendar = async (database, clinicId, bill) => {
  const status = String(bill?.status || bill?.paymentStatus || "").toLowerCase();
  const balance = Number(bill?.balanceAmount ?? Number(bill?.total || 0) - Number(bill?.paidAmount || 0));
  if (status === "paid" || balance <= 0) {
    await deleteCalendarEvent(database, clinicId, "bill", bill.id);
    return;
  }
  const dateValue = parseDate(bill?.date || bill?.createdAt);
  if (!dateValue) return;
  const payload = {
    summary: `Invoice due \u2022 ${bill?.ref || bill?.id || "Bill"}`,
    description: bill?.notes || "",
    ...buildAllDayEventDate(dateValue)
  };
  await upsertCalendarEvent(database, clinicId, "bill", bill.id, payload);
};
var deleteBillFromCalendar = async (database, clinicId, id) => {
  await deleteCalendarEvent(database, clinicId, "bill", id);
};
var syncInventoryToCalendar = async (database, clinicId, item) => {
  const minStock = Number(item?.minStock ?? item?.min_stock ?? 0);
  const stockQty = Number(item?.stockQty ?? item?.stock_qty ?? item?.stock ?? 0);
  if (!minStock) return;
  if (stockQty > minStock) {
    await deleteCalendarEvent(database, clinicId, "inventory", item.id);
    return;
  }
  const payload = {
    summary: `Low stock \u2022 ${item?.name || "Item"} (${stockQty})`,
    description: "Inventory below minimum stock.",
    ...buildAllDayEventDate(/* @__PURE__ */ new Date())
  };
  await upsertCalendarEvent(database, clinicId, "inventory", item.id, payload);
};
var deleteInventoryFromCalendar = async (database, clinicId, id) => {
  await deleteCalendarEvent(database, clinicId, "inventory", id);
};
var syncClinicCalendar = async (database, clinicId) => {
  const [apt, vax, dew, rem, bill, inv] = await Promise.all([
    database.select().from(appointments).where((0, import_drizzle_orm2.eq)(appointments.clinicId, clinicId)),
    database.select().from(vaccinations).where((0, import_drizzle_orm2.eq)(vaccinations.clinicId, clinicId)),
    database.select().from(dewormings).where((0, import_drizzle_orm2.eq)(dewormings.clinicId, clinicId)),
    database.select().from(reminders).where((0, import_drizzle_orm2.eq)(reminders.clinicId, clinicId)),
    database.select().from(bills).where((0, import_drizzle_orm2.eq)(bills.clinicId, clinicId)),
    database.select().from(inventoryItems).where((0, import_drizzle_orm2.eq)(inventoryItems.clinicId, clinicId))
  ]);
  for (const item of apt) await syncAppointmentToCalendar(database, clinicId, item);
  for (const item of vax) await syncVaccinationToCalendar(database, clinicId, item);
  for (const item of dew) await syncDewormingToCalendar(database, clinicId, item);
  for (const item of rem) await syncReminderToCalendar(database, clinicId, item);
  for (const item of bill) await syncBillToCalendar(database, clinicId, item);
  for (const item of inv) await syncInventoryToCalendar(database, clinicId, item);
};

// server/routes.ts
async function registerRoutes(app2) {
  console.log("============ REGISTER ROUTES START ============");
  const CLINIC_001 = "clinic-001";
  const toNullable = (value) => value === void 0 ? null : value;
  const toJsonb = (value) => {
    if (value === void 0) return null;
    try {
      return JSON.stringify(value ?? []);
    } catch {
      return JSON.stringify([]);
    }
  };
  const toJsonbSql = (value) => {
    if (value === null || value === void 0) {
      return import_drizzle_orm3.sql`null`;
    }
    const json = toJsonb(value);
    return import_drizzle_orm3.sql`cast(${json} as jsonb)`;
  };
  const normalizeItems = (items) => {
    if (Array.isArray(items)) return items;
    if (typeof items === "string") {
      try {
        const parsed = JSON.parse(items);
        return Array.isArray(parsed) ? parsed : [];
      } catch {
        return [];
      }
    }
    return [];
  };
  const toFiniteNumber = (value, fallback = 0) => {
    const num = Number(value);
    return Number.isFinite(num) ? num : fallback;
  };
  const resolveTenantKeyForClinic = async (clinicId) => {
    const directMatch = await db.execute(
      import_drizzle_orm3.sql`SELECT clinic_id FROM tenants WHERE clinic_id = ${clinicId} LIMIT 1`
    );
    if (directMatch.rows && directMatch.rows.length > 0) {
      return directMatch.rows[0].clinic_id;
    }
    const normalizedDbName = `clinic_db_${clinicId.replace(/-/g, "_")}`;
    const byDbName = await db.execute(
      import_drizzle_orm3.sql`SELECT clinic_id FROM tenants WHERE db_name = ${normalizedDbName} LIMIT 1`
    );
    if (byDbName.rows && byDbName.rows.length > 0) {
      return byDbName.rows[0].clinic_id;
    }
    return clinicId;
  };
  const getTenantDbForClinic = async (clinicId) => {
    const tenantKey = await resolveTenantKeyForClinic(clinicId);
    const tenantDb = await getTenantDb(tenantKey);
    return { tenantDb, tenantKey };
  };
  const mapBillItemsRows = (rows) => (rows || []).map((row) => ({
    id: row.id,
    description: row.description,
    category: row.category || "other",
    quantity: Number(row.qty ?? 1),
    unitPrice: toFiniteNumber(row.unitPrice, 0),
    discountPercent: toFiniteNumber(row.discountPercent, 0),
    discountAmount: toFiniteNumber(row.discountAmount, 0),
    lineTotal: toFiniteNumber(row.lineTotal, 0),
    inventoryItemId: row.inventoryItemId
  }));
  const buildBillItemRows = (billId, items) => {
    const normalized = normalizeItems(items);
    return normalized.map((item, index) => {
      const quantity = getInventoryQty(item) || 1;
      const unitPrice = toFiniteNumber(item?.unitPrice ?? item?.unit_price ?? item?.price ?? item?.rate, 0);
      const baseTotal = quantity * unitPrice;
      const discountPercent = toFiniteNumber(item?.discountPercent, 0);
      const discountAmount = toFiniteNumber(item?.discountAmount, 0);
      const percentDiscount = discountPercent > 0 ? baseTotal * (discountPercent / 100) : 0;
      const appliedDiscount = discountAmount > 0 ? discountAmount : percentDiscount;
      const lineTotal = toFiniteNumber(item?.lineTotal ?? item?.line_total, Math.max(0, baseTotal - appliedDiscount));
      const inventoryItemId = getInventoryItemId(item) || item?.id || `misc-${billId}-${index}`;
      if (!inventoryItemId || !Number.isFinite(quantity) || quantity <= 0) return null;
      return {
        billId,
        inventoryItemId,
        description: item?.description ?? item?.name ?? "Item",
        category: item?.category ?? "other",
        qty: quantity,
        unitPrice,
        discountPercent,
        discountAmount,
        lineTotal
      };
    }).filter(Boolean);
  };
  const isPaidStatus = (status) => String(status || "").toLowerCase() === "paid";
  const isStockDecrementStatus = (status) => {
    const normalized = String(status || "").toLowerCase();
    return normalized === "paid" || normalized === "partially_paid";
  };
  const getInventoryItemId = (item) => item?.inventoryItemId || item?.inventoryId || item?.inventory_id;
  const getInventoryQty = (item) => {
    const qty = Number(item?.quantity ?? item?.qty ?? 1);
    return Number.isFinite(qty) && qty > 0 ? qty : 0;
  };
  const decrementInventoryForBillItems = async (database, clinicId, items) => {
    if (!clinicId) return;
    const normalized = normalizeItems(items);
    for (const item of normalized) {
      const inventoryItemId = getInventoryItemId(item);
      const quantity = getInventoryQty(item);
      if (!inventoryItemId || !quantity) continue;
      await database.update(inventoryItems).set({
        stockQty: import_drizzle_orm3.sql`GREATEST(${inventoryItems.stockQty} - ${quantity}, 0)`,
        updatedAt: /* @__PURE__ */ new Date()
      }).where((0, import_drizzle_orm3.and)((0, import_drizzle_orm3.eq)(inventoryItems.id, inventoryItemId), (0, import_drizzle_orm3.eq)(inventoryItems.clinicId, clinicId)));
    }
  };
  const adminAuthMiddleware = async (req, res, next) => {
    try {
      const authHeader = req.headers.authorization;
      if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({ error: "Unauthorized - No token provided" });
      }
      const token = authHeader.substring(7);
      const session = await validateAdminSession(token);
      if (!session.valid) {
        return res.status(401).json({ error: "Unauthorized - Invalid or expired session" });
      }
      req.adminUser = session.user;
      next();
    } catch (error) {
      console.error("[Admin Auth Middleware] Error:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  };
  app2.use("/api", async (req, res, next) => {
    const urlToCheck = req.originalUrl || req.url;
    const urlMatch = urlToCheck.match(/\/(clinic-[^\/\?]+)/i);
    const clinicId = urlMatch ? urlMatch[1] : req.query.clinicId || req.body?.clinicId;
    console.log("[TENANT-MIDDLEWARE]", req.method, req.path, "clinicId:", clinicId, "urlMatch:", urlMatch);
    if (clinicId) {
      try {
        const tenantDb = await getTenantDb(clinicId);
        req.tenantDb = tenantDb;
        req.clinicId = clinicId;
        console.log("[TENANT-MIDDLEWARE] Attached tenantDb for", clinicId);
      } catch (error) {
        console.error(`[Tenant] Error loading DB for clinic ${clinicId}:`, error);
        return res.status(400).json({ error: "Invalid or unknown clinic ID" });
      }
    }
    res.on("finish", () => {
      if (clinicId && req.tenantDb) {
        releaseTenantDb(clinicId);
      }
    });
    next();
  });
  app2.use("/api/auth", auth_routes_default);
  app2.post("/api/admin/auth/login", async (req, res) => {
    try {
      const { username, password } = req.body;
      if (!username || !password) {
        return res.status(400).json({ error: "Username and password are required" });
      }
      const result = await authenticateAdminUser(username, password);
      if (!result.success) {
        return res.status(401).json({ error: result.error });
      }
      res.json({
        success: true,
        token: result.token,
        username: result.user?.username
      });
    } catch (error) {
      console.error("Admin login error:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });
  app2.post(
    "/api/admin/auth/logout",
    adminAuthMiddleware,
    async (req, res) => {
      try {
        const authHeader = req.headers.authorization;
        if (authHeader) {
          const token = authHeader.substring(7);
          await logoutAdminSession(token);
        }
        res.json({ success: true });
      } catch (error) {
        console.error("Admin logout error:", error);
        res.status(500).json({ error: "Internal server error" });
      }
    }
  );
  app2.get(
    "/api/admin/dashboard",
    adminAuthMiddleware,
    async (req, res) => {
      try {
        const clinicsData = await db.select().from(clinics).execute();
        let aggregatedMetrics = {
          totalClinics: clinicsData.length,
          activeClinics: 0,
          totalPatients: 0,
          totalAppointments: 0,
          totalVaccinations: 0,
          totalDewormings: 0,
          totalBills: 0,
          totalRevenue: 0,
          timestamp: (/* @__PURE__ */ new Date()).toISOString()
        };
        for (const clinic of clinicsData) {
          try {
            const { tenantDb: clinicDb, tenantKey } = await getTenantDbForClinic(clinic.id);
            aggregatedMetrics.activeClinics++;
            const patientCount = await clinicDb.select({ count: import_drizzle_orm3.sql`count(*)` }).from(patients).execute();
            aggregatedMetrics.totalPatients += parseInt(
              patientCount[0]?.count || 0
            );
            const appointmentCount = await clinicDb.select({ count: import_drizzle_orm3.sql`count(*)` }).from(appointments).execute();
            aggregatedMetrics.totalAppointments += parseInt(
              appointmentCount[0]?.count || 0
            );
            const vaccinationCount = await clinicDb.select({ count: import_drizzle_orm3.sql`count(*)` }).from(vaccinations).execute();
            aggregatedMetrics.totalVaccinations += parseInt(
              vaccinationCount[0]?.count || 0
            );
            const dewormingCount = await clinicDb.select({ count: import_drizzle_orm3.sql`count(*)` }).from(dewormings).execute();
            aggregatedMetrics.totalDewormings += parseInt(
              dewormingCount[0]?.count || 0
            );
            const billsData = await clinicDb.select({
              count: import_drizzle_orm3.sql`count(*)`,
              totalAmount: import_drizzle_orm3.sql`coalesce(sum("total"), 0)`
            }).from(bills).where(import_drizzle_orm3.sql`status != 'cancelled'`).execute();
            aggregatedMetrics.totalBills += parseInt(
              billsData[0]?.count || 0
            );
            aggregatedMetrics.totalRevenue += parseFloat(
              (billsData[0]?.totalAmount || 0).toString()
            );
            releaseTenantDb(tenantKey);
          } catch (error) {
            console.error(
              `Failed to get metrics for clinic ${clinic.id}:`,
              error
            );
          }
        }
        res.json({
          success: true,
          data: {
            ...aggregatedMetrics,
            totalRevenue: parseFloat(
              aggregatedMetrics.totalRevenue.toFixed(2)
            )
          }
        });
      } catch (error) {
        console.error("Dashboard error:", error);
        res.status(500).json({ error: "Internal server error" });
      }
    }
  );
  app2.get(
    "/api/admin/clinics",
    adminAuthMiddleware,
    async (req, res) => {
      try {
        const clinicsData = await db.select().from(clinics).execute();
        const clinicsWithMetrics = await Promise.all(
          clinicsData.map(async (clinic) => {
            try {
              const { tenantDb: clinicDb, tenantKey } = await getTenantDbForClinic(clinic.id);
              const patientCount = await clinicDb.select({ count: import_drizzle_orm3.sql`count(*)` }).from(patients).execute();
              const patientsAddedTodayResult = await clinicDb.select({ count: import_drizzle_orm3.sql`count(*)` }).from(patients).where(import_drizzle_orm3.sql`DATE(created_at) = CURRENT_DATE`).execute();
              const appointmentCount = await clinicDb.select({ count: import_drizzle_orm3.sql`count(*)` }).from(appointments).execute();
              const appointmentsAddedTodayResult = await clinicDb.select({ count: import_drizzle_orm3.sql`count(*)` }).from(appointments).where(import_drizzle_orm3.sql`DATE(created_at) = CURRENT_DATE`).execute();
              const vaccinationCount = await clinicDb.select({ count: import_drizzle_orm3.sql`count(*)` }).from(vaccinations).execute();
              const billsData = await clinicDb.select({
                count: import_drizzle_orm3.sql`count(*)`,
                totalAmount: import_drizzle_orm3.sql`coalesce(sum("total"), 0)`
              }).from(bills).where(import_drizzle_orm3.sql`status != 'cancelled'`).execute();
              const billsAddedTodayResult = await clinicDb.select({ count: import_drizzle_orm3.sql`count(*)` }).from(bills).where(import_drizzle_orm3.sql`DATE(created_at) = CURRENT_DATE AND status != 'cancelled'`).execute();
              releaseTenantDb(tenantKey);
              return {
                id: clinic.id,
                name: clinic.name,
                username: clinic.username,
                isActive: clinic.isActive,
                createdAt: clinic.createdAt,
                lastLoginAt: clinic.lastLoginAt,
                totalPatients: parseInt(patientCount[0]?.count || 0),
                patientsAddedToday: parseInt(patientsAddedTodayResult[0]?.count || 0),
                totalAppointments: parseInt(appointmentCount[0]?.count || 0),
                appointmentsAddedToday: parseInt(appointmentsAddedTodayResult[0]?.count || 0),
                totalVaccinations: parseInt(vaccinationCount[0]?.count || 0),
                totalBills: parseInt(billsData[0]?.count || 0),
                billsAddedToday: parseInt(billsAddedTodayResult[0]?.count || 0),
                totalRevenue: parseFloat(
                  (billsData[0]?.totalAmount || 0).toString()
                )
              };
            } catch (error) {
              console.error(
                `Failed to get metrics for clinic ${clinic.id}:`,
                error
              );
              return {
                id: clinic.id,
                name: clinic.name,
                username: clinic.username,
                isActive: clinic.isActive,
                createdAt: clinic.createdAt,
                lastLoginAt: clinic.lastLoginAt,
                totalPatients: 0,
                patientsAddedToday: 0,
                totalAppointments: 0,
                appointmentsAddedToday: 0,
                totalVaccinations: 0,
                totalBills: 0,
                billsAddedToday: 0,
                totalRevenue: 0
              };
            }
          })
        );
        res.json({
          success: true,
          data: clinicsWithMetrics
        });
      } catch (error) {
        console.error("Clinics list error:", error);
        res.status(500).json({ error: "Internal server error" });
      }
    }
  );
  app2.get(
    "/api/admin/clinics/:clinicId",
    adminAuthMiddleware,
    async (req, res) => {
      try {
        const { clinicId } = req.params;
        const clinicData = await db.select().from(clinics).where((0, import_drizzle_orm3.eq)(clinics.id, clinicId)).execute();
        if (!clinicData || clinicData.length === 0) {
          return res.status(404).json({ error: "Clinic not found" });
        }
        const clinic = clinicData[0];
        const { tenantDb: clinicDb, tenantKey } = await getTenantDbForClinic(clinicId);
        const patientCount = await clinicDb.select({ count: import_drizzle_orm3.sql`count(*)` }).from(patients).execute();
        const appointmentCount = await clinicDb.select({ count: import_drizzle_orm3.sql`count(*)` }).from(appointments).execute();
        const vaccinationCount = await clinicDb.select({ count: import_drizzle_orm3.sql`count(*)` }).from(vaccinations).execute();
        const dewormingCount = await clinicDb.select({ count: import_drizzle_orm3.sql`count(*)` }).from(dewormings).execute();
        const billsData = await clinicDb.select({
          count: import_drizzle_orm3.sql`count(*)`,
          totalAmount: import_drizzle_orm3.sql`coalesce(sum("total"), 0)`
        }).from(bills).where(import_drizzle_orm3.sql`status != 'cancelled'`).execute();
        const staffData = await clinicDb.select({ count: import_drizzle_orm3.sql`count(*)` }).from(staff).execute();
        releaseTenantDb(tenantKey);
        res.json({
          success: true,
          data: {
            id: clinic.id,
            name: clinic.name,
            username: clinic.username,
            isActive: clinic.isActive,
            createdAt: clinic.createdAt,
            lastLoginAt: clinic.lastLoginAt,
            metrics: {
              totalPatients: parseInt(patientCount[0]?.count || 0),
              totalAppointments: parseInt(appointmentCount[0]?.count || 0),
              totalVaccinations: parseInt(vaccinationCount[0]?.count || 0),
              totalDewormings: parseInt(dewormingCount[0]?.count || 0),
              totalStaff: parseInt(staffData[0]?.count || 0),
              totalBills: parseInt(billsData[0]?.count || 0),
              totalRevenue: parseFloat(
                (billsData[0]?.totalAmount || 0).toString()
              )
            }
          }
        });
      } catch (error) {
        console.error("Clinic detail error:", error);
        res.status(500).json({ error: "Internal server error" });
      }
    }
  );
  app2.get(
    "/api/admin/patients",
    adminAuthMiddleware,
    async (req, res) => {
      try {
        const {
          species,
          breed,
          gender,
          clinicId,
          search,
          limit = "50",
          offset = "0"
        } = req.query;
        console.log("[GET /api/admin/patients] Params:", { species, breed, gender, clinicId, search, limit, offset });
        const limitNum = parseInt(limit);
        const offsetNum = parseInt(offset);
        const clinicsData = clinicId ? await db.select().from(clinics).where((0, import_drizzle_orm3.eq)(clinics.id, clinicId)).execute() : await db.select().from(clinics).execute();
        console.log(`[GET /api/admin/patients] Found ${clinicsData.length} clinics to query`);
        let allPatients = [];
        for (const clinic of clinicsData) {
          let clinicDb = null;
          let tenantKey = null;
          try {
            console.log(`[GET /api/admin/patients] Querying clinic: ${clinic.id}`);
            const tenantContext = await getTenantDbForClinic(clinic.id);
            clinicDb = tenantContext.tenantDb;
            tenantKey = tenantContext.tenantKey;
            const patientsResult = await clinicDb.execute(import_drizzle_orm3.sql`SELECT * FROM patients`);
            const patientsRows = patientsResult?.rows || [];
            const normalizedPatients = patientsRows.map((p) => ({
              id: p.id,
              petName: p.pet_name ?? p.petName ?? p.name ?? "",
              species: p.species ?? "",
              breed: p.breed ?? "",
              gender: p.gender ?? "",
              age: Number(p.age ?? 0),
              ownerName: p.owner_name ?? p.ownerName ?? p.owner ?? "",
              ownerPhone: p.owner_phone ?? p.ownerPhone ?? "",
              ownerAddress: p.owner_address ?? p.ownerAddress ?? "",
              createdAt: p.created_at ?? p.createdAt ?? null
            }));
            const loweredSearch = String(search || "").toLowerCase();
            const loweredSpecies = String(species || "").toLowerCase();
            const loweredBreed = String(breed || "").toLowerCase();
            const loweredGender = String(gender || "").toLowerCase();
            const patientsData = normalizedPatients.filter((p) => {
              if (loweredSpecies && String(p.species || "").toLowerCase() !== loweredSpecies) {
                return false;
              }
              if (loweredBreed && !String(p.breed || "").toLowerCase().includes(loweredBreed)) {
                return false;
              }
              if (loweredGender && String(p.gender || "").toLowerCase() !== loweredGender) {
                return false;
              }
              if (loweredSearch) {
                const haystack = [p.petName, p.ownerName, p.ownerPhone].map((v) => String(v || "").toLowerCase()).join(" ");
                if (!haystack.includes(loweredSearch)) {
                  return false;
                }
              }
              return true;
            });
            console.log(`[GET /api/admin/patients] Clinic ${clinic.id}: Found ${patientsData.length} patients`);
            const patientsWithClinic = patientsData.map((p) => ({
              ...p,
              clinicId: clinic.id,
              clinicName: clinic.name
            }));
            allPatients.push(...patientsWithClinic);
          } catch (error) {
            console.error(`[GET /api/admin/patients] Error querying clinic ${clinic.id}:`, error);
          } finally {
            if (clinicDb && tenantKey) {
              try {
                releaseTenantDb(tenantKey);
              } catch (e) {
                console.warn(`[GET /api/admin/patients] Error releasing clinic ${clinic.id}:`, e);
              }
            }
          }
        }
        console.log(`[GET /api/admin/patients] Total patients collected: ${allPatients.length}`);
        allPatients.sort((a, b) => {
          const dateA = new Date(a.createdAt || 0).getTime();
          const dateB = new Date(b.createdAt || 0).getTime();
          return dateB - dateA;
        });
        const total = allPatients.length;
        const paginatedPatients = allPatients.slice(offsetNum, offsetNum + limitNum);
        console.log(`[GET /api/admin/patients] Returning ${paginatedPatients.length} of ${total} patients`);
        res.json({
          success: true,
          data: {
            patients: paginatedPatients,
            total,
            limit: limitNum,
            offset: offsetNum,
            hasMore: offsetNum + limitNum < total
          }
        });
      } catch (error) {
        console.error("[GET /api/admin/patients] Patients list error:", error);
        res.status(500).json({ error: "Internal server error" });
      }
    }
  );
  app2.post(
    "/api/admin/sync/clinic/:clinicId",
    adminAuthMiddleware,
    async (req, res) => {
      try {
        const { clinicId } = req.params;
        const tenantResult = await db.execute(
          import_drizzle_orm3.sql`SELECT db_name FROM tenants WHERE clinic_id = ${clinicId}`
        );
        if (!tenantResult.rows || tenantResult.rows.length === 0) {
          return res.status(404).json({ error: "Clinic not found" });
        }
        const dbName = tenantResult.rows[0].db_name;
        const result = await syncClinicData(clinicId, dbName);
        res.json({
          success: result.success,
          message: `Data sync ${result.success ? "completed" : "failed"} for clinic ${clinicId}`,
          results: result.results
        });
      } catch (error) {
        console.error("[Admin API] Sync clinic error:", error);
        res.status(500).json({ error: "Internal server error" });
      }
    }
  );
  app2.post(
    "/api/admin/sync/all",
    adminAuthMiddleware,
    async (req, res) => {
      try {
        syncAllClinics().catch((error) => {
          console.error("[Admin API] Background sync error:", error);
        });
        res.json({
          success: true,
          message: "Data synchronization started for all clinics"
        });
      } catch (error) {
        console.error("[Admin API] Sync all error:", error);
        res.status(500).json({ error: "Internal server error" });
      }
    }
  );
  app2.get(
    "/api/admin/registry/patients",
    adminAuthMiddleware,
    async (req, res) => {
      try {
        const {
          species,
          breed,
          gender,
          clinicId,
          search,
          limit = "20",
          offset = "0"
        } = req.query;
        let query = `
          SELECT 
            id,
            clinic_id,
            clinic_name,
            patient_id,
            pet_name,
            pet_species,
            pet_breed,
            pet_gender,
            pet_age_years,
            pet_age_months,
            owner_name,
            owner_phone,
            owner_email,
            owner_location,
            created_at,
            updated_at
          FROM patient_registry
          WHERE is_active = true
        `;
        const params = [];
        let paramIndex = 1;
        if (clinicId) {
          query += ` AND clinic_id = $${paramIndex}`;
          params.push(clinicId);
          paramIndex++;
        }
        if (species) {
          query += ` AND LOWER(pet_species) = LOWER($${paramIndex})`;
          params.push(species);
          paramIndex++;
        }
        if (breed) {
          query += ` AND LOWER(pet_breed) LIKE LOWER($${paramIndex})`;
          params.push(`%${breed}%`);
          paramIndex++;
        }
        if (gender) {
          query += ` AND LOWER(pet_gender) = LOWER($${paramIndex})`;
          params.push(gender);
          paramIndex++;
        }
        if (search) {
          query += ` AND (
            LOWER(pet_name) LIKE LOWER($${paramIndex}) OR
            LOWER(owner_name) LIKE LOWER($${paramIndex}) OR
            LOWER(owner_phone) LIKE LOWER($${paramIndex}) OR
            LOWER(owner_email) LIKE LOWER($${paramIndex})
          )`;
          params.push(`%${search}%`);
          paramIndex++;
        }
        query += ` ORDER BY updated_at DESC LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`;
        params.push(parseInt(limit), parseInt(offset));
        let countQuery = `SELECT COUNT(*) as total FROM patient_registry WHERE is_active = true`;
        const countParams = params.slice(0, -2);
        if (countParams.length > 0) {
          const whereClauses = query.match(/AND[^L]+/g);
          if (whereClauses) {
            countQuery += " " + whereClauses.join(" ");
          }
        }
        const countResult = await adminDb.query(countQuery, countParams);
        const total = parseInt(countResult.rows[0]?.total || "0");
        const result = await adminDb.query(query, params);
        res.json({
          success: true,
          data: result.rows,
          pagination: {
            total,
            limit: parseInt(limit),
            offset: parseInt(offset),
            hasMore: parseInt(offset) + result.rows.length < total
          }
        });
      } catch (error) {
        console.error("[GET /api/admin/registry/patients] Error:", error);
        res.status(500).json({ error: "Internal server error" });
      }
    }
  );
  app2.get(
    "/api/admin/billing/summary",
    adminAuthMiddleware,
    async (req, res) => {
      try {
        const { clinicId, startDate, endDate } = req.query;
        let query = `
          SELECT 
            clinic_id,
            clinic_name,
            summary_date,
            total_bills_generated,
            total_amount,
            total_paid,
            total_pending
          FROM billing_summary
          WHERE 1=1
        `;
        const params = [];
        let paramIndex = 1;
        if (clinicId) {
          query += ` AND clinic_id = $${paramIndex}`;
          params.push(clinicId);
          paramIndex++;
        }
        if (startDate) {
          query += ` AND summary_date >= $${paramIndex}`;
          params.push(startDate);
          paramIndex++;
        }
        if (endDate) {
          query += ` AND summary_date <= $${paramIndex}`;
          params.push(endDate);
          paramIndex++;
        }
        query += ` ORDER BY summary_date DESC LIMIT 90`;
        const result = await adminDb.query(query, params);
        const totals = result.rows.reduce((acc, row) => ({
          totalBills: acc.totalBills + parseInt(row.total_bills_generated),
          totalAmount: acc.totalAmount + parseFloat(row.total_amount),
          totalPaid: acc.totalPaid + parseFloat(row.total_paid),
          totalPending: acc.totalPending + parseFloat(row.total_pending)
        }), { totalBills: 0, totalAmount: 0, totalPaid: 0, totalPending: 0 });
        res.json({
          success: true,
          data: result.rows,
          summary: totals
        });
      } catch (error) {
        console.error("[Admin API] Billing summary error:", error);
        res.status(500).json({ error: "Internal server error" });
      }
    }
  );
  app2.get(
    "/api/admin/clinics/overview",
    adminAuthMiddleware,
    async (req, res) => {
      try {
        const result = await adminDb.query(`
          SELECT * FROM clinic_overview
          ORDER BY clinic_id
        `);
        res.json({
          success: true,
          data: result.rows
        });
      } catch (error) {
        console.error("[Admin API] Clinic overview error:", error);
        res.status(500).json({ error: "Internal server error" });
      }
    }
  );
  app2.get(
    "/api/admin/sync/logs",
    adminAuthMiddleware,
    async (req, res) => {
      try {
        const { clinicId, limit = "50" } = req.query;
        let query = ` SELECT * FROM data_sync_log
        `;
        const params = [];
        if (clinicId) {
          query += ` WHERE clinic_id = $1`;
          params.push(clinicId);
        }
        query += ` ORDER BY started_at DESC LIMIT $${params.length + 1}`;
        params.push(parseInt(limit));
        const result = await adminDb.query(query, params);
        res.json({
          success: true,
          data: result.rows
        });
      } catch (error) {
        console.error("[Admin API] Sync logs error:", error);
        res.status(500).json({ error: "Internal server error" });
      }
    }
  );
  app2.get(
    "/api/admin/activity/summary",
    adminAuthMiddleware,
    async (req, res) => {
      try {
        const days = parseInt(req.query.days || "7");
        const summary = await getPlatformActivitySummary(days);
        res.json({ success: true, data: summary });
      } catch (error) {
        console.error("Activity summary error:", error);
        res.status(500).json({ error: "Internal server error" });
      }
    }
  );
  app2.get(
    "/api/admin/activity/logs",
    adminAuthMiddleware,
    async (req, res) => {
      try {
        const clinicId = req.query.clinicId;
        const actionType = req.query.actionType;
        const entityType = req.query.entityType;
        const limit = parseInt(req.query.limit || "100");
        const offset = parseInt(req.query.offset || "0");
        const logs = await getActivityLogs({
          clinicId,
          actionType,
          entityType,
          limit,
          offset
        });
        res.json({ success: true, data: logs });
      } catch (error) {
        console.error("Activity logs error:", error);
        res.status(500).json({ error: "Internal server error" });
      }
    }
  );
  app2.get(
    "/api/admin/clinics/:clinicId/activity",
    adminAuthMiddleware,
    async (req, res) => {
      try {
        const { clinicId } = req.params;
        const days = parseInt(req.query.days || "7");
        const summary = await getClinicActivitySummary(clinicId, days);
        res.json({ success: true, data: summary });
      } catch (error) {
        console.error("Clinic activity summary error:", error);
        res.status(500).json({ error: "Internal server error" });
      }
    }
  );
  app2.get("/api/google-calendar/env", async (_req, res) => {
    const clientId = process.env.GOOGLE_CALENDAR_CLIENT_ID || "";
    const clientSecret = process.env.GOOGLE_CALENDAR_CLIENT_SECRET || "";
    const redirectUri = process.env.GOOGLE_CALENDAR_REDIRECT_URI || "";
    if (process.env.NODE_ENV === "production") {
      return res.json({
        configured: Boolean(clientId && clientSecret && redirectUri),
        clientIdPresent: Boolean(clientId),
        clientSecretPresent: Boolean(clientSecret)
      });
    }
    const tail = (value) => value ? value.slice(-10) : "";
    res.json({
      configured: Boolean(clientId && clientSecret && redirectUri),
      clientIdPresent: Boolean(clientId),
      clientSecretPresent: Boolean(clientSecret),
      clientIdTail: tail(clientId),
      clientSecretTail: tail(clientSecret),
      redirectUri
    });
  });
  app2.get("/api/google-calendar/auth-url", async (req, res) => {
    try {
      const clinicId = req.query.clinicId || req.clinicId || req.body?.clinicId;
      if (!clinicId) return res.status(400).json({ error: "Missing clinicId" });
      const url = buildGoogleAuthUrl(clinicId);
      res.json({ url });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    }
  });
  app2.get("/api/google-calendar/callback", async (req, res) => {
    try {
      const code = String(req.query.code || "");
      const state = req.query.state;
      if (!code) return res.status(400).send("Missing code");
      const parsedState = typeof state === "string" ? Buffer.from(state, "base64url").toString("utf-8") : "";
      const parsed = parsedState ? JSON.parse(parsedState) : {};
      const clinicId = parsed?.clinicId;
      if (!clinicId) return res.status(400).send("Missing clinicId");
      const database = await getTenantDb(clinicId);
      await handleGoogleCallback(database, code, state);
      await syncClinicCalendar(database, clinicId);
      releaseTenantDb(clinicId);
      res.status(200).send(`<!DOCTYPE html>
<html><head><title>Calendar Connected</title></head>
<body style="font-family: Arial, sans-serif; padding: 24px;">
<h2>Google Calendar connected</h2>
<p>You can close this window and return to the app.</p>
</body></html>`);
    } catch (error) {
      console.error(error);
      res.status(500).send("Failed to connect Google Calendar");
    }
  });
  app2.get("/api/google-calendar/status/:clinicId", async (req, res) => {
    const clinicId = String(req.params.clinicId);
    const existingTenantDb = req.tenantDb;
    let database = existingTenantDb || db;
    try {
      if (!database) {
        database = await getTenantDb(clinicId);
      }
      const tokens = await database.select().from(googleCalendarTokens).where((0, import_drizzle_orm3.eq)(googleCalendarTokens.clinicId, clinicId));
      res.json({ connected: Array.isArray(tokens) && tokens.length > 0 });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    } finally {
      if (!existingTenantDb && database) {
        releaseTenantDb(clinicId);
      }
    }
  });
  app2.post("/api/google-calendar/sync", async (req, res) => {
    try {
      const clinicId = req.query.clinicId || req.clinicId || req.body?.clinicId;
      if (!clinicId) return res.status(400).json({ error: "Missing clinicId" });
      const database = await getTenantDb(clinicId);
      await syncClinicCalendar(database, clinicId);
      releaseTenantDb(clinicId);
      res.json({ success: true });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    }
  });
  app2.put("/api/clinics/:clinicId", async (req, res) => {
    try {
      const clinicId = String(req.params.clinicId);
      const { name, email, phone, specialization } = req.body;
      if (name) {
        await db.update(clinics).set({ name }).where((0, import_drizzle_orm3.eq)(clinics.id, clinicId));
      }
      if (email || phone || specialization) {
        const [staffMember] = await db.select().from(staff).where((0, import_drizzle_orm3.eq)(staff.clinicId, clinicId)).limit(1);
        if (staffMember) {
          const updates = {};
          if (email) updates.email = email;
          if (phone) updates.phone = phone;
          if (specialization) updates.role = specialization;
          await db.update(staff).set(updates).where((0, import_drizzle_orm3.eq)(staff.id, staffMember.id));
        }
      }
      res.json({ success: true });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    }
  });
  app2.get("/api/config/:clinicId", async (req, res) => {
    try {
      const clinicId = String(req.params.clinicId);
      const [config] = await db.select().from(appConfig).where((0, import_drizzle_orm3.eq)(appConfig.clinicId, clinicId)).limit(1);
      if (!config) {
        return res.status(404).json({ error: "Configuration not found" });
      }
      res.json(config);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    }
  });
  app2.put("/api/config/:clinicId", async (req, res) => {
    try {
      const clinicId = String(req.params.clinicId);
      const updates = req.body;
      await db.update(appConfig).set({ ...updates, updatedAt: /* @__PURE__ */ new Date() }).where((0, import_drizzle_orm3.eq)(appConfig.clinicId, clinicId));
      res.json({ success: true });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    }
  });
  app2.get("/api/announcements/:clinicId", async (req, res) => {
    try {
      const clinicId = String(req.params.clinicId);
      const announcements = await db.select().from(homeAnnouncements).where(
        (0, import_drizzle_orm3.and)(
          (0, import_drizzle_orm3.eq)(homeAnnouncements.clinicId, clinicId),
          (0, import_drizzle_orm3.eq)(homeAnnouncements.isActive, true)
        )
      ).orderBy(homeAnnouncements.priority);
      res.json(announcements);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    }
  });
  app2.post("/api/announcements", async (req, res) => {
    try {
      const inserted = await db.insert(homeAnnouncements).values(req.body).returning();
      const announcement = Array.isArray(inserted) ? inserted[0] : inserted[0];
      res.json(announcement);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    }
  });
  app2.put("/api/announcements/:id", async (req, res) => {
    try {
      const id = String(req.params.id);
      await db.update(homeAnnouncements).set(req.body).where((0, import_drizzle_orm3.eq)(homeAnnouncements.id, id));
      res.json({ success: true });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    }
  });
  app2.delete("/api/announcements/:id", async (req, res) => {
    try {
      const { id } = req.params;
      await db.delete(homeAnnouncements).where((0, import_drizzle_orm3.eq)(homeAnnouncements.id, id));
      res.json({ success: true });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    }
  });
  app2.get("/api/pets/by-id/:id", async (req, res) => {
    const { id } = req.params;
    const clinicId = req.query.clinicId || req.clinicId || req.body?.clinicId;
    const existingTenantDb = req.tenantDb;
    let database = existingTenantDb;
    try {
      if (!database && clinicId) {
        database = await getTenantDb(clinicId);
      }
      if (!database) {
        return res.status(400).json({ error: "clinicId is required" });
      }
      const [pet] = await database.select().from(patients).where((0, import_drizzle_orm3.eq)(patients.id, id));
      if (!pet) return res.status(404).json({ error: "Patient not found" });
      res.json(pet);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    } finally {
      if (!existingTenantDb && database && clinicId) {
        releaseTenantDb(clinicId);
      }
    }
  });
  app2.get("/api/pets/:clinicId", async (req, res) => {
    const clinicId = String(req.params.clinicId);
    const existingTenantDb = req.tenantDb;
    let database = existingTenantDb;
    try {
      if (!database) {
        database = await getTenantDb(clinicId);
      }
      const petsList = await database.select().from(patients).where((0, import_drizzle_orm3.eq)(patients.clinicId, clinicId));
      res.json(petsList);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    } finally {
      if (!existingTenantDb && database) {
        releaseTenantDb(clinicId);
      }
    }
  });
  app2.post("/api/pets", async (req, res) => {
    try {
      const database = req.tenantDb ? req.tenantDb : db;
      const petData = {
        clinicId: req.body.clinicId || req.clinicId,
        petName: req.body.petName || req.body.name,
        species: req.body.species,
        breed: req.body.breed,
        dob: req.body.dob || req.body.dateOfBirth,
        age: req.body.age,
        gender: req.body.gender || req.body.sex,
        weight: req.body.weight,
        weightUnit: req.body.weightUnit,
        color: req.body.color,
        microchipId: req.body.microchipId,
        neutered: req.body.neutered,
        ownerName: req.body.ownerName,
        ownerPhone: req.body.ownerPhone,
        ownerEmail: req.body.ownerEmail,
        ownerAddress: req.body.ownerAddress,
        ownerAddressStructured: req.body.ownerAddressStructured,
        emergencyContact: req.body.emergencyContact,
        assignedStaffId: req.body.assignedStaffId || "default",
        registrationDate: req.body.registrationDate,
        clinic: req.body.clinic,
        photoUrl: req.body.photoUrl,
        medicalAlerts: req.body.medicalAlerts,
        allergies: req.body.allergies,
        chronicConditions: req.body.chronicConditions,
        behavioralWarnings: req.body.behavioralWarnings,
        vaccinated: req.body.vaccinated,
        dewormingLastDate: req.body.dewormingLastDate,
        dewormingNotes: req.body.dewormingNotes,
        insurance: req.body.insurance,
        isWalkIn: req.body.isWalkIn !== void 0 ? req.body.isWalkIn : req.body.is_walk_in !== void 0 ? req.body.is_walk_in : false,
        status: req.body.status || "active"
      };
      if (req.body.id) {
        petData.id = req.body.id;
      }
      console.log("[POST /api/pets] Creating pet with data:", JSON.stringify(petData, null, 2));
      const inserted = await database.insert(patients).values(petData).returning();
      const pet = Array.isArray(inserted) ? inserted[0] : inserted[0];
      console.log("[POST /api/pets] Created pet:", JSON.stringify(pet, null, 2));
      await logAdminActivity(
        petData.clinicId,
        "create",
        petData.clinicId || "system",
        "patient",
        pet.id,
        `Created new patient: ${pet.petName} (${pet.species})`,
        req
      );
      res.json(pet);
    } catch (error) {
      console.error("[POST /api/pets] Error:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });
  app2.put("/api/pets/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const database = req.tenantDb ? req.tenantDb : db;
      console.log("[PUT /api/pets/:id] Request body:", JSON.stringify(req.body, null, 2));
      console.log("[PUT /api/pets/:id] isWalkIn from body:", req.body.isWalkIn);
      console.log("[PUT /api/pets/:id] is_walk_in from body:", req.body.is_walk_in);
      const updateData = {
        petName: req.body.petName || req.body.name,
        species: req.body.species,
        breed: req.body.breed,
        dob: req.body.dob || req.body.dateOfBirth,
        age: req.body.age,
        gender: req.body.gender || req.body.sex,
        weight: req.body.weight,
        weightUnit: req.body.weightUnit,
        color: req.body.color,
        microchipId: req.body.microchipId,
        neutered: req.body.neutered,
        ownerName: req.body.ownerName,
        ownerPhone: req.body.ownerPhone,
        ownerEmail: req.body.ownerEmail,
        ownerAddress: req.body.ownerAddress,
        ownerAddressStructured: req.body.ownerAddressStructured,
        emergencyContact: req.body.emergencyContact,
        assignedStaffId: req.body.assignedStaffId,
        registrationDate: req.body.registrationDate,
        clinic: req.body.clinic,
        photoUrl: req.body.photoUrl,
        medicalAlerts: req.body.medicalAlerts,
        allergies: req.body.allergies,
        chronicConditions: req.body.chronicConditions,
        behavioralWarnings: req.body.behavioralWarnings,
        vaccinated: req.body.vaccinated,
        dewormingLastDate: req.body.dewormingLastDate,
        dewormingNotes: req.body.dewormingNotes,
        insurance: req.body.insurance,
        isWalkIn: req.body.isWalkIn !== void 0 ? req.body.isWalkIn : req.body.is_walk_in !== void 0 ? req.body.is_walk_in : false,
        status: req.body.status || "active",
        updatedAt: /* @__PURE__ */ new Date()
      };
      console.log("[PUT /api/pets/:id] Final updateData:", JSON.stringify(updateData, null, 2));
      console.log("[PUT /api/pets/:id] updateData.isWalkIn:", updateData.isWalkIn);
      const result = await database.update(patients).set(updateData).where((0, import_drizzle_orm3.eq)(patients.id, id)).execute();
      console.log("[PUT /api/pets/:id] Update result:", result);
      console.log("[PUT /api/pets/:id] Update successful for patient:", id);
      const clinicId = req.query.clinicId || req.clinicId || req.body?.clinicId;
      await logAdminActivity(
        clinicId,
        "update",
        clinicId || "system",
        "patient",
        id,
        `Updated patient: ${updateData.petName}`,
        req
      );
      res.json({ success: true });
    } catch (error) {
      console.error("[PUT /api/pets/:id] Error:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });
  app2.post("/api/pets/:id/archive", async (req, res) => {
    try {
      const { id } = req.params;
      const clinicId = req.query.clinicId || req.clinicId || req.body?.clinicId;
      const existingTenantDb = req.tenantDb;
      let database = existingTenantDb || db;
      if (!database && clinicId) {
        database = await getTenantDb(clinicId);
      }
      if (!clinicId) {
        return res.status(400).json({ error: "clinicId is required" });
      }
      const [patient] = await database.select().from(patients).where((0, import_drizzle_orm3.eq)(patients.id, id));
      if (!patient) return res.status(404).json({ error: "Patient not found" });
      const now = /* @__PURE__ */ new Date();
      const reminderIds = [];
      const appointmentIds = [];
      const vaccinationIds = [];
      const dewormingIds = [];
      const billIdsForCalendar = [];
      await database.transaction(async (tx) => {
        await tx.insert(archivedPatients).values({ ...patient, status: "archived" });
        await tx.delete(patients).where((0, import_drizzle_orm3.eq)(patients.id, id));
        const byPatient = (table) => (0, import_drizzle_orm3.and)((0, import_drizzle_orm3.eq)(table.patientId, id), (0, import_drizzle_orm3.eq)(table.clinicId, clinicId));
        const prescriptionsRows = await tx.select().from(prescriptions).where(byPatient(prescriptions));
        if (prescriptionsRows.length) {
          await tx.insert(archivedPrescriptions).values(prescriptionsRows.map((row) => ({ ...row, archivedAt: now })));
          await tx.delete(prescriptions).where(byPatient(prescriptions));
        }
        const prescriptionIds = prescriptionsRows.map((row) => row.id);
        if (prescriptionIds.length) {
          const items = await tx.select().from(prescriptionItems).where((0, import_drizzle_orm3.inArray)(prescriptionItems.prescriptionId, prescriptionIds));
          if (items.length) {
            await tx.insert(archivedPrescriptionItems).values(items.map((row) => ({ ...row, archivedAt: now })));
            await tx.delete(prescriptionItems).where((0, import_drizzle_orm3.inArray)(prescriptionItems.prescriptionId, prescriptionIds));
          }
        }
        const appointmentsRows = await tx.select().from(appointments).where(byPatient(appointments));
        if (appointmentsRows.length) {
          appointmentIds.push(...appointmentsRows.map((row) => row.id));
          await tx.insert(archivedAppointments).values(appointmentsRows.map((row) => ({ ...row, archivedAt: now })));
          await tx.delete(appointments).where(byPatient(appointments));
        }
        const diagnosesRows = await tx.select().from(diagnoses).where(byPatient(diagnoses));
        if (diagnosesRows.length) {
          await tx.insert(archivedDiagnoses).values(diagnosesRows.map((row) => ({ ...row, archivedAt: now })));
          await tx.delete(diagnoses).where(byPatient(diagnoses));
        }
        const proceduresRows = await tx.select().from(procedures).where(byPatient(procedures));
        if (proceduresRows.length) {
          await tx.insert(archivedProcedures).values(proceduresRows.map((row) => ({ ...row, archivedAt: now })));
          await tx.delete(procedures).where(byPatient(procedures));
        }
        const vaccinationsRows = await tx.select().from(vaccinations).where(byPatient(vaccinations));
        if (vaccinationsRows.length) {
          vaccinationIds.push(...vaccinationsRows.map((row) => row.id));
          await tx.insert(archivedVaccinations).values(vaccinationsRows.map((row) => ({ ...row, archivedAt: now })));
          await tx.delete(vaccinations).where(byPatient(vaccinations));
        }
        const dewormingsRows = await tx.select().from(dewormings).where(byPatient(dewormings));
        if (dewormingsRows.length) {
          dewormingIds.push(...dewormingsRows.map((row) => row.id));
          await tx.insert(archivedDewormings).values(dewormingsRows.map((row) => ({ ...row, archivedAt: now })));
          await tx.delete(dewormings).where(byPatient(dewormings));
        }
        const billsRows = await tx.select().from(bills).where(byPatient(bills));
        if (billsRows.length) {
          billIdsForCalendar.push(...billsRows.map((row) => row.id));
          await tx.insert(archivedBills).values(billsRows.map((row) => ({ ...row, archivedAt: now })));
          await tx.delete(bills).where(byPatient(bills));
        }
        const billIds = billsRows.map((row) => row.id);
        if (billIds.length) {
          const items = await tx.select().from(billItems).where((0, import_drizzle_orm3.inArray)(billItems.billId, billIds));
          if (items.length) {
            await tx.insert(archivedBillItems).values(items.map((row) => ({ ...row, archivedAt: now })));
            await tx.delete(billItems).where((0, import_drizzle_orm3.inArray)(billItems.billId, billIds));
          }
        }
        const estimatesRows = await tx.select().from(estimates).where(byPatient(estimates));
        if (estimatesRows.length) {
          await tx.insert(archivedEstimates).values(estimatesRows.map((row) => ({ ...row, archivedAt: now })));
          await tx.delete(estimates).where(byPatient(estimates));
        }
        const remindersRows = await tx.select().from(reminders).where(byPatient(reminders));
        if (remindersRows.length) {
          reminderIds.push(...remindersRows.map((row) => row.id));
          await tx.delete(reminders).where(byPatient(reminders));
        }
        await tx.delete(archivedReminders).where(byPatient(archivedReminders));
      });
      if (clinicId) {
        for (const reminderId of reminderIds) {
          try {
            await deleteReminderFromCalendar(database, clinicId, reminderId);
          } catch (error) {
            console.error("Failed to delete reminder from calendar:", error);
          }
        }
        for (const appointmentId of appointmentIds) {
          try {
            await deleteAppointmentFromCalendar(database, clinicId, appointmentId);
          } catch (error) {
            console.error("Failed to delete appointment from calendar:", error);
          }
        }
        for (const vaccinationId of vaccinationIds) {
          try {
            await deleteVaccinationFromCalendar(database, clinicId, vaccinationId);
          } catch (error) {
            console.error("Failed to delete vaccination from calendar:", error);
          }
        }
        for (const dewormingId of dewormingIds) {
          try {
            await deleteDewormingFromCalendar(database, clinicId, dewormingId);
          } catch (error) {
            console.error("Failed to delete deworming from calendar:", error);
          }
        }
        for (const billId of billIdsForCalendar) {
          try {
            await deleteBillFromCalendar(database, clinicId, billId);
          } catch (error) {
            console.error("Failed to delete bill from calendar:", error);
          }
        }
      }
      res.json({ success: true });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    }
  });
  app2.get("/api/archived-pets/:clinicId", async (req, res) => {
    const clinicId = String(req.params.clinicId);
    const existingTenantDb = req.tenantDb;
    let database = existingTenantDb;
    try {
      if (!database) database = await getTenantDb(clinicId);
      const list = await database.select().from(archivedPatients).where((0, import_drizzle_orm3.eq)(archivedPatients.clinicId, clinicId));
      res.json(list);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    } finally {
      if (!existingTenantDb && database) releaseTenantDb(clinicId);
    }
  });
  app2.post("/api/archived-pets/:id/restore", async (req, res) => {
    try {
      const { id } = req.params;
      const clinicId = req.query.clinicId || req.clinicId || req.body?.clinicId;
      const existingTenantDb = req.tenantDb;
      let database = existingTenantDb || db;
      if (!database && clinicId) {
        database = await getTenantDb(clinicId);
      }
      if (!clinicId) {
        return res.status(400).json({ error: "clinicId is required" });
      }
      const [archived] = await database.select().from(archivedPatients).where((0, import_drizzle_orm3.eq)(archivedPatients.id, id));
      if (!archived) return res.status(404).json({ error: "Archived patient not found" });
      const restoredAppointments = [];
      const restoredVaccinations = [];
      const restoredDewormings = [];
      const restoredBills = [];
      const restoredReminders = [];
      await database.transaction(async (tx) => {
        await tx.insert(patients).values({ ...archived, status: "active" });
        await tx.delete(archivedPatients).where((0, import_drizzle_orm3.eq)(archivedPatients.id, id));
        const byPatient = (table) => (0, import_drizzle_orm3.and)((0, import_drizzle_orm3.eq)(table.patientId, id), (0, import_drizzle_orm3.eq)(table.clinicId, clinicId));
        const archivedPrescriptionsRows = await tx.select().from(archivedPrescriptions).where(byPatient(archivedPrescriptions));
        if (archivedPrescriptionsRows.length) {
          await tx.insert(prescriptions).values(archivedPrescriptionsRows.map(({ archivedAt, ...row }) => row));
          await tx.delete(archivedPrescriptions).where(byPatient(archivedPrescriptions));
        }
        const prescriptionIds = archivedPrescriptionsRows.map((row) => row.id);
        if (prescriptionIds.length) {
          const items = await tx.select().from(archivedPrescriptionItems).where((0, import_drizzle_orm3.inArray)(archivedPrescriptionItems.prescriptionId, prescriptionIds));
          if (items.length) {
            await tx.insert(prescriptionItems).values(items.map(({ archivedAt, ...row }) => row));
            await tx.delete(archivedPrescriptionItems).where((0, import_drizzle_orm3.inArray)(archivedPrescriptionItems.prescriptionId, prescriptionIds));
          }
        }
        const archivedAppointmentsRows = await tx.select().from(archivedAppointments).where(byPatient(archivedAppointments));
        if (archivedAppointmentsRows.length) {
          const rows = archivedAppointmentsRows.map(({ archivedAt, ...row }) => row);
          restoredAppointments.push(...rows);
          await tx.insert(appointments).values(rows);
          await tx.delete(archivedAppointments).where(byPatient(archivedAppointments));
        }
        const archivedDiagnosesRows = await tx.select().from(archivedDiagnoses).where(byPatient(archivedDiagnoses));
        if (archivedDiagnosesRows.length) {
          await tx.insert(diagnoses).values(archivedDiagnosesRows.map(({ archivedAt, ...row }) => row));
          await tx.delete(archivedDiagnoses).where(byPatient(archivedDiagnoses));
        }
        const archivedProceduresRows = await tx.select().from(archivedProcedures).where(byPatient(archivedProcedures));
        if (archivedProceduresRows.length) {
          await tx.insert(procedures).values(archivedProceduresRows.map(({ archivedAt, ...row }) => row));
          await tx.delete(archivedProcedures).where(byPatient(archivedProcedures));
        }
        const archivedVaccinationsRows = await tx.select().from(archivedVaccinations).where(byPatient(archivedVaccinations));
        if (archivedVaccinationsRows.length) {
          const rows = archivedVaccinationsRows.map(({ archivedAt, ...row }) => row);
          restoredVaccinations.push(...rows);
          await tx.insert(vaccinations).values(rows);
          await tx.delete(archivedVaccinations).where(byPatient(archivedVaccinations));
        }
        const archivedDewormingsRows = await tx.select().from(archivedDewormings).where(byPatient(archivedDewormings));
        if (archivedDewormingsRows.length) {
          const rows = archivedDewormingsRows.map(({ archivedAt, ...row }) => row);
          restoredDewormings.push(...rows);
          await tx.insert(dewormings).values(rows);
          await tx.delete(archivedDewormings).where(byPatient(archivedDewormings));
        }
        const archivedBillsRows = await tx.select().from(archivedBills).where(byPatient(archivedBills));
        if (archivedBillsRows.length) {
          const rows = archivedBillsRows.map(({ archivedAt, ...row }) => row);
          restoredBills.push(...rows);
          await tx.insert(bills).values(rows);
          await tx.delete(archivedBills).where(byPatient(archivedBills));
        }
        const billIds = archivedBillsRows.map((row) => row.id);
        if (billIds.length) {
          const items = await tx.select().from(archivedBillItems).where((0, import_drizzle_orm3.inArray)(archivedBillItems.billId, billIds));
          if (items.length) {
            await tx.insert(billItems).values(items.map(({ archivedAt, ...row }) => row));
            await tx.delete(archivedBillItems).where((0, import_drizzle_orm3.inArray)(archivedBillItems.billId, billIds));
          }
        }
        const archivedEstimatesRows = await tx.select().from(archivedEstimates).where(byPatient(archivedEstimates));
        if (archivedEstimatesRows.length) {
          await tx.insert(estimates).values(archivedEstimatesRows.map(({ archivedAt, ...row }) => row));
          await tx.delete(archivedEstimates).where(byPatient(archivedEstimates));
        }
        const archivedRemindersRows = await tx.select().from(archivedReminders).where(byPatient(archivedReminders));
        if (archivedRemindersRows.length) {
          const rows = archivedRemindersRows.map(({ archivedAt, ...row }) => row);
          restoredReminders.push(...rows);
          await tx.insert(reminders).values(rows);
          await tx.delete(archivedReminders).where(byPatient(archivedReminders));
        }
      });
      if (clinicId) {
        for (const appointment of restoredAppointments) {
          try {
            await syncAppointmentToCalendar(database, clinicId, appointment);
          } catch (error) {
            console.error("Failed to sync appointment to calendar:", error);
          }
        }
        for (const vaccination of restoredVaccinations) {
          try {
            await syncVaccinationToCalendar(database, clinicId, vaccination);
          } catch (error) {
            console.error("Failed to sync vaccination to calendar:", error);
          }
        }
        for (const deworming of restoredDewormings) {
          try {
            await syncDewormingToCalendar(database, clinicId, deworming);
          } catch (error) {
            console.error("Failed to sync deworming to calendar:", error);
          }
        }
        for (const bill of restoredBills) {
          try {
            await syncBillToCalendar(database, clinicId, bill);
          } catch (error) {
            console.error("Failed to sync bill to calendar:", error);
          }
        }
        for (const reminder of restoredReminders) {
          try {
            await syncReminderToCalendar(database, clinicId, reminder);
          } catch (error) {
            console.error("Failed to sync reminder to calendar:", error);
          }
        }
      }
      res.json({ success: true });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    }
  });
  app2.get("/api/appointments/:clinicId", async (req, res) => {
    const clinicId = String(req.params.clinicId);
    const existingTenantDb = req.tenantDb;
    let database = existingTenantDb;
    try {
      if (!database) {
        database = await getTenantDb(clinicId);
      }
      const appointmentsList = await database.select().from(appointments).where((0, import_drizzle_orm3.eq)(appointments.clinicId, clinicId));
      res.json(appointmentsList);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    } finally {
      if (!existingTenantDb && database) {
        releaseTenantDb(clinicId);
      }
    }
  });
  app2.post("/api/appointments", async (req, res) => {
    try {
      const parseAppointmentDateTime = (value) => {
        if (!value) return null;
        const raw = String(value).trim();
        const match = raw.match(/^(\d{4})-(\d{2})-(\d{2})[T\s](\d{2}):(\d{2})(?::(\d{2}))?/);
        if (!match) {
          const fallback = new Date(raw);
          return Number.isNaN(fallback.getTime()) ? null : fallback;
        }
        const [, y, m, d, hh, mm, ss] = match;
        return new Date(
          Number(y),
          Number(m) - 1,
          Number(d),
          Number(hh),
          Number(mm),
          Number(ss || "0")
        );
      };
      const body = req.body || {};
      const clinicId = body.clinicId || req.clinicId;
      const patientId = body.patientId || body.petId;
      if (!clinicId || !patientId) {
        return res.status(400).json({ error: "Missing clinicId or patientId" });
      }
      const existingTenantDb = req.tenantDb;
      let database = existingTenantDb;
      if (!database) {
        database = await getTenantDb(clinicId);
      }
      let scheduledAt = null;
      if (body.scheduledAt) {
        const parsed = parseAppointmentDateTime(body.scheduledAt);
        scheduledAt = parsed && !isNaN(parsed.getTime()) ? parsed : null;
      }
      const inserted = await database.insert(appointments).values({
        clinicId,
        patientId,
        scheduledAt,
        type: body.type,
        assignedStaff: body.assignedStaff,
        notes: body.notes,
        status: body.status || "scheduled"
      }).returning();
      const appointment = Array.isArray(inserted) ? inserted[0] : inserted[0];
      try {
        await syncAppointmentToCalendar(database, clinicId, appointment);
      } catch (error) {
        console.error("Failed to sync appointment to calendar:", error);
      }
      await logAdminActivity(
        clinicId,
        "create",
        clinicId || "system",
        "appointment",
        appointment.id,
        `Created appointment for patient ${patientId} on ${scheduledAt?.toISOString() || "TBD"}`,
        req
      );
      res.json(appointment);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    } finally {
      const clinicId = req.body?.clinicId || req.clinicId;
      const existingTenantDb = req.tenantDb;
      if (clinicId && !existingTenantDb) {
        releaseTenantDb(clinicId);
      }
    }
  });
  app2.delete("/api/appointments/:id", async (req, res) => {
    const { id } = req.params;
    const clinicId = req.query.clinicId || req.clinicId || req.body?.clinicId;
    const existingTenantDb = req.tenantDb;
    let database = existingTenantDb;
    try {
      if (!database && clinicId) {
        database = await getTenantDb(clinicId);
      }
      if (clinicId) {
        await database.delete(appointments).where((0, import_drizzle_orm3.and)((0, import_drizzle_orm3.eq)(appointments.id, id), (0, import_drizzle_orm3.eq)(appointments.clinicId, clinicId)));
      } else {
        await database.delete(appointments).where((0, import_drizzle_orm3.eq)(appointments.id, id));
      }
      if (clinicId) {
        try {
          await deleteAppointmentFromCalendar(database, clinicId, id);
        } catch (error) {
          console.error("Failed to delete appointment from calendar:", error);
        }
      }
      res.json({ success: true });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    } finally {
      if (!existingTenantDb && database && clinicId) {
        releaseTenantDb(clinicId);
      }
    }
  });
  app2.put("/api/appointments/:id", async (req, res) => {
    const { id } = req.params;
    const body = req.body || {};
    const parseAppointmentDateTime = (value) => {
      if (!value) return null;
      const raw = String(value).trim();
      const match = raw.match(/^(\d{4})-(\d{2})-(\d{2})[T\s](\d{2}):(\d{2})(?::(\d{2}))?/);
      if (!match) {
        const fallback = new Date(raw);
        return Number.isNaN(fallback.getTime()) ? null : fallback;
      }
      const [, y, m, d, hh, mm, ss] = match;
      return new Date(
        Number(y),
        Number(m) - 1,
        Number(d),
        Number(hh),
        Number(mm),
        Number(ss || "0")
      );
    };
    const clinicId = req.query.clinicId || req.clinicId || body.clinicId;
    const existingTenantDb = req.tenantDb;
    let database = existingTenantDb;
    try {
      if (!database && clinicId) {
        database = await getTenantDb(clinicId);
      }
      const updates = {};
      if (body.patientId || body.petId) updates.patientId = body.patientId || body.petId;
      if (body.status) updates.status = body.status;
      if (body.type) updates.type = body.type;
      if (body.assignedStaff !== void 0) updates.assignedStaff = body.assignedStaff;
      if (body.notes !== void 0) updates.notes = body.notes;
      if (body.scheduledAt || body.date && body.time) {
        const raw = body.scheduledAt || `${body.date}T${body.time}:00`;
        const parsed = parseAppointmentDateTime(raw);
        updates.scheduledAt = parsed && !isNaN(parsed.getTime()) ? parsed : null;
      }
      if (clinicId) {
        await database.update(appointments).set(updates).where((0, import_drizzle_orm3.and)((0, import_drizzle_orm3.eq)(appointments.id, id), (0, import_drizzle_orm3.eq)(appointments.clinicId, clinicId)));
      } else {
        await database.update(appointments).set(updates).where((0, import_drizzle_orm3.eq)(appointments.id, id));
      }
      if (clinicId) {
        const updated = await database.select().from(appointments).where((0, import_drizzle_orm3.and)((0, import_drizzle_orm3.eq)(appointments.id, id), (0, import_drizzle_orm3.eq)(appointments.clinicId, clinicId)));
        const appointment = Array.isArray(updated) ? updated[0] : void 0;
        if (appointment) {
          try {
            await syncAppointmentToCalendar(database, clinicId, appointment);
          } catch (error) {
            console.error("Failed to sync appointment to calendar:", error);
          }
        }
      }
      res.json({ success: true });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    } finally {
      if (!existingTenantDb && database && clinicId) {
        releaseTenantDb(clinicId);
      }
    }
  });
  app2.get("/api/staff", async (req, res) => {
    try {
      console.log("[API] GET /api/staff - Fetching all staff");
      const database = req.tenantDb ? req.tenantDb : db;
      const staffList = await database.select().from(staff);
      console.log(`[API] GET /api/staff - Success: ${staffList.length} staff found`);
      res.json(staffList);
    } catch (error) {
      console.error("[API] GET /api/staff - Error:", error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      res.status(500).json({
        error: "Internal server error",
        message: errorMessage,
        type: "database_error"
      });
    }
  });
  app2.get("/api/staff/clinic/:clinicId", async (req, res) => {
    const { clinicId } = req.params;
    const existingTenantDb = req.tenantDb;
    let database = existingTenantDb;
    try {
      if (!database) {
        database = await getTenantDb(clinicId);
      }
      const staffList = await database.select().from(staff).where((0, import_drizzle_orm3.eq)(staff.clinicId, clinicId));
      res.json(staffList);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    } finally {
      if (!existingTenantDb && database) {
        releaseTenantDb(clinicId);
      }
    }
  });
  app2.post("/api/staff", async (req, res) => {
    try {
      const clinicId = req.body?.clinicId || req.clinicId || req.query.clinicId;
      if (!clinicId) return res.status(400).json({ error: "Missing clinicId" });
      const existingTenantDb = req.tenantDb;
      let database = existingTenantDb || db;
      if (!existingTenantDb) {
        database = await getTenantDb(clinicId);
      }
      const inserted = await database.insert(staff).values(req.body).returning();
      const newStaff = Array.isArray(inserted) ? inserted[0] : inserted[0];
      res.json(newStaff);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    } finally {
      const clinicId = req.body?.clinicId || req.clinicId || req.query.clinicId;
      const existingTenantDb = req.tenantDb;
      if (clinicId && !existingTenantDb) {
        releaseTenantDb(clinicId);
      }
    }
  });
  app2.put("/api/staff/:id", async (req, res) => {
    const { id } = req.params;
    const clinicId = req.body?.clinicId || req.clinicId || req.query.clinicId;
    const existingTenantDb = req.tenantDb;
    let database = existingTenantDb || db;
    try {
      if (!existingTenantDb) {
        if (!clinicId) return res.status(400).json({ error: "Missing clinicId" });
        database = await getTenantDb(clinicId);
      }
      const updates = { ...req.body || {} };
      delete updates.clinicId;
      const whereClause = clinicId ? (0, import_drizzle_orm3.and)((0, import_drizzle_orm3.eq)(staff.id, id), (0, import_drizzle_orm3.eq)(staff.clinicId, clinicId)) : (0, import_drizzle_orm3.eq)(staff.id, id);
      const updated = await database.update(staff).set(updates).where(whereClause).returning();
      const staffMember = Array.isArray(updated) ? updated[0] : updated[0];
      if (!staffMember) return res.status(404).json({ error: "Staff not found" });
      res.json(staffMember);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    } finally {
      if (clinicId && !existingTenantDb) {
        releaseTenantDb(clinicId);
      }
    }
  });
  app2.delete("/api/staff/:id", async (req, res) => {
    const { id } = req.params;
    const clinicId = req.body?.clinicId || req.clinicId || req.query.clinicId;
    const existingTenantDb = req.tenantDb;
    let database = existingTenantDb || db;
    try {
      if (!existingTenantDb) {
        if (!clinicId) return res.status(400).json({ error: "Missing clinicId" });
        database = await getTenantDb(clinicId);
      }
      const whereClause = clinicId ? (0, import_drizzle_orm3.and)((0, import_drizzle_orm3.eq)(staff.id, id), (0, import_drizzle_orm3.eq)(staff.clinicId, clinicId)) : (0, import_drizzle_orm3.eq)(staff.id, id);
      const deleted = await database.delete(staff).where(whereClause).returning();
      const staffMember = Array.isArray(deleted) ? deleted[0] : deleted[0];
      if (!staffMember) return res.status(404).json({ error: "Staff not found" });
      res.json({ success: true, deleted: staffMember });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    } finally {
      if (clinicId && !existingTenantDb) {
        releaseTenantDb(clinicId);
      }
    }
  });
  app2.get("/api/inventory/:clinicId", async (req, res) => {
    const { clinicId } = req.params;
    const existingTenantDb = req.tenantDb;
    let database = existingTenantDb;
    try {
      if (!database) {
        database = await getTenantDb(clinicId);
      }
      const items = await database.select().from(inventoryItems).where((0, import_drizzle_orm3.eq)(inventoryItems.clinicId, clinicId));
      res.json(items);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    } finally {
      if (!existingTenantDb && database) {
        releaseTenantDb(clinicId);
      }
    }
  });
  app2.post("/api/inventory", async (req, res) => {
    try {
      const clinicId = req.body?.clinicId || req.clinicId || req.query.clinicId;
      if (!clinicId) return res.status(400).json({ error: "Missing clinicId" });
      const payload = { ...req.body || {}, clinicId };
      const rawName = String(payload.name || "").trim();
      if (!rawName) return res.status(400).json({ error: "Missing item name" });
      const existingTenantDb = req.tenantDb;
      let database = existingTenantDb || db;
      if (!existingTenantDb) {
        database = await getTenantDb(clinicId);
      }
      const existingItems = await database.select().from(inventoryItems).where(
        (0, import_drizzle_orm3.and)(
          (0, import_drizzle_orm3.eq)(inventoryItems.clinicId, clinicId),
          import_drizzle_orm3.sql`lower(${inventoryItems.name}) = lower(${rawName})`
        )
      ).limit(1);
      const existingItem = existingItems[0];
      let item;
      if (existingItem) {
        const incomingQty = Number(payload.stockQty ?? payload.stock ?? 0);
        const existingQty = Number(existingItem.stockQty ?? 0);
        const nextQty = existingQty + (Number.isFinite(incomingQty) ? incomingQty : 0);
        const updated = await database.update(inventoryItems).set({
          name: rawName,
          category: payload.category ?? existingItem.category,
          barcode: payload.barcode ?? existingItem.barcode,
          price: payload.price ?? existingItem.price,
          stockQty: nextQty,
          minStock: payload.minStock ?? existingItem.minStock,
          type: payload.type ?? existingItem.type,
          isActive: payload.isActive ?? existingItem.isActive,
          updatedAt: /* @__PURE__ */ new Date()
        }).where((0, import_drizzle_orm3.and)((0, import_drizzle_orm3.eq)(inventoryItems.id, existingItem.id), (0, import_drizzle_orm3.eq)(inventoryItems.clinicId, clinicId))).returning();
        item = Array.isArray(updated) ? updated[0] : updated[0];
      } else {
        const inserted = await database.insert(inventoryItems).values({ ...payload, name: rawName }).returning();
        item = Array.isArray(inserted) ? inserted[0] : inserted[0];
      }
      if (clinicId) {
        try {
          await syncInventoryToCalendar(database, clinicId, item);
        } catch (error) {
          console.error("Failed to sync inventory to calendar:", error);
        }
      }
      res.json(item);
      if (!existingTenantDb) {
        releaseTenantDb(clinicId);
      }
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    }
  });
  app2.put("/api/inventory/:id", async (req, res) => {
    try {
      const id = String(req.params.id);
      const clinicId = req.body?.clinicId || req.clinicId || req.query.clinicId;
      if (!clinicId) return res.status(400).json({ error: "Missing clinicId" });
      const existingTenantDb = req.tenantDb;
      let database = existingTenantDb || db;
      if (!existingTenantDb) {
        database = await getTenantDb(clinicId);
      }
      const updated = await database.update(inventoryItems).set(req.body).where((0, import_drizzle_orm3.eq)(inventoryItems.id, id)).returning();
      const item = Array.isArray(updated) ? updated[0] : updated[0];
      if (clinicId) {
        try {
          await syncInventoryToCalendar(database, clinicId, item);
        } catch (error) {
          console.error("Failed to sync inventory to calendar:", error);
        }
      }
      res.json(item);
      if (!existingTenantDb) {
        releaseTenantDb(clinicId);
      }
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    }
  });
  app2.delete("/api/inventory/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const clinicId = req.query.clinicId || req.clinicId || req.body?.clinicId;
      if (!clinicId) return res.status(400).json({ error: "Missing clinicId" });
      const existingTenantDb = req.tenantDb;
      let database = existingTenantDb || db;
      if (!existingTenantDb) {
        database = await getTenantDb(clinicId);
      }
      const deleted = await database.delete(inventoryItems).where((0, import_drizzle_orm3.eq)(inventoryItems.id, id)).returning();
      const item = Array.isArray(deleted) ? deleted[0] : deleted[0];
      if (!item) {
        if (!existingTenantDb) {
          releaseTenantDb(clinicId);
        }
        return res.status(404).json({ error: "Inventory item not found" });
      }
      if (clinicId) {
        try {
          await deleteInventoryFromCalendar(database, clinicId, id);
        } catch (error) {
          console.error("Failed to delete inventory from calendar:", error);
        }
      }
      if (!existingTenantDb) {
        releaseTenantDb(clinicId);
      }
      res.json({ success: true });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    }
  });
  app2.post("/api/inventory/:id/decrement", async (req, res) => {
    try {
      const { id } = req.params;
      const body = req.body || {};
      const clinicId = body.clinicId || req.clinicId;
      const quantity = Number(body.quantity || 0);
      if (!clinicId) {
        return res.status(400).json({ error: "Missing clinicId" });
      }
      const existingTenantDb = req.tenantDb;
      let database = existingTenantDb;
      if (!database) {
        database = await getTenantDb(clinicId);
      }
      const updated = await database.update(inventoryItems).set({
        stockQty: import_drizzle_orm3.sql`GREATEST(${inventoryItems.stockQty} - ${quantity}, 0)`,
        updatedAt: /* @__PURE__ */ new Date()
      }).where((0, import_drizzle_orm3.and)((0, import_drizzle_orm3.eq)(inventoryItems.id, id), (0, import_drizzle_orm3.eq)(inventoryItems.clinicId, clinicId))).returning();
      const item = Array.isArray(updated) ? updated[0] : updated[0];
      if (!item) {
        return res.status(404).json({ error: "Inventory item not found" });
      }
      res.json(item);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    }
  });
  app2.get("/api/prescriptions/:clinicId", async (req, res) => {
    const clinicId = String(req.params.clinicId);
    const existingTenantDb = req.tenantDb;
    let database = existingTenantDb;
    try {
      if (!database) {
        database = await getTenantDb(clinicId);
      }
      const list = await database.select().from(prescriptions).where((0, import_drizzle_orm3.eq)(prescriptions.clinicId, clinicId));
      res.json(list);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    } finally {
      if (!existingTenantDb && database) {
        releaseTenantDb(clinicId);
      }
    }
  });
  app2.post("/api/prescriptions", async (req, res) => {
    try {
      const body = req.body || {};
      const clinicId = body.clinicId || req.clinicId;
      const patientId = body.patientId || body.petId;
      const staffId = body.staffId || body.prescribedBy;
      const meds = Array.isArray(body.medications) ? body.medications : [];
      const firstMed = meds[0] || {};
      const medicineName = body.medicineName || body.medicine || firstMed.name || "Prescription";
      const dosage = body.dosage || firstMed.dosage || firstMed.strength || null;
      const frequency = body.frequency || firstMed.frequency || null;
      const duration = body.duration || (firstMed.durationDays ? `${firstMed.durationDays} days` : null);
      const medications = Array.isArray(body.medications) ? body.medications : void 0;
      const prescriptionDate = body.date || body.prescriptionDate || null;
      const status = body.status || null;
      if (!clinicId || !patientId || !staffId) {
        return res.status(400).json({ error: "Missing clinicId, patientId, or staffId" });
      }
      const existingTenantDb = req.tenantDb;
      let database = existingTenantDb || db;
      if (!existingTenantDb) {
        database = await getTenantDb(clinicId);
      }
      const inserted = await database.insert(prescriptions).values({
        clinicId,
        patientId,
        medicineName,
        dosage,
        frequency,
        duration,
        staffId,
        date: prescriptionDate,
        status,
        medications,
        diagnosis: body.diagnosis || body.linkedDiagnosisId || null,
        notes: body.notes || body.instructions || null
      }).returning();
      const prescription = Array.isArray(inserted) ? inserted[0] : inserted[0];
      res.json(prescription);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    } finally {
      const clinicId = String(req.body?.clinicId || req.clinicId || "");
      const existingTenantDb = req.tenantDb;
      if (clinicId && !existingTenantDb) {
        releaseTenantDb(clinicId);
      }
    }
  });
  app2.put("/api/prescriptions/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const body = req.body || {};
      const clinicId = body.clinicId || req.clinicId;
      const patientId = body.patientId || body.petId;
      const staffId = body.staffId || body.prescribedBy;
      const meds = Array.isArray(body.medications) ? body.medications : [];
      const firstMed = meds[0] || {};
      const medicineName = body.medicineName || body.medicine || firstMed.name || "Prescription";
      const dosage = body.dosage || firstMed.dosage || firstMed.strength || null;
      const frequency = body.frequency || firstMed.frequency || null;
      const duration = body.duration || (firstMed.durationDays ? `${firstMed.durationDays} days` : null);
      const medications = Array.isArray(body.medications) ? body.medications : void 0;
      const prescriptionDate = body.date || body.prescriptionDate || null;
      const status = body.status || null;
      if (!clinicId) {
        return res.status(400).json({ error: "Missing clinicId" });
      }
      const existingTenantDb = req.tenantDb;
      let database = existingTenantDb;
      if (!database) {
        database = await getTenantDb(clinicId);
      }
      const updates = {
        clinicId,
        medicineName,
        dosage,
        frequency,
        duration,
        date: prescriptionDate,
        status,
        medications,
        diagnosis: body.diagnosis || body.linkedDiagnosisId || null,
        notes: body.notes || body.instructions || null
      };
      if (patientId) updates.patientId = patientId;
      if (staffId) updates.staffId = staffId;
      const updated = await database.update(prescriptions).set(updates).where((0, import_drizzle_orm3.eq)(prescriptions.id, id)).returning();
      const prescription = Array.isArray(updated) ? updated[0] : updated[0];
      res.json(prescription || { success: true });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    } finally {
      const clinicId = String(req.body?.clinicId || req.clinicId || "");
      const existingTenantDb = req.tenantDb;
      if (clinicId && !existingTenantDb) {
        releaseTenantDb(clinicId);
      }
    }
  });
  app2.delete("/api/prescriptions/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const clinicId = String(req.query.clinicId || req.clinicId || "");
      if (!clinicId) {
        return res.status(400).json({ error: "Missing clinicId" });
      }
      const existingTenantDb = req.tenantDb;
      let database = existingTenantDb;
      if (!database) {
        database = await getTenantDb(clinicId);
      }
      await database.delete(prescriptions).where((0, import_drizzle_orm3.eq)(prescriptions.id, id));
      res.json({ success: true });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    } finally {
      const clinicId = String(req.query.clinicId || req.clinicId || "");
      const existingTenantDb = req.tenantDb;
      if (clinicId && !existingTenantDb) {
        releaseTenantDb(clinicId);
      }
    }
  });
  app2.get("/api/bills/:clinicId", async (req, res) => {
    const clinicId = String(req.params.clinicId);
    const existingTenantDb = req.tenantDb;
    let database = existingTenantDb;
    try {
      if (!database) {
        database = await getTenantDb(clinicId);
      }
      if (clinicId === CLINIC_001) {
        const result = await database.execute(import_drizzle_orm3.sql`
          select
            id,
            clinic_id as "clinicId",
            patient_id as "patientId",
            staff_id as "staffId",
            subtotal,
            discount,
            tax,
            total,
            billable,
            status,
            paid_amount as "paidAmount",
            balance_amount as "balanceAmount",
            ref,
            date,
            time,
            notes,
            payment_mode as "paymentMode",
            items,
            discount_percent as "discountPercent",
            tax_percent as "taxPercent"
          from bills
          where clinic_id = ${clinicId}
        `);
        const rows = result.rows ?? result;
        const list2 = Array.isArray(rows) ? rows.map((row) => ({
          ...row,
          items: normalizeItems(row.items)
        })) : [];
        res.json(list2);
        return;
      }
      const list = await database.select().from(bills).where((0, import_drizzle_orm3.eq)(bills.clinicId, clinicId));
      if (!list.length) {
        res.json(list);
        return;
      }
      const billIds = list.map((row) => row.id);
      const itemsRows = await database.select().from(billItems).where((0, import_drizzle_orm3.inArray)(billItems.billId, billIds));
      const itemsByBillId = /* @__PURE__ */ new Map();
      for (const row of itemsRows) {
        const mapped = mapBillItemsRows([row])[0];
        if (!itemsByBillId.has(row.billId)) itemsByBillId.set(row.billId, []);
        itemsByBillId.get(row.billId).push(mapped);
      }
      res.json(list.map((bill) => ({
        ...bill,
        items: itemsByBillId.get(bill.id) || []
      })));
    } catch (error) {
      console.error("[GET /api/bills] Error for clinicId:", clinicId);
      console.error("[GET /api/bills] Error message:", error?.message);
      console.error("[GET /api/bills] Error code:", error?.code);
      console.error("[GET /api/bills] Full error:", error);
      res.status(500).json({ error: "Internal server error" });
    } finally {
      if (!existingTenantDb && database) {
        releaseTenantDb(clinicId);
      }
    }
  });
  app2.post("/api/bills", async (req, res) => {
    try {
      const body = req.body || {};
      const resolvedClinicId = body.clinicId || req.clinicId;
      if (!resolvedClinicId) {
        return res.status(400).json({ error: "Missing clinicId" });
      }
      const existingTenantDb = req.tenantDb;
      let database = existingTenantDb || db;
      if (!existingTenantDb) {
        database = await getTenantDb(resolvedClinicId);
      }
      const resolvedPatientId = body.patientId || body.petId || body.patient?.id || body.pet?.id || body.patient_id || body.pet_id || "unknown";
      const toNumber = (value, fallback = 0) => {
        const num = Number(value);
        return Number.isFinite(num) ? num : fallback;
      };
      const subtotal = toNumber(body.subtotal, toNumber(body.total, 0));
      const discount = toNumber(body.discount, toNumber(body.discountAmount, 0));
      const discountPercent = toNumber(body.discountPercent, 0);
      const taxPercent = toNumber(body.taxPercent, 0);
      const tax = toNumber(body.tax, Math.max(0, (subtotal - discount) * (taxPercent / 100)));
      const total = toNumber(body.total, Math.max(0, subtotal - discount + tax));
      const incomingStatus = body.status || body.paymentStatus;
      if (resolvedClinicId === CLINIC_001) {
        const staffId = body.staffId || body.responsibleStaffId || body.responsible || body.staff || "unknown";
        const items2 = Array.isArray(body.items) ? body.items : [];
        const itemsSql = toJsonbSql(items2);
        const discountPercent2 = toNullable(body.discountPercent);
        const taxPercentValue = toNullable(body.taxPercent);
        const result = await database.execute(import_drizzle_orm3.sql`
          insert into bills (
            clinic_id,
            patient_id,
            staff_id,
            subtotal,
            discount,
            tax,
            total,
            billable,
            status,
            paid_amount,
            balance_amount,
            ref,
            date,
            time,
            notes,
            payment_mode,
            items,
            discount_percent,
            tax_percent
          ) values (
            ${resolvedClinicId},
            ${resolvedPatientId},
            ${staffId},
            ${subtotal},
            ${discount},
            ${tax},
            ${total},
            ${body.billable ?? true},
            ${body.status || body.paymentStatus},
            ${body.paidAmount},
            ${body.balanceAmount},
            ${body.ref},
            ${body.date},
            ${body.time},
            ${body.notes},
            ${body.paymentMode},
            ${itemsSql},
            ${discountPercent2},
            ${taxPercentValue}
          ) returning *
        `);
        const rows = result.rows ?? result;
        const bill2 = Array.isArray(rows) ? rows[0] : rows;
        if (!bill2) {
          return res.status(404).json({ error: "Bill not found" });
        }
        if (bill2) {
          bill2.items = normalizeItems(bill2.items);
        }
        try {
          await syncBillToCalendar(database, resolvedClinicId, bill2);
        } catch (error) {
          console.error("Failed to sync bill to calendar:", error);
        }
        if (isStockDecrementStatus(incomingStatus)) {
          try {
            await decrementInventoryForBillItems(database, resolvedClinicId, items2);
          } catch (error) {
            console.error("Failed to decrement inventory for paid bill:", error);
          }
        }
        await logAdminActivity(
          resolvedClinicId,
          "create",
          resolvedClinicId || "system",
          "bill",
          bill2.id,
          `Created bill for patient ${resolvedPatientId} - Total: \u20A8${total.toFixed(2)} - Status: ${incomingStatus}`,
          req
        );
        res.json(bill2);
        return;
      }
      const normalizedBill = {
        clinicId: resolvedClinicId,
        patientId: resolvedPatientId,
        staffId: body.staffId || body.responsibleStaffId || body.responsible || body.staff,
        subtotal,
        discount,
        discountPercent,
        tax,
        taxPercent,
        total,
        billable: body.billable ?? true,
        pdfUrl: body.pdfUrl,
        status: body.status || body.paymentStatus || (toNumber(body.paidAmount, 0) > 0 ? "paid" : void 0),
        paidAmount: body.paidAmount,
        balanceAmount: body.balanceAmount,
        ref: body.ref,
        date: body.date,
        time: body.time,
        notes: body.notes,
        paymentMode: body.paymentMode
      };
      const inserted = await database.insert(bills).values(normalizedBill).returning();
      const bill = Array.isArray(inserted) ? inserted[0] : inserted[0];
      const items = normalizeItems(body.items);
      const billItemRows = bill?.id ? buildBillItemRows(bill.id, items) : [];
      if (bill?.id && billItemRows.length) {
        await database.insert(billItems).values(billItemRows);
      }
      if (bill) {
        bill.items = items;
      }
      try {
        await syncBillToCalendar(database, resolvedClinicId, bill);
      } catch (error) {
        console.error("Failed to sync bill to calendar:", error);
      }
      if (isStockDecrementStatus(incomingStatus)) {
        try {
          await decrementInventoryForBillItems(database, resolvedClinicId, body.items);
        } catch (error) {
          console.error("Failed to decrement inventory for paid bill:", error);
        }
      }
      res.json(bill);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    } finally {
      const clinicId = String(req.body?.clinicId || req.clinicId || "");
      const existingTenantDb = req.tenantDb;
      if (clinicId && !existingTenantDb) {
        releaseTenantDb(clinicId);
      }
    }
  });
  app2.put("/api/bills/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const body = req.body || {};
      const resolvedClinicId = body.clinicId || req.clinicId;
      if (!resolvedClinicId) {
        return res.status(400).json({ error: "Missing clinicId" });
      }
      const existingTenantDb = req.tenantDb;
      let database = existingTenantDb || db;
      if (!existingTenantDb) {
        database = await getTenantDb(resolvedClinicId);
      }
      const resolvedPatientId = body.patientId || body.petId || body.patient?.id || body.pet?.id || body.patient_id || body.pet_id;
      const toNumber = (value, fallback = 0) => {
        const num = Number(value);
        return Number.isFinite(num) ? num : fallback;
      };
      const subtotal = toNumber(body.subtotal, void 0);
      const discount = toNumber(body.discount, toNumber(body.discountAmount, void 0));
      const discountPercent = toNumber(body.discountPercent, void 0);
      const taxPercent = toNumber(body.taxPercent, 0);
      const tax = body.tax !== void 0 ? toNumber(body.tax, 0) : subtotal !== void 0 && discount !== void 0 ? Math.max(0, (subtotal - discount) * (taxPercent / 100)) : void 0;
      const total = toNumber(body.total, void 0);
      const incomingStatus = body.status || body.paymentStatus;
      let priorStatus = void 0;
      if (isStockDecrementStatus(incomingStatus)) {
        try {
          if (resolvedClinicId === CLINIC_001) {
            const priorResult = await database.execute(import_drizzle_orm3.sql`
              select status from bills where id = ${id}
            `);
            const priorRows = priorResult.rows ?? priorResult;
            priorStatus = Array.isArray(priorRows) ? priorRows[0]?.status : priorRows?.status;
          } else {
            const priorRows = await database.select({ status: bills.status }).from(bills).where((0, import_drizzle_orm3.eq)(bills.id, id));
            priorStatus = Array.isArray(priorRows) ? priorRows[0]?.status : priorRows?.status;
          }
        } catch (error) {
          console.error("Failed to load existing bill status:", error);
        }
      }
      const shouldDecrement = isStockDecrementStatus(incomingStatus) && !isStockDecrementStatus(priorStatus);
      if (resolvedClinicId === CLINIC_001) {
        const staffId = body.staffId || body.responsibleStaffId || body.responsible || body.staff;
        const items = body.items === void 0 ? null : Array.isArray(body.items) ? body.items : [];
        const itemsSql = toJsonbSql(items);
        const result = await database.execute(import_drizzle_orm3.sql`
          update bills set
            clinic_id = coalesce(${toNullable(resolvedClinicId)}, clinic_id),
            patient_id = coalesce(${toNullable(resolvedPatientId)}, patient_id),
            staff_id = coalesce(${toNullable(staffId)}, staff_id),
            subtotal = coalesce(${toNullable(subtotal)}, subtotal),
            discount = coalesce(${toNullable(discount)}, discount),
            tax = coalesce(${toNullable(tax)}, tax),
            total = coalesce(${toNullable(total)}, total),
            billable = coalesce(${toNullable(body.billable)}, billable),
            status = coalesce(${toNullable(body.status || body.paymentStatus)}, status),
            paid_amount = coalesce(${toNullable(body.paidAmount)}, paid_amount),
            balance_amount = coalesce(${toNullable(body.balanceAmount)}, balance_amount),
            ref = coalesce(${toNullable(body.ref)}, ref),
            date = coalesce(${toNullable(body.date)}, date),
            time = coalesce(${toNullable(body.time)}, time),
            notes = coalesce(${toNullable(body.notes)}, notes),
            payment_mode = coalesce(${toNullable(body.paymentMode)}, payment_mode),
            items = coalesce(${itemsSql}, items),
            discount_percent = coalesce(${toNullable(body.discountPercent)}, discount_percent),
            tax_percent = coalesce(${toNullable(body.taxPercent)}, tax_percent)
          where id = ${id}
          returning *
        `);
        const rows = result.rows ?? result;
        const bill2 = Array.isArray(rows) ? rows[0] : rows;
        if (bill2) {
          bill2.items = normalizeItems(bill2.items);
        }
        try {
          await syncBillToCalendar(database, resolvedClinicId, bill2);
        } catch (error) {
          console.error("Failed to sync bill to calendar:", error);
        }
        if (shouldDecrement) {
          const itemsForStock = items !== null ? items : bill2?.items;
          try {
            await decrementInventoryForBillItems(database, resolvedClinicId, itemsForStock);
          } catch (error) {
            console.error("Failed to decrement inventory for paid bill:", error);
          }
        }
        res.json(bill2);
        return;
      }
      const updates = {
        clinicId: resolvedClinicId,
        patientId: resolvedPatientId,
        staffId: body.staffId || body.responsibleStaffId || body.responsible || body.staff,
        subtotal,
        discount,
        discountPercent,
        tax,
        taxPercent: body.taxPercent !== void 0 ? taxPercent : void 0,
        total,
        billable: body.billable,
        pdfUrl: body.pdfUrl,
        status: body.status || body.paymentStatus,
        paidAmount: body.paidAmount,
        balanceAmount: body.balanceAmount,
        ref: body.ref,
        date: body.date,
        time: body.time,
        notes: body.notes,
        paymentMode: body.paymentMode
      };
      Object.keys(updates).forEach((key) => updates[key] === void 0 && delete updates[key]);
      const updated = await database.update(bills).set(updates).where((0, import_drizzle_orm3.eq)(bills.id, id)).returning();
      const bill = Array.isArray(updated) ? updated[0] : updated[0];
      if (!bill) {
        return res.status(404).json({ error: "Bill not found" });
      }
      let itemsForResponse;
      if (body.items !== void 0 && bill?.id) {
        const normalizedItems = normalizeItems(body.items);
        await database.delete(billItems).where((0, import_drizzle_orm3.eq)(billItems.billId, bill.id));
        const billItemRows = buildBillItemRows(bill.id, normalizedItems);
        if (billItemRows.length) {
          await database.insert(billItems).values(billItemRows);
        }
        itemsForResponse = normalizedItems;
      } else if (bill?.id) {
        const rows = await database.select().from(billItems).where((0, import_drizzle_orm3.eq)(billItems.billId, bill.id));
        itemsForResponse = mapBillItemsRows(rows);
      }
      if (bill && itemsForResponse) {
        bill.items = itemsForResponse;
      }
      try {
        await syncBillToCalendar(database, resolvedClinicId, bill);
      } catch (error) {
        console.error("Failed to sync bill to calendar:", error);
      }
      if (shouldDecrement) {
        try {
          await decrementInventoryForBillItems(database, resolvedClinicId, body.items);
        } catch (error) {
          console.error("Failed to decrement inventory for paid bill:", error);
        }
      }
      res.json(bill);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    } finally {
      const clinicId = String(req.body?.clinicId || req.clinicId || "");
      const existingTenantDb = req.tenantDb;
      if (clinicId && !existingTenantDb) {
        releaseTenantDb(clinicId);
      }
    }
  });
  app2.post("/api/bills/:id/archive", async (req, res) => {
    try {
      const { id } = req.params;
      const clinicId = req.query.clinicId || req.clinicId || req.body?.clinicId;
      const existingTenantDb = req.tenantDb;
      let database = existingTenantDb || db;
      if (!database && clinicId) {
        database = await getTenantDb(clinicId);
      }
      const [bill] = await database.select().from(bills).where((0, import_drizzle_orm3.eq)(bills.id, id));
      if (!bill) return res.status(404).json({ error: "Bill not found" });
      await database.insert(archivedBills).values({ ...bill, archivedAt: /* @__PURE__ */ new Date() });
      await database.delete(bills).where((0, import_drizzle_orm3.eq)(bills.id, id));
      if (clinicId) {
        try {
          await deleteBillFromCalendar(database, clinicId, id);
        } catch (error) {
          console.error("Failed to delete bill from calendar:", error);
        }
      }
      res.json({ success: true });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    }
  });
  app2.delete("/api/bills/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const clinicId = req.query.clinicId || req.clinicId || req.body?.clinicId;
      const existingTenantDb = req.tenantDb;
      let database = existingTenantDb;
      if (!database && clinicId) {
        database = await getTenantDb(clinicId);
      }
      const [bill] = await database.select().from(bills).where((0, import_drizzle_orm3.eq)(bills.id, id));
      if (!bill) return res.status(404).json({ error: "Bill not found" });
      await database.insert(archivedBills).values({ ...bill, archivedAt: /* @__PURE__ */ new Date() });
      await database.delete(bills).where((0, import_drizzle_orm3.eq)(bills.id, id));
      if (clinicId) {
        try {
          await deleteBillFromCalendar(database, clinicId, id);
        } catch (error) {
          console.error("Failed to delete bill from calendar:", error);
        }
      }
      res.json({ success: true });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    }
  });
  app2.get("/api/archived-bills/:clinicId", async (req, res) => {
    const clinicId = String(req.params.clinicId);
    const existingTenantDb = req.tenantDb;
    let database = existingTenantDb;
    try {
      if (!database) {
        database = await getTenantDb(clinicId);
      }
      const list = await database.select().from(archivedBills).where((0, import_drizzle_orm3.eq)(archivedBills.clinicId, clinicId));
      res.json(list);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    } finally {
      if (!existingTenantDb && database) {
        releaseTenantDb(clinicId);
      }
    }
  });
  app2.post("/api/archived-bills/:id/restore", async (req, res) => {
    try {
      const { id } = req.params;
      const clinicId = req.query.clinicId || req.clinicId || req.body?.clinicId;
      const existingTenantDb = req.tenantDb;
      let database = existingTenantDb;
      if (!database && clinicId) {
        database = await getTenantDb(clinicId);
      }
      const [archived] = await database.select().from(archivedBills).where((0, import_drizzle_orm3.eq)(archivedBills.id, id));
      if (!archived) return res.status(404).json({ error: "Archived bill not found" });
      await database.insert(bills).values({ ...archived });
      await database.delete(archivedBills).where((0, import_drizzle_orm3.eq)(archivedBills.id, id));
      res.json({ success: true });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    }
  });
  app2.get("/api/vaccinations/:clinicId", async (req, res) => {
    const clinicId = String(req.params.clinicId);
    const existingTenantDb = req.tenantDb;
    let database = existingTenantDb;
    try {
      if (!database) {
        database = await getTenantDb(clinicId);
      }
      const list = await database.select().from(vaccinations).where((0, import_drizzle_orm3.eq)(vaccinations.clinicId, clinicId));
      res.json(list);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    } finally {
      if (!existingTenantDb && database) {
        releaseTenantDb(clinicId);
      }
    }
  });
  app2.post("/api/vaccinations", async (req, res) => {
    try {
      const body = req.body || {};
      const resolvedClinicId = body.clinicId || req.clinicId;
      if (!resolvedClinicId) {
        return res.status(400).json({ error: "Missing clinicId" });
      }
      const existingTenantDb = req.tenantDb;
      let database = existingTenantDb || db;
      if (!existingTenantDb) {
        database = await getTenantDb(resolvedClinicId);
      }
      const resolvedPatientId = body.patientId || body.petId || body.patient?.id || body.pet?.id || body.patient_id || body.pet_id || "unknown";
      const firstItem = Array.isArray(body.items) ? body.items[0] : void 0;
      const vaccineName = body.vaccineName || body.vaccine?.name || firstItem?.vaccineName || firstItem?.name || "Vaccine";
      const toNumber = (value, fallback = 0) => {
        const num = Number(value);
        return Number.isFinite(num) ? num : fallback;
      };
      const normalizedVaccination = {
        clinicId: resolvedClinicId,
        patientId: resolvedPatientId,
        staffId: body.staffId || body.adminBy || body.administeredBy || body.staff,
        vaccineId: body.vaccineId || firstItem?.vaccineId || firstItem?.id,
        vaccineName,
        category: body.category,
        adminDate: body.adminDate || body.administeredDate || body.date,
        batch: body.batch || body.batchNumber,
        expiryDate: body.expiryDate,
        injectionSite: body.injectionSite,
        notes: body.notes,
        nextDueDate: body.nextDueDate,
        reminderEnabled: body.reminderEnabled,
        reminderInterval: body.reminderInterval || body.interval,
        customInterval: body.customInterval || body.custom_interval,
        billable: body.billable,
        cost: toNumber(body.cost, toNumber(firstItem?.cost, 0)),
        adminFee: toNumber(body.adminFee, 0),
        total: toNumber(body.total, 0),
        quantity: toNumber(body.quantity, 0),
        billRef: body.billRef || body.bill_ref,
        status: body.status || body.paymentStatus,
        items: Array.isArray(body.items) ? body.items : void 0
      };
      const inserted = await database.insert(vaccinations).values(normalizedVaccination).returning();
      const vax = Array.isArray(inserted) ? inserted[0] : inserted[0];
      try {
        await syncVaccinationToCalendar(database, resolvedClinicId, vax);
      } catch (error) {
        console.error("Failed to sync vaccination to calendar:", error);
      }
      res.json(vax);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    } finally {
      const clinicId = String(req.body?.clinicId || req.clinicId || "");
      const existingTenantDb = req.tenantDb;
      if (clinicId && !existingTenantDb) {
        releaseTenantDb(clinicId);
      }
    }
  });
  app2.put("/api/vaccinations/:id", async (req, res) => {
    try {
      const id = String(req.params.id);
      const body = req.body || {};
      const resolvedClinicId = body.clinicId || req.clinicId;
      if (!resolvedClinicId) {
        return res.status(400).json({ error: "Missing clinicId" });
      }
      const existingTenantDb = req.tenantDb;
      let database = existingTenantDb || db;
      if (!existingTenantDb) {
        database = await getTenantDb(resolvedClinicId);
      }
      const resolvedPatientId = body.patientId || body.petId || body.patient?.id || body.pet?.id || body.patient_id || body.pet_id;
      const firstItem = Array.isArray(body.items) ? body.items[0] : void 0;
      const vaccineName = body.vaccineName || body.vaccine?.name || firstItem?.vaccineName || firstItem?.name;
      const toNumber = (value, fallback = 0) => {
        const num = Number(value);
        return Number.isFinite(num) ? num : fallback;
      };
      const updates = {
        clinicId: resolvedClinicId,
        patientId: resolvedPatientId,
        staffId: body.staffId || body.adminBy || body.administeredBy || body.staff,
        vaccineId: body.vaccineId || firstItem?.vaccineId || firstItem?.id,
        vaccineName,
        category: body.category,
        adminDate: body.adminDate || body.administeredDate || body.date,
        batch: body.batch || body.batchNumber,
        expiryDate: body.expiryDate,
        injectionSite: body.injectionSite,
        notes: body.notes,
        nextDueDate: body.nextDueDate,
        reminderEnabled: body.reminderEnabled,
        reminderInterval: body.reminderInterval || body.interval,
        customInterval: body.customInterval || body.custom_interval,
        billable: body.billable,
        cost: body.cost !== void 0 ? toNumber(body.cost, 0) : void 0,
        adminFee: body.adminFee !== void 0 ? toNumber(body.adminFee, 0) : void 0,
        total: body.total !== void 0 ? toNumber(body.total, 0) : void 0,
        quantity: body.quantity !== void 0 ? toNumber(body.quantity, 0) : void 0,
        billRef: body.billRef || body.bill_ref,
        status: body.status,
        items: Array.isArray(body.items) ? body.items : void 0
      };
      Object.keys(updates).forEach((key) => updates[key] === void 0 && delete updates[key]);
      const updated = await database.update(vaccinations).set(updates).where((0, import_drizzle_orm3.eq)(vaccinations.id, id)).returning();
      const vax = Array.isArray(updated) ? updated[0] : updated[0];
      try {
        await syncVaccinationToCalendar(database, resolvedClinicId, vax);
      } catch (error) {
        console.error("Failed to sync vaccination to calendar:", error);
      }
      res.json(vax);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    } finally {
      const clinicId = String(req.body?.clinicId || req.clinicId || "");
      const existingTenantDb = req.tenantDb;
      if (clinicId && !existingTenantDb) {
        releaseTenantDb(clinicId);
      }
    }
  });
  app2.delete("/api/vaccinations/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const clinicId = req.query.clinicId || req.clinicId || req.body?.clinicId;
      if (!clinicId) {
        return res.status(400).json({ error: "Missing clinicId" });
      }
      const existingTenantDb = req.tenantDb;
      let database = existingTenantDb || db;
      if (!existingTenantDb) {
        database = await getTenantDb(clinicId);
      }
      await database.delete(vaccinations).where((0, import_drizzle_orm3.eq)(vaccinations.id, id));
      if (clinicId) {
        try {
          await deleteVaccinationFromCalendar(database, clinicId, id);
        } catch (error) {
          console.error("Failed to delete vaccination from calendar:", error);
        }
      }
      res.json({ success: true });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    } finally {
      const clinicId = String(req.query?.clinicId || req.clinicId || req.body?.clinicId || "");
      const existingTenantDb = req.tenantDb;
      if (clinicId && !existingTenantDb) {
        releaseTenantDb(clinicId);
      }
    }
  });
  app2.get("/api/dewormings/:clinicId", async (req, res) => {
    const { clinicId } = req.params;
    const existingTenantDb = req.tenantDb;
    let database = existingTenantDb;
    try {
      if (!database) {
        database = await getTenantDb(clinicId);
      }
      const list = await database.select().from(dewormings).where((0, import_drizzle_orm3.eq)(dewormings.clinicId, clinicId));
      res.json(list);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    } finally {
      if (!existingTenantDb && database) {
        releaseTenantDb(clinicId);
      }
    }
  });
  app2.post("/api/dewormings", async (req, res) => {
    try {
      const body = req.body || {};
      const resolvedClinicId = body.clinicId || req.clinicId;
      if (!resolvedClinicId) {
        return res.status(400).json({ error: "Missing clinicId" });
      }
      const existingTenantDb = req.tenantDb;
      let database = existingTenantDb || db;
      if (!existingTenantDb) {
        database = await getTenantDb(resolvedClinicId);
      }
      const resolvedPatientId = body.patientId || body.petId || body.patient?.id || body.pet?.id || body.patient_id || body.pet_id;
      const firstItem = Array.isArray(body.items) ? body.items[0] : void 0;
      const dewormingName = body.dewormingName || body.deworming?.name || body.productName || firstItem?.productName || firstItem?.dewormingName || "Deworming";
      const productName = body.productName || body.dewormingName || body.deworming?.name || firstItem?.productName || firstItem?.dewormingName || dewormingName;
      const toNumber = (value, fallback = 0) => {
        const num = Number(value);
        return Number.isFinite(num) ? num : fallback;
      };
      const totalCost = Array.isArray(body.items) ? body.items.reduce((sum, item) => {
        const qty = Math.max(1, Number(item?.quantity || 1));
        return sum + toNumber(item?.cost, 0) * qty;
      }, 0) : void 0;
      const normalizedDeworming = {
        clinicId: resolvedClinicId,
        patientId: resolvedPatientId,
        staffId: body.staffId || body.adminBy || body.administeredBy || body.staff,
        dewormingId: body.dewormingId || body.productId || firstItem?.productId || firstItem?.id,
        productName,
        dewormingName,
        type: body.type,
        adminDate: body.adminDate || body.administeredDate || body.date,
        batch: body.batch || body.batchNumber,
        expiryDate: body.expiryDate,
        notes: body.notes,
        nextDueDate: body.nextDueDate,
        reminderEnabled: body.reminderEnabled,
        reminderInterval: body.reminderInterval || body.interval,
        billable: body.billable,
        cost: toNumber(body.cost, toNumber(totalCost, toNumber(firstItem?.cost, 0))),
        adminFee: toNumber(body.adminFee, 0),
        items: Array.isArray(body.items) ? body.items : void 0
      };
      const inserted = await database.insert(dewormings).values(normalizedDeworming).returning();
      const deworming = Array.isArray(inserted) ? inserted[0] : inserted[0];
      try {
        await syncDewormingToCalendar(database, resolvedClinicId, deworming);
      } catch (error) {
        console.error("Failed to sync deworming to calendar:", error);
      }
      res.json(deworming);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    } finally {
      const clinicId = String(req.body?.clinicId || req.clinicId || "");
      const existingTenantDb = req.tenantDb;
      if (clinicId && !existingTenantDb) {
        releaseTenantDb(clinicId);
      }
    }
  });
  app2.put("/api/dewormings/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const body = req.body || {};
      const resolvedClinicId = body.clinicId || req.clinicId;
      if (!resolvedClinicId) {
        return res.status(400).json({ error: "Missing clinicId" });
      }
      const existingTenantDb = req.tenantDb;
      let database = existingTenantDb || db;
      if (!existingTenantDb) {
        database = await getTenantDb(resolvedClinicId);
      }
      const resolvedPatientId = body.patientId || body.petId || body.patient?.id || body.pet?.id || body.patient_id || body.pet_id;
      const firstItem = Array.isArray(body.items) ? body.items[0] : void 0;
      const dewormingName = body.dewormingName || body.deworming?.name || body.productName || firstItem?.productName || firstItem?.dewormingName;
      const productName = body.productName || body.dewormingName || body.deworming?.name || firstItem?.productName || firstItem?.dewormingName || dewormingName;
      const toNumber = (value, fallback = 0) => {
        const num = Number(value);
        return Number.isFinite(num) ? num : fallback;
      };
      const totalCost = Array.isArray(body.items) ? body.items.reduce((sum, item) => {
        const qty = Math.max(1, Number(item?.quantity || 1));
        return sum + toNumber(item?.cost, 0) * qty;
      }, 0) : void 0;
      const updates = {
        clinicId: resolvedClinicId,
        patientId: resolvedPatientId,
        staffId: body.staffId || body.adminBy || body.administeredBy || body.staff,
        dewormingId: body.dewormingId || body.productId || firstItem?.productId || firstItem?.id,
        productName,
        dewormingName,
        type: body.type,
        adminDate: body.adminDate || body.administeredDate || body.date,
        batch: body.batch || body.batchNumber,
        expiryDate: body.expiryDate,
        notes: body.notes,
        nextDueDate: body.nextDueDate,
        reminderEnabled: body.reminderEnabled,
        reminderInterval: body.reminderInterval || body.interval,
        billable: body.billable,
        cost: body.cost !== void 0 ? toNumber(body.cost, 0) : totalCost !== void 0 ? toNumber(totalCost, 0) : void 0,
        adminFee: body.adminFee !== void 0 ? toNumber(body.adminFee, 0) : void 0,
        items: Array.isArray(body.items) ? body.items : void 0
      };
      Object.keys(updates).forEach((key) => updates[key] === void 0 && delete updates[key]);
      const updated = await database.update(dewormings).set(updates).where((0, import_drizzle_orm3.eq)(dewormings.id, id)).returning();
      const deworming = Array.isArray(updated) ? updated[0] : updated[0];
      try {
        await syncDewormingToCalendar(database, resolvedClinicId, deworming);
      } catch (error) {
        console.error("Failed to sync deworming to calendar:", error);
      }
      res.json(deworming);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    } finally {
      const clinicId = String(req.body?.clinicId || req.clinicId || "");
      const existingTenantDb = req.tenantDb;
      if (clinicId && !existingTenantDb) {
        releaseTenantDb(clinicId);
      }
    }
  });
  app2.delete("/api/dewormings/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const clinicId = req.query.clinicId || req.clinicId || req.body?.clinicId;
      if (!clinicId) {
        return res.status(400).json({ error: "Missing clinicId" });
      }
      const existingTenantDb = req.tenantDb;
      let database = existingTenantDb || db;
      if (!existingTenantDb) {
        database = await getTenantDb(clinicId);
      }
      await database.delete(dewormings).where((0, import_drizzle_orm3.eq)(dewormings.id, id));
      if (clinicId) {
        try {
          await deleteDewormingFromCalendar(database, clinicId, id);
        } catch (error) {
          console.error("Failed to delete deworming from calendar:", error);
        }
      }
      res.json({ success: true });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    } finally {
      const clinicId = String(req.query?.clinicId || req.clinicId || req.body?.clinicId || "");
      const existingTenantDb = req.tenantDb;
      if (clinicId && !existingTenantDb) {
        releaseTenantDb(clinicId);
      }
    }
  });
  app2.get("/api/diagnoses/:clinicId", async (req, res) => {
    const clinicId = String(req.params.clinicId);
    const existingTenantDb = req.tenantDb;
    let database = existingTenantDb;
    try {
      if (!database) {
        database = await getTenantDb(clinicId);
      }
      const list = await database.select().from(diagnoses).where((0, import_drizzle_orm3.eq)(diagnoses.clinicId, clinicId));
      const normalized = list.map((d) => {
        const date = d.date || (d.diagnosedAt ? new Date(d.diagnosedAt).toISOString().split("T")[0] : void 0);
        const time = d.time || (d.diagnosedAt ? new Date(d.diagnosedAt).toISOString().split("T")[1]?.slice(0, 5) : void 0);
        return {
          ...d,
          diagnosis: d.diagnosis || d.diagnosisName,
          date,
          time
        };
      });
      res.json(normalized);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    } finally {
      if (!existingTenantDb && database) {
        releaseTenantDb(clinicId);
      }
    }
  });
  app2.post("/api/diagnoses", async (req, res) => {
    try {
      const database = req.tenantDb ? req.tenantDb : db;
      const body = req.body || {};
      const clinicId = body.clinicId || req.clinicId;
      const patientId = body.patientId || body.petId;
      const diagnosisName = body.diagnosisName || body.diagnosis;
      const diagnosisText = body.diagnosis || body.diagnosisName;
      const dateText = body.date || body.diagnosisDate;
      const timeText = body.time || body.diagnosisTime;
      let diagnosedAt = body.diagnosedAt ? new Date(body.diagnosedAt) : void 0;
      if (!diagnosedAt && dateText) {
        const timePart = timeText ? `${timeText}:00` : "00:00:00";
        diagnosedAt = /* @__PURE__ */ new Date(`${dateText}T${timePart}`);
      }
      if (!clinicId || !patientId || !diagnosisName) {
        return res.status(400).json({ error: "Missing clinicId, patientId, or diagnosisName" });
      }
      const inserted = await database.insert(diagnoses).values({
        clinicId,
        patientId,
        diagnosisName,
        diagnosis: diagnosisText || null,
        date: dateText || null,
        time: timeText || null,
        issueType: body.issueType || null,
        diagnosedBy: body.diagnosedBy || null,
        visitType: body.visitType || null,
        reasonForVisit: body.reasonForVisit || null,
        subjective: body.subjective || null,
        objective: body.objective || null,
        differentials: body.differentials || null,
        diagnosticCertainty: body.diagnosticCertainty || null,
        attachments: body.attachments || null,
        notes: body.notes || null,
        diagnosedAt
      }).returning();
      const diagnosis = Array.isArray(inserted) ? inserted[0] : inserted[0];
      res.json(diagnosis);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    }
  });
  app2.put("/api/diagnoses/:id", async (req, res) => {
    try {
      const id = String(req.params.id);
      const database = req.tenantDb ? req.tenantDb : db;
      const body = req.body || {};
      const dateText = body.date || body.diagnosisDate;
      const timeText = body.time || body.diagnosisTime;
      let diagnosedAt = body.diagnosedAt ? new Date(body.diagnosedAt) : void 0;
      if (!diagnosedAt && dateText) {
        const timePart = timeText ? `${timeText}:00` : "00:00:00";
        diagnosedAt = /* @__PURE__ */ new Date(`${dateText}T${timePart}`);
      }
      const updates = {
        clinicId: body.clinicId,
        patientId: body.patientId || body.petId,
        diagnosis: body.diagnosis || body.diagnosisName,
        diagnosisName: body.diagnosisName || body.diagnosis,
        date: dateText,
        time: timeText,
        issueType: body.issueType,
        diagnosedBy: body.diagnosedBy,
        visitType: body.visitType,
        reasonForVisit: body.reasonForVisit,
        subjective: body.subjective,
        objective: body.objective,
        differentials: body.differentials,
        diagnosticCertainty: body.diagnosticCertainty,
        attachments: body.attachments,
        notes: body.notes,
        diagnosedAt
      };
      Object.keys(updates).forEach((key) => updates[key] === void 0 && delete updates[key]);
      const updated = await database.update(diagnoses).set(updates).where((0, import_drizzle_orm3.eq)(diagnoses.id, id)).returning();
      const diagnosis = Array.isArray(updated) ? updated[0] : updated[0];
      res.json(diagnosis);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    }
  });
  app2.delete("/api/diagnoses/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const database = req.tenantDb ? req.tenantDb : db;
      await database.delete(diagnoses).where((0, import_drizzle_orm3.eq)(diagnoses.id, id));
      res.json({ success: true });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    }
  });
  app2.get("/api/procedures/:clinicId", async (req, res) => {
    const clinicId = String(req.params.clinicId);
    const existingTenantDb = req.tenantDb;
    let database = existingTenantDb;
    try {
      if (!database) {
        database = await getTenantDb(clinicId);
      }
      const list = await database.select().from(procedures).where((0, import_drizzle_orm3.eq)(procedures.clinicId, clinicId));
      res.json(list);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    } finally {
      if (!existingTenantDb && database) {
        releaseTenantDb(clinicId);
      }
    }
  });
  app2.post("/api/procedures", async (req, res) => {
    try {
      const body = req.body || {};
      const clinicId = body.clinicId || req.clinicId;
      const patientId = body.patientId || body.petId;
      const procedureName = body.procedureName || body.name || body.procedure || "";
      const notes = body.notes || body.description || null;
      const scheduledAt = body.scheduledAt || body.date || null;
      const status = body.status || "scheduled";
      const procedureItems = body.procedureItems || body.selectedProcedures || null;
      const usedInventoryIds = body.usedInventoryIds || null;
      const durationMinutes = body.durationMinutes ?? null;
      const outcome = body.outcome ?? null;
      const performedBy = body.performedBy || null;
      const category = body.category || null;
      const description = body.description || null;
      const followUpNotes = body.followUpNotes || null;
      const clinicalNotes = body.clinicalNotes || null;
      if (!clinicId || !patientId || !procedureName) {
        return res.status(400).json({ error: "Missing clinicId, patientId, or procedureName" });
      }
      const database = req.tenantDb ? req.tenantDb : await getTenantDb(clinicId);
      const inserted = await database.insert(procedures).values({
        clinicId,
        patientId,
        procedureName,
        performedBy,
        category,
        description,
        followUpNotes,
        clinicalNotes,
        procedureItems,
        usedInventoryIds,
        durationMinutes,
        outcome,
        notes,
        scheduledAt: scheduledAt ? new Date(scheduledAt) : null,
        status
      }).returning();
      const procedure = Array.isArray(inserted) ? inserted[0] : inserted[0];
      res.json(procedure);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    } finally {
      const clinicId = String(req.body?.clinicId || req.clinicId || "");
      const existingTenantDb = req.tenantDb;
      if (clinicId && !existingTenantDb) {
        releaseTenantDb(clinicId);
      }
    }
  });
  app2.put("/api/procedures/:id", async (req, res) => {
    try {
      const id = String(req.params.id);
      const body = req.body || {};
      const clinicId = body.clinicId || req.clinicId;
      if (!clinicId) {
        return res.status(400).json({ error: "Missing clinicId" });
      }
      const existingTenantDb = req.tenantDb;
      let database = existingTenantDb;
      if (!database) {
        database = await getTenantDb(clinicId);
      }
      const procedureName = body.procedureName || body.name || body.procedure || null;
      const scheduledAt = body.scheduledAt || body.date || null;
      const updates = {
        clinicId,
        procedureName,
        performedBy: body.performedBy ?? null,
        category: body.category ?? null,
        description: body.description ?? null,
        followUpNotes: body.followUpNotes ?? null,
        clinicalNotes: body.clinicalNotes ?? null,
        procedureItems: body.procedureItems || body.selectedProcedures || null,
        usedInventoryIds: body.usedInventoryIds ?? null,
        durationMinutes: body.durationMinutes ?? null,
        outcome: body.outcome ?? null,
        notes: body.notes || body.description || null,
        scheduledAt: scheduledAt ? new Date(scheduledAt) : null,
        status: body.status ?? null
      };
      if (body.patientId || body.petId) {
        updates.patientId = body.patientId || body.petId;
      }
      const updated = await database.update(procedures).set(updates).where((0, import_drizzle_orm3.and)((0, import_drizzle_orm3.eq)(procedures.id, id), (0, import_drizzle_orm3.eq)(procedures.clinicId, clinicId))).returning();
      const procedure = Array.isArray(updated) ? updated[0] : updated[0];
      res.json(procedure);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    } finally {
      const clinicId = String(req.body?.clinicId || req.clinicId || "");
      const existingTenantDb = req.tenantDb;
      if (clinicId && !existingTenantDb) {
        releaseTenantDb(clinicId);
      }
    }
  });
  app2.delete("/api/procedures/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const clinicId = String(req.query.clinicId || req.clinicId || "");
      if (!clinicId) {
        return res.status(400).json({ error: "Missing clinicId" });
      }
      const existingTenantDb = req.tenantDb;
      let database = existingTenantDb;
      if (!database) {
        database = await getTenantDb(clinicId);
      }
      await database.delete(procedures).where((0, import_drizzle_orm3.and)((0, import_drizzle_orm3.eq)(procedures.id, id), (0, import_drizzle_orm3.eq)(procedures.clinicId, clinicId)));
      res.json({ success: true });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    } finally {
      const clinicId = String(req.query.clinicId || req.clinicId || "");
      const existingTenantDb = req.tenantDb;
      if (clinicId && !existingTenantDb) {
        releaseTenantDb(clinicId);
      }
    }
  });
  app2.get("/api/reminders/:clinicId", async (req, res) => {
    const clinicId = String(req.params.clinicId);
    const existingTenantDb = req.tenantDb;
    let database = existingTenantDb;
    try {
      if (!database) {
        database = await getTenantDb(clinicId);
      }
      const list = await database.select().from(reminders).where((0, import_drizzle_orm3.eq)(reminders.clinicId, clinicId));
      res.json(list);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    } finally {
      if (!existingTenantDb && database) {
        releaseTenantDb(clinicId);
      }
    }
  });
  app2.post("/api/reminders", async (req, res) => {
    const existingTenantDb = req.tenantDb;
    let database = existingTenantDb || db;
    try {
      const clinicId = req.body?.clinicId || req.clinicId;
      if (!existingTenantDb && clinicId) {
        database = await getTenantDb(clinicId);
      }
      const body = req.body || {};
      const normalized = {
        ...body,
        reminderDate: body.reminderDate ? new Date(body.reminderDate) : body.reminderDate
      };
      const inserted = await database.insert(reminders).values(normalized).returning();
      const reminder = Array.isArray(inserted) ? inserted[0] : inserted[0];
      if (clinicId) {
        try {
          await syncReminderToCalendar(database, clinicId, reminder);
        } catch (error) {
          console.error("Failed to sync reminder to calendar:", error);
        }
      }
      res.json(reminder);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    } finally {
      if (!existingTenantDb && database && database !== db && req.body?.clinicId) {
        releaseTenantDb(req.body.clinicId);
      }
    }
  });
  app2.put("/api/reminders/:id", async (req, res) => {
    const existingTenantDb = req.tenantDb;
    let database = existingTenantDb || db;
    try {
      const id = String(req.params.id);
      const clinicId = req.body?.clinicId || req.clinicId;
      if (!existingTenantDb && clinicId) {
        database = await getTenantDb(clinicId);
      }
      const body = req.body || {};
      const normalized = {
        ...body,
        reminderDate: body.reminderDate ? new Date(body.reminderDate) : body.reminderDate
      };
      const updated = await database.update(reminders).set(normalized).where((0, import_drizzle_orm3.eq)(reminders.id, id)).returning();
      const reminder = Array.isArray(updated) ? updated[0] : updated[0];
      if (clinicId) {
        try {
          await syncReminderToCalendar(database, clinicId, reminder);
        } catch (error) {
          console.error("Failed to sync reminder to calendar:", error);
        }
      }
      res.json(reminder);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    } finally {
      if (!existingTenantDb && database && database !== db && req.body?.clinicId) {
        releaseTenantDb(req.body.clinicId);
      }
    }
  });
  app2.delete("/api/reminders/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const clinicId = req.query.clinicId || req.clinicId || req.body?.clinicId;
      const existingTenantDb = req.tenantDb;
      let database = existingTenantDb || db;
      if (!existingTenantDb && clinicId) {
        database = await getTenantDb(clinicId);
      }
      const [reminder] = await database.select().from(reminders).where((0, import_drizzle_orm3.eq)(reminders.id, id));
      if (!reminder) return res.status(404).json({ error: "Reminder not found" });
      await database.insert(archivedReminders).values({ ...reminder, archivedAt: /* @__PURE__ */ new Date() });
      await database.delete(reminders).where((0, import_drizzle_orm3.eq)(reminders.id, id));
      if (clinicId) {
        try {
          await deleteReminderFromCalendar(database, clinicId, id);
        } catch (error) {
          console.error("Failed to delete reminder from calendar:", error);
        }
      }
      res.json({ success: true });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    }
  });
  app2.get("/api/archived-reminders/:clinicId", async (req, res) => {
    const clinicId = String(req.params.clinicId);
    const existingTenantDb = req.tenantDb;
    let database = existingTenantDb || db;
    try {
      if (!database) {
        database = await getTenantDb(clinicId);
      }
      const list = await database.select().from(archivedReminders).where((0, import_drizzle_orm3.eq)(archivedReminders.clinicId, clinicId));
      res.json(list);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    } finally {
      if (!existingTenantDb && database) {
        releaseTenantDb(clinicId);
      }
    }
  });
  app2.post("/api/archived-reminders/:id/restore", async (req, res) => {
    try {
      const { id } = req.params;
      const clinicId = req.query.clinicId || req.clinicId || req.body?.clinicId;
      const existingTenantDb = req.tenantDb;
      let database = existingTenantDb || db;
      if (!existingTenantDb && clinicId) {
        database = await getTenantDb(clinicId);
      }
      const [archived] = await database.select().from(archivedReminders).where((0, import_drizzle_orm3.eq)(archivedReminders.id, id));
      if (!archived) return res.status(404).json({ error: "Archived reminder not found" });
      await database.insert(reminders).values({ ...archived });
      await database.delete(archivedReminders).where((0, import_drizzle_orm3.eq)(archivedReminders.id, id));
      res.json({ success: true });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    }
  });
  app2.get("/api/estimates/:clinicId", async (req, res) => {
    const clinicId = String(req.params.clinicId);
    const existingTenantDb = req.tenantDb;
    let database = existingTenantDb;
    try {
      if (!database) {
        database = await getTenantDb(clinicId);
      }
      if (clinicId === CLINIC_001) {
        const result = await database.execute(import_drizzle_orm3.sql`
          select
            id,
            clinic_id as "clinicId",
            patient_id as "patientId",
            total,
            status,
            ref,
            date,
            responsible,
            notes,
            items,
            subtotal,
            discount_amount as "discountAmount",
            discount_percent as "discountPercent",
            tax_percent as "taxPercent",
            tax,
            created_at as "createdAt"
          from estimates
          where clinic_id = ${clinicId}
        `);
        const rows = result.rows ?? result;
        const list2 = Array.isArray(rows) ? rows.map((row) => ({
          ...row,
          items: normalizeItems(row.items)
        })) : [];
        res.json(list2);
        return;
      }
      const list = await database.select().from(estimates).where((0, import_drizzle_orm3.eq)(estimates.clinicId, clinicId));
      res.json(list);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    } finally {
      if (!existingTenantDb && database) {
        releaseTenantDb(clinicId);
      }
    }
  });
  app2.post("/api/estimates", async (req, res) => {
    try {
      const database = req.tenantDb ? req.tenantDb : db;
      const body = req.body || {};
      const resolvedClinicId = body.clinicId || req.clinicId;
      const resolvedPatientId = body.patientId || body.petId || body.patient?.id || body.pet?.id || body.patient_id || body.pet_id || "unknown";
      if (resolvedClinicId === CLINIC_001) {
        const toNumber = (value, fallback = 0) => {
          const num = Number(value);
          return Number.isFinite(num) ? num : fallback;
        };
        const total = toNumber(body.total, 0);
        const subtotal = toNullable(body.subtotal);
        const discountAmount = toNullable(body.discountAmount);
        const discountPercent = toNullable(body.discountPercent);
        const taxPercent = toNullable(body.taxPercent);
        const tax = toNullable(body.tax);
        const items = Array.isArray(body.items) ? body.items : [];
        const itemsSql = toJsonbSql(items);
        const responsible = toNullable(body.responsible || body.staff || body.staffId || body.responsibleStaffId);
        const ref = toNullable(body.ref);
        const date = toNullable(body.date);
        const notes = toNullable(body.notes);
        const status = toNullable(body.status || "draft");
        const providedId = body.id ? String(body.id) : null;
        const result = providedId ? await database.execute(import_drizzle_orm3.sql`
              insert into estimates (
                id,
                clinic_id,
                patient_id,
                total,
                status,
                ref,
                date,
                responsible,
                notes,
                items,
                subtotal,
                discount_amount,
                discount_percent,
                tax_percent,
                tax
              ) values (
                ${providedId},
                ${resolvedClinicId},
                ${resolvedPatientId},
                ${total},
                ${status},
                ${ref},
                ${date},
                ${responsible},
                ${notes},
                ${itemsSql},
                ${subtotal},
                ${discountAmount},
                ${discountPercent},
                ${taxPercent},
                ${tax}
              ) returning *
            `) : await database.execute(import_drizzle_orm3.sql`
              insert into estimates (
                clinic_id,
                patient_id,
                total,
                status,
                ref,
                date,
                responsible,
                notes,
                items,
                subtotal,
                discount_amount,
                discount_percent,
                tax_percent,
                tax
              ) values (
                ${resolvedClinicId},
                ${resolvedPatientId},
                ${total},
                ${status},
                ${ref},
                ${date},
                ${responsible},
                ${notes},
                ${itemsSql},
                ${subtotal},
                ${discountAmount},
                ${discountPercent},
                ${taxPercent},
                ${tax}
              ) returning *
            `);
        const rows = result.rows ?? result;
        const estimate2 = Array.isArray(rows) ? rows[0] : rows;
        if (estimate2) {
          estimate2.items = normalizeItems(estimate2.items);
        }
        res.json(estimate2);
        return;
      }
      const inserted = await database.insert(estimates).values(req.body).returning();
      const estimate = Array.isArray(inserted) ? inserted[0] : inserted[0];
      res.json(estimate);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    }
  });
  app2.put("/api/estimates/:id", async (req, res) => {
    try {
      const id = String(req.params.id);
      const database = req.tenantDb ? req.tenantDb : db;
      const body = req.body || {};
      const resolvedClinicId = body.clinicId || req.clinicId;
      if (resolvedClinicId === CLINIC_001) {
        const items = body.items === void 0 ? null : Array.isArray(body.items) ? body.items : [];
        const itemsSql = toJsonbSql(items);
        const result = await database.execute(import_drizzle_orm3.sql`
          update estimates set
            clinic_id = coalesce(${toNullable(body.clinicId)}, clinic_id),
            patient_id = coalesce(${toNullable(body.patientId || body.petId || body.patient?.id || body.pet?.id)}, patient_id),
            total = coalesce(${toNullable(body.total)}, total),
            status = coalesce(${toNullable(body.status)}, status),
            ref = coalesce(${toNullable(body.ref)}, ref),
            date = coalesce(${toNullable(body.date)}, date),
            responsible = coalesce(${toNullable(body.responsible || body.staff || body.staffId || body.responsibleStaffId)}, responsible),
            notes = coalesce(${toNullable(body.notes)}, notes),
            items = coalesce(${itemsSql}, items),
            subtotal = coalesce(${toNullable(body.subtotal)}, subtotal),
            discount_amount = coalesce(${toNullable(body.discountAmount)}, discount_amount),
            discount_percent = coalesce(${toNullable(body.discountPercent)}, discount_percent),
            tax_percent = coalesce(${toNullable(body.taxPercent)}, tax_percent),
            tax = coalesce(${toNullable(body.tax)}, tax)
          where id = ${id}
          returning *
        `);
        const rows = result.rows ?? result;
        const estimate2 = Array.isArray(rows) ? rows[0] : rows;
        if (estimate2) {
          estimate2.items = normalizeItems(estimate2.items);
        }
        res.json(estimate2);
        return;
      }
      const updated = await database.update(estimates).set(req.body).where((0, import_drizzle_orm3.eq)(estimates.id, id)).returning();
      const estimate = Array.isArray(updated) ? updated[0] : updated[0];
      res.json(estimate);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    }
  });
  app2.delete("/api/estimates/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const database = req.tenantDb ? req.tenantDb : db;
      await database.delete(estimates).where((0, import_drizzle_orm3.eq)(estimates.id, id));
      res.json({ success: true });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    }
  });
  app2.get("/api/walkin-invoices", async (req, res) => {
    try {
      const database = req.tenantDb ? req.tenantDb : db;
      const clinicId = req.query.clinicId;
      let query = database.select().from(walkinInvoices);
      if (clinicId) {
        query = query.where((0, import_drizzle_orm3.eq)(walkinInvoices.clinicId, clinicId));
      }
      const invoices = await query;
      if (invoices.length > 0) {
        const invoiceIds = invoices.map((inv) => inv.id);
        const items = await database.select().from(walkinInvoiceItems).where((0, import_drizzle_orm3.inArray)(walkinInvoiceItems.invoiceId, invoiceIds));
        const invoicesWithItems = invoices.map((inv) => ({
          ...inv,
          items: items.filter((item) => item.invoiceId === inv.id)
        }));
        res.json(invoicesWithItems);
      } else {
        res.json(invoices);
      }
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    }
  });
  app2.get("/api/walkin-invoices/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const database = req.tenantDb ? req.tenantDb : db;
      const invoice = await database.select().from(walkinInvoices).where((0, import_drizzle_orm3.eq)(walkinInvoices.id, id)).limit(1);
      if (Array.isArray(invoice) && invoice.length > 0) {
        const inv = invoice[0];
        const items = await database.select().from(walkinInvoiceItems).where((0, import_drizzle_orm3.eq)(walkinInvoiceItems.invoiceId, id));
        res.json({ ...inv, items });
      } else {
        res.json(Array.isArray(invoice) ? invoice[0] : invoice);
      }
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    }
  });
  app2.post("/api/walkin-invoices", async (req, res) => {
    console.log("============ WALKIN-INVOICES POST ============");
    console.log("[WALKIN] Incoming request body - RAW:", JSON.stringify(req.body, null, 2));
    console.log("[WALKIN] REQUEST PROPERTIES:", {
      hasDiscountPercent: "discountPercent" in req.body,
      discountPercentValue: req.body?.discountPercent,
      discountPercentType: typeof req.body?.discountPercent,
      hasTaxPercent: "taxPercent" in req.body,
      taxPercentValue: req.body?.taxPercent,
      taxPercentType: typeof req.body?.taxPercent
    });
    try {
      const database = req.tenantDb ? req.tenantDb : db;
      const body = req.body || {};
      const subtotal = toFiniteNumber(body.subtotal, 0);
      const discountAmount = toFiniteNumber(body.discountAmount ?? body.discount, 0);
      const discountPercent = toFiniteNumber(body.discountPercent, 0);
      const taxPercent = toFiniteNumber(body.taxPercent, 0);
      const preTax = Math.max(0, subtotal - discountAmount);
      const computedTax = Math.max(0, preTax * (taxPercent / 100));
      const taxAmount = toFiniteNumber(body.tax ?? body.taxAmount, computedTax);
      const totalAmount = toFiniteNumber(body.total, Math.max(0, preTax + taxAmount));
      const paymentStatus = body.paymentStatus || body.status || "issued";
      const paymentMode = body.paymentMode || null;
      const paidAmount = toFiniteNumber(body.paidAmount, 0);
      const balanceAmount = toFiniteNumber(body.balanceAmount, Math.max(0, totalAmount - paidAmount));
      console.log("[WALKIN-INVOICE] \u{1F4B0} PAYMENT FIELDS RECEIVED:", {
        "body.paymentStatus": body.paymentStatus,
        "body.status": body.status,
        "body.paymentMode": body.paymentMode,
        "body.paidAmount": body.paidAmount,
        "body.balanceAmount": body.balanceAmount
      });
      console.log("[WALKIN-INVOICE] \u{1F4BE} PAYMENT VALUES TO SAVE:", {
        "status (to save)": paymentStatus,
        "paymentMode (to save)": paymentMode,
        "paidAmount (to save)": paidAmount,
        "balanceAmount (to save)": balanceAmount
      });
      console.log("[WALKIN-INVOICE] PROCESSED VALUES:", {
        discountAmount,
        discountPercent,
        taxAmount,
        taxPercent,
        subtotal,
        total: totalAmount,
        paymentStatus
      });
      console.log("[WALKIN-INVOICE] ABOUT TO INSERT with values:", {
        discountPercent,
        taxPercent
      });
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
        date: body.date || (/* @__PURE__ */ new Date()).toISOString(),
        time: body.time || null,
        notes: body.notes || null,
        paymentMode,
        // Use extracted variable
        paidAmount,
        balanceAmount,
        registeredPatientId: body.registeredPatientId || null,
        status: paymentStatus
        // Use extracted variable
      }).returning();
      const invoice = Array.isArray(inserted) ? inserted[0] : inserted[0];
      console.log("[WALKIN-INVOICE] \u2705 INVOICE CREATED:", {
        id: invoice.id,
        ref: invoice.ref,
        clientName: invoice.clientName,
        total: invoice.total,
        status: invoice.status,
        paymentMode: invoice.paymentMode,
        paidAmount: invoice.paidAmount,
        balanceAmount: invoice.balanceAmount
      });
      if (Array.isArray(body.items) && body.items.length > 0) {
        await database.insert(walkinInvoiceItems).values(
          body.items.map((item, index) => {
            const quantity = getInventoryQty(item) || 1;
            const unitPrice = toFiniteNumber(item?.unitPrice ?? item?.unit_price ?? item?.price ?? item?.rate, 0);
            const baseTotal = quantity * unitPrice;
            const itemDiscountPercent = toFiniteNumber(item?.discountPercent, 0);
            const itemDiscountAmount = toFiniteNumber(item?.discountAmount, 0);
            const percentDiscount = itemDiscountPercent > 0 ? baseTotal * (itemDiscountPercent / 100) : 0;
            const appliedDiscount = itemDiscountAmount > 0 ? itemDiscountAmount : percentDiscount;
            const lineTotal = toFiniteNumber(item?.lineTotal ?? item?.line_total, Math.max(0, baseTotal - appliedDiscount));
            const inventoryItemId = getInventoryItemId(item) || item?.id || `misc-${invoice.id}-${index}`;
            return {
              invoiceId: invoice.id,
              inventoryItemId,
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
      res.json(invoice);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    }
  });
  app2.put("/api/walkin-invoices/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const database = req.tenantDb ? req.tenantDb : db;
      const body = req.body || {};
      const subtotal = toFiniteNumber(body.subtotal, void 0);
      const discountAmount = toFiniteNumber(body.discountAmount ?? body.discount, void 0);
      const taxPercent = toFiniteNumber(body.taxPercent, void 0);
      const preTax = typeof subtotal === "number" && typeof discountAmount === "number" ? Math.max(0, subtotal - discountAmount) : void 0;
      const computedTax = typeof preTax === "number" && typeof taxPercent === "number" ? Math.max(0, preTax * (taxPercent / 100)) : void 0;
      const taxAmount = toFiniteNumber(body.tax ?? body.taxAmount, computedTax);
      const totalAmount = toFiniteNumber(body.total, void 0);
      const paymentStatus = body.paymentStatus || body.status;
      const updates = {};
      if ("clientName" in body) updates.clientName = body.clientName;
      if ("staffId" in body) updates.staffId = body.staffId;
      if ("clinicId" in body) updates.clinicId = body.clinicId;
      if ("subtotal" in body) updates.subtotal = subtotal;
      if ("discount" in body || "discountAmount" in body) updates.discount = discountAmount;
      if ("discountPercent" in body) updates.discountPercent = toFiniteNumber(body.discountPercent, void 0);
      if ("tax" in body || "taxAmount" in body || "taxPercent" in body) updates.tax = taxAmount;
      if ("taxPercent" in body) updates.taxPercent = toFiniteNumber(body.taxPercent, void 0);
      if ("total" in body) updates.total = totalAmount;
      if ("ref" in body) updates.ref = body.ref;
      if ("date" in body) updates.date = body.date;
      if ("time" in body) updates.time = body.time;
      if ("notes" in body) updates.notes = body.notes;
      if ("paymentMode" in body) updates.paymentMode = body.paymentMode;
      if ("registeredPatientId" in body) updates.registeredPatientId = body.registeredPatientId;
      if ("paidAmount" in body) updates.paidAmount = body.paidAmount;
      if ("balanceAmount" in body) updates.balanceAmount = body.balanceAmount;
      if ("paymentStatus" in body || "status" in body) updates.status = paymentStatus;
      const updated = await database.update(walkinInvoices).set(updates).where((0, import_drizzle_orm3.eq)(walkinInvoices.id, id)).returning();
      const invoice = Array.isArray(updated) ? updated[0] : updated[0];
      if (!invoice) {
        return res.status(404).json({ error: "Invoice not found" });
      }
      let itemsForResponse;
      if (Array.isArray(body.items)) {
        await database.delete(walkinInvoiceItems).where((0, import_drizzle_orm3.eq)(walkinInvoiceItems.invoiceId, invoice.id));
        if (body.items.length > 0) {
          const itemRows = body.items.map((item, index) => {
            const quantity = getInventoryQty(item) || 1;
            const unitPrice = toFiniteNumber(item?.unitPrice ?? item?.unit_price ?? item?.price ?? item?.rate, 0);
            const baseTotal = quantity * unitPrice;
            const itemDiscountPercent = toFiniteNumber(item?.discountPercent, 0);
            const itemDiscountAmount = toFiniteNumber(item?.discountAmount, 0);
            const percentDiscount = itemDiscountPercent > 0 ? baseTotal * (itemDiscountPercent / 100) : 0;
            const appliedDiscount = itemDiscountAmount > 0 ? itemDiscountAmount : percentDiscount;
            const lineTotal = toFiniteNumber(item?.lineTotal ?? item?.line_total, Math.max(0, baseTotal - appliedDiscount));
            const inventoryItemId = getInventoryItemId(item) || item?.id || `misc-${invoice.id}-${index}`;
            return {
              invoiceId: invoice.id,
              inventoryItemId,
              description: item.description,
              category: item.category,
              quantity,
              unitPrice,
              discountPercent: itemDiscountPercent,
              discountAmount: itemDiscountAmount,
              lineTotal
            };
          });
          await database.insert(walkinInvoiceItems).values(itemRows);
          itemsForResponse = itemRows;
        } else {
          itemsForResponse = [];
        }
      } else {
        const rows = await database.select().from(walkinInvoiceItems).where((0, import_drizzle_orm3.eq)(walkinInvoiceItems.invoiceId, invoice.id));
        itemsForResponse = rows;
      }
      if (itemsForResponse) {
        invoice.items = itemsForResponse;
      }
      res.json(invoice);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    }
  });
  app2.delete("/api/walkin-invoices/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const database = req.tenantDb ? req.tenantDb : db;
      await database.delete(walkinInvoiceItems).where((0, import_drizzle_orm3.eq)(walkinInvoiceItems.invoiceId, id));
      await database.delete(walkinInvoices).where((0, import_drizzle_orm3.eq)(walkinInvoices.id, id));
      res.json({ success: true });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    }
  });
  app2.get("/api/walkin-estimates", async (req, res) => {
    try {
      const database = req.tenantDb ? req.tenantDb : db;
      const clinicId = req.query.clinicId;
      let query = database.select().from(walkinEstimates);
      if (clinicId) {
        query = query.where((0, import_drizzle_orm3.eq)(walkinEstimates.clinicId, clinicId));
      }
      const estimates2 = await query;
      if (estimates2.length > 0) {
        const estimateIds = estimates2.map((est) => est.id);
        const items = await database.select().from(walkinEstimateItems).where((0, import_drizzle_orm3.inArray)(walkinEstimateItems.estimateId, estimateIds));
        const estimatesWithItems = estimates2.map((est) => ({
          ...est,
          items: items.filter((item) => item.estimateId === est.id)
        }));
        res.json(estimatesWithItems);
      } else {
        res.json(estimates2);
      }
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    }
  });
  app2.get("/api/walkin-estimates/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const database = req.tenantDb ? req.tenantDb : db;
      const estimate = await database.select().from(walkinEstimates).where((0, import_drizzle_orm3.eq)(walkinEstimates.id, id)).limit(1);
      if (Array.isArray(estimate) && estimate.length > 0) {
        const est = estimate[0];
        const items = await database.select().from(walkinEstimateItems).where((0, import_drizzle_orm3.eq)(walkinEstimateItems.estimateId, id));
        res.json({ ...est, items });
      } else {
        res.json(Array.isArray(estimate) ? estimate[0] : estimate);
      }
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    }
  });
  app2.post("/api/walkin-estimates", async (req, res) => {
    console.log("============ WALKIN-ESTIMATES POST ============");
    console.log("[WALKIN] POST /api/walkin-estimates - body:", req.body, "tenantDb:", !!req.tenantDb);
    try {
      const database = req.tenantDb ? req.tenantDb : db;
      const body = req.body || {};
      const subtotal = toFiniteNumber(body.subtotal, 0);
      const discountAmount = toFiniteNumber(body.discountAmount ?? body.discount, 0);
      const discountPercent = toFiniteNumber(body.discountPercent, 0);
      const taxPercent = toFiniteNumber(body.taxPercent, 0);
      const preTax = Math.max(0, subtotal - discountAmount);
      const computedTax = Math.max(0, preTax * (taxPercent / 100));
      const taxAmount = toFiniteNumber(body.tax ?? body.taxAmount, computedTax);
      const totalAmount = toFiniteNumber(body.total, Math.max(0, preTax + taxAmount));
      const inserted = await database.insert(walkinEstimates).values({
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
        date: body.date || (/* @__PURE__ */ new Date()).toISOString(),
        time: body.time || null,
        notes: body.notes || null,
        registeredPatientId: body.registeredPatientId || null,
        status: body.status || "draft"
      }).returning();
      const estimate = Array.isArray(inserted) ? inserted[0] : inserted[0];
      if (Array.isArray(body.items) && body.items.length > 0) {
        await database.insert(walkinEstimateItems).values(
          body.items.map((item, index) => {
            const quantity = getInventoryQty(item) || 1;
            const unitPrice = toFiniteNumber(item?.unitPrice ?? item?.unit_price ?? item?.price ?? item?.rate, 0);
            const baseTotal = quantity * unitPrice;
            const itemDiscountPercent = toFiniteNumber(item?.discountPercent, 0);
            const itemDiscountAmount = toFiniteNumber(item?.discountAmount, 0);
            const percentDiscount = itemDiscountPercent > 0 ? baseTotal * (itemDiscountPercent / 100) : 0;
            const appliedDiscount = itemDiscountAmount > 0 ? itemDiscountAmount : percentDiscount;
            const lineTotal = toFiniteNumber(item?.lineTotal ?? item?.line_total, Math.max(0, baseTotal - appliedDiscount));
            const inventoryItemId = getInventoryItemId(item) || item?.id || `misc-${estimate.id}-${index}`;
            return {
              estimateId: estimate.id,
              inventoryItemId,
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
      res.json(estimate);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    }
  });
  app2.put("/api/walkin-estimates/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const database = req.tenantDb ? req.tenantDb : db;
      const body = req.body || {};
      const subtotal = toFiniteNumber(body.subtotal, void 0);
      const discountAmount = toFiniteNumber(body.discountAmount ?? body.discount, void 0);
      const taxPercent = toFiniteNumber(body.taxPercent, void 0);
      const preTax = typeof subtotal === "number" && typeof discountAmount === "number" ? Math.max(0, subtotal - discountAmount) : void 0;
      const computedTax = typeof preTax === "number" && typeof taxPercent === "number" ? Math.max(0, preTax * (taxPercent / 100)) : void 0;
      const taxAmount = toFiniteNumber(body.tax ?? body.taxAmount, computedTax);
      const totalAmount = toFiniteNumber(body.total, void 0);
      const updates = {};
      if ("clientName" in body) updates.clientName = body.clientName;
      if ("staffId" in body) updates.staffId = body.staffId;
      if ("clinicId" in body) updates.clinicId = body.clinicId;
      if ("subtotal" in body) updates.subtotal = subtotal;
      if ("discount" in body || "discountAmount" in body) updates.discount = discountAmount;
      if ("discountPercent" in body) updates.discountPercent = toFiniteNumber(body.discountPercent, void 0);
      if ("tax" in body || "taxAmount" in body || "taxPercent" in body) updates.tax = taxAmount;
      if ("taxPercent" in body) updates.taxPercent = toFiniteNumber(body.taxPercent, void 0);
      if ("total" in body) updates.total = totalAmount;
      if ("ref" in body) updates.ref = body.ref;
      if ("date" in body) updates.date = body.date;
      if ("time" in body) updates.time = body.time;
      if ("notes" in body) updates.notes = body.notes;
      if ("registeredPatientId" in body) updates.registeredPatientId = body.registeredPatientId;
      if ("status" in body) updates.status = body.status || "draft";
      const updated = await database.update(walkinEstimates).set(updates).where((0, import_drizzle_orm3.eq)(walkinEstimates.id, id)).returning();
      const estimate = Array.isArray(updated) ? updated[0] : updated[0];
      if (!estimate) {
        return res.status(404).json({ error: "Estimate not found" });
      }
      let itemsForResponse;
      if (Array.isArray(body.items)) {
        await database.delete(walkinEstimateItems).where((0, import_drizzle_orm3.eq)(walkinEstimateItems.estimateId, estimate.id));
        if (body.items.length > 0) {
          const itemRows = body.items.map((item, index) => {
            const quantity = getInventoryQty(item) || 1;
            const unitPrice = toFiniteNumber(item?.unitPrice ?? item?.unit_price ?? item?.price ?? item?.rate, 0);
            const baseTotal = quantity * unitPrice;
            const itemDiscountPercent = toFiniteNumber(item?.discountPercent, 0);
            const itemDiscountAmount = toFiniteNumber(item?.discountAmount, 0);
            const percentDiscount = itemDiscountPercent > 0 ? baseTotal * (itemDiscountPercent / 100) : 0;
            const appliedDiscount = itemDiscountAmount > 0 ? itemDiscountAmount : percentDiscount;
            const lineTotal = toFiniteNumber(item?.lineTotal ?? item?.line_total, Math.max(0, baseTotal - appliedDiscount));
            const inventoryItemId = getInventoryItemId(item) || item?.id || `misc-${estimate.id}-${index}`;
            return {
              estimateId: estimate.id,
              inventoryItemId,
              description: item.description,
              category: item.category,
              quantity,
              unitPrice,
              discountPercent: itemDiscountPercent,
              discountAmount: itemDiscountAmount,
              lineTotal
            };
          });
          await database.insert(walkinEstimateItems).values(itemRows);
          itemsForResponse = itemRows;
        } else {
          itemsForResponse = [];
        }
      } else {
        const rows = await database.select().from(walkinEstimateItems).where((0, import_drizzle_orm3.eq)(walkinEstimateItems.estimateId, estimate.id));
        itemsForResponse = rows;
      }
      if (itemsForResponse) {
        estimate.items = itemsForResponse;
      }
      res.json(estimate);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    }
  });
  app2.delete("/api/walkin-estimates/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const database = req.tenantDb ? req.tenantDb : db;
      await database.delete(walkinEstimateItems).where((0, import_drizzle_orm3.eq)(walkinEstimateItems.estimateId, id));
      await database.delete(walkinEstimates).where((0, import_drizzle_orm3.eq)(walkinEstimates.id, id));
      res.json({ success: true });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    }
  });
  console.log("============ CREATING HTTP SERVER ============");
  const httpServer = (0, import_node_http.createServer)(app2);
  console.log("============ REGISTER ROUTES END ============");
  return httpServer;
}

// server/index.ts
var fs = __toESM(require("fs"));
var path = __toESM(require("path"));
import_dotenv.default.config();
var app = (0, import_express3.default)();
var log = console.log;
function setupCors(app2) {
  app2.use((req, res, next) => {
    const origin = req.header("origin");
    const allowedOrigins = (process.env.ALLOWED_ORIGINS || "").split(",").map((o) => o.trim()).filter(Boolean);
    const isLocalhost = origin?.startsWith("http://localhost:") || origin?.startsWith("http://127.0.0.1:");
    const isDevelopment = process.env.NODE_ENV !== "production";
    const isAllowed = !!origin && (isDevelopment || allowedOrigins.includes(origin) || isLocalhost);
    if (isAllowed) {
      res.header("Access-Control-Allow-Origin", origin);
      res.header(
        "Access-Control-Allow-Methods",
        "GET, POST, PUT, DELETE, OPTIONS, PATCH"
      );
      res.header(
        "Access-Control-Allow-Headers",
        "Content-Type, Authorization, X-Webhook-Secret, Cache-Control, Pragma, Expires, cache-control, Accept, Origin, X-Requested-With"
      );
      res.header("Access-Control-Allow-Credentials", "true");
      res.header("Access-Control-Max-Age", "86400");
    }
    if (req.method === "OPTIONS") {
      return res.status(204).end();
    }
    next();
  });
}
function setupHealthCheck(app2) {
  app2.get("/api/health", (req, res) => {
    res.json({
      status: "ok",
      timestamp: (/* @__PURE__ */ new Date()).toISOString(),
      database: "connected"
    });
  });
}
function setupBodyParsing(app2) {
  app2.use(
    import_express3.default.json({
      limit: "10mb",
      verify: (req, _res, buf) => {
        req.rawBody = buf;
      }
    })
  );
  app2.use(import_express3.default.urlencoded({ extended: false, limit: "10mb" }));
}
function setupRequestLogging(app2) {
  app2.use((req, res, next) => {
    if (!req.path.startsWith("/api")) {
      return next();
    }
    const start = Date.now();
    const path2 = req.path;
    let capturedJsonResponse = void 0;
    const originalResJson = res.json;
    res.json = function(bodyJson, ...args) {
      capturedJsonResponse = bodyJson;
      return originalResJson.apply(res, [bodyJson, ...args]);
    };
    res.on("finish", () => {
      if (!path2.startsWith("/api")) return;
      const duration = Date.now() - start;
      let logLine = `${req.method} ${path2} ${res.statusCode} in ${duration}ms`;
      if (capturedJsonResponse) {
        logLine += ` :: ${JSON.stringify(capturedJsonResponse)}`;
      }
      if (logLine.length > 80) {
        logLine = logLine.slice(0, 79) + "\u2026";
      }
      log(logLine);
    });
    next();
  });
}
function configureExpoAndLanding(app2) {
  log("API Server configured - Expo dev server runs separately on port 8081");
}
function setupStaticFiles(app2) {
  const candidatePublicPaths = [
    path.join(__dirname, "../server/public"),
    path.join(__dirname, "../public"),
    path.join(process.cwd(), "server/public"),
    path.join(process.cwd(), "public")
  ];
  const publicPath = candidatePublicPaths.find((p) => fs.existsSync(p));
  const faviconCandidates = [
    publicPath ? path.join(publicPath, "favicon.ico") : null,
    path.join(__dirname, "../assets/images/favicon.png"),
    path.join(process.cwd(), "assets/images/favicon.png")
  ].filter(Boolean);
  app2.get("/favicon.ico", (req, res) => {
    const faviconPath = faviconCandidates.find((p) => fs.existsSync(p));
    if (faviconPath) {
      const isPng = faviconPath.endsWith(".png");
      return res.sendFile(faviconPath, { headers: { "Content-Type": isPng ? "image/png" : "image/x-icon" } });
    }
    return res.status(404).end();
  });
  if (publicPath) {
    app2.use(import_express3.default.static(publicPath));
  }
  app2.get(/.*/, (req, res) => {
    if (!req.path.startsWith("/api") && publicPath) {
      const indexPath = path.join(publicPath, "index.html");
      if (fs.existsSync(indexPath)) {
        return res.sendFile(indexPath);
      }
    }
    res.status(404).json({ error: "Not found" });
  });
}
function setupErrorHandler(app2) {
  app2.use((req, res) => {
    console.log("[404] Unmatched route:", req.method, req.path, "body:", req.body);
    res.status(404).json({ error: "Not found" });
  });
  app2.use((err, _req, res, next) => {
    const error = err;
    const status = error.status || error.statusCode || 500;
    const message = error.message || "Internal Server Error";
    console.error("Internal Server Error:", err);
    if (res.headersSent) {
      return next(err);
    }
    return res.status(status).json({ message });
  });
}
(async () => {
  try {
    console.log("[SERVER] Starting async initialization...");
    setupCors(app);
    setupBodyParsing(app);
    setupRequestLogging(app);
    setupHealthCheck(app);
    configureExpoAndLanding(app);
    console.log("[INDEX] About to call registerRoutes...");
    const server = await registerRoutes(app);
    console.log("[INDEX] registerRoutes completed, calling setupStatic Files...");
    setupStaticFiles(app);
    setupErrorHandler(app);
    const routes = [];
    const routerStack = app?._router?.stack;
    if (Array.isArray(routerStack)) {
      routerStack.forEach((middleware) => {
        if (middleware.route) {
          routes.push({
            method: Object.keys(middleware.route.methods),
            path: middleware.route.path
          });
        }
      });
    } else {
      console.warn("[STARTUP] Express router stack not available yet.");
    }
    console.log("[STARTUP] Registered routes count:", routes.length);
    const walkinRoute = routes.find((r) => r.path && r.path.includes("walkin-invoices"));
    console.log("[STARTUP] walkin-invoices route registered:", !!walkinRoute, walkinRoute);
    const port = parseInt(process.env.PORT || "5000", 10);
    const listenOptions = {
      port,
      host: process.platform === "win32" ? "localhost" : "0.0.0.0"
    };
    if (process.platform !== "win32") {
      listenOptions.reusePort = true;
    }
    server.listen(listenOptions, () => {
      log(`express server serving on port ${port}`);
    });
    process.on("SIGTERM", async () => {
      log("SIGTERM received, closing database pools...");
      await closeAllPools();
      process.exit(0);
    });
    process.on("SIGINT", async () => {
      log("SIGINT received, closing database pools...");
      await closeAllPools();
      process.exit(0);
    });
  } catch (error) {
    console.error("[SERVER] FATAL ERROR:", error);
    process.exit(1);
  }
})();
