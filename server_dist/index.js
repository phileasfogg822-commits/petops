"use strict";
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __esm = (fn, res) => function __init() {
  return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
};
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc2) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc2 = __getOwnPropDesc(from, key)) || desc2.enumerable });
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

// shared/schema.ts
var schema_exports = {};
__export(schema_exports, {
  AdminSessions: () => AdminSessions,
  activityLogs: () => activityLogs,
  appConfig: () => appConfig,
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
  broadcasts: () => broadcasts,
  clinics: () => clinics,
  dailyReports: () => dailyReports,
  dewormings: () => dewormings,
  diagnoses: () => diagnoses,
  estimates: () => estimates,
  googleCalendarEvents: () => googleCalendarEvents,
  googleCalendarTokens: () => googleCalendarTokens,
  homeAnnouncements: () => homeAnnouncements,
  insertBillSchema: () => insertBillSchema,
  insertClinicSchema: () => insertClinicSchema,
  insertDewormingSchema: () => insertDewormingSchema,
  insertInventorySchema: () => insertInventorySchema,
  insertPatientSchema: () => insertPatientSchema,
  insertPrescriptionSchema: () => insertPrescriptionSchema,
  insertStaffSchema: () => insertStaffSchema,
  insertVaccinationSchema: () => insertVaccinationSchema,
  inventoryItems: () => inventoryItems,
  localSessions: () => localSessions,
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
var import_drizzle_orm, import_pg_core, import_drizzle_zod, import_zod, clinics, localSessions, appConfig, homeAnnouncements, staff, patients, archivedPatients, inventoryItems, prescriptions, archivedPrescriptions, appointments, archivedAppointments, prescriptionItems, archivedPrescriptionItems, bills, billItems, archivedBillItems, archivedBills, walkinInvoices, walkinInvoiceItems, walkinEstimates, walkinEstimateItems, vaccinations, archivedVaccinations, dewormings, archivedDewormings, diagnoses, archivedDiagnoses, procedures, archivedProcedures, reminders, archivedReminders, broadcasts, googleCalendarTokens, googleCalendarEvents, estimates, archivedEstimates, superAdminAccounts, activityLogs, dailyReports, AdminSessions, loginSchema, insertClinicSchema, insertStaffSchema, insertPatientSchema, insertInventorySchema, insertPrescriptionSchema, insertBillSchema, insertVaccinationSchema, insertDewormingSchema;
var init_schema = __esm({
  "shared/schema.ts"() {
    "use strict";
    import_drizzle_orm = require("drizzle-orm");
    import_pg_core = require("drizzle-orm/pg-core");
    import_drizzle_zod = require("drizzle-zod");
    import_zod = require("zod");
    clinics = (0, import_pg_core.pgTable)("clinics", {
      id: (0, import_pg_core.varchar)("id").primaryKey().default(import_drizzle_orm.sql`gen_random_uuid()`),
      name: (0, import_pg_core.text)("name").notNull(),
      username: (0, import_pg_core.text)("username").notNull().unique(),
      password: (0, import_pg_core.text)("password").notNull(),
      isActive: (0, import_pg_core.boolean)("is_active").default(true),
      // Desktop (Phase A): true for the built-in demo clinic (clinic-demo).
      // Demo sessions are bound to this clinic only and can never see real rows.
      isDemo: (0, import_pg_core.boolean)("is_demo").default(false).notNull(),
      createdAt: (0, import_pg_core.timestamp)("created_at").defaultNow(),
      lastLoginAt: (0, import_pg_core.timestamp)("last_login_at")
    });
    localSessions = (0, import_pg_core.pgTable)("local_sessions", {
      id: (0, import_pg_core.varchar)("id").primaryKey().default(import_drizzle_orm.sql`gen_random_uuid()`),
      token: (0, import_pg_core.varchar)("token").notNull().unique(),
      clinicId: (0, import_pg_core.varchar)("clinic_id").notNull(),
      isDemo: (0, import_pg_core.boolean)("is_demo").default(false).notNull(),
      expiresAt: (0, import_pg_core.timestamp)("expires_at").notNull(),
      createdAt: (0, import_pg_core.timestamp)("created_at").defaultNow()
    });
    appConfig = (0, import_pg_core.pgTable)("app_config", {
      id: (0, import_pg_core.varchar)("id").primaryKey().default(import_drizzle_orm.sql`gen_random_uuid()`),
      clinicId: (0, import_pg_core.varchar)("clinic_id").notNull(),
      clinicName: (0, import_pg_core.text)("clinic_name"),
      logoUrl: (0, import_pg_core.text)("logo_url"),
      theme: (0, import_pg_core.text)("theme"),
      updatedAt: (0, import_pg_core.timestamp)("updated_at").defaultNow()
    });
    homeAnnouncements = (0, import_pg_core.pgTable)("home_announcements", {
      id: (0, import_pg_core.varchar)("id").primaryKey().default(import_drizzle_orm.sql`gen_random_uuid()`),
      clinicId: (0, import_pg_core.varchar)("clinic_id").notNull(),
      title: (0, import_pg_core.text)("title"),
      message: (0, import_pg_core.text)("message"),
      priority: (0, import_pg_core.integer)("priority").default(0),
      isActive: (0, import_pg_core.boolean)("is_active").default(true),
      createdAt: (0, import_pg_core.timestamp)("created_at").defaultNow(),
      updatedAt: (0, import_pg_core.timestamp)("updated_at").defaultNow()
    });
    staff = (0, import_pg_core.pgTable)("staff", {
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
    patients = (0, import_pg_core.pgTable)("patients", {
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
    archivedPatients = (0, import_pg_core.pgTable)("archived_patients", {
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
    inventoryItems = (0, import_pg_core.pgTable)("inventory_items", {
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
    prescriptions = (0, import_pg_core.pgTable)("prescriptions", {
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
    archivedPrescriptions = (0, import_pg_core.pgTable)("archived_prescriptions", {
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
    appointments = (0, import_pg_core.pgTable)("appointments", {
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
    archivedAppointments = (0, import_pg_core.pgTable)("archived_appointments", {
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
    prescriptionItems = (0, import_pg_core.pgTable)("prescription_items", {
      id: (0, import_pg_core.varchar)("id").primaryKey().default(import_drizzle_orm.sql`gen_random_uuid()`),
      prescriptionId: (0, import_pg_core.varchar)("prescription_id").notNull(),
      inventoryItemId: (0, import_pg_core.varchar)("inventory_item_id").notNull(),
      qty: (0, import_pg_core.integer)("qty").default(1),
      unitPrice: (0, import_pg_core.numeric)("unit_price", { precision: 10, scale: 2 }).notNull(),
      lineTotal: (0, import_pg_core.numeric)("line_total", { precision: 10, scale: 2 }).notNull()
    });
    archivedPrescriptionItems = (0, import_pg_core.pgTable)("archived_prescription_items", {
      id: (0, import_pg_core.varchar)("id").primaryKey().default(import_drizzle_orm.sql`gen_random_uuid()`),
      prescriptionId: (0, import_pg_core.varchar)("prescription_id").notNull(),
      inventoryItemId: (0, import_pg_core.varchar)("inventory_item_id").notNull(),
      qty: (0, import_pg_core.integer)("qty").default(1),
      unitPrice: (0, import_pg_core.numeric)("unit_price", { precision: 10, scale: 2 }).notNull(),
      lineTotal: (0, import_pg_core.numeric)("line_total", { precision: 10, scale: 2 }).notNull(),
      archivedAt: (0, import_pg_core.timestamp)("archived_at").defaultNow()
    });
    bills = (0, import_pg_core.pgTable)("bills", {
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
      isInsuranceClaim: (0, import_pg_core.boolean)("is_insurance_claim").default(false),
      insurancePolicyId: (0, import_pg_core.varchar)("insurance_policy_id"),
      insuranceProviderName: (0, import_pg_core.text)("insurance_provider_name"),
      insuranceCoveragePercent: (0, import_pg_core.numeric)("insurance_coverage_percent", { precision: 5, scale: 2 }),
      insuranceClaimAmount: (0, import_pg_core.numeric)("insurance_claim_amount", { precision: 10, scale: 2 }),
      pdfUrl: (0, import_pg_core.text)("pdf_url"),
      createdAt: (0, import_pg_core.timestamp)("created_at").defaultNow()
    });
    billItems = (0, import_pg_core.pgTable)("bill_items", {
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
    archivedBillItems = (0, import_pg_core.pgTable)("archived_bill_items", {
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
    archivedBills = (0, import_pg_core.pgTable)("archived_bills", {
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
      isInsuranceClaim: (0, import_pg_core.boolean)("is_insurance_claim").default(false),
      insurancePolicyId: (0, import_pg_core.varchar)("insurance_policy_id"),
      insuranceProviderName: (0, import_pg_core.text)("insurance_provider_name"),
      insuranceCoveragePercent: (0, import_pg_core.numeric)("insurance_coverage_percent", { precision: 5, scale: 2 }),
      insuranceClaimAmount: (0, import_pg_core.numeric)("insurance_claim_amount", { precision: 10, scale: 2 }),
      pdfUrl: (0, import_pg_core.text)("pdf_url"),
      createdAt: (0, import_pg_core.timestamp)("created_at").defaultNow(),
      archivedAt: (0, import_pg_core.timestamp)("archived_at").defaultNow()
    });
    walkinInvoices = (0, import_pg_core.pgTable)("walkin_invoices", {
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
      isInsuranceClaim: (0, import_pg_core.boolean)("is_insurance_claim").default(false),
      insurancePolicyId: (0, import_pg_core.varchar)("insurance_policy_id"),
      insuranceProviderName: (0, import_pg_core.text)("insurance_provider_name"),
      insuranceCoveragePercent: (0, import_pg_core.numeric)("insurance_coverage_percent", { precision: 5, scale: 2 }),
      insuranceClaimAmount: (0, import_pg_core.numeric)("insurance_claim_amount", { precision: 10, scale: 2 }),
      registeredPatientId: (0, import_pg_core.varchar)("registered_patient_id"),
      // If the client was registered as a patient after invoice creation
      pdfUrl: (0, import_pg_core.text)("pdf_url"),
      createdAt: (0, import_pg_core.timestamp)("created_at").defaultNow()
    });
    walkinInvoiceItems = (0, import_pg_core.pgTable)("walkin_invoice_items", {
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
    walkinEstimates = (0, import_pg_core.pgTable)("walkin_estimates", {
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
    walkinEstimateItems = (0, import_pg_core.pgTable)("walkin_estimate_items", {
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
    vaccinations = (0, import_pg_core.pgTable)("vaccinations", {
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
    archivedVaccinations = (0, import_pg_core.pgTable)("archived_vaccinations", {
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
    dewormings = (0, import_pg_core.pgTable)("dewormings", {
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
    archivedDewormings = (0, import_pg_core.pgTable)("archived_dewormings", {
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
    diagnoses = (0, import_pg_core.pgTable)("diagnoses", {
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
    archivedDiagnoses = (0, import_pg_core.pgTable)("archived_diagnoses", {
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
    procedures = (0, import_pg_core.pgTable)("procedures", {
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
    archivedProcedures = (0, import_pg_core.pgTable)("archived_procedures", {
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
    reminders = (0, import_pg_core.pgTable)("reminders", {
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
    archivedReminders = (0, import_pg_core.pgTable)("archived_reminders", {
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
    broadcasts = (0, import_pg_core.pgTable)("broadcasts", {
      id: (0, import_pg_core.varchar)("id").primaryKey().default(import_drizzle_orm.sql`gen_random_uuid()`),
      clinicId: (0, import_pg_core.varchar)("clinic_id").notNull(),
      title: (0, import_pg_core.text)("title").notNull(),
      description: (0, import_pg_core.text)("description"),
      imageUrl: (0, import_pg_core.text)("image_url"),
      type: (0, import_pg_core.text)("type").default("announcement"),
      // offer | announcement | news | emergency | other
      startDate: (0, import_pg_core.timestamp)("start_date").notNull().defaultNow(),
      endDate: (0, import_pg_core.timestamp)("end_date"),
      active: (0, import_pg_core.boolean)("active").default(true),
      createdAt: (0, import_pg_core.timestamp)("created_at").defaultNow(),
      updatedAt: (0, import_pg_core.timestamp)("updated_at").defaultNow()
    });
    googleCalendarTokens = (0, import_pg_core.pgTable)("google_calendar_tokens", {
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
    googleCalendarEvents = (0, import_pg_core.pgTable)("google_calendar_events", {
      id: (0, import_pg_core.varchar)("id").primaryKey().default(import_drizzle_orm.sql`gen_random_uuid()`),
      clinicId: (0, import_pg_core.varchar)("clinic_id").notNull(),
      sourceType: (0, import_pg_core.text)("source_type").notNull(),
      sourceId: (0, import_pg_core.text)("source_id").notNull(),
      eventId: (0, import_pg_core.text)("event_id").notNull(),
      calendarId: (0, import_pg_core.text)("calendar_id").notNull(),
      createdAt: (0, import_pg_core.timestamp)("created_at").defaultNow(),
      updatedAt: (0, import_pg_core.timestamp)("updated_at").defaultNow()
    });
    estimates = (0, import_pg_core.pgTable)("estimates", {
      id: (0, import_pg_core.varchar)("id").primaryKey().default(import_drizzle_orm.sql`gen_random_uuid()`),
      clinicId: (0, import_pg_core.varchar)("clinic_id").notNull(),
      patientId: (0, import_pg_core.varchar)("patient_id").notNull(),
      total: (0, import_pg_core.numeric)("total", { precision: 10, scale: 2 }).notNull(),
      status: (0, import_pg_core.text)("status").default("draft"),
      // draft | approved | rejected
      createdAt: (0, import_pg_core.timestamp)("created_at").defaultNow()
    });
    archivedEstimates = (0, import_pg_core.pgTable)("archived_estimates", {
      id: (0, import_pg_core.varchar)("id").primaryKey().default(import_drizzle_orm.sql`gen_random_uuid()`),
      clinicId: (0, import_pg_core.varchar)("clinic_id").notNull(),
      patientId: (0, import_pg_core.varchar)("patient_id").notNull(),
      total: (0, import_pg_core.numeric)("total", { precision: 10, scale: 2 }).notNull(),
      status: (0, import_pg_core.text)("status").default("draft"),
      createdAt: (0, import_pg_core.timestamp)("created_at").defaultNow(),
      archivedAt: (0, import_pg_core.timestamp)("archived_at").defaultNow()
    });
    superAdminAccounts = (0, import_pg_core.pgTable)("super_admin_accounts", {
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
    activityLogs = (0, import_pg_core.pgTable)("activity_logs", {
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
    dailyReports = (0, import_pg_core.pgTable)("daily_reports", {
      id: (0, import_pg_core.varchar)("id").primaryKey().default(import_drizzle_orm.sql`gen_random_uuid()`),
      reportDate: (0, import_pg_core.text)("report_date").notNull(),
      // YYYY-MM-DD
      clinicId: (0, import_pg_core.varchar)("clinic_id"),
      // NULL for platform-wide aggregate
      metricsData: (0, import_pg_core.jsonb)("metrics_data").notNull(),
      // {totalPatients, newPatients, totalAppointments, newAppointments, totalVaccinations, totalDewormings, totalBills, totalRevenue, ...}
      createdAt: (0, import_pg_core.timestamp)("created_at").defaultNow()
    });
    AdminSessions = (0, import_pg_core.pgTable)("admin_sessions", {
      id: (0, import_pg_core.varchar)("id").primaryKey().default(import_drizzle_orm.sql`gen_random_uuid()`),
      adminId: (0, import_pg_core.varchar)("admin_id").notNull(),
      sessionToken: (0, import_pg_core.text)("session_token").notNull().unique(),
      ipAddress: (0, import_pg_core.text)("ip_address"),
      userAgent: (0, import_pg_core.text)("user_agent"),
      expiresAt: (0, import_pg_core.timestamp)("expires_at").notNull(),
      createdAt: (0, import_pg_core.timestamp)("created_at").defaultNow()
    });
    loginSchema = import_zod.z.object({
      username: import_zod.z.string().min(1),
      password: import_zod.z.string().min(1)
    });
    insertClinicSchema = (0, import_drizzle_zod.createInsertSchema)(clinics).omit({
      id: true,
      createdAt: true,
      lastLoginAt: true
    });
    insertStaffSchema = (0, import_drizzle_zod.createInsertSchema)(staff).omit({
      id: true,
      createdAt: true
    });
    insertPatientSchema = (0, import_drizzle_zod.createInsertSchema)(patients).omit({
      id: true,
      createdAt: true,
      updatedAt: true
    });
    insertInventorySchema = (0, import_drizzle_zod.createInsertSchema)(inventoryItems).omit({
      id: true,
      createdAt: true,
      updatedAt: true
    });
    insertPrescriptionSchema = (0, import_drizzle_zod.createInsertSchema)(prescriptions).omit({
      id: true,
      createdAt: true
    });
    insertBillSchema = (0, import_drizzle_zod.createInsertSchema)(bills).omit({
      id: true,
      createdAt: true
    });
    insertVaccinationSchema = (0, import_drizzle_zod.createInsertSchema)(vaccinations).omit({
      id: true,
      createdAt: true,
      updatedAt: true
    });
    insertDewormingSchema = (0, import_drizzle_zod.createInsertSchema)(dewormings).omit({
      id: true,
      createdAt: true,
      updatedAt: true
    });
  }
});

// server/db.ts
var db_exports = {};
__export(db_exports, {
  db: () => db,
  pool: () => pool
});
var import_node_postgres, import_pg, Pool, pool, db;
var init_db = __esm({
  "server/db.ts"() {
    "use strict";
    import_node_postgres = require("drizzle-orm/node-postgres");
    import_pg = __toESM(require("pg"));
    init_schema();
    ({ Pool } = import_pg.default);
    pool = new Pool({
      connectionString: process.env.DATABASE_URL
    });
    db = (0, import_node_postgres.drizzle)(pool, { schema: schema_exports });
  }
});

// server/index.ts
var import_dotenv = __toESM(require("dotenv"));
var import_express3 = __toESM(require("express"));
var import_drizzle_orm5 = require("drizzle-orm");

// server/routes.ts
var import_node_http = require("node:http");
var import_node_fs = require("node:fs");
var fsSync = __toESM(require("node:fs"));
var path = __toESM(require("node:path"));
init_db();
init_schema();
var import_drizzle_orm4 = require("drizzle-orm");

// server/auth/auth.routes.ts
var import_express = require("express");
var import_express2 = __toESM(require("express"));
var import_crypto = __toESM(require("crypto"));
var import_bcryptjs = __toESM(require("bcryptjs"));
var import_drizzle_orm2 = require("drizzle-orm");
init_db();
init_schema();
var router = (0, import_express.Router)();
router.use(import_express2.default.json());
var SESSION_TTL_MS = 24 * 60 * 60 * 1e3;
async function createSession(clinicId, isDemo) {
  const token = import_crypto.default.randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS);
  await db.insert(localSessions).values({ token, clinicId, isDemo, expiresAt });
  return { token, expiresAt };
}
async function validateLocalSession(token) {
  const [row] = await db.select().from(localSessions).where((0, import_drizzle_orm2.and)((0, import_drizzle_orm2.eq)(localSessions.token, token), (0, import_drizzle_orm2.gt)(localSessions.expiresAt, /* @__PURE__ */ new Date()))).limit(1);
  if (!row) return null;
  return { clinicId: row.clinicId, isDemo: row.isDemo };
}
async function requireLocalAuth(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Unauthorized \u2014 please sign in" });
  }
  const session = await validateLocalSession(authHeader.substring(7));
  if (!session) {
    return res.status(401).json({ error: "Unauthorized \u2014 session expired, please sign in again" });
  }
  req.sessionClinicId = session.clinicId;
  req.sessionIsDemo = session.isDemo;
  next();
}
function publicClinic(clinic) {
  const { password: _password, ...rest } = clinic;
  return { ...rest, clinicId: clinic.id };
}
async function isSetupDone() {
  const rows = await db.select({ id: clinics.id }).from(clinics).where((0, import_drizzle_orm2.eq)(clinics.isDemo, false)).limit(1);
  return rows.length > 0;
}
router.get("/setup/status", async (_req, res) => {
  try {
    res.json({ setupDone: await isSetupDone() });
  } catch (error) {
    console.error("Setup status error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});
router.post("/setup", async (req, res) => {
  try {
    if (await isSetupDone()) {
      return res.status(403).json({ error: "Setup is already complete" });
    }
    const { clinicName, username, password } = req.body || {};
    if (!clinicName || !username || !password) {
      return res.status(400).json({ error: "Clinic name, username and password are required" });
    }
    if (String(password).length < 6) {
      return res.status(400).json({ error: "Password must be at least 6 characters" });
    }
    const [existing] = await db.select({ id: clinics.id }).from(clinics).where(import_drizzle_orm2.sql`lower(${clinics.username}) = lower(${username})`).limit(1);
    if (existing) {
      return res.status(400).json({ error: "That username is already taken" });
    }
    const passwordHash = await import_bcryptjs.default.hash(String(password), 10);
    const [clinic] = await db.insert(clinics).values({
      name: String(clinicName),
      username: String(username).trim(),
      password: passwordHash,
      isActive: true,
      isDemo: false
    }).returning();
    await db.insert(appConfig).values({ clinicId: clinic.id, clinicName: String(clinicName) });
    const { token } = await createSession(clinic.id, false);
    res.json({ success: true, doctor: publicClinic(clinic), token });
  } catch (error) {
    console.error("Setup error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});
router.post("/login", async (req, res) => {
  try {
    const { username, password } = req.body || {};
    if (!username || !password) {
      return res.status(400).json({ error: "Missing credentials" });
    }
    const [clinic] = await db.select().from(clinics).where(import_drizzle_orm2.sql`lower(${clinics.username}) = lower(${String(username).trim()})`).limit(1);
    if (!clinic) {
      return res.status(401).json({ error: "Invalid credentials" });
    }
    const passwordMatch = await import_bcryptjs.default.compare(String(password), clinic.password);
    if (!passwordMatch) {
      return res.status(401).json({ error: "Invalid credentials" });
    }
    if (clinic.isActive === false) {
      return res.status(403).json({ error: "Account is deactivated" });
    }
    await db.update(clinics).set({ lastLoginAt: /* @__PURE__ */ new Date() }).where((0, import_drizzle_orm2.eq)(clinics.id, clinic.id));
    const { token } = await createSession(clinic.id, clinic.isDemo);
    res.json({ success: true, doctor: publicClinic(clinic), token });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});
router.post("/demo", async (_req, res) => {
  try {
    const [clinic] = await db.select().from(clinics).where((0, import_drizzle_orm2.eq)(clinics.isDemo, true)).limit(1);
    if (!clinic) {
      return res.status(404).json({ error: "Demo is not available on this install" });
    }
    const { token } = await createSession(clinic.id, true);
    res.json({ success: true, doctor: publicClinic(clinic), token });
  } catch (error) {
    console.error("Demo login error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});
router.post("/logout", async (req, res) => {
  try {
    const authHeader = req.headers.authorization;
    if (authHeader?.startsWith("Bearer ")) {
      await db.delete(localSessions).where((0, import_drizzle_orm2.eq)(localSessions.token, authHeader.substring(7)));
    }
    res.json({ success: true });
  } catch (error) {
    console.error("Logout error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});
router.post("/change-password", requireLocalAuth, async (req, res) => {
  try {
    if (req.sessionIsDemo) {
      return res.status(403).json({ error: "The demo account password cannot be changed" });
    }
    const { oldPassword, newPassword } = req.body || {};
    if (!oldPassword || !newPassword || String(newPassword).length < 6) {
      return res.status(400).json({ error: "Current and new password (min 6 characters) are required" });
    }
    const clinicId = req.sessionClinicId;
    const [clinic] = await db.select().from(clinics).where((0, import_drizzle_orm2.eq)(clinics.id, clinicId)).limit(1);
    if (!clinic) return res.status(404).json({ error: "Account not found" });
    const ok = await import_bcryptjs.default.compare(String(oldPassword), clinic.password);
    if (!ok) return res.status(401).json({ error: "Current password is incorrect" });
    await db.update(clinics).set({ password: await import_bcryptjs.default.hash(String(newPassword), 10) }).where((0, import_drizzle_orm2.eq)(clinics.id, clinicId));
    const authHeader = req.headers.authorization || "";
    await db.delete(localSessions).where((0, import_drizzle_orm2.and)((0, import_drizzle_orm2.eq)(localSessions.clinicId, clinicId), import_drizzle_orm2.sql`${localSessions.token} <> ${authHeader.substring(7)}`));
    res.json({ success: true });
  } catch (error) {
    console.error("Change-password error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});
var auth_routes_default = router;

// server/tenantDb.ts
init_db();
async function ensureTenantCoreSchema(database) {
  await database.execute(`
    ALTER TABLE IF EXISTS patients
      ADD COLUMN IF NOT EXISTS is_walk_in BOOLEAN DEFAULT false;

    ALTER TABLE IF EXISTS archived_patients
      ADD COLUMN IF NOT EXISTS is_walk_in BOOLEAN DEFAULT false;

    ALTER TABLE IF EXISTS bills
      ADD COLUMN IF NOT EXISTS billable BOOLEAN DEFAULT true,
      ADD COLUMN IF NOT EXISTS status TEXT,
      ADD COLUMN IF NOT EXISTS paid_amount NUMERIC(10,2),
      ADD COLUMN IF NOT EXISTS balance_amount NUMERIC(10,2),
      ADD COLUMN IF NOT EXISTS ref TEXT,
      ADD COLUMN IF NOT EXISTS date TEXT,
      ADD COLUMN IF NOT EXISTS time TEXT,
      ADD COLUMN IF NOT EXISTS notes TEXT,
      ADD COLUMN IF NOT EXISTS payment_mode TEXT,
      ADD COLUMN IF NOT EXISTS discount_percent NUMERIC(5,2) DEFAULT 0,
      ADD COLUMN IF NOT EXISTS tax_percent NUMERIC(5,2) DEFAULT 0,
      ADD COLUMN IF NOT EXISTS is_insurance_claim BOOLEAN DEFAULT false,
      ADD COLUMN IF NOT EXISTS insurance_policy_id VARCHAR,
      ADD COLUMN IF NOT EXISTS insurance_provider_name TEXT,
      ADD COLUMN IF NOT EXISTS insurance_coverage_percent NUMERIC(5,2),
      ADD COLUMN IF NOT EXISTS insurance_claim_amount NUMERIC(10,2),
      ADD COLUMN IF NOT EXISTS pdf_url TEXT,
      ADD COLUMN IF NOT EXISTS created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP;

    ALTER TABLE IF EXISTS archived_bills
      ADD COLUMN IF NOT EXISTS billable BOOLEAN DEFAULT true,
      ADD COLUMN IF NOT EXISTS status TEXT,
      ADD COLUMN IF NOT EXISTS paid_amount NUMERIC(10,2),
      ADD COLUMN IF NOT EXISTS balance_amount NUMERIC(10,2),
      ADD COLUMN IF NOT EXISTS ref TEXT,
      ADD COLUMN IF NOT EXISTS date TEXT,
      ADD COLUMN IF NOT EXISTS time TEXT,
      ADD COLUMN IF NOT EXISTS notes TEXT,
      ADD COLUMN IF NOT EXISTS payment_mode TEXT,
      ADD COLUMN IF NOT EXISTS discount_percent NUMERIC(5,2) DEFAULT 0,
      ADD COLUMN IF NOT EXISTS tax_percent NUMERIC(5,2) DEFAULT 0,
      ADD COLUMN IF NOT EXISTS is_insurance_claim BOOLEAN DEFAULT false,
      ADD COLUMN IF NOT EXISTS insurance_policy_id VARCHAR,
      ADD COLUMN IF NOT EXISTS insurance_provider_name TEXT,
      ADD COLUMN IF NOT EXISTS insurance_coverage_percent NUMERIC(5,2),
      ADD COLUMN IF NOT EXISTS insurance_claim_amount NUMERIC(10,2),
      ADD COLUMN IF NOT EXISTS pdf_url TEXT,
      ADD COLUMN IF NOT EXISTS created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      ADD COLUMN IF NOT EXISTS archived_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP;

    ALTER TABLE IF EXISTS bill_items
      ADD COLUMN IF NOT EXISTS description TEXT,
      ADD COLUMN IF NOT EXISTS category TEXT,
      ADD COLUMN IF NOT EXISTS qty INTEGER DEFAULT 1,
      ADD COLUMN IF NOT EXISTS discount_percent NUMERIC(5,2) DEFAULT 0,
      ADD COLUMN IF NOT EXISTS discount_amount NUMERIC(10,2) DEFAULT 0,
      ADD COLUMN IF NOT EXISTS line_total NUMERIC(10,2);

    ALTER TABLE IF EXISTS archived_bill_items
      ADD COLUMN IF NOT EXISTS description TEXT,
      ADD COLUMN IF NOT EXISTS category TEXT,
      ADD COLUMN IF NOT EXISTS qty INTEGER DEFAULT 1,
      ADD COLUMN IF NOT EXISTS discount_percent NUMERIC(5,2) DEFAULT 0,
      ADD COLUMN IF NOT EXISTS discount_amount NUMERIC(10,2) DEFAULT 0,
      ADD COLUMN IF NOT EXISTS line_total NUMERIC(10,2),
      ADD COLUMN IF NOT EXISTS archived_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP;

    ALTER TABLE IF EXISTS walkin_invoices
      ADD COLUMN IF NOT EXISTS discount NUMERIC(10,2) DEFAULT 0,
      ADD COLUMN IF NOT EXISTS discount_percent NUMERIC(5,2) DEFAULT 0,
      ADD COLUMN IF NOT EXISTS tax NUMERIC(10,2) DEFAULT 0,
      ADD COLUMN IF NOT EXISTS tax_percent NUMERIC(5,2) DEFAULT 0,
      ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'issued',
      ADD COLUMN IF NOT EXISTS paid_amount NUMERIC(10,2) DEFAULT 0,
      ADD COLUMN IF NOT EXISTS balance_amount NUMERIC(10,2) DEFAULT 0,
      ADD COLUMN IF NOT EXISTS ref TEXT,
      ADD COLUMN IF NOT EXISTS date TEXT,
      ADD COLUMN IF NOT EXISTS time TEXT,
      ADD COLUMN IF NOT EXISTS notes TEXT,
      ADD COLUMN IF NOT EXISTS payment_mode TEXT,
      ADD COLUMN IF NOT EXISTS is_insurance_claim BOOLEAN DEFAULT false,
      ADD COLUMN IF NOT EXISTS insurance_policy_id VARCHAR,
      ADD COLUMN IF NOT EXISTS insurance_provider_name TEXT,
      ADD COLUMN IF NOT EXISTS insurance_coverage_percent NUMERIC(5,2),
      ADD COLUMN IF NOT EXISTS insurance_claim_amount NUMERIC(10,2),
      ADD COLUMN IF NOT EXISTS registered_patient_id VARCHAR,
      ADD COLUMN IF NOT EXISTS pdf_url TEXT,
      ADD COLUMN IF NOT EXISTS created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP;

    ALTER TABLE IF EXISTS walkin_invoice_items
      ADD COLUMN IF NOT EXISTS description TEXT,
      ADD COLUMN IF NOT EXISTS category TEXT,
      ADD COLUMN IF NOT EXISTS quantity INTEGER DEFAULT 1,
      ADD COLUMN IF NOT EXISTS discount_percent NUMERIC(5,2) DEFAULT 0,
      ADD COLUMN IF NOT EXISTS discount_amount NUMERIC(10,2) DEFAULT 0,
      ADD COLUMN IF NOT EXISTS line_total NUMERIC(10,2);
  `);
  await database.execute(`
    CREATE TABLE IF NOT EXISTS walkin_invoices (
      id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
      clinic_id VARCHAR NOT NULL,
      client_name TEXT NOT NULL,
      staff_id VARCHAR NOT NULL,
      subtotal NUMERIC(10,2) NOT NULL,
      discount NUMERIC(10,2) DEFAULT 0,
      discount_percent NUMERIC(5,2) DEFAULT 0,
      tax NUMERIC(10,2) DEFAULT 0,
      tax_percent NUMERIC(5,2) DEFAULT 0,
      total NUMERIC(10,2) NOT NULL,
      status TEXT DEFAULT 'issued',
      paid_amount NUMERIC(10,2) DEFAULT 0,
      balance_amount NUMERIC(10,2) DEFAULT 0,
      ref TEXT,
      date TEXT,
      time TEXT,
      notes TEXT,
      payment_mode TEXT,
      is_insurance_claim BOOLEAN DEFAULT false,
      insurance_policy_id VARCHAR,
      insurance_provider_name TEXT,
      insurance_coverage_percent NUMERIC(5,2),
      insurance_claim_amount NUMERIC(10,2),
      registered_patient_id VARCHAR,
      pdf_url TEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS walkin_invoice_items (
      id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
      invoice_id VARCHAR NOT NULL,
      inventory_item_id VARCHAR NOT NULL,
      description TEXT,
      category TEXT,
      quantity INTEGER DEFAULT 1,
      unit_price NUMERIC(10,2) NOT NULL,
      discount_percent NUMERIC(5,2) DEFAULT 0,
      discount_amount NUMERIC(10,2) DEFAULT 0,
      line_total NUMERIC(10,2) NOT NULL
    );

    CREATE TABLE IF NOT EXISTS broadcasts (
      id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
      clinic_id VARCHAR NOT NULL,
      title TEXT NOT NULL,
      description TEXT,
      image_url TEXT,
      type TEXT DEFAULT 'announcement',
      start_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      end_date TIMESTAMP,
      active BOOLEAN DEFAULT true,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `);
}
var schemaEnsured = false;
async function getTenantDb(_clinicId) {
  if (!schemaEnsured) {
    await ensureTenantCoreSchema(db);
    schemaEnsured = true;
  }
  return db;
}
function releaseTenantDb(_clinicId) {
  return;
}
async function closeAllPools() {
  return;
}

// server/googleCalendar.ts
var import_googleapis = require("googleapis");
var import_drizzle_orm3 = require("drizzle-orm");
init_schema();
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
  const existing = await database.select().from(googleCalendarTokens).where((0, import_drizzle_orm3.eq)(googleCalendarTokens.clinicId, clinicId));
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
    }).where((0, import_drizzle_orm3.eq)(googleCalendarTokens.clinicId, clinicId));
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
  const tokens = await database.select().from(googleCalendarTokens).where((0, import_drizzle_orm3.eq)(googleCalendarTokens.clinicId, clinicId));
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
    }).where((0, import_drizzle_orm3.eq)(googleCalendarTokens.clinicId, clinicId));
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
    (0, import_drizzle_orm3.and)(
      (0, import_drizzle_orm3.eq)(googleCalendarEvents.clinicId, clinicId),
      (0, import_drizzle_orm3.eq)(googleCalendarEvents.sourceType, sourceType),
      (0, import_drizzle_orm3.eq)(googleCalendarEvents.sourceId, sourceId)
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
    await database.update(googleCalendarEvents).set({ updatedAt: /* @__PURE__ */ new Date() }).where((0, import_drizzle_orm3.eq)(googleCalendarEvents.id, record.id));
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
    (0, import_drizzle_orm3.and)(
      (0, import_drizzle_orm3.eq)(googleCalendarEvents.clinicId, clinicId),
      (0, import_drizzle_orm3.eq)(googleCalendarEvents.sourceType, sourceType),
      (0, import_drizzle_orm3.eq)(googleCalendarEvents.sourceId, sourceId)
    )
  );
  const record = Array.isArray(existing) ? existing[0] : void 0;
  if (!record?.eventId) return;
  await calendar.events.delete({
    calendarId,
    eventId: record.eventId
  });
  await database.delete(googleCalendarEvents).where((0, import_drizzle_orm3.eq)(googleCalendarEvents.id, record.id));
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
    const patientRecords = await database.select().from(patients).where((0, import_drizzle_orm3.and)((0, import_drizzle_orm3.eq)(patients.id, appointmentPatientId), (0, import_drizzle_orm3.eq)(patients.clinicId, clinicId)));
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
    const byId = await database.select().from(staff).where((0, import_drizzle_orm3.and)((0, import_drizzle_orm3.eq)(staff.id, String(assignedStaffValue)), (0, import_drizzle_orm3.eq)(staff.clinicId, clinicId)));
    matchedStaff = byId?.[0];
    if (!matchedStaff) {
      const byName = await database.select().from(staff).where((0, import_drizzle_orm3.and)((0, import_drizzle_orm3.eq)(staff.name, String(assignedStaffValue)), (0, import_drizzle_orm3.eq)(staff.clinicId, clinicId)));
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
    const patientRecords = await database.select().from(patients).where((0, import_drizzle_orm3.and)((0, import_drizzle_orm3.eq)(patients.id, vaccinationPatientId), (0, import_drizzle_orm3.eq)(patients.clinicId, clinicId)));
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
    const patientRecords = await database.select().from(patients).where((0, import_drizzle_orm3.and)((0, import_drizzle_orm3.eq)(patients.id, dewormingPatientId), (0, import_drizzle_orm3.eq)(patients.clinicId, clinicId)));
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
    database.select().from(appointments).where((0, import_drizzle_orm3.eq)(appointments.clinicId, clinicId)),
    database.select().from(vaccinations).where((0, import_drizzle_orm3.eq)(vaccinations.clinicId, clinicId)),
    database.select().from(dewormings).where((0, import_drizzle_orm3.eq)(dewormings.clinicId, clinicId)),
    database.select().from(reminders).where((0, import_drizzle_orm3.eq)(reminders.clinicId, clinicId)),
    database.select().from(bills).where((0, import_drizzle_orm3.eq)(bills.clinicId, clinicId)),
    database.select().from(inventoryItems).where((0, import_drizzle_orm3.eq)(inventoryItems.clinicId, clinicId))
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
  const logAdminActivity = async (..._args) => {
  };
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
      return import_drizzle_orm4.sql`null`;
    }
    const json = toJsonb(value);
    return import_drizzle_orm4.sql`cast(${json} as jsonb)`;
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
    return clinicId;
  };
  const getTenantDbForClinic = async (clinicId) => {
    const tenantKey = await resolveTenantKeyForClinic(clinicId);
    const tenantDb = await getTenantDb(tenantKey);
    return { tenantDb, tenantKey };
  };
  const ensureInsuranceTables = async (database) => {
    await database.execute(import_drizzle_orm4.sql`
      CREATE TABLE IF NOT EXISTS pet_insurance (
        id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
        clinic_id VARCHAR NOT NULL,
        pet_id VARCHAR NOT NULL,
        provider_name TEXT NOT NULL,
        policy_number TEXT NOT NULL,
        coverage_type TEXT,
        start_date TEXT,
        end_date TEXT,
        claim_contact_email TEXT,
        policy_document_url TEXT,
        notes TEXT,
        deductible_amount NUMERIC(10,2),
        annual_limit NUMERIC(10,2),
        co_pay_percentage NUMERIC(5,2),
        active_status BOOLEAN DEFAULT true,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    await database.execute(import_drizzle_orm4.sql`
      ALTER TABLE pet_insurance
      ADD COLUMN IF NOT EXISTS attachments JSONB
    `);
    await database.execute(import_drizzle_orm4.sql`
      CREATE TABLE IF NOT EXISTS insurance_documents (
        id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
        clinic_id VARCHAR NOT NULL,
        insurance_id VARCHAR NOT NULL,
        file_name TEXT NOT NULL,
        mime_type TEXT,
        document_url TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    await database.execute(import_drizzle_orm4.sql`
      CREATE TABLE IF NOT EXISTS insurance_claims (
        id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
        clinic_id VARCHAR NOT NULL,
        pet_id VARCHAR NOT NULL,
        visit_id VARCHAR,
        insurance_id VARCHAR,
        bill_id VARCHAR,
        claim_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        claim_amount NUMERIC(10,2) DEFAULT 0,
        claim_status TEXT DEFAULT 'Draft',
        claim_document_url TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
  };
  const ensureWalkinEstimateColumns = async (database) => {
    await database.execute(import_drizzle_orm4.sql`
      ALTER TABLE walkin_estimates
      ADD COLUMN IF NOT EXISTS pdf_url TEXT
    `);
  };
  const ensureBillingInsuranceColumns = async (database) => {
    await database.execute(import_drizzle_orm4.sql`
      ALTER TABLE bills
      ADD COLUMN IF NOT EXISTS is_insurance_claim BOOLEAN DEFAULT false,
      ADD COLUMN IF NOT EXISTS insurance_policy_id VARCHAR,
      ADD COLUMN IF NOT EXISTS insurance_provider_name TEXT,
      ADD COLUMN IF NOT EXISTS insurance_coverage_percent NUMERIC(5,2),
      ADD COLUMN IF NOT EXISTS insurance_claim_amount NUMERIC(10,2)
    `);
    await database.execute(import_drizzle_orm4.sql`
      ALTER TABLE archived_bills
      ADD COLUMN IF NOT EXISTS is_insurance_claim BOOLEAN DEFAULT false,
      ADD COLUMN IF NOT EXISTS insurance_policy_id VARCHAR,
      ADD COLUMN IF NOT EXISTS insurance_provider_name TEXT,
      ADD COLUMN IF NOT EXISTS insurance_coverage_percent NUMERIC(5,2),
      ADD COLUMN IF NOT EXISTS insurance_claim_amount NUMERIC(10,2)
    `);
    await database.execute(import_drizzle_orm4.sql`
      ALTER TABLE walkin_invoices
      ADD COLUMN IF NOT EXISTS is_insurance_claim BOOLEAN DEFAULT false,
      ADD COLUMN IF NOT EXISTS insurance_policy_id VARCHAR,
      ADD COLUMN IF NOT EXISTS insurance_provider_name TEXT,
      ADD COLUMN IF NOT EXISTS insurance_coverage_percent NUMERIC(5,2),
      ADD COLUMN IF NOT EXISTS insurance_claim_amount NUMERIC(10,2)
    `);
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
        stockQty: import_drizzle_orm4.sql`GREATEST(${inventoryItems.stockQty} - ${quantity}, 0)`,
        updatedAt: /* @__PURE__ */ new Date()
      }).where((0, import_drizzle_orm4.and)((0, import_drizzle_orm4.eq)(inventoryItems.id, inventoryItemId), (0, import_drizzle_orm4.eq)(inventoryItems.clinicId, clinicId)));
    }
  };
  app2.use(async (req, res, next) => {
    if (!req.path.startsWith("/api")) return next();
    const skipRoutes = ["/auth/login", "/auth/demo", "/auth/logout", "/auth/setup", "/health", "/version"];
    if (skipRoutes.some((route) => req.path.includes(route))) {
      return next();
    }
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ error: "Unauthorized \u2014 please sign in" });
    }
    const session = await validateLocalSession(authHeader.substring(7));
    if (!session) {
      return res.status(401).json({ error: "Unauthorized \u2014 session expired, please sign in again" });
    }
    const clinicId = session.clinicId;
    req.sessionClinicId = clinicId;
    req.sessionIsDemo = session.isDemo;
    req.clinicId = clinicId;
    try {
      if (typeof req.url === "string") {
        req.url = req.url.replace(/([?&])clinicId=[^&]*/g, `$1clinicId=${encodeURIComponent(clinicId)}`);
      }
      if (req.body && typeof req.body === "object") req.body.clinicId = clinicId;
    } catch {
    }
    try {
      const tenantContext = await getTenantDbForClinic(clinicId);
      req.tenantDb = tenantContext.tenantDb;
      req.tenantKey = tenantContext.tenantKey;
    } catch (error) {
      console.error(`[Tenant] Error loading DB for clinic ${clinicId}:`, error);
      return res.status(400).json({ error: "Invalid or unknown clinic ID" });
    }
    res.on("finish", () => {
      if (req.tenantDb) {
        releaseTenantDb(clinicId);
      }
    });
    next();
  });
  app2.param("clinicId", (req, _res, next, _value) => {
    const sessionClinicId = req.sessionClinicId;
    if (sessionClinicId && req.params) {
      req.params.clinicId = sessionClinicId;
    }
    next();
  });
  app2.use("/api/auth", auth_routes_default);
  const DEMO_CLINIC_ID = "clinic-demo";
  const findDemoSeedFile = () => {
    const candidates = [
      process.env.PETOPS_DEMO_SEED,
      path.resolve(process.cwd(), "electron", "assets", "demo-seed.sql"),
      path.resolve(__dirname, "..", "electron", "assets", "demo-seed.sql"),
      process.resourcesPath ? path.resolve(process.resourcesPath, "demo-seed.sql") : ""
    ].filter(Boolean);
    for (const c of candidates) {
      try {
        if (fsSync.existsSync(c)) return c;
      } catch {
      }
    }
    return null;
  };
  const deleteDemoRows = async (client) => {
    const tables = await client.query(`
      SELECT table_name FROM information_schema.columns
      WHERE table_schema = 'public' AND column_name = 'clinic_id'
    `);
    for (const row of tables.rows) {
      const table = String(row.table_name).replace(/[^a-z0-9_]/g, "");
      if (!table) continue;
      await client.query(`DELETE FROM "${table}" WHERE clinic_id = $1`, [DEMO_CLINIC_ID]);
    }
    await client.query(`DELETE FROM clinics WHERE id = $1`, [DEMO_CLINIC_ID]);
    await client.query(`DELETE FROM local_sessions WHERE clinic_id = $1`, [DEMO_CLINIC_ID]);
  };
  app2.post("/api/demo/reset", requireLocalAuth, async (req, res) => {
    try {
      if (req.sessionIsDemo) {
        return res.status(403).json({ error: "Demo sessions cannot reset the demo data" });
      }
      const seedFile = findDemoSeedFile();
      if (!seedFile) {
        return res.status(500).json({ error: "Demo seed file is missing from this install" });
      }
      const seedSql = await import_node_fs.promises.readFile(seedFile, "utf8");
      const client = await pool.connect();
      try {
        await client.query("BEGIN");
        await deleteDemoRows(client);
        await client.query(seedSql);
        await client.query("COMMIT");
      } catch (error) {
        await client.query("ROLLBACK").catch(() => void 0);
        throw error;
      } finally {
        await client.query("RESET ALL").catch(() => void 0);
        client.release();
      }
      res.json({ success: true });
    } catch (error) {
      console.error("Demo reset error:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });
  app2.post("/api/demo/remove", requireLocalAuth, async (req, res) => {
    try {
      if (req.sessionIsDemo) {
        return res.status(403).json({ error: "Demo sessions cannot remove the demo data" });
      }
      const client = await pool.connect();
      try {
        await client.query("BEGIN");
        await deleteDemoRows(client);
        await client.query(`DELETE FROM clinics WHERE id = $1`, [DEMO_CLINIC_ID]);
        await client.query("COMMIT");
      } catch (error) {
        await client.query("ROLLBACK").catch(() => void 0);
        throw error;
      } finally {
        client.release();
      }
      res.json({ success: true });
    } catch (error) {
      console.error("Demo remove error:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });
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
      await handleGoogleCallback(database, code, state ?? "");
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
      const tokens = await database.select().from(googleCalendarTokens).where((0, import_drizzle_orm4.eq)(googleCalendarTokens.clinicId, clinicId));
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
        await db.update(clinics).set({ name }).where((0, import_drizzle_orm4.eq)(clinics.id, clinicId));
      }
      if (email || phone || specialization) {
        const [staffMember] = await db.select().from(staff).where((0, import_drizzle_orm4.eq)(staff.clinicId, clinicId)).limit(1);
        if (staffMember) {
          const updates = {};
          if (email) updates.email = email;
          if (phone) updates.phone = phone;
          if (specialization) updates.role = specialization;
          await db.update(staff).set(updates).where((0, import_drizzle_orm4.eq)(staff.id, staffMember.id));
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
      const [config] = await db.select().from(appConfig).where((0, import_drizzle_orm4.eq)(appConfig.clinicId, clinicId)).limit(1);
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
      await db.update(appConfig).set({ ...updates, updatedAt: /* @__PURE__ */ new Date() }).where((0, import_drizzle_orm4.eq)(appConfig.clinicId, clinicId));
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
        (0, import_drizzle_orm4.and)(
          (0, import_drizzle_orm4.eq)(homeAnnouncements.clinicId, clinicId),
          (0, import_drizzle_orm4.eq)(homeAnnouncements.isActive, true)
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
      await db.update(homeAnnouncements).set(req.body).where((0, import_drizzle_orm4.eq)(homeAnnouncements.id, id));
      res.json({ success: true });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    }
  });
  app2.delete("/api/announcements/:id", async (req, res) => {
    try {
      const { id } = req.params;
      await db.delete(homeAnnouncements).where((0, import_drizzle_orm4.eq)(homeAnnouncements.id, id));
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
      const [pet] = await database.select().from(patients).where((0, import_drizzle_orm4.eq)(patients.id, id));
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
      const petsList = await database.select().from(patients).where((0, import_drizzle_orm4.eq)(patients.clinicId, clinicId));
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
      const result = await database.update(patients).set(updateData).where((0, import_drizzle_orm4.eq)(patients.id, id)).execute();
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
      const [patient] = await database.select().from(patients).where((0, import_drizzle_orm4.eq)(patients.id, id));
      if (!patient) return res.status(404).json({ error: "Patient not found" });
      const now = /* @__PURE__ */ new Date();
      const reminderIds = [];
      const appointmentIds = [];
      const vaccinationIds = [];
      const dewormingIds = [];
      const billIdsForCalendar = [];
      await database.transaction(async (tx) => {
        await tx.insert(archivedPatients).values({ ...patient, status: "archived" });
        await tx.delete(patients).where((0, import_drizzle_orm4.eq)(patients.id, id));
        const byPatient = (table) => (0, import_drizzle_orm4.and)((0, import_drizzle_orm4.eq)(table.patientId, id), (0, import_drizzle_orm4.eq)(table.clinicId, clinicId));
        const prescriptionsRows = await tx.select().from(prescriptions).where(byPatient(prescriptions));
        if (prescriptionsRows.length) {
          await tx.insert(archivedPrescriptions).values(prescriptionsRows.map((row) => ({ ...row, archivedAt: now })));
          await tx.delete(prescriptions).where(byPatient(prescriptions));
        }
        const prescriptionIds = prescriptionsRows.map((row) => row.id);
        if (prescriptionIds.length) {
          const items = await tx.select().from(prescriptionItems).where((0, import_drizzle_orm4.inArray)(prescriptionItems.prescriptionId, prescriptionIds));
          if (items.length) {
            await tx.insert(archivedPrescriptionItems).values(items.map((row) => ({ ...row, archivedAt: now })));
            await tx.delete(prescriptionItems).where((0, import_drizzle_orm4.inArray)(prescriptionItems.prescriptionId, prescriptionIds));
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
          const items = await tx.select().from(billItems).where((0, import_drizzle_orm4.inArray)(billItems.billId, billIds));
          if (items.length) {
            await tx.insert(archivedBillItems).values(items.map((row) => ({ ...row, archivedAt: now })));
            await tx.delete(billItems).where((0, import_drizzle_orm4.inArray)(billItems.billId, billIds));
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
      const list = await database.select().from(archivedPatients).where((0, import_drizzle_orm4.eq)(archivedPatients.clinicId, clinicId));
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
      const [archived] = await database.select().from(archivedPatients).where((0, import_drizzle_orm4.eq)(archivedPatients.id, id));
      if (!archived) return res.status(404).json({ error: "Archived patient not found" });
      const restoredAppointments = [];
      const restoredVaccinations = [];
      const restoredDewormings = [];
      const restoredBills = [];
      const restoredReminders = [];
      await database.transaction(async (tx) => {
        await tx.insert(patients).values({ ...archived, status: "active" });
        await tx.delete(archivedPatients).where((0, import_drizzle_orm4.eq)(archivedPatients.id, id));
        const byPatient = (table) => (0, import_drizzle_orm4.and)((0, import_drizzle_orm4.eq)(table.patientId, id), (0, import_drizzle_orm4.eq)(table.clinicId, clinicId));
        const archivedPrescriptionsRows = await tx.select().from(archivedPrescriptions).where(byPatient(archivedPrescriptions));
        if (archivedPrescriptionsRows.length) {
          await tx.insert(prescriptions).values(archivedPrescriptionsRows.map(({ archivedAt, ...row }) => row));
          await tx.delete(archivedPrescriptions).where(byPatient(archivedPrescriptions));
        }
        const prescriptionIds = archivedPrescriptionsRows.map((row) => row.id);
        if (prescriptionIds.length) {
          const items = await tx.select().from(archivedPrescriptionItems).where((0, import_drizzle_orm4.inArray)(archivedPrescriptionItems.prescriptionId, prescriptionIds));
          if (items.length) {
            await tx.insert(prescriptionItems).values(items.map(({ archivedAt, ...row }) => row));
            await tx.delete(archivedPrescriptionItems).where((0, import_drizzle_orm4.inArray)(archivedPrescriptionItems.prescriptionId, prescriptionIds));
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
          const items = await tx.select().from(archivedBillItems).where((0, import_drizzle_orm4.inArray)(archivedBillItems.billId, billIds));
          if (items.length) {
            await tx.insert(billItems).values(items.map(({ archivedAt, ...row }) => row));
            await tx.delete(archivedBillItems).where((0, import_drizzle_orm4.inArray)(archivedBillItems.billId, billIds));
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
      const appointmentsList = await database.select().from(appointments).where((0, import_drizzle_orm4.eq)(appointments.clinicId, clinicId));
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
        await database.delete(appointments).where((0, import_drizzle_orm4.and)((0, import_drizzle_orm4.eq)(appointments.id, id), (0, import_drizzle_orm4.eq)(appointments.clinicId, clinicId)));
      } else {
        await database.delete(appointments).where((0, import_drizzle_orm4.eq)(appointments.id, id));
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
        await database.update(appointments).set(updates).where((0, import_drizzle_orm4.and)((0, import_drizzle_orm4.eq)(appointments.id, id), (0, import_drizzle_orm4.eq)(appointments.clinicId, clinicId)));
      } else {
        await database.update(appointments).set(updates).where((0, import_drizzle_orm4.eq)(appointments.id, id));
      }
      if (clinicId) {
        const updated = await database.select().from(appointments).where((0, import_drizzle_orm4.and)((0, import_drizzle_orm4.eq)(appointments.id, id), (0, import_drizzle_orm4.eq)(appointments.clinicId, clinicId)));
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
      const staffList = await database.select().from(staff).where((0, import_drizzle_orm4.eq)(staff.clinicId, clinicId));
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
      const whereClause = clinicId ? (0, import_drizzle_orm4.and)((0, import_drizzle_orm4.eq)(staff.id, id), (0, import_drizzle_orm4.eq)(staff.clinicId, clinicId)) : (0, import_drizzle_orm4.eq)(staff.id, id);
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
      const whereClause = clinicId ? (0, import_drizzle_orm4.and)((0, import_drizzle_orm4.eq)(staff.id, id), (0, import_drizzle_orm4.eq)(staff.clinicId, clinicId)) : (0, import_drizzle_orm4.eq)(staff.id, id);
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
      const items = await database.select().from(inventoryItems).where((0, import_drizzle_orm4.eq)(inventoryItems.clinicId, clinicId));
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
        (0, import_drizzle_orm4.and)(
          (0, import_drizzle_orm4.eq)(inventoryItems.clinicId, clinicId),
          import_drizzle_orm4.sql`lower(${inventoryItems.name}) = lower(${rawName})`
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
        }).where((0, import_drizzle_orm4.and)((0, import_drizzle_orm4.eq)(inventoryItems.id, existingItem.id), (0, import_drizzle_orm4.eq)(inventoryItems.clinicId, clinicId))).returning();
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
      const updated = await database.update(inventoryItems).set(req.body).where((0, import_drizzle_orm4.eq)(inventoryItems.id, id)).returning();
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
      const deleted = await database.delete(inventoryItems).where((0, import_drizzle_orm4.eq)(inventoryItems.id, id)).returning();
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
        stockQty: import_drizzle_orm4.sql`GREATEST(${inventoryItems.stockQty} - ${quantity}, 0)`,
        updatedAt: /* @__PURE__ */ new Date()
      }).where((0, import_drizzle_orm4.and)((0, import_drizzle_orm4.eq)(inventoryItems.id, id), (0, import_drizzle_orm4.eq)(inventoryItems.clinicId, clinicId))).returning();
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
      const list = await database.select().from(prescriptions).where((0, import_drizzle_orm4.eq)(prescriptions.clinicId, clinicId));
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
      const updated = await database.update(prescriptions).set(updates).where((0, import_drizzle_orm4.eq)(prescriptions.id, id)).returning();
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
      await database.delete(prescriptions).where((0, import_drizzle_orm4.eq)(prescriptions.id, id));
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
        const result = await database.execute(import_drizzle_orm4.sql`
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
      const list = await database.select().from(bills).where((0, import_drizzle_orm4.eq)(bills.clinicId, clinicId));
      if (!list.length) {
        res.json(list);
        return;
      }
      const billIds = list.map((row) => row.id);
      const itemsRows = await database.select().from(billItems).where((0, import_drizzle_orm4.inArray)(billItems.billId, billIds));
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
      await ensureBillingInsuranceColumns(database);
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
        const result = await database.execute(import_drizzle_orm4.sql`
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
            is_insurance_claim,
            insurance_policy_id,
            insurance_provider_name,
            insurance_coverage_percent,
            insurance_claim_amount,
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
            ${Boolean(body.isInsuranceClaim)},
            ${toNullable(body.insurancePolicyId)},
            ${toNullable(body.insuranceProviderName)},
            ${toNullable(body.insuranceCoveragePercent)},
            ${toNullable(body.insuranceClaimAmount)},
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
        // Desktop fix: the clinic-001 raw-SQL path defaults staffId to
        // "unknown", but this generic path (used by every other clinic id,
        // including the desktop owner's UUID and clinic-demo) passed
        // undefined and violated the bills.staff_id NOT NULL constraint.
        staffId: body.staffId || body.responsibleStaffId || body.responsible || body.staff || "unknown",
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
        paymentMode: body.paymentMode,
        isInsuranceClaim: Boolean(body.isInsuranceClaim),
        insurancePolicyId: body.insurancePolicyId,
        insuranceProviderName: body.insuranceProviderName,
        insuranceCoveragePercent: body.insuranceCoveragePercent,
        insuranceClaimAmount: body.insuranceClaimAmount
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
      await ensureBillingInsuranceColumns(database);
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
            const priorResult = await database.execute(import_drizzle_orm4.sql`
              select status from bills where id = ${id}
            `);
            const priorRows = priorResult.rows ?? priorResult;
            priorStatus = Array.isArray(priorRows) ? priorRows[0]?.status : priorRows?.status;
          } else {
            const priorRows = await database.select({ status: bills.status }).from(bills).where((0, import_drizzle_orm4.eq)(bills.id, id));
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
        const result = await database.execute(import_drizzle_orm4.sql`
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
            is_insurance_claim = coalesce(${toNullable(body.isInsuranceClaim)}, is_insurance_claim),
            insurance_policy_id = coalesce(${toNullable(body.insurancePolicyId)}, insurance_policy_id),
            insurance_provider_name = coalesce(${toNullable(body.insuranceProviderName)}, insurance_provider_name),
            insurance_coverage_percent = coalesce(${toNullable(body.insuranceCoveragePercent)}, insurance_coverage_percent),
            insurance_claim_amount = coalesce(${toNullable(body.insuranceClaimAmount)}, insurance_claim_amount),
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
        paymentMode: body.paymentMode,
        isInsuranceClaim: body.isInsuranceClaim,
        insurancePolicyId: body.insurancePolicyId,
        insuranceProviderName: body.insuranceProviderName,
        insuranceCoveragePercent: body.insuranceCoveragePercent,
        insuranceClaimAmount: body.insuranceClaimAmount
      };
      Object.keys(updates).forEach((key) => updates[key] === void 0 && delete updates[key]);
      const updated = await database.update(bills).set(updates).where((0, import_drizzle_orm4.eq)(bills.id, id)).returning();
      const bill = Array.isArray(updated) ? updated[0] : updated[0];
      if (!bill) {
        return res.status(404).json({ error: "Bill not found" });
      }
      let itemsForResponse;
      if (body.items !== void 0 && bill?.id) {
        const normalizedItems = normalizeItems(body.items);
        await database.delete(billItems).where((0, import_drizzle_orm4.eq)(billItems.billId, bill.id));
        const billItemRows = buildBillItemRows(bill.id, normalizedItems);
        if (billItemRows.length) {
          await database.insert(billItems).values(billItemRows);
        }
        itemsForResponse = normalizedItems;
      } else if (bill?.id) {
        const rows = await database.select().from(billItems).where((0, import_drizzle_orm4.eq)(billItems.billId, bill.id));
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
      const [bill] = await database.select().from(bills).where((0, import_drizzle_orm4.eq)(bills.id, id));
      if (!bill) return res.status(404).json({ error: "Bill not found" });
      await database.insert(archivedBills).values({ ...bill, archivedAt: /* @__PURE__ */ new Date() });
      await database.delete(bills).where((0, import_drizzle_orm4.eq)(bills.id, id));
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
      const [bill] = await database.select().from(bills).where((0, import_drizzle_orm4.eq)(bills.id, id));
      if (!bill) return res.status(404).json({ error: "Bill not found" });
      await database.insert(archivedBills).values({ ...bill, archivedAt: /* @__PURE__ */ new Date() });
      await database.delete(bills).where((0, import_drizzle_orm4.eq)(bills.id, id));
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
      const list = await database.select().from(archivedBills).where((0, import_drizzle_orm4.eq)(archivedBills.clinicId, clinicId));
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
      const [archived] = await database.select().from(archivedBills).where((0, import_drizzle_orm4.eq)(archivedBills.id, id));
      if (!archived) return res.status(404).json({ error: "Archived bill not found" });
      await database.insert(bills).values({ ...archived });
      await database.delete(archivedBills).where((0, import_drizzle_orm4.eq)(archivedBills.id, id));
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
      const list = await database.select().from(vaccinations).where((0, import_drizzle_orm4.eq)(vaccinations.clinicId, clinicId));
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
      const updated = await database.update(vaccinations).set(updates).where((0, import_drizzle_orm4.eq)(vaccinations.id, id)).returning();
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
      await database.delete(vaccinations).where((0, import_drizzle_orm4.eq)(vaccinations.id, id));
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
      const list = await database.select().from(dewormings).where((0, import_drizzle_orm4.eq)(dewormings.clinicId, clinicId));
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
      const updated = await database.update(dewormings).set(updates).where((0, import_drizzle_orm4.eq)(dewormings.id, id)).returning();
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
      await database.delete(dewormings).where((0, import_drizzle_orm4.eq)(dewormings.id, id));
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
      const list = await database.select().from(diagnoses).where((0, import_drizzle_orm4.eq)(diagnoses.clinicId, clinicId));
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
      await ensureBillingInsuranceColumns(database);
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
      const updated = await database.update(diagnoses).set(updates).where((0, import_drizzle_orm4.eq)(diagnoses.id, id)).returning();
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
      await database.delete(diagnoses).where((0, import_drizzle_orm4.eq)(diagnoses.id, id));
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
      const list = await database.select().from(procedures).where((0, import_drizzle_orm4.eq)(procedures.clinicId, clinicId));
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
      const updated = await database.update(procedures).set(updates).where((0, import_drizzle_orm4.and)((0, import_drizzle_orm4.eq)(procedures.id, id), (0, import_drizzle_orm4.eq)(procedures.clinicId, clinicId))).returning();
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
      await database.delete(procedures).where((0, import_drizzle_orm4.and)((0, import_drizzle_orm4.eq)(procedures.id, id), (0, import_drizzle_orm4.eq)(procedures.clinicId, clinicId)));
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
  app2.get("/api/insurance/:clinicId/:petId", async (req, res) => {
    const clinicId = String(req.params.clinicId);
    const petId = String(req.params.petId);
    const existingTenantDb = req.tenantDb;
    let database = existingTenantDb;
    try {
      if (!database) {
        database = await getTenantDb(clinicId);
      }
      await ensureInsuranceTables(database);
      const result = await database.execute(import_drizzle_orm4.sql`
        SELECT *
        FROM pet_insurance
        WHERE clinic_id = ${clinicId}
          AND pet_id = ${petId}
        ORDER BY created_at DESC
      `);
      res.json(result.rows || []);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    } finally {
      if (!existingTenantDb && database) {
        releaseTenantDb(clinicId);
      }
    }
  });
  app2.get("/api/insurance/active/:clinicId/:petId", async (req, res) => {
    const clinicId = String(req.params.clinicId);
    const petId = String(req.params.petId);
    const existingTenantDb = req.tenantDb;
    let database = existingTenantDb;
    try {
      if (!database) {
        database = await getTenantDb(clinicId);
      }
      await ensureInsuranceTables(database);
      const result = await database.execute(import_drizzle_orm4.sql`
        SELECT *
        FROM pet_insurance
        WHERE clinic_id = ${clinicId}
          AND pet_id = ${petId}
          AND COALESCE(active_status, false) = true
        ORDER BY updated_at DESC, created_at DESC
        LIMIT 1
      `);
      const active = (result.rows || [])[0] || null;
      res.json(active);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    } finally {
      if (!existingTenantDb && database) {
        releaseTenantDb(clinicId);
      }
    }
  });
  app2.post("/api/insurance", async (req, res) => {
    const body = req.body || {};
    const clinicId = body.clinicId || req.clinicId;
    const existingTenantDb = req.tenantDb;
    let database = existingTenantDb;
    try {
      if (!clinicId || !body.petId || !body.providerName || !body.policyNumber) {
        return res.status(400).json({ error: "Missing clinicId, petId, providerName, or policyNumber" });
      }
      if (!database) {
        database = await getTenantDb(clinicId);
      }
      await ensureInsuranceTables(database);
      if (body.activeStatus) {
        await database.execute(import_drizzle_orm4.sql`
          UPDATE pet_insurance
          SET active_status = false,
              updated_at = CURRENT_TIMESTAMP
          WHERE clinic_id = ${clinicId}
            AND pet_id = ${body.petId}
        `);
      }
      const result = await database.execute(import_drizzle_orm4.sql`
        INSERT INTO pet_insurance (
          clinic_id, pet_id, provider_name, policy_number, coverage_type,
          start_date, end_date, claim_contact_email, policy_document_url, attachments,
          notes, deductible_amount, annual_limit, co_pay_percentage, active_status,
          created_at, updated_at
        ) VALUES (
          ${clinicId}, ${body.petId}, ${body.providerName}, ${body.policyNumber}, ${toNullable(body.coverageType)},
          ${toNullable(body.startDate)}, ${toNullable(body.endDate)}, ${toNullable(body.claimContactEmail)}, ${toNullable(body.policyDocumentUrl)}, ${toNullable(body.attachments)},
          ${toNullable(body.notes)}, ${toNullable(body.deductibleAmount)}, ${toNullable(body.annualLimit)}, ${toNullable(body.coPayPercentage)}, ${body.activeStatus !== false},
          CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
        )
        RETURNING *
      `);
      res.json((result.rows || [])[0] || null);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    } finally {
      if (clinicId && !existingTenantDb && database) {
        releaseTenantDb(clinicId);
      }
    }
  });
  app2.put("/api/insurance/:id", async (req, res) => {
    const id = String(req.params.id);
    const body = req.body || {};
    const clinicId = body.clinicId || req.clinicId;
    const existingTenantDb = req.tenantDb;
    let database = existingTenantDb;
    try {
      if (!clinicId || !body.petId) {
        return res.status(400).json({ error: "Missing clinicId or petId" });
      }
      if (!database) {
        database = await getTenantDb(clinicId);
      }
      await ensureInsuranceTables(database);
      if (body.activeStatus) {
        await database.execute(import_drizzle_orm4.sql`
          UPDATE pet_insurance
          SET active_status = false,
              updated_at = CURRENT_TIMESTAMP
          WHERE clinic_id = ${clinicId}
            AND pet_id = ${body.petId}
            AND id <> ${id}
        `);
      }
      const result = await database.execute(import_drizzle_orm4.sql`
        UPDATE pet_insurance
        SET provider_name = ${body.providerName},
            policy_number = ${body.policyNumber},
            coverage_type = ${toNullable(body.coverageType)},
            start_date = ${toNullable(body.startDate)},
            end_date = ${toNullable(body.endDate)},
            claim_contact_email = ${toNullable(body.claimContactEmail)},
            policy_document_url = ${toNullable(body.policyDocumentUrl)},
          attachments = ${toNullable(body.attachments)},
            notes = ${toNullable(body.notes)},
            deductible_amount = ${toNullable(body.deductibleAmount)},
            annual_limit = ${toNullable(body.annualLimit)},
            co_pay_percentage = ${toNullable(body.coPayPercentage)},
            active_status = ${body.activeStatus !== false},
            updated_at = CURRENT_TIMESTAMP
        WHERE id = ${id}
          AND clinic_id = ${clinicId}
        RETURNING *
      `);
      res.json((result.rows || [])[0] || null);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    } finally {
      if (clinicId && !existingTenantDb && database) {
        releaseTenantDb(clinicId);
      }
    }
  });
  app2.post("/api/insurance/:id/upload-document", async (req, res) => {
    const insuranceId = String(req.params.id);
    const body = req.body || {};
    const clinicId = body.clinicId || req.clinicId;
    const existingTenantDb = req.tenantDb;
    let database = existingTenantDb;
    try {
      const fileData = String(body.fileData || "");
      if (!clinicId || !fileData) {
        return res.status(400).json({ error: "Missing clinicId or fileData" });
      }
      if (!database) {
        database = await getTenantDb(clinicId);
      }
      await ensureInsuranceTables(database);
      const fileName = String(body.fileName || `policy-${insuranceId}.txt`).replace(/[^a-zA-Z0-9._-]/g, "_");
      const mimeType = String(body.mimeType || "application/octet-stream");
      const extension = fileName.includes(".") ? fileName.split(".").pop() : "bin";
      const uploadDir = process.env.PETOPS_DATA_DIR ? path.resolve(process.env.PETOPS_DATA_DIR, "uploads", "insurance") : path.resolve(process.cwd(), "public", "uploads", "insurance");
      await import_node_fs.promises.mkdir(uploadDir, { recursive: true });
      const safeBase = `${insuranceId}-${Date.now()}`;
      const serverFileName = `${safeBase}.${extension}`;
      const serverPath = path.join(uploadDir, serverFileName);
      const base64Body = fileData.includes(",") ? fileData.split(",")[1] : fileData;
      const buffer = Buffer.from(base64Body, "base64");
      await import_node_fs.promises.writeFile(serverPath, buffer);
      const documentUrl = `/uploads/insurance/${serverFileName}`;
      const insertedDocument = await database.execute(import_drizzle_orm4.sql`
        INSERT INTO insurance_documents (
          clinic_id,
          insurance_id,
          file_name,
          mime_type,
          document_url,
          created_at
        ) VALUES (
          ${clinicId},
          ${insuranceId},
          ${fileName},
          ${toNullable(mimeType)},
          ${documentUrl},
          CURRENT_TIMESTAMP
        )
        RETURNING *
      `);
      await database.execute(import_drizzle_orm4.sql`
        UPDATE pet_insurance
        SET policy_document_url = ${documentUrl},
            updated_at = CURRENT_TIMESTAMP
        WHERE id = ${insuranceId}
          AND clinic_id = ${clinicId}
      `);
      res.json({
        id: (insertedDocument.rows || [])[0]?.id,
        documentUrl,
        mimeType,
        fileName,
        createdAt: (insertedDocument.rows || [])[0]?.created_at || (/* @__PURE__ */ new Date()).toISOString()
      });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    } finally {
      if (clinicId && !existingTenantDb && database) {
        releaseTenantDb(clinicId);
      }
    }
  });
  app2.get("/api/insurance/:id/documents", async (req, res) => {
    const insuranceId = String(req.params.id);
    const clinicId = req.clinicId || req.query?.clinicId;
    const existingTenantDb = req.tenantDb;
    let database = existingTenantDb;
    try {
      if (!clinicId || !insuranceId) {
        return res.status(400).json({ error: "Missing clinicId or insuranceId" });
      }
      if (!database) {
        database = await getTenantDb(String(clinicId));
      }
      await ensureInsuranceTables(database);
      const result = await database.execute(import_drizzle_orm4.sql`
        SELECT *
        FROM insurance_documents
        WHERE clinic_id = ${String(clinicId)}
          AND insurance_id = ${insuranceId}
        ORDER BY created_at DESC
      `);
      res.json(result.rows || []);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    } finally {
      if (clinicId && !existingTenantDb && database) {
        releaseTenantDb(String(clinicId));
      }
    }
  });
  app2.delete("/api/insurance/:id/documents/:documentId", async (req, res) => {
    const insuranceId = String(req.params.id);
    const documentId = String(req.params.documentId);
    const clinicId = req.clinicId || req.query?.clinicId;
    const existingTenantDb = req.tenantDb;
    let database = existingTenantDb;
    try {
      if (!clinicId || !insuranceId || !documentId) {
        return res.status(400).json({ error: "Missing clinicId, insuranceId or documentId" });
      }
      if (!database) {
        database = await getTenantDb(String(clinicId));
      }
      await ensureInsuranceTables(database);
      const existing = await database.execute(import_drizzle_orm4.sql`
        SELECT *
        FROM insurance_documents
        WHERE id = ${documentId}
          AND insurance_id = ${insuranceId}
          AND clinic_id = ${String(clinicId)}
        LIMIT 1
      `);
      const row = (existing.rows || [])[0];
      if (!row) {
        return res.status(404).json({ error: "Document not found" });
      }
      await database.execute(import_drizzle_orm4.sql`
        DELETE FROM insurance_documents
        WHERE id = ${documentId}
          AND insurance_id = ${insuranceId}
          AND clinic_id = ${String(clinicId)}
      `);
      const nextLatest = await database.execute(import_drizzle_orm4.sql`
        SELECT document_url
        FROM insurance_documents
        WHERE insurance_id = ${insuranceId}
          AND clinic_id = ${String(clinicId)}
        ORDER BY created_at DESC
        LIMIT 1
      `);
      const latestUrl = (nextLatest.rows || [])[0]?.document_url || null;
      await database.execute(import_drizzle_orm4.sql`
        UPDATE pet_insurance
        SET policy_document_url = ${toNullable(latestUrl)},
            updated_at = CURRENT_TIMESTAMP
        WHERE id = ${insuranceId}
          AND clinic_id = ${String(clinicId)}
      `);
      const rawUrl = String(row.document_url || "");
      if (rawUrl.startsWith("/uploads/insurance/")) {
        const serverPath = path.resolve(process.cwd(), "public", rawUrl.replace(/^\//, ""));
        try {
          await import_node_fs.promises.unlink(serverPath);
        } catch {
        }
      }
      res.json({ success: true });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    } finally {
      if (clinicId && !existingTenantDb && database) {
        releaseTenantDb(String(clinicId));
      }
    }
  });
  app2.get("/api/insurance-claims/:clinicId/:petId", async (req, res) => {
    const clinicId = String(req.params.clinicId);
    const petId = String(req.params.petId);
    const existingTenantDb = req.tenantDb;
    let database = existingTenantDb;
    try {
      if (!database) {
        database = await getTenantDb(clinicId);
      }
      await ensureInsuranceTables(database);
      const result = await database.execute(import_drizzle_orm4.sql`
        SELECT *
        FROM insurance_claims
        WHERE clinic_id = ${clinicId}
          AND pet_id = ${petId}
        ORDER BY created_at DESC
      `);
      res.json(result.rows || []);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    } finally {
      if (!existingTenantDb && database) {
        releaseTenantDb(clinicId);
      }
    }
  });
  app2.post("/api/insurance-claims/generate-from-bill", async (req, res) => {
    const body = req.body || {};
    const clinicId = body.clinicId || req.clinicId;
    const petId = body.petId;
    const billId = body.billId;
    const existingTenantDb = req.tenantDb;
    let database = existingTenantDb;
    try {
      if (!clinicId || !petId || !billId) {
        return res.status(400).json({ error: "Missing clinicId, petId, or billId" });
      }
      if (!database) {
        database = await getTenantDb(clinicId);
      }
      await ensureInsuranceTables(database);
      const insuranceResult = await database.execute(import_drizzle_orm4.sql`
        SELECT *
        FROM pet_insurance
        WHERE clinic_id = ${clinicId}
          AND pet_id = ${petId}
          AND COALESCE(active_status, false) = true
        ORDER BY updated_at DESC, created_at DESC
        LIMIT 1
      `);
      const insurance = (insuranceResult.rows || [])[0];
      if (!insurance) {
        return res.status(400).json({ error: "No active insurance policy for this pet" });
      }
      const petResult = await database.execute(import_drizzle_orm4.sql`
        SELECT *
        FROM patients
        WHERE clinic_id = ${clinicId}
          AND id = ${petId}
        LIMIT 1
      `);
      const pet = (petResult.rows || [])[0];
      if (!pet) {
        return res.status(404).json({ error: "Pet not found" });
      }
      const clinicResult = await database.execute(import_drizzle_orm4.sql`
        SELECT *
        FROM clinics
        WHERE id = ${clinicId}
        LIMIT 1
      `);
      const clinic = (clinicResult.rows || [])[0];
      const billResult = await database.execute(import_drizzle_orm4.sql`
        SELECT *
        FROM bills
        WHERE clinic_id = ${clinicId}
          AND id = ${billId}
          AND patient_id = ${petId}
        LIMIT 1
      `);
      const bill = (billResult.rows || [])[0];
      if (!bill) {
        return res.status(404).json({ error: "Bill not found for this pet" });
      }
      const billItemsResult = await database.execute(import_drizzle_orm4.sql`
        SELECT *
        FROM bill_items
        WHERE bill_id = ${billId}
      `);
      const items = billItemsResult.rows || [];
      const diagnosisResult = await database.execute(import_drizzle_orm4.sql`
        SELECT *
        FROM diagnoses
        WHERE clinic_id = ${clinicId}
          AND patient_id = ${petId}
        ORDER BY diagnosed_at DESC, created_at DESC
        LIMIT 1
      `);
      const latestDiagnosis = (diagnosisResult.rows || [])[0];
      const proceduresResult = await database.execute(import_drizzle_orm4.sql`
        SELECT *
        FROM procedures
        WHERE clinic_id = ${clinicId}
          AND patient_id = ${petId}
          AND (scheduled_at::text LIKE ${`${bill.date || ""}%`} OR status = 'completed')
        ORDER BY created_at DESC
        LIMIT 5
      `);
      const latestProcedures = proceduresResult.rows || [];
      const prescriptionsResult = await database.execute(import_drizzle_orm4.sql`
        SELECT *
        FROM prescriptions
        WHERE clinic_id = ${clinicId}
          AND patient_id = ${petId}
        ORDER BY created_at DESC
        LIMIT 5
      `);
      const latestPrescriptions = prescriptionsResult.rows || [];
      const amount = Number(bill.total || 0);
      const claimInsert = await database.execute(import_drizzle_orm4.sql`
        INSERT INTO insurance_claims (
          clinic_id, pet_id, visit_id, insurance_id, bill_id,
          claim_date, claim_amount, claim_status, claim_document_url, created_at
        ) VALUES (
          ${clinicId}, ${petId}, ${toNullable(latestDiagnosis?.id || null)}, ${insurance.id}, ${billId},
          CURRENT_TIMESTAMP, ${amount}, 'Draft', NULL, CURRENT_TIMESTAMP
        )
        RETURNING *
      `);
      const claim = (claimInsert.rows || [])[0] || null;
      const payload = {
        clinic: {
          name: clinic?.name || pet?.clinic || "Clinic",
          address: clinic?.address || pet?.clinic || "",
          contact: clinic?.phone || "",
          vetName: bill?.staff_id || ""
        },
        owner: {
          name: pet.owner_name || "",
          phone: pet.owner_phone || "",
          email: pet.owner_email || ""
        },
        pet: {
          name: pet.pet_name || "",
          species: pet.species || "",
          breed: pet.breed || "",
          age: pet.age || "",
          microchip: pet.microchip_id || ""
        },
        insurance: {
          providerName: insurance.provider_name,
          policyNumber: insurance.policy_number,
          coverageType: insurance.coverage_type || ""
        },
        visit: {
          date: bill.date || latestDiagnosis?.date || "",
          symptoms: latestDiagnosis?.reason_for_visit || "",
          diagnosis: latestDiagnosis?.diagnosis || latestDiagnosis?.diagnosis_name || "",
          treatments: latestProcedures.map((p) => p.procedure_name).filter(Boolean),
          medications: latestPrescriptions.map((p) => p.medicine_name).filter(Boolean)
        },
        invoice: {
          number: bill.ref || bill.id,
          treatmentCost: Number(bill.subtotal || 0),
          medicationCost: items.filter((item) => String(item.category || "").toLowerCase().includes("med")).reduce((sum, item) => sum + Number(item.line_total || 0), 0),
          totalCost: amount
        },
        declaration: {
          vetName: bill?.staff_id || ""
        }
      };
      res.json({ claim, payload });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    } finally {
      if (clinicId && !existingTenantDb && database) {
        releaseTenantDb(clinicId);
      }
    }
  });
  app2.get("/api/broadcasts/:clinicId", async (req, res) => {
    const clinicId = String(req.params.clinicId);
    const existingTenantDb = req.tenantDb;
    let database = existingTenantDb;
    try {
      if (!database) {
        database = await getTenantDb(clinicId);
      }
      const list = await database.select().from(broadcasts).where((0, import_drizzle_orm4.eq)(broadcasts.clinicId, clinicId));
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
  app2.post("/api/broadcasts", async (req, res) => {
    const existingTenantDb = req.tenantDb;
    let database = existingTenantDb || db;
    try {
      const clinicId = req.body?.clinicId || req.clinicId;
      if (!clinicId) {
        return res.status(400).json({ error: "clinicId is required" });
      }
      if (!existingTenantDb) {
        database = await getTenantDb(clinicId);
      }
      const body = req.body || {};
      const normalized = {
        ...body,
        clinicId,
        startDate: body.startDate ? new Date(body.startDate) : /* @__PURE__ */ new Date(),
        endDate: body.endDate ? new Date(body.endDate) : null,
        active: body.active !== false
      };
      const inserted = await database.insert(broadcasts).values(normalized).returning();
      res.json(Array.isArray(inserted) ? inserted[0] : inserted[0]);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    } finally {
      if (!existingTenantDb && database && database !== db && req.body?.clinicId) {
        releaseTenantDb(req.body.clinicId);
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
      const list = await database.select().from(reminders).where((0, import_drizzle_orm4.eq)(reminders.clinicId, clinicId));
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
      const updated = await database.update(reminders).set(normalized).where((0, import_drizzle_orm4.eq)(reminders.id, id)).returning();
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
      const [reminder] = await database.select().from(reminders).where((0, import_drizzle_orm4.eq)(reminders.id, id));
      if (!reminder) return res.status(404).json({ error: "Reminder not found" });
      await database.insert(archivedReminders).values({ ...reminder, archivedAt: /* @__PURE__ */ new Date() });
      await database.delete(reminders).where((0, import_drizzle_orm4.eq)(reminders.id, id));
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
      const list = await database.select().from(archivedReminders).where((0, import_drizzle_orm4.eq)(archivedReminders.clinicId, clinicId));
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
      const [archived] = await database.select().from(archivedReminders).where((0, import_drizzle_orm4.eq)(archivedReminders.id, id));
      if (!archived) return res.status(404).json({ error: "Archived reminder not found" });
      await database.insert(reminders).values({ ...archived });
      await database.delete(archivedReminders).where((0, import_drizzle_orm4.eq)(archivedReminders.id, id));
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
        const result = await database.execute(import_drizzle_orm4.sql`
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
      const list = await database.select().from(estimates).where((0, import_drizzle_orm4.eq)(estimates.clinicId, clinicId));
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
        const result = providedId ? await database.execute(import_drizzle_orm4.sql`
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
            `) : await database.execute(import_drizzle_orm4.sql`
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
        const result = await database.execute(import_drizzle_orm4.sql`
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
      const updated = await database.update(estimates).set(req.body).where((0, import_drizzle_orm4.eq)(estimates.id, id)).returning();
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
      await database.delete(estimates).where((0, import_drizzle_orm4.eq)(estimates.id, id));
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
        query = query.where((0, import_drizzle_orm4.eq)(walkinInvoices.clinicId, clinicId));
      }
      const invoices = await query;
      if (invoices.length > 0) {
        const invoiceIds = invoices.map((inv) => inv.id);
        const items = await database.select().from(walkinInvoiceItems).where((0, import_drizzle_orm4.inArray)(walkinInvoiceItems.invoiceId, invoiceIds));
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
      const invoice = await database.select().from(walkinInvoices).where((0, import_drizzle_orm4.eq)(walkinInvoices.id, id)).limit(1);
      if (Array.isArray(invoice) && invoice.length > 0) {
        const inv = invoice[0];
        const items = await database.select().from(walkinInvoiceItems).where((0, import_drizzle_orm4.eq)(walkinInvoiceItems.invoiceId, id));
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
        isInsuranceClaim: Boolean(body.isInsuranceClaim),
        insurancePolicyId: body.insurancePolicyId || null,
        insuranceProviderName: body.insuranceProviderName || null,
        insuranceCoveragePercent: body.insuranceCoveragePercent ?? null,
        insuranceClaimAmount: body.insuranceClaimAmount ?? null,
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
      await ensureBillingInsuranceColumns(database);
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
      if ("isInsuranceClaim" in body) updates.isInsuranceClaim = body.isInsuranceClaim;
      if ("insurancePolicyId" in body) updates.insurancePolicyId = body.insurancePolicyId;
      if ("insuranceProviderName" in body) updates.insuranceProviderName = body.insuranceProviderName;
      if ("insuranceCoveragePercent" in body) updates.insuranceCoveragePercent = toFiniteNumber(body.insuranceCoveragePercent, void 0);
      if ("insuranceClaimAmount" in body) updates.insuranceClaimAmount = toFiniteNumber(body.insuranceClaimAmount, void 0);
      if ("registeredPatientId" in body) updates.registeredPatientId = body.registeredPatientId;
      if ("paidAmount" in body) updates.paidAmount = body.paidAmount;
      if ("balanceAmount" in body) updates.balanceAmount = body.balanceAmount;
      if ("paymentStatus" in body || "status" in body) updates.status = paymentStatus;
      const updated = await database.update(walkinInvoices).set(updates).where((0, import_drizzle_orm4.eq)(walkinInvoices.id, id)).returning();
      const invoice = Array.isArray(updated) ? updated[0] : updated[0];
      if (!invoice) {
        return res.status(404).json({ error: "Invoice not found" });
      }
      let itemsForResponse;
      if (Array.isArray(body.items)) {
        await database.delete(walkinInvoiceItems).where((0, import_drizzle_orm4.eq)(walkinInvoiceItems.invoiceId, invoice.id));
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
        const rows = await database.select().from(walkinInvoiceItems).where((0, import_drizzle_orm4.eq)(walkinInvoiceItems.invoiceId, invoice.id));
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
      await database.delete(walkinInvoiceItems).where((0, import_drizzle_orm4.eq)(walkinInvoiceItems.invoiceId, id));
      await database.delete(walkinInvoices).where((0, import_drizzle_orm4.eq)(walkinInvoices.id, id));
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
      await ensureWalkinEstimateColumns(database);
      let query = database.select().from(walkinEstimates);
      if (clinicId) {
        query = query.where((0, import_drizzle_orm4.eq)(walkinEstimates.clinicId, clinicId));
      }
      const estimates2 = await query;
      if (estimates2.length > 0) {
        const estimateIds = estimates2.map((est) => est.id);
        const items = await database.select().from(walkinEstimateItems).where((0, import_drizzle_orm4.inArray)(walkinEstimateItems.estimateId, estimateIds));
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
      await ensureWalkinEstimateColumns(database);
      const estimate = await database.select().from(walkinEstimates).where((0, import_drizzle_orm4.eq)(walkinEstimates.id, id)).limit(1);
      if (Array.isArray(estimate) && estimate.length > 0) {
        const est = estimate[0];
        const items = await database.select().from(walkinEstimateItems).where((0, import_drizzle_orm4.eq)(walkinEstimateItems.estimateId, id));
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
      await ensureWalkinEstimateColumns(database);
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
      await ensureWalkinEstimateColumns(database);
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
      const updated = await database.update(walkinEstimates).set(updates).where((0, import_drizzle_orm4.eq)(walkinEstimates.id, id)).returning();
      const estimate = Array.isArray(updated) ? updated[0] : updated[0];
      if (!estimate) {
        return res.status(404).json({ error: "Estimate not found" });
      }
      let itemsForResponse;
      if (Array.isArray(body.items)) {
        await database.delete(walkinEstimateItems).where((0, import_drizzle_orm4.eq)(walkinEstimateItems.estimateId, estimate.id));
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
        const rows = await database.select().from(walkinEstimateItems).where((0, import_drizzle_orm4.eq)(walkinEstimateItems.estimateId, estimate.id));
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
      await ensureWalkinEstimateColumns(database);
      await database.delete(walkinEstimateItems).where((0, import_drizzle_orm4.eq)(walkinEstimateItems.estimateId, id));
      await database.delete(walkinEstimates).where((0, import_drizzle_orm4.eq)(walkinEstimates.id, id));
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
var fs2 = __toESM(require("fs"));
var path2 = __toESM(require("path"));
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
  app2.get("/api/health", async (_req, res) => {
    try {
      const { db: db2 } = await Promise.resolve().then(() => (init_db(), db_exports));
      await db2.execute(import_drizzle_orm5.sql`SELECT 1`);
      res.json({
        status: "ok",
        timestamp: (/* @__PURE__ */ new Date()).toISOString(),
        database: "connected"
      });
    } catch (error) {
      res.status(503).json({
        status: "error",
        timestamp: (/* @__PURE__ */ new Date()).toISOString(),
        database: "unavailable"
      });
    }
  });
  app2.get("/api/version", (_req, res) => {
    res.json({
      name: "PetOps Desktop",
      version: process.env.PETOPS_APP_VERSION || "1.0.0",
      build: process.env.PETOPS_BUILD_SHA || "dev"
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
    const path3 = req.path;
    let capturedJsonResponse = void 0;
    const originalResJson = res.json;
    res.json = function(bodyJson, ...args) {
      capturedJsonResponse = bodyJson;
      return originalResJson.apply(res, [bodyJson, ...args]);
    };
    res.on("finish", () => {
      if (!path3.startsWith("/api")) return;
      const duration = Date.now() - start;
      let logLine = `${req.method} ${path3} ${res.statusCode} in ${duration}ms`;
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
    path2.join(__dirname, "../server/public"),
    path2.join(__dirname, "../public"),
    path2.join(process.cwd(), "server/public"),
    path2.join(process.cwd(), "public")
  ];
  const publicPath = candidatePublicPaths.find((p) => fs2.existsSync(p));
  const faviconCandidates = [
    publicPath ? path2.join(publicPath, "favicon.ico") : null,
    path2.join(__dirname, "../assets/images/favicon.png"),
    path2.join(process.cwd(), "assets/images/favicon.png")
  ].filter(Boolean);
  app2.get("/favicon.ico", (req, res) => {
    const faviconPath = faviconCandidates.find((p) => fs2.existsSync(p));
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
      const indexPath = path2.join(publicPath, "index.html");
      if (fs2.existsSync(indexPath)) {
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
