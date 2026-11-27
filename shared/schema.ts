/*
 * PetOps shared schema — SQLite (Phase B).
 *
 * Ported from Drizzle pg-core (Phase A). Conventions, plan §1.2:
 * - Money is INTEGER cents everywhere (was numeric(10,2)); percent columns
 *   are INTEGER hundredths of a percent (750 = 7.50%). Decimal text only
 *   at the API/CSV boundary; never mix representations.
 * - Timestamps are TEXT ISO strings; defaults are CURRENT_TIMESTAMP.
 * - JSON columns are text({ mode: 'json' }) — stored whole, parsed in JS.
 * - Booleans are integer({ mode: 'boolean' }) (0/1).
 * - PKs are text with crypto.randomUUID() via $defaultFn (SQLite has no
 *   gen_random_uuid()).
 * - Foreign keys are declared with .references() for every column that
 *   provably holds a real id (see the transform script header for the
 *   deliberate omissions: staffId / assignedStaffId / estimates.patientId
 *   hold free-text names or 'unknown'/'default' sentinels in live code).
 *   Archived tables carry NO patientId FK: a row archived on its own
 *   (single bill / single reminder) still points at a LIVE patient, while
 *   a patient-archive moves everything together — no single target table
 *   is correct for both flows. Archived child tables (bill_items,
 *   prescription_items) still reference their archived parents.
 *   Enforced at runtime with PRAGMA foreign_keys = ON (server/db.ts).
 * - Indexes on clinic_id / patient_id / bill_id / staff_id (+ parent ids).
 * - All 41 Phase A tables are kept (the plan's §1.1 cut of
 *   super_admin_accounts / activity_logs / daily_reports / admin_sessions
 *   is NOT applied here — the routes worker owns that call; activity_logs
 *   is also the shape reused for the Phase B audit log). Added in Phase B:
 *   users (§5), pet_insurance / insurance_documents / insurance_claims
 *   (runtime tables, §1.1), user_id + role on local_sessions (§5).
 */

import { sql } from "drizzle-orm";
import {
  sqliteTable,
  text,
  integer,
  index,
  uniqueIndex,
  check,
  foreignKey,
} from "drizzle-orm/sqlite-core";
import { randomUUID } from "node:crypto";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

/* ============================
   CLINIC (AUTH ROOT)
============================ */

export const clinics = sqliteTable("clinics", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => randomUUID()),
  name: text("name").notNull(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  isActive: integer("is_active", { mode: "boolean" }).default(true),
  // Desktop (Phase A): true for the built-in demo clinic (clinic-demo).
  // Demo sessions are bound to this clinic only and can never see real rows.
  isDemo: integer("is_demo", { mode: "boolean" }).default(false).notNull(),
  createdAt: text("created_at").default(sql`CURRENT_TIMESTAMP`),
  lastLoginAt: text("last_login_at"),
});

/* ============================
   USERS (Phase B §5 — per-person logins)
   One row per login user inside a clinic. Roles: admin | doctor | cashier
   (enforced by the DB CHECK below, not just TS). The demo clinic never
   owns users — demo is a passwordless pseudo-role via local_sessions.isDemo.
   The original owner login is migrated from clinics.username/password
   (bcrypt hash copied verbatim) at first Phase B launch; clinics.password
   is NOT dropped in this release.
============================ */

export const users = sqliteTable(
  "users",
  {
    id: text("id").primaryKey().$defaultFn(() => randomUUID()),
    clinicId: text("clinic_id")
      .notNull()
      .references(() => clinics.id),
    username: text("username").notNull(),
    passwordHash: text("password_hash").notNull(),
    role: text("role").notNull(),
    displayName: text("display_name").notNull(),
    staffId: text("staff_id").references(() => staff.id),
    isActive: integer("is_active", { mode: "boolean" }).default(true),
    mustChangePassword: integer("must_change_password", { mode: "boolean" }).default(false),
    // Self-reference via a table-level foreignKey() (not .references(() =>
    // users.id) on the column): a column-level self-reference makes the
    // `users` const reference itself in its own initializer (TS7022).
    createdBy: text("created_by"),
    createdAt: text("created_at").default(sql`CURRENT_TIMESTAMP`),
    lastLoginAt: text("last_login_at"),
  },
  (table) => ({
    clinicUsernameUnique: uniqueIndex("users_clinic_username_unique").on(
      table.clinicId,
      sql`lower(${table.username})`,
    ),
    clinicIdx: index("idx_users_clinic_id").on(table.clinicId),
    staffIdx: index("idx_users_staff_id").on(table.staffId),
    roleCheck: check("users_role_check", sql`role IN ('admin', 'doctor', 'cashier')`),
    createdByFk: foreignKey({
      name: "users_created_by_fk",
      columns: [table.createdBy],
      foreignColumns: [table.id],
    }),
  }),
);


/* ============================
   LOCAL SESSIONS (desktop login)
   One row per login; token is a random 32-byte hex string.
   Replaces the old unsigned `session_<id>_<Date.now()>` tokens.
============================ */
export const localSessions = sqliteTable("local_sessions", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => randomUUID()),
  token: text("token").notNull().unique(),
  clinicId: text("clinic_id").notNull().references(() => clinics.id),
  isDemo: integer("is_demo", { mode: "boolean" }).default(false).notNull(),
  // Phase B (§5): per-user login. NULL = legacy clinic-level session
  // or the passwordless demo session (which also keeps role NULL).
  userId: text("user_id").references(() => users.id),
  role: text("role"),
  expiresAt: text("expires_at").notNull(),
  createdAt: text("created_at").default(sql`CURRENT_TIMESTAMP`),
},
  (table) => ({
    clinicIdIdx: index("idx_local_sessions_clinic_id").on(table.clinicId),
    userIdIdx: index("idx_local_sessions_user_id").on(table.userId),
  })
);

export const appConfig = sqliteTable("app_config", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => randomUUID()),
  clinicId: text("clinic_id").notNull().references(() => clinics.id),
  clinicName: text("clinic_name"),
  logoUrl: text("logo_url"),
  theme: text("theme"),
  updatedAt: text("updated_at").default(sql`CURRENT_TIMESTAMP`),
},
  (table) => ({
    clinicIdIdx: index("idx_app_config_clinic_id").on(table.clinicId),
  })
);

export const homeAnnouncements = sqliteTable("home_announcements", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => randomUUID()),
  clinicId: text("clinic_id").notNull().references(() => clinics.id),
  title: text("title"),
  message: text("message"),
  priority: integer("priority").default(0),
  isActive: integer("is_active", { mode: "boolean" }).default(true),
  createdAt: text("created_at").default(sql`CURRENT_TIMESTAMP`),
  updatedAt: text("updated_at").default(sql`CURRENT_TIMESTAMP`),
},
  (table) => ({
    clinicIdIdx: index("idx_home_announcements_clinic_id").on(table.clinicId),
  })
);

/* ============================
   STAFF (Doctors, Nurses, etc.)
============================ */

export const staff = sqliteTable("staff", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => randomUUID()),
  clinicId: text("clinic_id").notNull().references(() => clinics.id),
  name: text("name").notNull(),
  role: text("role").notNull(), // doctor | nurse | surgeon | attendant
  email: text("email"),
  phone: text("phone"),
  isActive: integer("is_active", { mode: "boolean" }).default(true),
  createdAt: text("created_at").default(sql`CURRENT_TIMESTAMP`),
},
  (table) => ({
    clinicIdIdx: index("idx_staff_clinic_id").on(table.clinicId),
  })
);

/* ============================
   PATIENTS (Pets)
============================ */

export const patients = sqliteTable("patients", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => randomUUID()),
  clinicId: text("clinic_id").notNull().references(() => clinics.id),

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
  neutered: integer("neutered", { mode: "boolean" }),

  ownerName: text("owner_name").notNull(),
  ownerPhone: text("owner_phone"),
  ownerEmail: text("owner_email"),
  ownerAddress: text("owner_address"),
  ownerAddressStructured: text("owner_address_structured", { mode: "json" }),
  emergencyContact: text("emergency_contact", { mode: "json" }),

  assignedStaffId: text("assigned_staff_id").notNull(), // MANDATORY

  registrationDate: text("registration_date"),
  clinic: text("clinic"),
  photoUrl: text("photo_url"),

  medicalAlerts: text("medical_alerts", { mode: "json" }),
  allergies: text("allergies", { mode: "json" }),
  chronicConditions: text("chronic_conditions", { mode: "json" }),
  behavioralWarnings: text("behavioral_warnings", { mode: "json" }),
  vaccinated: integer("vaccinated", { mode: "boolean" }),
  dewormingLastDate: text("deworming_last_date"),
  dewormingNotes: text("deworming_notes"),
  insurance: text("insurance", { mode: "json" }),

  isWalkIn: integer("is_walk_in", { mode: "boolean" }).default(false), // Walk-in customer flag

  status: text("status").default("active"),
  createdAt: text("created_at").default(sql`CURRENT_TIMESTAMP`),
  updatedAt: text("updated_at").default(sql`CURRENT_TIMESTAMP`),
},
  (table) => ({
    clinicIdIdx: index("idx_patients_clinic_id").on(table.clinicId),
  })
);

export const archivedPatients = sqliteTable("archived_patients", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => randomUUID()),
  clinicId: text("clinic_id").notNull().references(() => clinics.id),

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
  neutered: integer("neutered", { mode: "boolean" }),

  ownerName: text("owner_name").notNull(),
  ownerPhone: text("owner_phone"),
  ownerEmail: text("owner_email"),
  ownerAddress: text("owner_address"),
  ownerAddressStructured: text("owner_address_structured", { mode: "json" }),
  emergencyContact: text("emergency_contact", { mode: "json" }),

  assignedStaffId: text("assigned_staff_id").notNull(),

  registrationDate: text("registration_date"),
  clinic: text("clinic"),
  photoUrl: text("photo_url"),

  medicalAlerts: text("medical_alerts", { mode: "json" }),
  allergies: text("allergies", { mode: "json" }),
  chronicConditions: text("chronic_conditions", { mode: "json" }),
  behavioralWarnings: text("behavioral_warnings", { mode: "json" }),
  vaccinated: integer("vaccinated", { mode: "boolean" }),
  dewormingLastDate: text("deworming_last_date"),
  dewormingNotes: text("deworming_notes"),
  insurance: text("insurance", { mode: "json" }),

  isWalkIn: integer("is_walk_in", { mode: "boolean" }).default(false), // Walk-in customer flag

  status: text("status").default("archived"),
  createdAt: text("created_at").default(sql`CURRENT_TIMESTAMP`),
  updatedAt: text("updated_at").default(sql`CURRENT_TIMESTAMP`),
},
  (table) => ({
    clinicIdIdx: index("idx_archived_patients_clinic_id").on(table.clinicId),
  })
);

/* ============================
   INVENTORY
============================ */

export const inventoryItems = sqliteTable("inventory_items", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => randomUUID()),
  clinicId: text("clinic_id").notNull().references(() => clinics.id),

  type: text("type").notNull(), // medicine | test | surgery | procedure
  name: text("name").notNull(),
  category: text("category"),
  barcode: text("barcode"),
  price: integer("price").notNull(),

  stockQty: integer("stock_qty").default(0),
  minStock: integer("min_stock").default(0),
  isActive: integer("is_active", { mode: "boolean" }).default(true),

  createdAt: text("created_at").default(sql`CURRENT_TIMESTAMP`),
  updatedAt: text("updated_at").default(sql`CURRENT_TIMESTAMP`),
},
  (table) => ({
    clinicIdIdx: index("idx_inventory_items_clinic_id").on(table.clinicId),
  })
);

/* ============================
   PRESCRIPTIONS (Rx)
============================ */

export const prescriptions = sqliteTable("prescriptions", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => randomUUID()),
  clinicId: text("clinic_id").notNull().references(() => clinics.id),
  patientId: text("patient_id").notNull().references(() => patients.id),
  medicineName: text("medicine_name").notNull(),
  dosage: text("dosage"),
  frequency: text("frequency"),
  duration: text("duration"),
  staffId: text("staff_id").notNull(),
  date: text("prescription_date"),
  status: text("status"),
  medications: text("medications", { mode: "json" }),

  diagnosis: text("diagnosis"),
  notes: text("notes"),

  createdAt: text("created_at").default(sql`CURRENT_TIMESTAMP`),
},
  (table) => ({
    clinicIdIdx: index("idx_prescriptions_clinic_id").on(table.clinicId),
    patientIdIdx: index("idx_prescriptions_patient_id").on(table.patientId),
    staffIdIdx: index("idx_prescriptions_staff_id").on(table.staffId),
  })
);

export const archivedPrescriptions = sqliteTable("archived_prescriptions", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => randomUUID()),
  clinicId: text("clinic_id").notNull().references(() => clinics.id),
  patientId: text("patient_id").notNull(),
  medicineName: text("medicine_name").notNull(),
  dosage: text("dosage"),
  frequency: text("frequency"),
  duration: text("duration"),
  staffId: text("staff_id").notNull(),
  date: text("prescription_date"),
  status: text("status"),
  medications: text("medications", { mode: "json" }),

  diagnosis: text("diagnosis"),
  notes: text("notes"),

  createdAt: text("created_at").default(sql`CURRENT_TIMESTAMP`),
  archivedAt: text("archived_at").default(sql`CURRENT_TIMESTAMP`),
},
  (table) => ({
    clinicIdIdx: index("idx_archived_prescriptions_clinic_id").on(table.clinicId),
    patientIdIdx: index("idx_archived_prescriptions_patient_id").on(table.patientId),
    staffIdIdx: index("idx_archived_prescriptions_staff_id").on(table.staffId),
  })
);

/* ============================
   APPOINTMENTS
============================ */

export const appointments = sqliteTable("appointments", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => randomUUID()),
  clinicId: text("clinic_id").notNull().references(() => clinics.id),
  patientId: text("patient_id").notNull().references(() => patients.id),
  scheduledAt: text("scheduled_at"),
  type: text("type"),
  assignedStaff: text("assigned_staff"),
  notes: text("notes"),
  status: text("status").default("pending"),
  createdAt: text("created_at").default(sql`CURRENT_TIMESTAMP`),
},
  (table) => ({
    clinicIdIdx: index("idx_appointments_clinic_id").on(table.clinicId),
    patientIdIdx: index("idx_appointments_patient_id").on(table.patientId),
  })
);

export const archivedAppointments = sqliteTable("archived_appointments", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => randomUUID()),
  clinicId: text("clinic_id").notNull().references(() => clinics.id),
  patientId: text("patient_id").notNull(),
  scheduledAt: text("scheduled_at"),
  type: text("type"),
  assignedStaff: text("assigned_staff"),
  notes: text("notes"),
  status: text("status").default("pending"),
  createdAt: text("created_at").default(sql`CURRENT_TIMESTAMP`),
  archivedAt: text("archived_at").default(sql`CURRENT_TIMESTAMP`),
},
  (table) => ({
    clinicIdIdx: index("idx_archived_appointments_clinic_id").on(table.clinicId),
    patientIdIdx: index("idx_archived_appointments_patient_id").on(table.patientId),
  })
);

export const prescriptionItems = sqliteTable("prescription_items", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => randomUUID()),
  prescriptionId: text("prescription_id").notNull().references(() => prescriptions.id),
  inventoryItemId: text("inventory_item_id").notNull().references(() => inventoryItems.id),

  qty: integer("qty").default(1),
  unitPrice: integer("unit_price").notNull(),
  lineTotal: integer("line_total").notNull(),
},
  (table) => ({
    prescriptionIdIdx: index("idx_prescription_items_prescription_id").on(table.prescriptionId),
    inventoryItemIdIdx: index("idx_prescription_items_inventory_item_id").on(table.inventoryItemId),
  })
);

export const archivedPrescriptionItems = sqliteTable("archived_prescription_items", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => randomUUID()),
  prescriptionId: text("prescription_id").notNull().references(() => archivedPrescriptions.id),
  inventoryItemId: text("inventory_item_id").notNull().references(() => inventoryItems.id),

  qty: integer("qty").default(1),
  unitPrice: integer("unit_price").notNull(),
  lineTotal: integer("line_total").notNull(),
  archivedAt: text("archived_at").default(sql`CURRENT_TIMESTAMP`),
},
  (table) => ({
    prescriptionIdIdx: index("idx_archived_prescription_items_prescription_id").on(table.prescriptionId),
    inventoryItemIdIdx: index("idx_archived_prescription_items_inventory_item_id").on(table.inventoryItemId),
  })
);

/* ============================
   PET INSURANCE (runtime tables, plan §1.1/§1.4)
   Created at runtime by ensureInsuranceTables() in Phase A; declared here
   in Phase B so the Drizzle schema and the runtime DDL agree. Money is
   INTEGER cents; co_pay_percentage is INTEGER hundredths of a percent.
============================ */

export const petInsurance = sqliteTable(
  "pet_insurance",
  {
    id: text("id").primaryKey().$defaultFn(() => randomUUID()),
    clinicId: text("clinic_id")
      .notNull()
      .references(() => clinics.id),
    petId: text("pet_id")
      .notNull()
      .references(() => patients.id),
    providerName: text("provider_name").notNull(),
    policyNumber: text("policy_number").notNull(),
    coverageType: text("coverage_type"),
    startDate: text("start_date"),
    endDate: text("end_date"),
    claimContactEmail: text("claim_contact_email"),
    policyDocumentUrl: text("policy_document_url"),
    notes: text("notes"),
    deductibleAmount: integer("deductible_amount"),
    annualLimit: integer("annual_limit"),
    coPayPercentage: integer("co_pay_percentage"),
    activeStatus: integer("active_status", { mode: "boolean" }).default(true),
    attachments: text("attachments", { mode: "json" }),
    createdAt: text("created_at").default(sql`CURRENT_TIMESTAMP`),
    updatedAt: text("updated_at").default(sql`CURRENT_TIMESTAMP`),
  },
  (table) => ({
    clinicIdx: index("idx_pet_insurance_clinic_id").on(table.clinicId),
    petIdx: index("idx_pet_insurance_pet_id").on(table.petId),
  }),
);

export const insuranceDocuments = sqliteTable(
  "insurance_documents",
  {
    id: text("id").primaryKey().$defaultFn(() => randomUUID()),
    clinicId: text("clinic_id")
      .notNull()
      .references(() => clinics.id),
    insuranceId: text("insurance_id")
      .notNull()
      .references(() => petInsurance.id),
    fileName: text("file_name").notNull(),
    mimeType: text("mime_type"),
    documentUrl: text("document_url").notNull(),
    createdAt: text("created_at").default(sql`CURRENT_TIMESTAMP`),
  },
  (table) => ({
    clinicIdx: index("idx_insurance_documents_clinic_id").on(table.clinicId),
    insuranceIdx: index("idx_insurance_documents_insurance_id").on(table.insuranceId),
  }),
);

/* ============================
   BILLING
============================ */

export const bills = sqliteTable("bills", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => randomUUID()),

  clinicId: text("clinic_id").notNull().references(() => clinics.id),
  patientId: text("patient_id").notNull().references(() => patients.id),
  staffId: text("staff_id").notNull(),

  subtotal: integer("subtotal").notNull(),
  discount: integer("discount").default(0),
  discountPercent: integer("discount_percent").default(0),
  tax: integer("tax").default(0),
  taxPercent: integer("tax_percent").default(0),
  total: integer("total").notNull(),
  billable: integer("billable", { mode: "boolean" }).default(true),

  status: text("status"),
  paidAmount: integer("paid_amount"),
  balanceAmount: integer("balance_amount"),
  ref: text("ref"),
  date: text("date"),
  time: text("time"),
  notes: text("notes"),
  paymentMode: text("payment_mode"),
  isInsuranceClaim: integer("is_insurance_claim", { mode: "boolean" }).default(false),
  insurancePolicyId: text("insurance_policy_id"),
  insuranceProviderName: text("insurance_provider_name"),
  insuranceCoveragePercent: integer("insurance_coverage_percent"),
  insuranceClaimAmount: integer("insurance_claim_amount"),

  pdfUrl: text("pdf_url"),
  createdAt: text("created_at").default(sql`CURRENT_TIMESTAMP`),
},
  (table) => ({
    clinicIdIdx: index("idx_bills_clinic_id").on(table.clinicId),
    patientIdIdx: index("idx_bills_patient_id").on(table.patientId),
    staffIdIdx: index("idx_bills_staff_id").on(table.staffId),
  })
);

export const billItems = sqliteTable("bill_items", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => randomUUID()),
  billId: text("bill_id").notNull().references(() => bills.id),

  inventoryItemId: text("inventory_item_id").notNull().references(() => inventoryItems.id),
  description: text("description"),
  category: text("category"),
  qty: integer("qty").default(1),
  unitPrice: integer("unit_price").notNull(),
  discountPercent: integer("discount_percent").default(0),
  discountAmount: integer("discount_amount").default(0),
  lineTotal: integer("line_total").notNull(),
},
  (table) => ({
    billIdIdx: index("idx_bill_items_bill_id").on(table.billId),
    inventoryItemIdIdx: index("idx_bill_items_inventory_item_id").on(table.inventoryItemId),
  })
);

export const archivedBillItems = sqliteTable("archived_bill_items", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => randomUUID()),
  billId: text("bill_id").notNull().references(() => archivedBills.id),

  inventoryItemId: text("inventory_item_id").notNull().references(() => inventoryItems.id),
  description: text("description"),
  category: text("category"),
  qty: integer("qty").default(1),
  unitPrice: integer("unit_price").notNull(),
  discountPercent: integer("discount_percent").default(0),
  discountAmount: integer("discount_amount").default(0),
  lineTotal: integer("line_total").notNull(),
  archivedAt: text("archived_at").default(sql`CURRENT_TIMESTAMP`),
},
  (table) => ({
    billIdIdx: index("idx_archived_bill_items_bill_id").on(table.billId),
    inventoryItemIdIdx: index("idx_archived_bill_items_inventory_item_id").on(table.inventoryItemId),
  })
);

export const archivedBills = sqliteTable("archived_bills", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => randomUUID()),

  clinicId: text("clinic_id").notNull().references(() => clinics.id),
  patientId: text("patient_id").notNull(),
  staffId: text("staff_id").notNull(),

  subtotal: integer("subtotal").notNull(),
  discount: integer("discount").default(0),
  discountPercent: integer("discount_percent").default(0),
  tax: integer("tax").default(0),
  taxPercent: integer("tax_percent").default(0),
  total: integer("total").notNull(),
  billable: integer("billable", { mode: "boolean" }).default(true),

  status: text("status"),
  paidAmount: integer("paid_amount"),
  balanceAmount: integer("balance_amount"),
  ref: text("ref"),
  date: text("date"),
  time: text("time"),
  notes: text("notes"),
  paymentMode: text("payment_mode"),
  isInsuranceClaim: integer("is_insurance_claim", { mode: "boolean" }).default(false),
  insurancePolicyId: text("insurance_policy_id"),
  insuranceProviderName: text("insurance_provider_name"),
  insuranceCoveragePercent: integer("insurance_coverage_percent"),
  insuranceClaimAmount: integer("insurance_claim_amount"),

  pdfUrl: text("pdf_url"),
  createdAt: text("created_at").default(sql`CURRENT_TIMESTAMP`),
  archivedAt: text("archived_at").default(sql`CURRENT_TIMESTAMP`),
},
  (table) => ({
    clinicIdIdx: index("idx_archived_bills_clinic_id").on(table.clinicId),
    patientIdIdx: index("idx_archived_bills_patient_id").on(table.patientId),
    staffIdIdx: index("idx_archived_bills_staff_id").on(table.staffId),
  })
);

export const insuranceClaims = sqliteTable(
  "insurance_claims",
  {
    id: text("id").primaryKey().$defaultFn(() => randomUUID()),
    clinicId: text("clinic_id")
      .notNull()
      .references(() => clinics.id),
    petId: text("pet_id")
      .notNull()
      .references(() => patients.id),
    visitId: text("visit_id"),
    insuranceId: text("insurance_id").references(() => petInsurance.id),
    billId: text("bill_id").references(() => bills.id),
    claimDate: text("claim_date").default(sql`CURRENT_TIMESTAMP`),
    claimAmount: integer("claim_amount").default(0),
    claimStatus: text("claim_status").default("Draft"),
    claimDocumentUrl: text("claim_document_url"),
    createdAt: text("created_at").default(sql`CURRENT_TIMESTAMP`),
  },
  (table) => ({
    clinicIdx: index("idx_insurance_claims_clinic_id").on(table.clinicId),
    petIdx: index("idx_insurance_claims_pet_id").on(table.petId),
    insuranceIdx: index("idx_insurance_claims_insurance_id").on(table.insuranceId),
    billIdx: index("idx_insurance_claims_bill_id").on(table.billId),
  }),
);


/* ============================
   WALK-IN INVOICES (Non-Patient Invoices)
============================ */

export const walkinInvoices = sqliteTable("walkin_invoices", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => randomUUID()),

  clinicId: text("clinic_id").notNull().references(() => clinics.id),
  clientName: text("client_name").notNull(), // Name of walk-in client
  staffId: text("staff_id").notNull(),

  subtotal: integer("subtotal").notNull(),
  discount: integer("discount").default(0),
  discountPercent: integer("discount_percent").default(0),
  tax: integer("tax").default(0),
  taxPercent: integer("tax_percent").default(0),
  total: integer("total").notNull(),

  status: text("status").default("issued"), // issued | partially_paid | paid | cancelled
  paidAmount: integer("paid_amount").default(0),
  balanceAmount: integer("balance_amount").default(0),
  ref: text("ref"),
  date: text("date"),
  time: text("time"),
  notes: text("notes"),
  paymentMode: text("payment_mode"),
  isInsuranceClaim: integer("is_insurance_claim", { mode: "boolean" }).default(false),
  insurancePolicyId: text("insurance_policy_id"),
  insuranceProviderName: text("insurance_provider_name"),
  insuranceCoveragePercent: integer("insurance_coverage_percent"),
  insuranceClaimAmount: integer("insurance_claim_amount"),

  registeredPatientId: text("registered_patient_id").references(() => patients.id), // If the client was registered as a patient after invoice creation

  pdfUrl: text("pdf_url"),
  createdAt: text("created_at").default(sql`CURRENT_TIMESTAMP`),
},
  (table) => ({
    clinicIdIdx: index("idx_walkin_invoices_clinic_id").on(table.clinicId),
    staffIdIdx: index("idx_walkin_invoices_staff_id").on(table.staffId),
  })
);

export const walkinInvoiceItems = sqliteTable("walkin_invoice_items", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => randomUUID()),
  invoiceId: text("invoice_id").notNull().references(() => walkinInvoices.id),

  inventoryItemId: text("inventory_item_id").notNull().references(() => inventoryItems.id),
  description: text("description"),
  category: text("category"), // medication | procedure | vaccination | deworming | service | other
  quantity: integer("quantity").default(1),
  unitPrice: integer("unit_price").notNull(),
  discountPercent: integer("discount_percent").default(0),
  discountAmount: integer("discount_amount").default(0),
  lineTotal: integer("line_total").notNull(),
},
  (table) => ({
    invoiceIdIdx: index("idx_walkin_invoice_items_invoice_id").on(table.invoiceId),
    inventoryItemIdIdx: index("idx_walkin_invoice_items_inventory_item_id").on(table.inventoryItemId),
  })
);

/* ============================
   WALK-IN ESTIMATES
============================ */

export const walkinEstimates = sqliteTable("walkin_estimates", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => randomUUID()),

  clinicId: text("clinic_id").notNull().references(() => clinics.id),
  clientName: text("client_name").notNull(), // Name of walk-in client
  staffId: text("staff_id").notNull(),

  subtotal: integer("subtotal").notNull(),
  discount: integer("discount").default(0),
  discountPercent: integer("discount_percent").default(0),
  tax: integer("tax").default(0),
  taxPercent: integer("tax_percent").default(0),
  total: integer("total").notNull(),

  status: text("status").default("draft"), // draft | quoted | accepted | rejected | cancelled
  ref: text("ref"),
  date: text("date"),
  time: text("time"),
  notes: text("notes"),

  registeredPatientId: text("registered_patient_id").references(() => patients.id), // If the client was registered as a patient after estimate creation

  pdfUrl: text("pdf_url"),
  createdAt: text("created_at").default(sql`CURRENT_TIMESTAMP`),
},
  (table) => ({
    clinicIdIdx: index("idx_walkin_estimates_clinic_id").on(table.clinicId),
    staffIdIdx: index("idx_walkin_estimates_staff_id").on(table.staffId),
  })
);

export const walkinEstimateItems = sqliteTable("walkin_estimate_items", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => randomUUID()),
  estimateId: text("estimate_id").notNull().references(() => walkinEstimates.id),

  inventoryItemId: text("inventory_item_id").notNull().references(() => inventoryItems.id),
  description: text("description"),
  category: text("category"), // medication | procedure | vaccination | deworming | service | other
  quantity: integer("quantity").default(1),
  unitPrice: integer("unit_price").notNull(),
  discountPercent: integer("discount_percent").default(0),
  discountAmount: integer("discount_amount").default(0),
  lineTotal: integer("line_total").notNull(),
},
  (table) => ({
    estimateIdIdx: index("idx_walkin_estimate_items_estimate_id").on(table.estimateId),
    inventoryItemIdIdx: index("idx_walkin_estimate_items_inventory_item_id").on(table.inventoryItemId),
  })
);

/* ============================
   VACCINATIONS
============================ */

export const vaccinations = sqliteTable("vaccinations", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => randomUUID()),
  clinicId: text("clinic_id").notNull().references(() => clinics.id),
  patientId: text("patient_id").notNull().references(() => patients.id),
  staffId: text("staff_id").notNull(),

  vaccineId: text("vaccine_id").references(() => inventoryItems.id), // Reference to inventory item
  vaccineName: text("vaccine_name").notNull(),
  category: text("category").default("Core"), // Core | Non-Core | Optional
  adminDate: text("admin_date"),
  batch: text("batch"),
  expiryDate: text("expiry_date"),
  injectionSite: text("injection_site"),
  notes: text("notes"),
  nextDueDate: text("next_due_date"),
  reminderEnabled: integer("reminder_enabled", { mode: "boolean" }).default(true),
  reminderInterval: text("reminder_interval"), // 1y | 3y | custom
  customInterval: text("custom_interval"),
  billable: integer("billable", { mode: "boolean" }).default(true),
  cost: integer("cost").default(0),
  adminFee: integer("admin_fee").default(0),
  total: integer("total").default(0),
  quantity: integer("quantity").default(0),
  billRef: text("bill_ref"),
  status: text("status"),
  items: text("items", { mode: "json" }),

  createdAt: text("created_at").default(sql`CURRENT_TIMESTAMP`),
  updatedAt: text("updated_at").default(sql`CURRENT_TIMESTAMP`),
},
  (table) => ({
    clinicIdIdx: index("idx_vaccinations_clinic_id").on(table.clinicId),
    patientIdIdx: index("idx_vaccinations_patient_id").on(table.patientId),
    staffIdIdx: index("idx_vaccinations_staff_id").on(table.staffId),
  })
);

export const archivedVaccinations = sqliteTable("archived_vaccinations", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => randomUUID()),
  clinicId: text("clinic_id").notNull().references(() => clinics.id),
  patientId: text("patient_id").notNull(),
  staffId: text("staff_id").notNull(),

  vaccineId: text("vaccine_id").references(() => inventoryItems.id),
  vaccineName: text("vaccine_name").notNull(),
  category: text("category").default("Core"),
  adminDate: text("admin_date"),
  batch: text("batch"),
  expiryDate: text("expiry_date"),
  injectionSite: text("injection_site"),
  notes: text("notes"),
  nextDueDate: text("next_due_date"),
  reminderEnabled: integer("reminder_enabled", { mode: "boolean" }).default(true),
  reminderInterval: text("reminder_interval"),
  customInterval: text("custom_interval"),
  billable: integer("billable", { mode: "boolean" }).default(true),
  cost: integer("cost").default(0),
  adminFee: integer("admin_fee").default(0),
  total: integer("total").default(0),
  quantity: integer("quantity").default(0),
  billRef: text("bill_ref"),
  status: text("status"),
  items: text("items", { mode: "json" }),

  createdAt: text("created_at").default(sql`CURRENT_TIMESTAMP`),
  updatedAt: text("updated_at").default(sql`CURRENT_TIMESTAMP`),
  archivedAt: text("archived_at").default(sql`CURRENT_TIMESTAMP`),
},
  (table) => ({
    clinicIdIdx: index("idx_archived_vaccinations_clinic_id").on(table.clinicId),
    patientIdIdx: index("idx_archived_vaccinations_patient_id").on(table.patientId),
    staffIdIdx: index("idx_archived_vaccinations_staff_id").on(table.staffId),
  })
);

/* ============================
   DEWORMINGS
============================ */

export const dewormings = sqliteTable("dewormings", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => randomUUID()),
  clinicId: text("clinic_id").notNull().references(() => clinics.id),
  patientId: text("patient_id").notNull().references(() => patients.id),
  staffId: text("staff_id").notNull(),

  dewormingId: text("deworming_id").references(() => inventoryItems.id), // Reference to inventory item
  productName: text("product_name").notNull(),
  dewormingName: text("deworming_name").notNull(),
  type: text("type").default("Oral"), // Oral | Injection | Topical
  adminDate: text("admin_date"),
  batch: text("batch"),
  expiryDate: text("expiry_date"),
  notes: text("notes"),
  nextDueDate: text("next_due_date"),
  reminderEnabled: integer("reminder_enabled", { mode: "boolean" }).default(true),
  reminderInterval: text("reminder_interval"), // Monthly | Quarterly | Custom
  billable: integer("billable", { mode: "boolean" }).default(true),
  cost: integer("cost").default(0),
  adminFee: integer("admin_fee").default(0),
  items: text("items", { mode: "json" }),

  createdAt: text("created_at").default(sql`CURRENT_TIMESTAMP`),
  updatedAt: text("updated_at").default(sql`CURRENT_TIMESTAMP`),
},
  (table) => ({
    clinicIdIdx: index("idx_dewormings_clinic_id").on(table.clinicId),
    patientIdIdx: index("idx_dewormings_patient_id").on(table.patientId),
    staffIdIdx: index("idx_dewormings_staff_id").on(table.staffId),
  })
);

export const archivedDewormings = sqliteTable("archived_dewormings", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => randomUUID()),
  clinicId: text("clinic_id").notNull().references(() => clinics.id),
  patientId: text("patient_id").notNull(),
  staffId: text("staff_id").notNull(),

  dewormingId: text("deworming_id").references(() => inventoryItems.id),
  productName: text("product_name").notNull(),
  dewormingName: text("deworming_name").notNull(),
  type: text("type").default("Oral"),
  adminDate: text("admin_date"),
  batch: text("batch"),
  expiryDate: text("expiry_date"),
  notes: text("notes"),
  nextDueDate: text("next_due_date"),
  reminderEnabled: integer("reminder_enabled", { mode: "boolean" }).default(true),
  reminderInterval: text("reminder_interval"),
  billable: integer("billable", { mode: "boolean" }).default(true),
  cost: integer("cost").default(0),
  adminFee: integer("admin_fee").default(0),
  items: text("items", { mode: "json" }),

  createdAt: text("created_at").default(sql`CURRENT_TIMESTAMP`),
  updatedAt: text("updated_at").default(sql`CURRENT_TIMESTAMP`),
  archivedAt: text("archived_at").default(sql`CURRENT_TIMESTAMP`),
},
  (table) => ({
    clinicIdIdx: index("idx_archived_dewormings_clinic_id").on(table.clinicId),
    patientIdIdx: index("idx_archived_dewormings_patient_id").on(table.patientId),
    staffIdIdx: index("idx_archived_dewormings_staff_id").on(table.staffId),
  })
);

/* ============================
   DIAGNOSES
============================ */

export const diagnoses = sqliteTable("diagnoses", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => randomUUID()),
  clinicId: text("clinic_id").notNull().references(() => clinics.id),
  patientId: text("patient_id").notNull().references(() => patients.id),
  diagnosisName: text("diagnosis_name").notNull(),
  diagnosis: text("diagnosis"),
  date: text("diagnosis_date"),
  time: text("diagnosis_time"),
  issueType: text("issue_type"),
  diagnosedBy: text("diagnosed_by"),
  visitType: text("visit_type"),
  reasonForVisit: text("reason_for_visit"),
  subjective: text("subjective", { mode: "json" }),
  objective: text("objective", { mode: "json" }),
  differentials: text("differentials", { mode: "json" }),
  diagnosticCertainty: text("diagnostic_certainty"),
  attachments: text("attachments", { mode: "json" }),
  notes: text("notes"),
  diagnosedAt: text("diagnosed_at").default(sql`CURRENT_TIMESTAMP`),
  createdAt: text("created_at").default(sql`CURRENT_TIMESTAMP`),
},
  (table) => ({
    clinicIdIdx: index("idx_diagnoses_clinic_id").on(table.clinicId),
    patientIdIdx: index("idx_diagnoses_patient_id").on(table.patientId),
  })
);

export const archivedDiagnoses = sqliteTable("archived_diagnoses", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => randomUUID()),
  clinicId: text("clinic_id").notNull().references(() => clinics.id),
  patientId: text("patient_id").notNull(),
  diagnosisName: text("diagnosis_name").notNull(),
  diagnosis: text("diagnosis"),
  date: text("diagnosis_date"),
  time: text("diagnosis_time"),
  issueType: text("issue_type"),
  diagnosedBy: text("diagnosed_by"),
  visitType: text("visit_type"),
  reasonForVisit: text("reason_for_visit"),
  subjective: text("subjective", { mode: "json" }),
  objective: text("objective", { mode: "json" }),
  differentials: text("differentials", { mode: "json" }),
  diagnosticCertainty: text("diagnostic_certainty"),
  attachments: text("attachments", { mode: "json" }),
  notes: text("notes"),
  diagnosedAt: text("diagnosed_at").default(sql`CURRENT_TIMESTAMP`),
  createdAt: text("created_at").default(sql`CURRENT_TIMESTAMP`),
  archivedAt: text("archived_at").default(sql`CURRENT_TIMESTAMP`),
},
  (table) => ({
    clinicIdIdx: index("idx_archived_diagnoses_clinic_id").on(table.clinicId),
    patientIdIdx: index("idx_archived_diagnoses_patient_id").on(table.patientId),
  })
);

/* ============================
   PROCEDURES
============================ */

export const procedures = sqliteTable("procedures", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => randomUUID()),
  clinicId: text("clinic_id").notNull().references(() => clinics.id),
  patientId: text("patient_id").notNull().references(() => patients.id),
  procedureName: text("procedure_name").notNull(),
  performedBy: text("performed_by"),
  category: text("category"),
  description: text("description"),
  followUpNotes: text("follow_up_notes"),
  clinicalNotes: text("clinical_notes"),
  procedureItems: text("procedure_items", { mode: "json" }),
  usedInventoryIds: text("used_inventory_ids", { mode: "json" }),
  durationMinutes: integer("duration_minutes"),
  outcome: text("outcome"),
  notes: text("notes"),
  scheduledAt: text("scheduled_at"),
  status: text("status").default("scheduled"), // scheduled | completed | cancelled
  createdAt: text("created_at").default(sql`CURRENT_TIMESTAMP`),
},
  (table) => ({
    clinicIdIdx: index("idx_procedures_clinic_id").on(table.clinicId),
    patientIdIdx: index("idx_procedures_patient_id").on(table.patientId),
  })
);

export const archivedProcedures = sqliteTable("archived_procedures", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => randomUUID()),
  clinicId: text("clinic_id").notNull().references(() => clinics.id),
  patientId: text("patient_id").notNull(),
  procedureName: text("procedure_name").notNull(),
  performedBy: text("performed_by"),
  category: text("category"),
  description: text("description"),
  followUpNotes: text("follow_up_notes"),
  clinicalNotes: text("clinical_notes"),
  procedureItems: text("procedure_items", { mode: "json" }),
  usedInventoryIds: text("used_inventory_ids", { mode: "json" }),
  durationMinutes: integer("duration_minutes"),
  outcome: text("outcome"),
  notes: text("notes"),
  scheduledAt: text("scheduled_at"),
  status: text("status").default("scheduled"),
  createdAt: text("created_at").default(sql`CURRENT_TIMESTAMP`),
  archivedAt: text("archived_at").default(sql`CURRENT_TIMESTAMP`),
},
  (table) => ({
    clinicIdIdx: index("idx_archived_procedures_clinic_id").on(table.clinicId),
    patientIdIdx: index("idx_archived_procedures_patient_id").on(table.patientId),
  })
);

/* ============================
   REMINDERS
============================ */

export const reminders = sqliteTable("reminders", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => randomUUID()),
  clinicId: text("clinic_id").notNull().references(() => clinics.id),
  patientId: text("patient_id").notNull().references(() => patients.id),
  reminderType: text("reminder_type").notNull(),
  reminderDate: text("reminder_date").notNull(),
  message: text("message"),
  tomorrow: integer("tomorrow", { mode: "boolean" }).default(false),
  status: text("status").default("pending"), // pending | sent | completed
  createdAt: text("created_at").default(sql`CURRENT_TIMESTAMP`),
},
  (table) => ({
    clinicIdIdx: index("idx_reminders_clinic_id").on(table.clinicId),
    patientIdIdx: index("idx_reminders_patient_id").on(table.patientId),
  })
);

export const archivedReminders = sqliteTable("archived_reminders", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => randomUUID()),
  clinicId: text("clinic_id").notNull().references(() => clinics.id),
  patientId: text("patient_id").notNull(),
  reminderType: text("reminder_type").notNull(),
  reminderDate: text("reminder_date").notNull(),
  message: text("message"),
  tomorrow: integer("tomorrow", { mode: "boolean" }).default(false),
  status: text("status").default("pending"),
  createdAt: text("created_at").default(sql`CURRENT_TIMESTAMP`),
  archivedAt: text("archived_at").default(sql`CURRENT_TIMESTAMP`),
},
  (table) => ({
    clinicIdIdx: index("idx_archived_reminders_clinic_id").on(table.clinicId),
    patientIdIdx: index("idx_archived_reminders_patient_id").on(table.patientId),
  })
);

/* ============================
   BROADCASTS / NOTIFICATIONS
============================ */

export const broadcasts = sqliteTable("broadcasts", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => randomUUID()),
  clinicId: text("clinic_id").notNull().references(() => clinics.id),
  title: text("title").notNull(),
  description: text("description"),
  imageUrl: text("image_url"),
  type: text("type").default("announcement"), // offer | announcement | news | emergency | other
  startDate: text("start_date").notNull().default(sql`CURRENT_TIMESTAMP`),
  endDate: text("end_date"),
  active: integer("active", { mode: "boolean" }).default(true),
  createdAt: text("created_at").default(sql`CURRENT_TIMESTAMP`),
  updatedAt: text("updated_at").default(sql`CURRENT_TIMESTAMP`),
},
  (table) => ({
    clinicIdIdx: index("idx_broadcasts_clinic_id").on(table.clinicId),
  })
);

/* ============================
   GOOGLE CALENDAR
============================ */

export const googleCalendarTokens = sqliteTable("google_calendar_tokens", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => randomUUID()),
  clinicId: text("clinic_id").notNull().references(() => clinics.id),
  accessToken: text("access_token"),
  refreshToken: text("refresh_token"),
  scope: text("scope"),
  tokenType: text("token_type"),
  expiryDate: text("expiry_date"),
  calendarId: text("calendar_id"),
  createdAt: text("created_at").default(sql`CURRENT_TIMESTAMP`),
  updatedAt: text("updated_at").default(sql`CURRENT_TIMESTAMP`),
},
  (table) => ({
    clinicIdIdx: index("idx_google_calendar_tokens_clinic_id").on(table.clinicId),
  })
);

export const googleCalendarEvents = sqliteTable("google_calendar_events", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => randomUUID()),
  clinicId: text("clinic_id").notNull().references(() => clinics.id),
  sourceType: text("source_type").notNull(),
  sourceId: text("source_id").notNull(),
  eventId: text("event_id").notNull(),
  calendarId: text("calendar_id").notNull(),
  createdAt: text("created_at").default(sql`CURRENT_TIMESTAMP`),
  updatedAt: text("updated_at").default(sql`CURRENT_TIMESTAMP`),
},
  (table) => ({
    clinicIdIdx: index("idx_google_calendar_events_clinic_id").on(table.clinicId),
  })
);

/* ============================
   ESTIMATES
============================ */

export const estimates = sqliteTable("estimates", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => randomUUID()),
  clinicId: text("clinic_id").notNull().references(() => clinics.id),
  patientId: text("patient_id").notNull(),
  total: integer("total").notNull(),
  status: text("status").default("draft"), // draft | approved | rejected
  createdAt: text("created_at").default(sql`CURRENT_TIMESTAMP`),
},
  (table) => ({
    clinicIdIdx: index("idx_estimates_clinic_id").on(table.clinicId),
    patientIdIdx: index("idx_estimates_patient_id").on(table.patientId),
  })
);

export const archivedEstimates = sqliteTable("archived_estimates", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => randomUUID()),
  clinicId: text("clinic_id").notNull().references(() => clinics.id),
  patientId: text("patient_id").notNull(),
  total: integer("total").notNull(),
  status: text("status").default("draft"),
  createdAt: text("created_at").default(sql`CURRENT_TIMESTAMP`),
  archivedAt: text("archived_at").default(sql`CURRENT_TIMESTAMP`),
},
  (table) => ({
    clinicIdIdx: index("idx_archived_estimates_clinic_id").on(table.clinicId),
    patientIdIdx: index("idx_archived_estimates_patient_id").on(table.patientId),
  })
);

/* ============================
   SUPER ADMIN TABLES (PetOps Only)
============================ */

export const superAdminAccounts = sqliteTable("super_admin_accounts", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => randomUUID()),
  username: text("username").notNull().unique(),
  email: text("email"),
  password: text("password").notNull(),
  name: text("name"),
  role: text("role").default("super_admin"),
  isActive: integer("is_active", { mode: "boolean" }).default(true),
  lastLoginAt: text("last_login_at"),
  createdAt: text("created_at").default(sql`CURRENT_TIMESTAMP`),
  updatedAt: text("updated_at").default(sql`CURRENT_TIMESTAMP`),
});

export const activityLogs = sqliteTable("activity_logs", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => randomUUID()),
  clinicId: text("clinic_id").notNull().references(() => clinics.id),
  actionType: text("action_type").notNull(), // login | create_patient | create_appointment | create_bill | update_bill | delete_patient | etc
  actionUser: text("action_user"), // Clinic username or staff name
  entityType: text("entity_type"), // patient | appointment | bill | staff | etc
  entityId: text("entity_id"),
  description: text("description"),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  timestamp: text("timestamp").default(sql`CURRENT_TIMESTAMP`),
  createdAt: text("created_at").default(sql`CURRENT_TIMESTAMP`),
},
  (table) => ({
    clinicIdIdx: index("idx_activity_logs_clinic_id").on(table.clinicId),
  })
);

export const dailyReports = sqliteTable("daily_reports", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => randomUUID()),
  reportDate: text("report_date").notNull(), // YYYY-MM-DD
  clinicId: text("clinic_id").references(() => clinics.id), // NULL for platform-wide aggregate
  metricsData: text("metrics_data", { mode: "json" }).notNull(), // {totalPatients, newPatients, totalAppointments, newAppointments, totalVaccinations, totalDewormings, totalBills, totalRevenue, ...}
  createdAt: text("created_at").default(sql`CURRENT_TIMESTAMP`),
},
  (table) => ({
    clinicIdIdx: index("idx_daily_reports_clinic_id").on(table.clinicId),
  })
);

export const AdminSessions = sqliteTable("admin_sessions", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => randomUUID()),
  adminId: text("admin_id").notNull().references(() => superAdminAccounts.id),
  sessionToken: text("session_token").notNull().unique(),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  expiresAt: text("expires_at").notNull(),
  createdAt: text("created_at").default(sql`CURRENT_TIMESTAMP`),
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