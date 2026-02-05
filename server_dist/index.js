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
var import_express3 = __toESM(require("express"));

// server/routes.ts
var import_node_http = require("node:http");

// server/db.ts
var import_node_postgres = require("drizzle-orm/node-postgres");
var import_pg = __toESM(require("pg"));

// shared/schema.ts
var schema_exports = {};
__export(schema_exports, {
  appointments: () => appointments,
  archivedBills: () => archivedBills,
  archivedPatients: () => archivedPatients,
  archivedReminders: () => archivedReminders,
  billItems: () => billItems,
  bills: () => bills,
  clinics: () => clinics,
  dewormings: () => dewormings,
  diagnoses: () => diagnoses,
  estimates: () => estimates,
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
  vaccinations: () => vaccinations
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
  age: (0, import_pg_core.text)("age"),
  gender: (0, import_pg_core.text)("gender"),
  weight: (0, import_pg_core.text)("weight"),
  ownerName: (0, import_pg_core.text)("owner_name").notNull(),
  ownerPhone: (0, import_pg_core.text)("owner_phone"),
  ownerEmail: (0, import_pg_core.text)("owner_email"),
  assignedStaffId: (0, import_pg_core.varchar)("assigned_staff_id").notNull(),
  // MANDATORY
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
  age: (0, import_pg_core.text)("age"),
  gender: (0, import_pg_core.text)("gender"),
  weight: (0, import_pg_core.text)("weight"),
  ownerName: (0, import_pg_core.text)("owner_name").notNull(),
  ownerPhone: (0, import_pg_core.text)("owner_phone"),
  ownerEmail: (0, import_pg_core.text)("owner_email"),
  assignedStaffId: (0, import_pg_core.varchar)("assigned_staff_id").notNull(),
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
  price: (0, import_pg_core.numeric)("price", { precision: 10, scale: 2 }).notNull(),
  stockQty: (0, import_pg_core.integer)("stock_qty").default(0),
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
  diagnosis: (0, import_pg_core.text)("diagnosis"),
  notes: (0, import_pg_core.text)("notes"),
  createdAt: (0, import_pg_core.timestamp)("created_at").defaultNow()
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
var prescriptionItems = (0, import_pg_core.pgTable)("prescription_items", {
  id: (0, import_pg_core.varchar)("id").primaryKey().default(import_drizzle_orm.sql`gen_random_uuid()`),
  prescriptionId: (0, import_pg_core.varchar)("prescription_id").notNull(),
  inventoryItemId: (0, import_pg_core.varchar)("inventory_item_id").notNull(),
  qty: (0, import_pg_core.integer)("qty").default(1),
  unitPrice: (0, import_pg_core.numeric)("unit_price", { precision: 10, scale: 2 }).notNull(),
  lineTotal: (0, import_pg_core.numeric)("line_total", { precision: 10, scale: 2 }).notNull()
});
var bills = (0, import_pg_core.pgTable)("bills", {
  id: (0, import_pg_core.varchar)("id").primaryKey().default(import_drizzle_orm.sql`gen_random_uuid()`),
  clinicId: (0, import_pg_core.varchar)("clinic_id").notNull(),
  patientId: (0, import_pg_core.varchar)("patient_id").notNull(),
  staffId: (0, import_pg_core.varchar)("staff_id").notNull(),
  subtotal: (0, import_pg_core.numeric)("subtotal", { precision: 10, scale: 2 }).notNull(),
  discount: (0, import_pg_core.numeric)("discount", { precision: 10, scale: 2 }).default("0"),
  tax: (0, import_pg_core.numeric)("tax", { precision: 10, scale: 2 }).default("0"),
  total: (0, import_pg_core.numeric)("total", { precision: 10, scale: 2 }).notNull(),
  billable: (0, import_pg_core.boolean)("billable").default(true),
  status: (0, import_pg_core.text)("status"),
  paidAmount: (0, import_pg_core.numeric)("paid_amount", { precision: 10, scale: 2 }),
  balanceAmount: (0, import_pg_core.numeric)("balance_amount", { precision: 10, scale: 2 }),
  ref: (0, import_pg_core.text)("ref"),
  date: (0, import_pg_core.text)("date"),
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
  qty: (0, import_pg_core.integer)("qty").default(1),
  unitPrice: (0, import_pg_core.numeric)("unit_price", { precision: 10, scale: 2 }).notNull(),
  lineTotal: (0, import_pg_core.numeric)("line_total", { precision: 10, scale: 2 }).notNull()
});
var archivedBills = (0, import_pg_core.pgTable)("archived_bills", {
  id: (0, import_pg_core.varchar)("id").primaryKey().default(import_drizzle_orm.sql`gen_random_uuid()`),
  clinicId: (0, import_pg_core.varchar)("clinic_id").notNull(),
  patientId: (0, import_pg_core.varchar)("patient_id").notNull(),
  staffId: (0, import_pg_core.varchar)("staff_id").notNull(),
  subtotal: (0, import_pg_core.numeric)("subtotal", { precision: 10, scale: 2 }).notNull(),
  discount: (0, import_pg_core.numeric)("discount", { precision: 10, scale: 2 }).default("0"),
  tax: (0, import_pg_core.numeric)("tax", { precision: 10, scale: 2 }).default("0"),
  total: (0, import_pg_core.numeric)("total", { precision: 10, scale: 2 }).notNull(),
  billable: (0, import_pg_core.boolean)("billable").default(true),
  status: (0, import_pg_core.text)("status"),
  paidAmount: (0, import_pg_core.numeric)("paid_amount", { precision: 10, scale: 2 }),
  balanceAmount: (0, import_pg_core.numeric)("balance_amount", { precision: 10, scale: 2 }),
  ref: (0, import_pg_core.text)("ref"),
  date: (0, import_pg_core.text)("date"),
  notes: (0, import_pg_core.text)("notes"),
  paymentMode: (0, import_pg_core.text)("payment_mode"),
  pdfUrl: (0, import_pg_core.text)("pdf_url"),
  createdAt: (0, import_pg_core.timestamp)("created_at").defaultNow(),
  archivedAt: (0, import_pg_core.timestamp)("archived_at").defaultNow()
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
  billable: (0, import_pg_core.boolean)("billable").default(true),
  cost: (0, import_pg_core.numeric)("cost", { precision: 10, scale: 2 }).default("0"),
  adminFee: (0, import_pg_core.numeric)("admin_fee", { precision: 10, scale: 2 }).default("0"),
  items: (0, import_pg_core.jsonb)("items"),
  createdAt: (0, import_pg_core.timestamp)("created_at").defaultNow(),
  updatedAt: (0, import_pg_core.timestamp)("updated_at").defaultNow()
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
var procedures = (0, import_pg_core.pgTable)("procedures", {
  id: (0, import_pg_core.varchar)("id").primaryKey().default(import_drizzle_orm.sql`gen_random_uuid()`),
  clinicId: (0, import_pg_core.varchar)("clinic_id").notNull(),
  patientId: (0, import_pg_core.varchar)("patient_id").notNull(),
  procedureName: (0, import_pg_core.text)("procedure_name").notNull(),
  notes: (0, import_pg_core.text)("notes"),
  scheduledAt: (0, import_pg_core.timestamp)("scheduled_at"),
  status: (0, import_pg_core.text)("status").default("scheduled"),
  // scheduled | completed | cancelled
  createdAt: (0, import_pg_core.timestamp)("created_at").defaultNow()
});
var reminders = (0, import_pg_core.pgTable)("reminders", {
  id: (0, import_pg_core.varchar)("id").primaryKey().default(import_drizzle_orm.sql`gen_random_uuid()`),
  clinicId: (0, import_pg_core.varchar)("clinic_id").notNull(),
  patientId: (0, import_pg_core.varchar)("patient_id").notNull(),
  reminderType: (0, import_pg_core.text)("reminder_type").notNull(),
  reminderDate: (0, import_pg_core.timestamp)("reminder_date").notNull(),
  message: (0, import_pg_core.text)("message"),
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
  status: (0, import_pg_core.text)("status").default("pending"),
  createdAt: (0, import_pg_core.timestamp)("created_at").defaultNow(),
  archivedAt: (0, import_pg_core.timestamp)("archived_at").defaultNow()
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
var import_drizzle_orm2 = require("drizzle-orm");

// server/auth/auth.routes.ts
var import_express = require("express");
var import_express2 = __toESM(require("express"));
var import_bcrypt = __toESM(require("bcrypt"));
var import_pg2 = __toESM(require("pg"));
var router = (0, import_express.Router)();
router.use(import_express2.default.json());
router.post("/login", async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ error: "Missing credentials" });
    }
    const adminPool2 = new import_pg2.default.Pool({ connectionString: process.env.DATABASE_URL });
    const adminClient = await adminPool2.connect();
    try {
      const tenantRes = await adminClient.query(
        "SELECT db_name FROM tenants WHERE username = $1 LIMIT 1",
        [username]
      );
      if (!tenantRes.rows.length) {
        return res.status(401).json({ error: "Invalid credentials" });
      }
      const tenantDb = tenantRes.rows[0].db_name;
      const mainUrl = process.env.DATABASE_URL || "";
      const tenantConn = mainUrl.includes("/") ? mainUrl.replace(/\/[^\/]+$/, `/${tenantDb}`) : `postgresql://clinic_user:clinic_pass@postgres:5432/${tenantDb}`;
      const tenantPool = new import_pg2.default.Pool({ connectionString: tenantConn });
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
        const doctorPayload = { ...clinicData, clinicId: clinic.id };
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
      await adminPool2.end();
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
var adminPool = new import_pg3.default.Pool({
  connectionString: process.env.DATABASE_URL || "postgresql://clinic_user:clinic_pass@postgres:5432/clinic_db",
  max: 5,
  idleTimeoutMillis: 3e4,
  connectionTimeoutMillis: 2e3
});
var adminDb = (0, import_node_postgres2.drizzle)(adminPool, { schema: schema_exports });
async function getTenantDb(clinicId) {
  if (poolCache.has(clinicId)) {
    const cached = poolCache.get(clinicId);
    cached.refCount++;
    return cached.db;
  }
  const adminClient = await adminPool.connect();
  try {
    const result = await adminClient.query(
      "SELECT db_name FROM tenants WHERE clinic_id = $1 LIMIT 1",
      [clinicId]
    );
    if (!result.rows.length) {
      throw new Error(`No tenant database found for clinic: ${clinicId}`);
    }
    const dbName = result.rows[0].db_name;
    const tenantConnectionString = buildTenantConnectionString(dbName);
    const tenantPool = new import_pg3.default.Pool({
      connectionString: tenantConnectionString,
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
  cached.refCount--;
  if (cached.refCount === 0) {
    cached.pool.end().catch((err) => console.error(`Error closing pool for ${clinicId}:`, err));
    poolCache.delete(clinicId);
  }
}
function buildTenantConnectionString(dbName) {
  const mainUrl = process.env.DATABASE_URL || "postgresql://clinic_user:clinic_pass@postgres:5432/clinic_db";
  return mainUrl.includes("/") ? mainUrl.replace(/\/[^\/]+$/, `/${dbName}`) : `postgresql://clinic_user:clinic_pass@postgres:5432/${dbName}`;
}
async function closeAllPools() {
  const promises = [];
  for (const [clinicId, cached] of poolCache) {
    promises.push(
      cached.pool.end().catch((err) => console.error(`Error closing pool for ${clinicId}:`, err))
    );
  }
  poolCache.clear();
  promises.push(
    adminPool.end().catch((err) => console.error("Error closing admin pool:", err))
  );
  await Promise.all(promises);
}

// server/routes.ts
async function registerRoutes(app2) {
  app2.use("/api", async (req, res, next) => {
    const urlToCheck = req.originalUrl || req.url;
    const urlMatch = urlToCheck.match(/\/(clinic-[^\/\?]+)/i);
    const clinicId = urlMatch ? urlMatch[1] : req.query.clinicId || req.body?.clinicId;
    if (clinicId) {
      try {
        const tenantDb = await getTenantDb(clinicId);
        req.tenantDb = tenantDb;
        req.clinicId = clinicId;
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
  app2.put("/api/clinics/:clinicId", async (req, res) => {
    try {
      const clinicId = String(req.params.clinicId);
      const { name, email, phone, specialization } = req.body;
      if (name) {
        await db.update(clinics).set({ name }).where((0, import_drizzle_orm2.eq)(clinics.id, clinicId));
      }
      if (email || phone || specialization) {
        const [staffMember] = await db.select().from(staff).where((0, import_drizzle_orm2.eq)(staff.clinicId, clinicId)).limit(1);
        if (staffMember) {
          const updates = {};
          if (email) updates.email = email;
          if (phone) updates.phone = phone;
          if (specialization) updates.role = specialization;
          await db.update(staff).set(updates).where((0, import_drizzle_orm2.eq)(staff.id, staffMember.id));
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
      const [config] = await db.select().from(appConfig).where((0, import_drizzle_orm2.eq)(appConfig.clinicId, clinicId)).limit(1);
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
      await db.update(appConfig).set({ ...updates, updatedAt: /* @__PURE__ */ new Date() }).where((0, import_drizzle_orm2.eq)(appConfig.clinicId, clinicId));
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
        (0, import_drizzle_orm2.and)(
          (0, import_drizzle_orm2.eq)(homeAnnouncements.clinicId, clinicId),
          (0, import_drizzle_orm2.eq)(homeAnnouncements.isActive, true)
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
      await db.update(homeAnnouncements).set(req.body).where((0, import_drizzle_orm2.eq)(homeAnnouncements.id, id));
      res.json({ success: true });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    }
  });
  app2.delete("/api/announcements/:id", async (req, res) => {
    try {
      const { id } = req.params;
      await db.delete(homeAnnouncements).where((0, import_drizzle_orm2.eq)(homeAnnouncements.id, id));
      res.json({ success: true });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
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
      const petsList = await database.select().from(patients).where((0, import_drizzle_orm2.eq)(patients.clinicId, clinicId));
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
      const inserted = await database.insert(patients).values(req.body).returning();
      const pet = Array.isArray(inserted) ? inserted[0] : inserted[0];
      res.json(pet);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    }
  });
  app2.put("/api/pets/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const database = req.tenantDb ? req.tenantDb : db;
      await database.update(patients).set({ ...req.body, updatedAt: /* @__PURE__ */ new Date() }).where((0, import_drizzle_orm2.eq)(patients.id, id));
      res.json({ success: true });
    } catch (error) {
      console.error(error);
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
      const [patient] = await database.select().from(patients).where((0, import_drizzle_orm2.eq)(patients.id, id));
      if (!patient) return res.status(404).json({ error: "Patient not found" });
      await database.insert(archivedPatients).values({ ...patient, status: "archived" });
      await database.delete(patients).where((0, import_drizzle_orm2.eq)(patients.id, id));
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
      const list = await database.select().from(archivedPatients).where((0, import_drizzle_orm2.eq)(archivedPatients.clinicId, clinicId));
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
      const [archived] = await database.select().from(archivedPatients).where((0, import_drizzle_orm2.eq)(archivedPatients.id, id));
      if (!archived) return res.status(404).json({ error: "Archived patient not found" });
      await database.insert(patients).values({ ...archived, status: "active" });
      await database.delete(archivedPatients).where((0, import_drizzle_orm2.eq)(archivedPatients.id, id));
      res.json({ success: true });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    }
  });
  app2.get("/api/appointments/:clinicId", async (req, res) => {
    const clinicId = String(req.params.clinicId);
    const existingTenantDb = req.tenantDb;
    let database = existingTenantDb || db;
    try {
      if (!database) {
        database = await getTenantDb(clinicId);
      }
      const appointmentsList = await database.select().from(appointments).where((0, import_drizzle_orm2.eq)(appointments.clinicId, clinicId));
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
      const database = req.tenantDb ? req.tenantDb : db;
      const body = req.body || {};
      const clinicId = body.clinicId || req.clinicId;
      const patientId = body.patientId || body.petId;
      if (!clinicId || !patientId) {
        return res.status(400).json({ error: "Missing clinicId or patientId" });
      }
      let scheduledAt = null;
      if (body.scheduledAt) {
        const parsed = new Date(body.scheduledAt);
        scheduledAt = isNaN(parsed.getTime()) ? null : parsed;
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
      res.json(appointment);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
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
        await database.delete(appointments).where((0, import_drizzle_orm2.and)((0, import_drizzle_orm2.eq)(appointments.id, id), (0, import_drizzle_orm2.eq)(appointments.clinicId, clinicId)));
      } else {
        await database.delete(appointments).where((0, import_drizzle_orm2.eq)(appointments.id, id));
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
        const parsed = new Date(raw);
        updates.scheduledAt = isNaN(parsed.getTime()) ? null : parsed;
      }
      if (clinicId) {
        await database.update(appointments).set(updates).where((0, import_drizzle_orm2.and)((0, import_drizzle_orm2.eq)(appointments.id, id), (0, import_drizzle_orm2.eq)(appointments.clinicId, clinicId)));
      } else {
        await database.update(appointments).set(updates).where((0, import_drizzle_orm2.eq)(appointments.id, id));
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
      const staffList = await database.select().from(staff).where((0, import_drizzle_orm2.eq)(staff.clinicId, clinicId));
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
      const database = req.tenantDb ? req.tenantDb : db;
      const inserted = await database.insert(staff).values(req.body).returning();
      const newStaff = Array.isArray(inserted) ? inserted[0] : inserted[0];
      res.json(newStaff);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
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
      const items = await database.select().from(inventoryItems).where((0, import_drizzle_orm2.eq)(inventoryItems.clinicId, clinicId));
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
      const database = req.tenantDb ? req.tenantDb : db;
      const inserted = await database.insert(inventoryItems).values(req.body).returning();
      const item = Array.isArray(inserted) ? inserted[0] : inserted[0];
      res.json(item);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    }
  });
  app2.put("/api/inventory/:id", async (req, res) => {
    try {
      const id = String(req.params.id);
      const database = req.tenantDb ? req.tenantDb : db;
      const updated = await database.update(inventoryItems).set(req.body).where((0, import_drizzle_orm2.eq)(inventoryItems.id, id)).returning();
      const item = Array.isArray(updated) ? updated[0] : updated[0];
      res.json(item);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    }
  });
  app2.delete("/api/inventory/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const database = req.tenantDb ? req.tenantDb : db;
      await database.delete(inventoryItems).where((0, import_drizzle_orm2.eq)(inventoryItems.id, id));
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
        stockQty: import_drizzle_orm2.sql`GREATEST(${inventoryItems.stockQty} - ${quantity}, 0)`,
        updatedAt: /* @__PURE__ */ new Date()
      }).where((0, import_drizzle_orm2.and)((0, import_drizzle_orm2.eq)(inventoryItems.id, id), (0, import_drizzle_orm2.eq)(inventoryItems.clinicId, clinicId))).returning();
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
      const list = await database.select().from(prescriptions).where((0, import_drizzle_orm2.eq)(prescriptions.clinicId, clinicId));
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
      const database = req.tenantDb ? req.tenantDb : db;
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
      if (!clinicId || !patientId || !staffId) {
        return res.status(400).json({ error: "Missing clinicId, patientId, or staffId" });
      }
      const inserted = await database.insert(prescriptions).values({
        clinicId,
        patientId,
        medicineName,
        dosage,
        frequency,
        duration,
        staffId,
        diagnosis: body.diagnosis || body.linkedDiagnosisId || null,
        notes: body.notes || body.instructions || null
      }).returning();
      const prescription = Array.isArray(inserted) ? inserted[0] : inserted[0];
      res.json(prescription);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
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
        diagnosis: body.diagnosis || body.linkedDiagnosisId || null,
        notes: body.notes || body.instructions || null
      };
      if (patientId) updates.patientId = patientId;
      if (staffId) updates.staffId = staffId;
      const updated = await database.update(prescriptions).set(updates).where((0, import_drizzle_orm2.eq)(prescriptions.id, id)).returning();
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
      await database.delete(prescriptions).where((0, import_drizzle_orm2.eq)(prescriptions.id, id));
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
      const list = await database.select().from(bills).where((0, import_drizzle_orm2.eq)(bills.clinicId, clinicId));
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
  app2.post("/api/bills", async (req, res) => {
    try {
      const database = req.tenantDb ? req.tenantDb : db;
      const body = req.body || {};
      const resolvedClinicId = body.clinicId || req.clinicId;
      const resolvedPatientId = body.patientId || body.petId || body.patient?.id || body.pet?.id || body.patient_id || body.pet_id || "unknown";
      const toNumber = (value, fallback = 0) => {
        const num = Number(value);
        return Number.isFinite(num) ? num : fallback;
      };
      const subtotal = toNumber(body.subtotal, toNumber(body.total, 0));
      const discount = toNumber(body.discount, toNumber(body.discountAmount, 0));
      const taxPercent = toNumber(body.taxPercent, 0);
      const tax = toNumber(body.tax, Math.max(0, (subtotal - discount) * (taxPercent / 100)));
      const total = toNumber(body.total, Math.max(0, subtotal - discount + tax));
      const normalizedBill = {
        clinicId: resolvedClinicId,
        patientId: resolvedPatientId,
        staffId: body.staffId || body.responsibleStaffId || body.responsible || body.staff,
        subtotal,
        discount,
        tax,
        total,
        billable: body.billable ?? true,
        pdfUrl: body.pdfUrl,
        status: body.status,
        paidAmount: body.paidAmount,
        balanceAmount: body.balanceAmount,
        ref: body.ref,
        date: body.date,
        notes: body.notes,
        paymentMode: body.paymentMode
      };
      const inserted = await database.insert(bills).values(normalizedBill).returning();
      const bill = Array.isArray(inserted) ? inserted[0] : inserted[0];
      res.json(bill);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    }
  });
  app2.put("/api/bills/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const database = req.tenantDb ? req.tenantDb : db;
      const body = req.body || {};
      const resolvedClinicId = body.clinicId || req.clinicId;
      const resolvedPatientId = body.patientId || body.petId || body.patient?.id || body.pet?.id || body.patient_id || body.pet_id;
      const toNumber = (value, fallback = 0) => {
        const num = Number(value);
        return Number.isFinite(num) ? num : fallback;
      };
      const subtotal = toNumber(body.subtotal, void 0);
      const discount = toNumber(body.discount, toNumber(body.discountAmount, void 0));
      const taxPercent = toNumber(body.taxPercent, 0);
      const tax = body.tax !== void 0 ? toNumber(body.tax, 0) : subtotal !== void 0 && discount !== void 0 ? Math.max(0, (subtotal - discount) * (taxPercent / 100)) : void 0;
      const total = toNumber(body.total, void 0);
      const updates = {
        clinicId: resolvedClinicId,
        patientId: resolvedPatientId,
        staffId: body.staffId || body.responsibleStaffId || body.responsible || body.staff,
        subtotal,
        discount,
        tax,
        total,
        billable: body.billable,
        pdfUrl: body.pdfUrl,
        status: body.status,
        paidAmount: body.paidAmount,
        balanceAmount: body.balanceAmount,
        ref: body.ref,
        date: body.date,
        notes: body.notes,
        paymentMode: body.paymentMode
      };
      Object.keys(updates).forEach((key) => updates[key] === void 0 && delete updates[key]);
      const updated = await database.update(bills).set(updates).where((0, import_drizzle_orm2.eq)(bills.id, id)).returning();
      const bill = Array.isArray(updated) ? updated[0] : updated[0];
      res.json(bill);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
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
      const [bill] = await database.select().from(bills).where((0, import_drizzle_orm2.eq)(bills.id, id));
      if (!bill) return res.status(404).json({ error: "Bill not found" });
      await database.insert(archivedBills).values({ ...bill, archivedAt: /* @__PURE__ */ new Date() });
      await database.delete(bills).where((0, import_drizzle_orm2.eq)(bills.id, id));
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
      const [bill] = await database.select().from(bills).where((0, import_drizzle_orm2.eq)(bills.id, id));
      if (!bill) return res.status(404).json({ error: "Bill not found" });
      await database.insert(archivedBills).values({ ...bill, archivedAt: /* @__PURE__ */ new Date() });
      await database.delete(bills).where((0, import_drizzle_orm2.eq)(bills.id, id));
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
      const list = await database.select().from(archivedBills).where((0, import_drizzle_orm2.eq)(archivedBills.clinicId, clinicId));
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
      const [archived] = await database.select().from(archivedBills).where((0, import_drizzle_orm2.eq)(archivedBills.id, id));
      if (!archived) return res.status(404).json({ error: "Archived bill not found" });
      await database.insert(bills).values({ ...archived });
      await database.delete(archivedBills).where((0, import_drizzle_orm2.eq)(archivedBills.id, id));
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
      const list = await database.select().from(vaccinations).where((0, import_drizzle_orm2.eq)(vaccinations.clinicId, clinicId));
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
      const database = req.tenantDb ? req.tenantDb : db;
      const body = req.body || {};
      const resolvedClinicId = body.clinicId || req.clinicId;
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
        billable: body.billable,
        cost: toNumber(body.cost, toNumber(firstItem?.cost, 0)),
        adminFee: toNumber(body.adminFee, 0),
        items: Array.isArray(body.items) ? body.items : void 0
      };
      const inserted = await database.insert(vaccinations).values(normalizedVaccination).returning();
      const vax = Array.isArray(inserted) ? inserted[0] : inserted[0];
      res.json(vax);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    }
  });
  app2.put("/api/vaccinations/:id", async (req, res) => {
    try {
      const id = String(req.params.id);
      const database = req.tenantDb ? req.tenantDb : db;
      const body = req.body || {};
      const resolvedClinicId = body.clinicId || req.clinicId;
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
        billable: body.billable,
        cost: body.cost !== void 0 ? toNumber(body.cost, 0) : void 0,
        adminFee: body.adminFee !== void 0 ? toNumber(body.adminFee, 0) : void 0,
        items: Array.isArray(body.items) ? body.items : void 0
      };
      Object.keys(updates).forEach((key) => updates[key] === void 0 && delete updates[key]);
      const updated = await database.update(vaccinations).set(updates).where((0, import_drizzle_orm2.eq)(vaccinations.id, id)).returning();
      const vax = Array.isArray(updated) ? updated[0] : updated[0];
      res.json(vax);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    }
  });
  app2.delete("/api/vaccinations/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const database = req.tenantDb ? req.tenantDb : db;
      await database.delete(vaccinations).where((0, import_drizzle_orm2.eq)(vaccinations.id, id));
      res.json({ success: true });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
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
      const list = await database.select().from(dewormings).where((0, import_drizzle_orm2.eq)(dewormings.clinicId, clinicId));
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
      const database = req.tenantDb ? req.tenantDb : db;
      const body = req.body || {};
      const resolvedClinicId = body.clinicId || req.clinicId;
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
      res.json(deworming);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    }
  });
  app2.put("/api/dewormings/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const database = req.tenantDb ? req.tenantDb : db;
      const body = req.body || {};
      const resolvedClinicId = body.clinicId || req.clinicId;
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
      const updated = await database.update(dewormings).set(updates).where((0, import_drizzle_orm2.eq)(dewormings.id, id)).returning();
      const deworming = Array.isArray(updated) ? updated[0] : updated[0];
      res.json(deworming);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    }
  });
  app2.delete("/api/dewormings/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const database = req.tenantDb ? req.tenantDb : db;
      await database.delete(dewormings).where((0, import_drizzle_orm2.eq)(dewormings.id, id));
      res.json({ success: true });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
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
      const list = await database.select().from(diagnoses).where((0, import_drizzle_orm2.eq)(diagnoses.clinicId, clinicId));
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
      const updated = await database.update(diagnoses).set(updates).where((0, import_drizzle_orm2.eq)(diagnoses.id, id)).returning();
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
      await database.delete(diagnoses).where((0, import_drizzle_orm2.eq)(diagnoses.id, id));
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
      const list = await database.select().from(procedures).where((0, import_drizzle_orm2.eq)(procedures.clinicId, clinicId));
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
      const notes = body.notes || body.description || body.clinicalNotes || body.followUpNotes || null;
      const scheduledAt = body.scheduledAt || body.date || null;
      const status = body.status || "scheduled";
      if (!clinicId || !patientId || !procedureName) {
        return res.status(400).json({ error: "Missing clinicId, patientId, or procedureName" });
      }
      const database = req.tenantDb ? req.tenantDb : await getTenantDb(clinicId);
      const inserted = await database.insert(procedures).values({
        clinicId,
        patientId,
        procedureName,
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
      const database = req.tenantDb ? req.tenantDb : db;
      const updated = await database.update(procedures).set(req.body).where((0, import_drizzle_orm2.eq)(procedures.id, id)).returning();
      const procedure = Array.isArray(updated) ? updated[0] : updated[0];
      res.json(procedure);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    }
  });
  app2.delete("/api/procedures/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const database = req.tenantDb ? req.tenantDb : db;
      await database.delete(procedures).where((0, import_drizzle_orm2.eq)(procedures.id, id));
      res.json({ success: true });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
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
      const list = await database.select().from(reminders).where((0, import_drizzle_orm2.eq)(reminders.clinicId, clinicId));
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
    try {
      const database = req.tenantDb ? req.tenantDb : db;
      const body = req.body || {};
      const normalized = {
        ...body,
        reminderDate: body.reminderDate ? new Date(body.reminderDate) : body.reminderDate
      };
      const inserted = await database.insert(reminders).values(normalized).returning();
      const reminder = Array.isArray(inserted) ? inserted[0] : inserted[0];
      res.json(reminder);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    }
  });
  app2.put("/api/reminders/:id", async (req, res) => {
    try {
      const id = String(req.params.id);
      const database = req.tenantDb ? req.tenantDb : db;
      const body = req.body || {};
      const normalized = {
        ...body,
        reminderDate: body.reminderDate ? new Date(body.reminderDate) : body.reminderDate
      };
      const updated = await database.update(reminders).set(normalized).where((0, import_drizzle_orm2.eq)(reminders.id, id)).returning();
      const reminder = Array.isArray(updated) ? updated[0] : updated[0];
      res.json(reminder);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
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
      const [reminder] = await database.select().from(reminders).where((0, import_drizzle_orm2.eq)(reminders.id, id));
      if (!reminder) return res.status(404).json({ error: "Reminder not found" });
      await database.insert(archivedReminders).values({ ...reminder, archivedAt: /* @__PURE__ */ new Date() });
      await database.delete(reminders).where((0, import_drizzle_orm2.eq)(reminders.id, id));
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
      const list = await database.select().from(archivedReminders).where((0, import_drizzle_orm2.eq)(archivedReminders.clinicId, clinicId));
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
      const [archived] = await database.select().from(archivedReminders).where((0, import_drizzle_orm2.eq)(archivedReminders.id, id));
      if (!archived) return res.status(404).json({ error: "Archived reminder not found" });
      await database.insert(reminders).values({ ...archived });
      await database.delete(archivedReminders).where((0, import_drizzle_orm2.eq)(archivedReminders.id, id));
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
      const list = await database.select().from(estimates).where((0, import_drizzle_orm2.eq)(estimates.clinicId, clinicId));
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
      const updated = await database.update(estimates).set(req.body).where((0, import_drizzle_orm2.eq)(estimates.id, id)).returning();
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
      await database.delete(estimates).where((0, import_drizzle_orm2.eq)(estimates.id, id));
      res.json({ success: true });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    }
  });
  const httpServer = (0, import_node_http.createServer)(app2);
  return httpServer;
}

// server/index.ts
var fs = __toESM(require("fs"));
var path = __toESM(require("path"));
var app = (0, import_express3.default)();
var log = console.log;
function setupCors(app2) {
  app2.use((req, res, next) => {
    const origin = req.header("origin");
    const allowedOrigins = (process.env.ALLOWED_ORIGINS || "").split(",").map((o) => o.trim()).filter(Boolean);
    const isLocalhost = origin?.startsWith("http://localhost:") || origin?.startsWith("http://127.0.0.1:");
    const isDevelopment = process.env.NODE_ENV !== "production";
    const isAllowed = origin && (allowedOrigins.includes(origin) || isDevelopment && isLocalhost);
    if (isAllowed) {
      res.header("Access-Control-Allow-Origin", origin);
      res.header(
        "Access-Control-Allow-Methods",
        "GET, POST, PUT, DELETE, OPTIONS, PATCH"
      );
      res.header("Access-Control-Allow-Headers", "Content-Type, Authorization, X-Webhook-Secret");
      res.header("Access-Control-Allow-Credentials", "true");
    }
    if (req.method === "OPTIONS") {
      return res.sendStatus(200);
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
  setupCors(app);
  setupBodyParsing(app);
  setupRequestLogging(app);
  setupHealthCheck(app);
  configureExpoAndLanding(app);
  const server = await registerRoutes(app);
  setupStaticFiles(app);
  setupErrorHandler(app);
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
})();
