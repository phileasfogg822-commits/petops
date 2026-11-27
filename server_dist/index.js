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
  insuranceClaims: () => insuranceClaims,
  insuranceDocuments: () => insuranceDocuments,
  inventoryItems: () => inventoryItems,
  localSessions: () => localSessions,
  loginSchema: () => loginSchema,
  patients: () => patients,
  petInsurance: () => petInsurance,
  prescriptionItems: () => prescriptionItems,
  prescriptions: () => prescriptions,
  procedures: () => procedures,
  reminders: () => reminders,
  staff: () => staff,
  superAdminAccounts: () => superAdminAccounts,
  users: () => users,
  vaccinations: () => vaccinations,
  walkinEstimateItems: () => walkinEstimateItems,
  walkinEstimates: () => walkinEstimates,
  walkinInvoiceItems: () => walkinInvoiceItems,
  walkinInvoices: () => walkinInvoices
});
var import_drizzle_orm, import_sqlite_core, import_node_crypto, import_drizzle_zod, import_zod, clinics, users, localSessions, appConfig, homeAnnouncements, staff, patients, archivedPatients, inventoryItems, prescriptions, archivedPrescriptions, appointments, archivedAppointments, prescriptionItems, archivedPrescriptionItems, petInsurance, insuranceDocuments, bills, billItems, archivedBillItems, archivedBills, insuranceClaims, walkinInvoices, walkinInvoiceItems, walkinEstimates, walkinEstimateItems, vaccinations, archivedVaccinations, dewormings, archivedDewormings, diagnoses, archivedDiagnoses, procedures, archivedProcedures, reminders, archivedReminders, broadcasts, googleCalendarTokens, googleCalendarEvents, estimates, archivedEstimates, superAdminAccounts, activityLogs, dailyReports, AdminSessions, loginSchema, insertClinicSchema, insertStaffSchema, insertPatientSchema, insertInventorySchema, insertPrescriptionSchema, insertBillSchema, insertVaccinationSchema, insertDewormingSchema;
var init_schema = __esm({
  "shared/schema.ts"() {
    "use strict";
    import_drizzle_orm = require("drizzle-orm");
    import_sqlite_core = require("drizzle-orm/sqlite-core");
    import_node_crypto = require("node:crypto");
    import_drizzle_zod = require("drizzle-zod");
    import_zod = require("zod");
    clinics = (0, import_sqlite_core.sqliteTable)("clinics", {
      id: (0, import_sqlite_core.text)("id").primaryKey().$defaultFn(() => (0, import_node_crypto.randomUUID)()),
      name: (0, import_sqlite_core.text)("name").notNull(),
      username: (0, import_sqlite_core.text)("username").notNull().unique(),
      password: (0, import_sqlite_core.text)("password").notNull(),
      isActive: (0, import_sqlite_core.integer)("is_active", { mode: "boolean" }).default(true),
      // Desktop (Phase A): true for the built-in demo clinic (clinic-demo).
      // Demo sessions are bound to this clinic only and can never see real rows.
      isDemo: (0, import_sqlite_core.integer)("is_demo", { mode: "boolean" }).default(false).notNull(),
      createdAt: (0, import_sqlite_core.text)("created_at").default(import_drizzle_orm.sql`CURRENT_TIMESTAMP`),
      lastLoginAt: (0, import_sqlite_core.text)("last_login_at")
    });
    users = (0, import_sqlite_core.sqliteTable)(
      "users",
      {
        id: (0, import_sqlite_core.text)("id").primaryKey().$defaultFn(() => (0, import_node_crypto.randomUUID)()),
        clinicId: (0, import_sqlite_core.text)("clinic_id").notNull().references(() => clinics.id),
        username: (0, import_sqlite_core.text)("username").notNull(),
        passwordHash: (0, import_sqlite_core.text)("password_hash").notNull(),
        role: (0, import_sqlite_core.text)("role").notNull(),
        displayName: (0, import_sqlite_core.text)("display_name").notNull(),
        staffId: (0, import_sqlite_core.text)("staff_id").references(() => staff.id),
        isActive: (0, import_sqlite_core.integer)("is_active", { mode: "boolean" }).default(true),
        mustChangePassword: (0, import_sqlite_core.integer)("must_change_password", { mode: "boolean" }).default(false),
        // Self-reference via a table-level foreignKey() (not .references(() =>
        // users.id) on the column): a column-level self-reference makes the
        // `users` const reference itself in its own initializer (TS7022).
        createdBy: (0, import_sqlite_core.text)("created_by"),
        createdAt: (0, import_sqlite_core.text)("created_at").default(import_drizzle_orm.sql`CURRENT_TIMESTAMP`),
        lastLoginAt: (0, import_sqlite_core.text)("last_login_at")
      },
      (table) => ({
        clinicUsernameUnique: (0, import_sqlite_core.uniqueIndex)("users_clinic_username_unique").on(
          table.clinicId,
          import_drizzle_orm.sql`lower(${table.username})`
        ),
        clinicIdx: (0, import_sqlite_core.index)("idx_users_clinic_id").on(table.clinicId),
        staffIdx: (0, import_sqlite_core.index)("idx_users_staff_id").on(table.staffId),
        roleCheck: (0, import_sqlite_core.check)("users_role_check", import_drizzle_orm.sql`role IN ('admin', 'doctor', 'cashier')`),
        createdByFk: (0, import_sqlite_core.foreignKey)({
          name: "users_created_by_fk",
          columns: [table.createdBy],
          foreignColumns: [table.id]
        })
      })
    );
    localSessions = (0, import_sqlite_core.sqliteTable)(
      "local_sessions",
      {
        id: (0, import_sqlite_core.text)("id").primaryKey().$defaultFn(() => (0, import_node_crypto.randomUUID)()),
        token: (0, import_sqlite_core.text)("token").notNull().unique(),
        clinicId: (0, import_sqlite_core.text)("clinic_id").notNull().references(() => clinics.id),
        isDemo: (0, import_sqlite_core.integer)("is_demo", { mode: "boolean" }).default(false).notNull(),
        // Phase B (§5): per-user login. NULL = legacy clinic-level session
        // or the passwordless demo session (which also keeps role NULL).
        userId: (0, import_sqlite_core.text)("user_id").references(() => users.id),
        role: (0, import_sqlite_core.text)("role"),
        expiresAt: (0, import_sqlite_core.text)("expires_at").notNull(),
        createdAt: (0, import_sqlite_core.text)("created_at").default(import_drizzle_orm.sql`CURRENT_TIMESTAMP`)
      },
      (table) => ({
        clinicIdIdx: (0, import_sqlite_core.index)("idx_local_sessions_clinic_id").on(table.clinicId),
        userIdIdx: (0, import_sqlite_core.index)("idx_local_sessions_user_id").on(table.userId)
      })
    );
    appConfig = (0, import_sqlite_core.sqliteTable)(
      "app_config",
      {
        id: (0, import_sqlite_core.text)("id").primaryKey().$defaultFn(() => (0, import_node_crypto.randomUUID)()),
        clinicId: (0, import_sqlite_core.text)("clinic_id").notNull().references(() => clinics.id),
        clinicName: (0, import_sqlite_core.text)("clinic_name"),
        logoUrl: (0, import_sqlite_core.text)("logo_url"),
        theme: (0, import_sqlite_core.text)("theme"),
        updatedAt: (0, import_sqlite_core.text)("updated_at").default(import_drizzle_orm.sql`CURRENT_TIMESTAMP`)
      },
      (table) => ({
        clinicIdIdx: (0, import_sqlite_core.index)("idx_app_config_clinic_id").on(table.clinicId)
      })
    );
    homeAnnouncements = (0, import_sqlite_core.sqliteTable)(
      "home_announcements",
      {
        id: (0, import_sqlite_core.text)("id").primaryKey().$defaultFn(() => (0, import_node_crypto.randomUUID)()),
        clinicId: (0, import_sqlite_core.text)("clinic_id").notNull().references(() => clinics.id),
        title: (0, import_sqlite_core.text)("title"),
        message: (0, import_sqlite_core.text)("message"),
        priority: (0, import_sqlite_core.integer)("priority").default(0),
        isActive: (0, import_sqlite_core.integer)("is_active", { mode: "boolean" }).default(true),
        createdAt: (0, import_sqlite_core.text)("created_at").default(import_drizzle_orm.sql`CURRENT_TIMESTAMP`),
        updatedAt: (0, import_sqlite_core.text)("updated_at").default(import_drizzle_orm.sql`CURRENT_TIMESTAMP`)
      },
      (table) => ({
        clinicIdIdx: (0, import_sqlite_core.index)("idx_home_announcements_clinic_id").on(table.clinicId)
      })
    );
    staff = (0, import_sqlite_core.sqliteTable)(
      "staff",
      {
        id: (0, import_sqlite_core.text)("id").primaryKey().$defaultFn(() => (0, import_node_crypto.randomUUID)()),
        clinicId: (0, import_sqlite_core.text)("clinic_id").notNull().references(() => clinics.id),
        name: (0, import_sqlite_core.text)("name").notNull(),
        role: (0, import_sqlite_core.text)("role").notNull(),
        // doctor | nurse | surgeon | attendant
        email: (0, import_sqlite_core.text)("email"),
        phone: (0, import_sqlite_core.text)("phone"),
        isActive: (0, import_sqlite_core.integer)("is_active", { mode: "boolean" }).default(true),
        createdAt: (0, import_sqlite_core.text)("created_at").default(import_drizzle_orm.sql`CURRENT_TIMESTAMP`)
      },
      (table) => ({
        clinicIdIdx: (0, import_sqlite_core.index)("idx_staff_clinic_id").on(table.clinicId)
      })
    );
    patients = (0, import_sqlite_core.sqliteTable)(
      "patients",
      {
        id: (0, import_sqlite_core.text)("id").primaryKey().$defaultFn(() => (0, import_node_crypto.randomUUID)()),
        clinicId: (0, import_sqlite_core.text)("clinic_id").notNull().references(() => clinics.id),
        petName: (0, import_sqlite_core.text)("pet_name").notNull(),
        species: (0, import_sqlite_core.text)("species").notNull(),
        breed: (0, import_sqlite_core.text)("breed"),
        dob: (0, import_sqlite_core.text)("dob"),
        age: (0, import_sqlite_core.text)("age"),
        gender: (0, import_sqlite_core.text)("gender"),
        weight: (0, import_sqlite_core.text)("weight"),
        weightUnit: (0, import_sqlite_core.text)("weight_unit"),
        color: (0, import_sqlite_core.text)("color"),
        microchipId: (0, import_sqlite_core.text)("microchip_id"),
        neutered: (0, import_sqlite_core.integer)("neutered", { mode: "boolean" }),
        ownerName: (0, import_sqlite_core.text)("owner_name").notNull(),
        ownerPhone: (0, import_sqlite_core.text)("owner_phone"),
        ownerEmail: (0, import_sqlite_core.text)("owner_email"),
        ownerAddress: (0, import_sqlite_core.text)("owner_address"),
        ownerAddressStructured: (0, import_sqlite_core.text)("owner_address_structured", { mode: "json" }),
        emergencyContact: (0, import_sqlite_core.text)("emergency_contact", { mode: "json" }),
        assignedStaffId: (0, import_sqlite_core.text)("assigned_staff_id").notNull(),
        // MANDATORY
        registrationDate: (0, import_sqlite_core.text)("registration_date"),
        clinic: (0, import_sqlite_core.text)("clinic"),
        photoUrl: (0, import_sqlite_core.text)("photo_url"),
        medicalAlerts: (0, import_sqlite_core.text)("medical_alerts", { mode: "json" }),
        allergies: (0, import_sqlite_core.text)("allergies", { mode: "json" }),
        chronicConditions: (0, import_sqlite_core.text)("chronic_conditions", { mode: "json" }),
        behavioralWarnings: (0, import_sqlite_core.text)("behavioral_warnings", { mode: "json" }),
        vaccinated: (0, import_sqlite_core.integer)("vaccinated", { mode: "boolean" }),
        dewormingLastDate: (0, import_sqlite_core.text)("deworming_last_date"),
        dewormingNotes: (0, import_sqlite_core.text)("deworming_notes"),
        insurance: (0, import_sqlite_core.text)("insurance", { mode: "json" }),
        isWalkIn: (0, import_sqlite_core.integer)("is_walk_in", { mode: "boolean" }).default(false),
        // Walk-in customer flag
        status: (0, import_sqlite_core.text)("status").default("active"),
        createdAt: (0, import_sqlite_core.text)("created_at").default(import_drizzle_orm.sql`CURRENT_TIMESTAMP`),
        updatedAt: (0, import_sqlite_core.text)("updated_at").default(import_drizzle_orm.sql`CURRENT_TIMESTAMP`)
      },
      (table) => ({
        clinicIdIdx: (0, import_sqlite_core.index)("idx_patients_clinic_id").on(table.clinicId)
      })
    );
    archivedPatients = (0, import_sqlite_core.sqliteTable)(
      "archived_patients",
      {
        id: (0, import_sqlite_core.text)("id").primaryKey().$defaultFn(() => (0, import_node_crypto.randomUUID)()),
        clinicId: (0, import_sqlite_core.text)("clinic_id").notNull().references(() => clinics.id),
        petName: (0, import_sqlite_core.text)("pet_name").notNull(),
        species: (0, import_sqlite_core.text)("species").notNull(),
        breed: (0, import_sqlite_core.text)("breed"),
        dob: (0, import_sqlite_core.text)("dob"),
        age: (0, import_sqlite_core.text)("age"),
        gender: (0, import_sqlite_core.text)("gender"),
        weight: (0, import_sqlite_core.text)("weight"),
        weightUnit: (0, import_sqlite_core.text)("weight_unit"),
        color: (0, import_sqlite_core.text)("color"),
        microchipId: (0, import_sqlite_core.text)("microchip_id"),
        neutered: (0, import_sqlite_core.integer)("neutered", { mode: "boolean" }),
        ownerName: (0, import_sqlite_core.text)("owner_name").notNull(),
        ownerPhone: (0, import_sqlite_core.text)("owner_phone"),
        ownerEmail: (0, import_sqlite_core.text)("owner_email"),
        ownerAddress: (0, import_sqlite_core.text)("owner_address"),
        ownerAddressStructured: (0, import_sqlite_core.text)("owner_address_structured", { mode: "json" }),
        emergencyContact: (0, import_sqlite_core.text)("emergency_contact", { mode: "json" }),
        assignedStaffId: (0, import_sqlite_core.text)("assigned_staff_id").notNull(),
        registrationDate: (0, import_sqlite_core.text)("registration_date"),
        clinic: (0, import_sqlite_core.text)("clinic"),
        photoUrl: (0, import_sqlite_core.text)("photo_url"),
        medicalAlerts: (0, import_sqlite_core.text)("medical_alerts", { mode: "json" }),
        allergies: (0, import_sqlite_core.text)("allergies", { mode: "json" }),
        chronicConditions: (0, import_sqlite_core.text)("chronic_conditions", { mode: "json" }),
        behavioralWarnings: (0, import_sqlite_core.text)("behavioral_warnings", { mode: "json" }),
        vaccinated: (0, import_sqlite_core.integer)("vaccinated", { mode: "boolean" }),
        dewormingLastDate: (0, import_sqlite_core.text)("deworming_last_date"),
        dewormingNotes: (0, import_sqlite_core.text)("deworming_notes"),
        insurance: (0, import_sqlite_core.text)("insurance", { mode: "json" }),
        isWalkIn: (0, import_sqlite_core.integer)("is_walk_in", { mode: "boolean" }).default(false),
        // Walk-in customer flag
        status: (0, import_sqlite_core.text)("status").default("archived"),
        createdAt: (0, import_sqlite_core.text)("created_at").default(import_drizzle_orm.sql`CURRENT_TIMESTAMP`),
        updatedAt: (0, import_sqlite_core.text)("updated_at").default(import_drizzle_orm.sql`CURRENT_TIMESTAMP`)
      },
      (table) => ({
        clinicIdIdx: (0, import_sqlite_core.index)("idx_archived_patients_clinic_id").on(table.clinicId)
      })
    );
    inventoryItems = (0, import_sqlite_core.sqliteTable)(
      "inventory_items",
      {
        id: (0, import_sqlite_core.text)("id").primaryKey().$defaultFn(() => (0, import_node_crypto.randomUUID)()),
        clinicId: (0, import_sqlite_core.text)("clinic_id").notNull().references(() => clinics.id),
        type: (0, import_sqlite_core.text)("type").notNull(),
        // medicine | test | surgery | procedure
        name: (0, import_sqlite_core.text)("name").notNull(),
        category: (0, import_sqlite_core.text)("category"),
        barcode: (0, import_sqlite_core.text)("barcode"),
        price: (0, import_sqlite_core.integer)("price").notNull(),
        stockQty: (0, import_sqlite_core.integer)("stock_qty").default(0),
        minStock: (0, import_sqlite_core.integer)("min_stock").default(0),
        isActive: (0, import_sqlite_core.integer)("is_active", { mode: "boolean" }).default(true),
        createdAt: (0, import_sqlite_core.text)("created_at").default(import_drizzle_orm.sql`CURRENT_TIMESTAMP`),
        updatedAt: (0, import_sqlite_core.text)("updated_at").default(import_drizzle_orm.sql`CURRENT_TIMESTAMP`)
      },
      (table) => ({
        clinicIdIdx: (0, import_sqlite_core.index)("idx_inventory_items_clinic_id").on(table.clinicId)
      })
    );
    prescriptions = (0, import_sqlite_core.sqliteTable)(
      "prescriptions",
      {
        id: (0, import_sqlite_core.text)("id").primaryKey().$defaultFn(() => (0, import_node_crypto.randomUUID)()),
        clinicId: (0, import_sqlite_core.text)("clinic_id").notNull().references(() => clinics.id),
        patientId: (0, import_sqlite_core.text)("patient_id").notNull().references(() => patients.id),
        medicineName: (0, import_sqlite_core.text)("medicine_name").notNull(),
        dosage: (0, import_sqlite_core.text)("dosage"),
        frequency: (0, import_sqlite_core.text)("frequency"),
        duration: (0, import_sqlite_core.text)("duration"),
        staffId: (0, import_sqlite_core.text)("staff_id").notNull(),
        date: (0, import_sqlite_core.text)("prescription_date"),
        status: (0, import_sqlite_core.text)("status"),
        medications: (0, import_sqlite_core.text)("medications", { mode: "json" }),
        diagnosis: (0, import_sqlite_core.text)("diagnosis"),
        notes: (0, import_sqlite_core.text)("notes"),
        createdAt: (0, import_sqlite_core.text)("created_at").default(import_drizzle_orm.sql`CURRENT_TIMESTAMP`)
      },
      (table) => ({
        clinicIdIdx: (0, import_sqlite_core.index)("idx_prescriptions_clinic_id").on(table.clinicId),
        patientIdIdx: (0, import_sqlite_core.index)("idx_prescriptions_patient_id").on(table.patientId),
        staffIdIdx: (0, import_sqlite_core.index)("idx_prescriptions_staff_id").on(table.staffId)
      })
    );
    archivedPrescriptions = (0, import_sqlite_core.sqliteTable)(
      "archived_prescriptions",
      {
        id: (0, import_sqlite_core.text)("id").primaryKey().$defaultFn(() => (0, import_node_crypto.randomUUID)()),
        clinicId: (0, import_sqlite_core.text)("clinic_id").notNull().references(() => clinics.id),
        patientId: (0, import_sqlite_core.text)("patient_id").notNull(),
        medicineName: (0, import_sqlite_core.text)("medicine_name").notNull(),
        dosage: (0, import_sqlite_core.text)("dosage"),
        frequency: (0, import_sqlite_core.text)("frequency"),
        duration: (0, import_sqlite_core.text)("duration"),
        staffId: (0, import_sqlite_core.text)("staff_id").notNull(),
        date: (0, import_sqlite_core.text)("prescription_date"),
        status: (0, import_sqlite_core.text)("status"),
        medications: (0, import_sqlite_core.text)("medications", { mode: "json" }),
        diagnosis: (0, import_sqlite_core.text)("diagnosis"),
        notes: (0, import_sqlite_core.text)("notes"),
        createdAt: (0, import_sqlite_core.text)("created_at").default(import_drizzle_orm.sql`CURRENT_TIMESTAMP`),
        archivedAt: (0, import_sqlite_core.text)("archived_at").default(import_drizzle_orm.sql`CURRENT_TIMESTAMP`)
      },
      (table) => ({
        clinicIdIdx: (0, import_sqlite_core.index)("idx_archived_prescriptions_clinic_id").on(table.clinicId),
        patientIdIdx: (0, import_sqlite_core.index)("idx_archived_prescriptions_patient_id").on(table.patientId),
        staffIdIdx: (0, import_sqlite_core.index)("idx_archived_prescriptions_staff_id").on(table.staffId)
      })
    );
    appointments = (0, import_sqlite_core.sqliteTable)(
      "appointments",
      {
        id: (0, import_sqlite_core.text)("id").primaryKey().$defaultFn(() => (0, import_node_crypto.randomUUID)()),
        clinicId: (0, import_sqlite_core.text)("clinic_id").notNull().references(() => clinics.id),
        patientId: (0, import_sqlite_core.text)("patient_id").notNull().references(() => patients.id),
        scheduledAt: (0, import_sqlite_core.text)("scheduled_at"),
        type: (0, import_sqlite_core.text)("type"),
        assignedStaff: (0, import_sqlite_core.text)("assigned_staff"),
        notes: (0, import_sqlite_core.text)("notes"),
        status: (0, import_sqlite_core.text)("status").default("pending"),
        createdAt: (0, import_sqlite_core.text)("created_at").default(import_drizzle_orm.sql`CURRENT_TIMESTAMP`)
      },
      (table) => ({
        clinicIdIdx: (0, import_sqlite_core.index)("idx_appointments_clinic_id").on(table.clinicId),
        patientIdIdx: (0, import_sqlite_core.index)("idx_appointments_patient_id").on(table.patientId)
      })
    );
    archivedAppointments = (0, import_sqlite_core.sqliteTable)(
      "archived_appointments",
      {
        id: (0, import_sqlite_core.text)("id").primaryKey().$defaultFn(() => (0, import_node_crypto.randomUUID)()),
        clinicId: (0, import_sqlite_core.text)("clinic_id").notNull().references(() => clinics.id),
        patientId: (0, import_sqlite_core.text)("patient_id").notNull(),
        scheduledAt: (0, import_sqlite_core.text)("scheduled_at"),
        type: (0, import_sqlite_core.text)("type"),
        assignedStaff: (0, import_sqlite_core.text)("assigned_staff"),
        notes: (0, import_sqlite_core.text)("notes"),
        status: (0, import_sqlite_core.text)("status").default("pending"),
        createdAt: (0, import_sqlite_core.text)("created_at").default(import_drizzle_orm.sql`CURRENT_TIMESTAMP`),
        archivedAt: (0, import_sqlite_core.text)("archived_at").default(import_drizzle_orm.sql`CURRENT_TIMESTAMP`)
      },
      (table) => ({
        clinicIdIdx: (0, import_sqlite_core.index)("idx_archived_appointments_clinic_id").on(table.clinicId),
        patientIdIdx: (0, import_sqlite_core.index)("idx_archived_appointments_patient_id").on(table.patientId)
      })
    );
    prescriptionItems = (0, import_sqlite_core.sqliteTable)(
      "prescription_items",
      {
        id: (0, import_sqlite_core.text)("id").primaryKey().$defaultFn(() => (0, import_node_crypto.randomUUID)()),
        prescriptionId: (0, import_sqlite_core.text)("prescription_id").notNull().references(() => prescriptions.id),
        inventoryItemId: (0, import_sqlite_core.text)("inventory_item_id").notNull().references(() => inventoryItems.id),
        qty: (0, import_sqlite_core.integer)("qty").default(1),
        unitPrice: (0, import_sqlite_core.integer)("unit_price").notNull(),
        lineTotal: (0, import_sqlite_core.integer)("line_total").notNull()
      },
      (table) => ({
        prescriptionIdIdx: (0, import_sqlite_core.index)("idx_prescription_items_prescription_id").on(table.prescriptionId),
        inventoryItemIdIdx: (0, import_sqlite_core.index)("idx_prescription_items_inventory_item_id").on(table.inventoryItemId)
      })
    );
    archivedPrescriptionItems = (0, import_sqlite_core.sqliteTable)(
      "archived_prescription_items",
      {
        id: (0, import_sqlite_core.text)("id").primaryKey().$defaultFn(() => (0, import_node_crypto.randomUUID)()),
        prescriptionId: (0, import_sqlite_core.text)("prescription_id").notNull().references(() => archivedPrescriptions.id),
        inventoryItemId: (0, import_sqlite_core.text)("inventory_item_id").notNull().references(() => inventoryItems.id),
        qty: (0, import_sqlite_core.integer)("qty").default(1),
        unitPrice: (0, import_sqlite_core.integer)("unit_price").notNull(),
        lineTotal: (0, import_sqlite_core.integer)("line_total").notNull(),
        archivedAt: (0, import_sqlite_core.text)("archived_at").default(import_drizzle_orm.sql`CURRENT_TIMESTAMP`)
      },
      (table) => ({
        prescriptionIdIdx: (0, import_sqlite_core.index)("idx_archived_prescription_items_prescription_id").on(table.prescriptionId),
        inventoryItemIdIdx: (0, import_sqlite_core.index)("idx_archived_prescription_items_inventory_item_id").on(table.inventoryItemId)
      })
    );
    petInsurance = (0, import_sqlite_core.sqliteTable)(
      "pet_insurance",
      {
        id: (0, import_sqlite_core.text)("id").primaryKey().$defaultFn(() => (0, import_node_crypto.randomUUID)()),
        clinicId: (0, import_sqlite_core.text)("clinic_id").notNull().references(() => clinics.id),
        petId: (0, import_sqlite_core.text)("pet_id").notNull().references(() => patients.id),
        providerName: (0, import_sqlite_core.text)("provider_name").notNull(),
        policyNumber: (0, import_sqlite_core.text)("policy_number").notNull(),
        coverageType: (0, import_sqlite_core.text)("coverage_type"),
        startDate: (0, import_sqlite_core.text)("start_date"),
        endDate: (0, import_sqlite_core.text)("end_date"),
        claimContactEmail: (0, import_sqlite_core.text)("claim_contact_email"),
        policyDocumentUrl: (0, import_sqlite_core.text)("policy_document_url"),
        notes: (0, import_sqlite_core.text)("notes"),
        deductibleAmount: (0, import_sqlite_core.integer)("deductible_amount"),
        annualLimit: (0, import_sqlite_core.integer)("annual_limit"),
        coPayPercentage: (0, import_sqlite_core.integer)("co_pay_percentage"),
        activeStatus: (0, import_sqlite_core.integer)("active_status", { mode: "boolean" }).default(true),
        attachments: (0, import_sqlite_core.text)("attachments", { mode: "json" }),
        createdAt: (0, import_sqlite_core.text)("created_at").default(import_drizzle_orm.sql`CURRENT_TIMESTAMP`),
        updatedAt: (0, import_sqlite_core.text)("updated_at").default(import_drizzle_orm.sql`CURRENT_TIMESTAMP`)
      },
      (table) => ({
        clinicIdx: (0, import_sqlite_core.index)("idx_pet_insurance_clinic_id").on(table.clinicId),
        petIdx: (0, import_sqlite_core.index)("idx_pet_insurance_pet_id").on(table.petId)
      })
    );
    insuranceDocuments = (0, import_sqlite_core.sqliteTable)(
      "insurance_documents",
      {
        id: (0, import_sqlite_core.text)("id").primaryKey().$defaultFn(() => (0, import_node_crypto.randomUUID)()),
        clinicId: (0, import_sqlite_core.text)("clinic_id").notNull().references(() => clinics.id),
        insuranceId: (0, import_sqlite_core.text)("insurance_id").notNull().references(() => petInsurance.id),
        fileName: (0, import_sqlite_core.text)("file_name").notNull(),
        mimeType: (0, import_sqlite_core.text)("mime_type"),
        documentUrl: (0, import_sqlite_core.text)("document_url").notNull(),
        createdAt: (0, import_sqlite_core.text)("created_at").default(import_drizzle_orm.sql`CURRENT_TIMESTAMP`)
      },
      (table) => ({
        clinicIdx: (0, import_sqlite_core.index)("idx_insurance_documents_clinic_id").on(table.clinicId),
        insuranceIdx: (0, import_sqlite_core.index)("idx_insurance_documents_insurance_id").on(table.insuranceId)
      })
    );
    bills = (0, import_sqlite_core.sqliteTable)(
      "bills",
      {
        id: (0, import_sqlite_core.text)("id").primaryKey().$defaultFn(() => (0, import_node_crypto.randomUUID)()),
        clinicId: (0, import_sqlite_core.text)("clinic_id").notNull().references(() => clinics.id),
        patientId: (0, import_sqlite_core.text)("patient_id").notNull().references(() => patients.id),
        staffId: (0, import_sqlite_core.text)("staff_id").notNull(),
        subtotal: (0, import_sqlite_core.integer)("subtotal").notNull(),
        discount: (0, import_sqlite_core.integer)("discount").default(0),
        discountPercent: (0, import_sqlite_core.integer)("discount_percent").default(0),
        tax: (0, import_sqlite_core.integer)("tax").default(0),
        taxPercent: (0, import_sqlite_core.integer)("tax_percent").default(0),
        total: (0, import_sqlite_core.integer)("total").notNull(),
        billable: (0, import_sqlite_core.integer)("billable", { mode: "boolean" }).default(true),
        status: (0, import_sqlite_core.text)("status"),
        paidAmount: (0, import_sqlite_core.integer)("paid_amount"),
        balanceAmount: (0, import_sqlite_core.integer)("balance_amount"),
        ref: (0, import_sqlite_core.text)("ref"),
        date: (0, import_sqlite_core.text)("date"),
        time: (0, import_sqlite_core.text)("time"),
        notes: (0, import_sqlite_core.text)("notes"),
        paymentMode: (0, import_sqlite_core.text)("payment_mode"),
        isInsuranceClaim: (0, import_sqlite_core.integer)("is_insurance_claim", { mode: "boolean" }).default(false),
        insurancePolicyId: (0, import_sqlite_core.text)("insurance_policy_id"),
        insuranceProviderName: (0, import_sqlite_core.text)("insurance_provider_name"),
        insuranceCoveragePercent: (0, import_sqlite_core.integer)("insurance_coverage_percent"),
        insuranceClaimAmount: (0, import_sqlite_core.integer)("insurance_claim_amount"),
        pdfUrl: (0, import_sqlite_core.text)("pdf_url"),
        createdAt: (0, import_sqlite_core.text)("created_at").default(import_drizzle_orm.sql`CURRENT_TIMESTAMP`)
      },
      (table) => ({
        clinicIdIdx: (0, import_sqlite_core.index)("idx_bills_clinic_id").on(table.clinicId),
        patientIdIdx: (0, import_sqlite_core.index)("idx_bills_patient_id").on(table.patientId),
        staffIdIdx: (0, import_sqlite_core.index)("idx_bills_staff_id").on(table.staffId)
      })
    );
    billItems = (0, import_sqlite_core.sqliteTable)(
      "bill_items",
      {
        id: (0, import_sqlite_core.text)("id").primaryKey().$defaultFn(() => (0, import_node_crypto.randomUUID)()),
        billId: (0, import_sqlite_core.text)("bill_id").notNull().references(() => bills.id),
        inventoryItemId: (0, import_sqlite_core.text)("inventory_item_id").notNull().references(() => inventoryItems.id),
        description: (0, import_sqlite_core.text)("description"),
        category: (0, import_sqlite_core.text)("category"),
        qty: (0, import_sqlite_core.integer)("qty").default(1),
        unitPrice: (0, import_sqlite_core.integer)("unit_price").notNull(),
        discountPercent: (0, import_sqlite_core.integer)("discount_percent").default(0),
        discountAmount: (0, import_sqlite_core.integer)("discount_amount").default(0),
        lineTotal: (0, import_sqlite_core.integer)("line_total").notNull()
      },
      (table) => ({
        billIdIdx: (0, import_sqlite_core.index)("idx_bill_items_bill_id").on(table.billId),
        inventoryItemIdIdx: (0, import_sqlite_core.index)("idx_bill_items_inventory_item_id").on(table.inventoryItemId)
      })
    );
    archivedBillItems = (0, import_sqlite_core.sqliteTable)(
      "archived_bill_items",
      {
        id: (0, import_sqlite_core.text)("id").primaryKey().$defaultFn(() => (0, import_node_crypto.randomUUID)()),
        billId: (0, import_sqlite_core.text)("bill_id").notNull().references(() => archivedBills.id),
        inventoryItemId: (0, import_sqlite_core.text)("inventory_item_id").notNull().references(() => inventoryItems.id),
        description: (0, import_sqlite_core.text)("description"),
        category: (0, import_sqlite_core.text)("category"),
        qty: (0, import_sqlite_core.integer)("qty").default(1),
        unitPrice: (0, import_sqlite_core.integer)("unit_price").notNull(),
        discountPercent: (0, import_sqlite_core.integer)("discount_percent").default(0),
        discountAmount: (0, import_sqlite_core.integer)("discount_amount").default(0),
        lineTotal: (0, import_sqlite_core.integer)("line_total").notNull(),
        archivedAt: (0, import_sqlite_core.text)("archived_at").default(import_drizzle_orm.sql`CURRENT_TIMESTAMP`)
      },
      (table) => ({
        billIdIdx: (0, import_sqlite_core.index)("idx_archived_bill_items_bill_id").on(table.billId),
        inventoryItemIdIdx: (0, import_sqlite_core.index)("idx_archived_bill_items_inventory_item_id").on(table.inventoryItemId)
      })
    );
    archivedBills = (0, import_sqlite_core.sqliteTable)(
      "archived_bills",
      {
        id: (0, import_sqlite_core.text)("id").primaryKey().$defaultFn(() => (0, import_node_crypto.randomUUID)()),
        clinicId: (0, import_sqlite_core.text)("clinic_id").notNull().references(() => clinics.id),
        patientId: (0, import_sqlite_core.text)("patient_id").notNull(),
        staffId: (0, import_sqlite_core.text)("staff_id").notNull(),
        subtotal: (0, import_sqlite_core.integer)("subtotal").notNull(),
        discount: (0, import_sqlite_core.integer)("discount").default(0),
        discountPercent: (0, import_sqlite_core.integer)("discount_percent").default(0),
        tax: (0, import_sqlite_core.integer)("tax").default(0),
        taxPercent: (0, import_sqlite_core.integer)("tax_percent").default(0),
        total: (0, import_sqlite_core.integer)("total").notNull(),
        billable: (0, import_sqlite_core.integer)("billable", { mode: "boolean" }).default(true),
        status: (0, import_sqlite_core.text)("status"),
        paidAmount: (0, import_sqlite_core.integer)("paid_amount"),
        balanceAmount: (0, import_sqlite_core.integer)("balance_amount"),
        ref: (0, import_sqlite_core.text)("ref"),
        date: (0, import_sqlite_core.text)("date"),
        time: (0, import_sqlite_core.text)("time"),
        notes: (0, import_sqlite_core.text)("notes"),
        paymentMode: (0, import_sqlite_core.text)("payment_mode"),
        isInsuranceClaim: (0, import_sqlite_core.integer)("is_insurance_claim", { mode: "boolean" }).default(false),
        insurancePolicyId: (0, import_sqlite_core.text)("insurance_policy_id"),
        insuranceProviderName: (0, import_sqlite_core.text)("insurance_provider_name"),
        insuranceCoveragePercent: (0, import_sqlite_core.integer)("insurance_coverage_percent"),
        insuranceClaimAmount: (0, import_sqlite_core.integer)("insurance_claim_amount"),
        pdfUrl: (0, import_sqlite_core.text)("pdf_url"),
        createdAt: (0, import_sqlite_core.text)("created_at").default(import_drizzle_orm.sql`CURRENT_TIMESTAMP`),
        archivedAt: (0, import_sqlite_core.text)("archived_at").default(import_drizzle_orm.sql`CURRENT_TIMESTAMP`)
      },
      (table) => ({
        clinicIdIdx: (0, import_sqlite_core.index)("idx_archived_bills_clinic_id").on(table.clinicId),
        patientIdIdx: (0, import_sqlite_core.index)("idx_archived_bills_patient_id").on(table.patientId),
        staffIdIdx: (0, import_sqlite_core.index)("idx_archived_bills_staff_id").on(table.staffId)
      })
    );
    insuranceClaims = (0, import_sqlite_core.sqliteTable)(
      "insurance_claims",
      {
        id: (0, import_sqlite_core.text)("id").primaryKey().$defaultFn(() => (0, import_node_crypto.randomUUID)()),
        clinicId: (0, import_sqlite_core.text)("clinic_id").notNull().references(() => clinics.id),
        petId: (0, import_sqlite_core.text)("pet_id").notNull().references(() => patients.id),
        visitId: (0, import_sqlite_core.text)("visit_id"),
        insuranceId: (0, import_sqlite_core.text)("insurance_id").references(() => petInsurance.id),
        billId: (0, import_sqlite_core.text)("bill_id").references(() => bills.id),
        claimDate: (0, import_sqlite_core.text)("claim_date").default(import_drizzle_orm.sql`CURRENT_TIMESTAMP`),
        claimAmount: (0, import_sqlite_core.integer)("claim_amount").default(0),
        claimStatus: (0, import_sqlite_core.text)("claim_status").default("Draft"),
        claimDocumentUrl: (0, import_sqlite_core.text)("claim_document_url"),
        createdAt: (0, import_sqlite_core.text)("created_at").default(import_drizzle_orm.sql`CURRENT_TIMESTAMP`)
      },
      (table) => ({
        clinicIdx: (0, import_sqlite_core.index)("idx_insurance_claims_clinic_id").on(table.clinicId),
        petIdx: (0, import_sqlite_core.index)("idx_insurance_claims_pet_id").on(table.petId),
        insuranceIdx: (0, import_sqlite_core.index)("idx_insurance_claims_insurance_id").on(table.insuranceId),
        billIdx: (0, import_sqlite_core.index)("idx_insurance_claims_bill_id").on(table.billId)
      })
    );
    walkinInvoices = (0, import_sqlite_core.sqliteTable)(
      "walkin_invoices",
      {
        id: (0, import_sqlite_core.text)("id").primaryKey().$defaultFn(() => (0, import_node_crypto.randomUUID)()),
        clinicId: (0, import_sqlite_core.text)("clinic_id").notNull().references(() => clinics.id),
        clientName: (0, import_sqlite_core.text)("client_name").notNull(),
        // Name of walk-in client
        staffId: (0, import_sqlite_core.text)("staff_id").notNull(),
        subtotal: (0, import_sqlite_core.integer)("subtotal").notNull(),
        discount: (0, import_sqlite_core.integer)("discount").default(0),
        discountPercent: (0, import_sqlite_core.integer)("discount_percent").default(0),
        tax: (0, import_sqlite_core.integer)("tax").default(0),
        taxPercent: (0, import_sqlite_core.integer)("tax_percent").default(0),
        total: (0, import_sqlite_core.integer)("total").notNull(),
        status: (0, import_sqlite_core.text)("status").default("issued"),
        // issued | partially_paid | paid | cancelled
        paidAmount: (0, import_sqlite_core.integer)("paid_amount").default(0),
        balanceAmount: (0, import_sqlite_core.integer)("balance_amount").default(0),
        ref: (0, import_sqlite_core.text)("ref"),
        date: (0, import_sqlite_core.text)("date"),
        time: (0, import_sqlite_core.text)("time"),
        notes: (0, import_sqlite_core.text)("notes"),
        paymentMode: (0, import_sqlite_core.text)("payment_mode"),
        isInsuranceClaim: (0, import_sqlite_core.integer)("is_insurance_claim", { mode: "boolean" }).default(false),
        insurancePolicyId: (0, import_sqlite_core.text)("insurance_policy_id"),
        insuranceProviderName: (0, import_sqlite_core.text)("insurance_provider_name"),
        insuranceCoveragePercent: (0, import_sqlite_core.integer)("insurance_coverage_percent"),
        insuranceClaimAmount: (0, import_sqlite_core.integer)("insurance_claim_amount"),
        registeredPatientId: (0, import_sqlite_core.text)("registered_patient_id").references(() => patients.id),
        // If the client was registered as a patient after invoice creation
        pdfUrl: (0, import_sqlite_core.text)("pdf_url"),
        createdAt: (0, import_sqlite_core.text)("created_at").default(import_drizzle_orm.sql`CURRENT_TIMESTAMP`)
      },
      (table) => ({
        clinicIdIdx: (0, import_sqlite_core.index)("idx_walkin_invoices_clinic_id").on(table.clinicId),
        staffIdIdx: (0, import_sqlite_core.index)("idx_walkin_invoices_staff_id").on(table.staffId)
      })
    );
    walkinInvoiceItems = (0, import_sqlite_core.sqliteTable)(
      "walkin_invoice_items",
      {
        id: (0, import_sqlite_core.text)("id").primaryKey().$defaultFn(() => (0, import_node_crypto.randomUUID)()),
        invoiceId: (0, import_sqlite_core.text)("invoice_id").notNull().references(() => walkinInvoices.id),
        inventoryItemId: (0, import_sqlite_core.text)("inventory_item_id").notNull().references(() => inventoryItems.id),
        description: (0, import_sqlite_core.text)("description"),
        category: (0, import_sqlite_core.text)("category"),
        // medication | procedure | vaccination | deworming | service | other
        quantity: (0, import_sqlite_core.integer)("quantity").default(1),
        unitPrice: (0, import_sqlite_core.integer)("unit_price").notNull(),
        discountPercent: (0, import_sqlite_core.integer)("discount_percent").default(0),
        discountAmount: (0, import_sqlite_core.integer)("discount_amount").default(0),
        lineTotal: (0, import_sqlite_core.integer)("line_total").notNull()
      },
      (table) => ({
        invoiceIdIdx: (0, import_sqlite_core.index)("idx_walkin_invoice_items_invoice_id").on(table.invoiceId),
        inventoryItemIdIdx: (0, import_sqlite_core.index)("idx_walkin_invoice_items_inventory_item_id").on(table.inventoryItemId)
      })
    );
    walkinEstimates = (0, import_sqlite_core.sqliteTable)(
      "walkin_estimates",
      {
        id: (0, import_sqlite_core.text)("id").primaryKey().$defaultFn(() => (0, import_node_crypto.randomUUID)()),
        clinicId: (0, import_sqlite_core.text)("clinic_id").notNull().references(() => clinics.id),
        clientName: (0, import_sqlite_core.text)("client_name").notNull(),
        // Name of walk-in client
        staffId: (0, import_sqlite_core.text)("staff_id").notNull(),
        subtotal: (0, import_sqlite_core.integer)("subtotal").notNull(),
        discount: (0, import_sqlite_core.integer)("discount").default(0),
        discountPercent: (0, import_sqlite_core.integer)("discount_percent").default(0),
        tax: (0, import_sqlite_core.integer)("tax").default(0),
        taxPercent: (0, import_sqlite_core.integer)("tax_percent").default(0),
        total: (0, import_sqlite_core.integer)("total").notNull(),
        status: (0, import_sqlite_core.text)("status").default("draft"),
        // draft | quoted | accepted | rejected | cancelled
        ref: (0, import_sqlite_core.text)("ref"),
        date: (0, import_sqlite_core.text)("date"),
        time: (0, import_sqlite_core.text)("time"),
        notes: (0, import_sqlite_core.text)("notes"),
        registeredPatientId: (0, import_sqlite_core.text)("registered_patient_id").references(() => patients.id),
        // If the client was registered as a patient after estimate creation
        pdfUrl: (0, import_sqlite_core.text)("pdf_url"),
        createdAt: (0, import_sqlite_core.text)("created_at").default(import_drizzle_orm.sql`CURRENT_TIMESTAMP`)
      },
      (table) => ({
        clinicIdIdx: (0, import_sqlite_core.index)("idx_walkin_estimates_clinic_id").on(table.clinicId),
        staffIdIdx: (0, import_sqlite_core.index)("idx_walkin_estimates_staff_id").on(table.staffId)
      })
    );
    walkinEstimateItems = (0, import_sqlite_core.sqliteTable)(
      "walkin_estimate_items",
      {
        id: (0, import_sqlite_core.text)("id").primaryKey().$defaultFn(() => (0, import_node_crypto.randomUUID)()),
        estimateId: (0, import_sqlite_core.text)("estimate_id").notNull().references(() => walkinEstimates.id),
        inventoryItemId: (0, import_sqlite_core.text)("inventory_item_id").notNull().references(() => inventoryItems.id),
        description: (0, import_sqlite_core.text)("description"),
        category: (0, import_sqlite_core.text)("category"),
        // medication | procedure | vaccination | deworming | service | other
        quantity: (0, import_sqlite_core.integer)("quantity").default(1),
        unitPrice: (0, import_sqlite_core.integer)("unit_price").notNull(),
        discountPercent: (0, import_sqlite_core.integer)("discount_percent").default(0),
        discountAmount: (0, import_sqlite_core.integer)("discount_amount").default(0),
        lineTotal: (0, import_sqlite_core.integer)("line_total").notNull()
      },
      (table) => ({
        estimateIdIdx: (0, import_sqlite_core.index)("idx_walkin_estimate_items_estimate_id").on(table.estimateId),
        inventoryItemIdIdx: (0, import_sqlite_core.index)("idx_walkin_estimate_items_inventory_item_id").on(table.inventoryItemId)
      })
    );
    vaccinations = (0, import_sqlite_core.sqliteTable)(
      "vaccinations",
      {
        id: (0, import_sqlite_core.text)("id").primaryKey().$defaultFn(() => (0, import_node_crypto.randomUUID)()),
        clinicId: (0, import_sqlite_core.text)("clinic_id").notNull().references(() => clinics.id),
        patientId: (0, import_sqlite_core.text)("patient_id").notNull().references(() => patients.id),
        staffId: (0, import_sqlite_core.text)("staff_id").notNull(),
        vaccineId: (0, import_sqlite_core.text)("vaccine_id").references(() => inventoryItems.id),
        // Reference to inventory item
        vaccineName: (0, import_sqlite_core.text)("vaccine_name").notNull(),
        category: (0, import_sqlite_core.text)("category").default("Core"),
        // Core | Non-Core | Optional
        adminDate: (0, import_sqlite_core.text)("admin_date"),
        batch: (0, import_sqlite_core.text)("batch"),
        expiryDate: (0, import_sqlite_core.text)("expiry_date"),
        injectionSite: (0, import_sqlite_core.text)("injection_site"),
        notes: (0, import_sqlite_core.text)("notes"),
        nextDueDate: (0, import_sqlite_core.text)("next_due_date"),
        reminderEnabled: (0, import_sqlite_core.integer)("reminder_enabled", { mode: "boolean" }).default(true),
        reminderInterval: (0, import_sqlite_core.text)("reminder_interval"),
        // 1y | 3y | custom
        customInterval: (0, import_sqlite_core.text)("custom_interval"),
        billable: (0, import_sqlite_core.integer)("billable", { mode: "boolean" }).default(true),
        cost: (0, import_sqlite_core.integer)("cost").default(0),
        adminFee: (0, import_sqlite_core.integer)("admin_fee").default(0),
        total: (0, import_sqlite_core.integer)("total").default(0),
        quantity: (0, import_sqlite_core.integer)("quantity").default(0),
        billRef: (0, import_sqlite_core.text)("bill_ref"),
        status: (0, import_sqlite_core.text)("status"),
        items: (0, import_sqlite_core.text)("items", { mode: "json" }),
        createdAt: (0, import_sqlite_core.text)("created_at").default(import_drizzle_orm.sql`CURRENT_TIMESTAMP`),
        updatedAt: (0, import_sqlite_core.text)("updated_at").default(import_drizzle_orm.sql`CURRENT_TIMESTAMP`)
      },
      (table) => ({
        clinicIdIdx: (0, import_sqlite_core.index)("idx_vaccinations_clinic_id").on(table.clinicId),
        patientIdIdx: (0, import_sqlite_core.index)("idx_vaccinations_patient_id").on(table.patientId),
        staffIdIdx: (0, import_sqlite_core.index)("idx_vaccinations_staff_id").on(table.staffId)
      })
    );
    archivedVaccinations = (0, import_sqlite_core.sqliteTable)(
      "archived_vaccinations",
      {
        id: (0, import_sqlite_core.text)("id").primaryKey().$defaultFn(() => (0, import_node_crypto.randomUUID)()),
        clinicId: (0, import_sqlite_core.text)("clinic_id").notNull().references(() => clinics.id),
        patientId: (0, import_sqlite_core.text)("patient_id").notNull(),
        staffId: (0, import_sqlite_core.text)("staff_id").notNull(),
        vaccineId: (0, import_sqlite_core.text)("vaccine_id").references(() => inventoryItems.id),
        vaccineName: (0, import_sqlite_core.text)("vaccine_name").notNull(),
        category: (0, import_sqlite_core.text)("category").default("Core"),
        adminDate: (0, import_sqlite_core.text)("admin_date"),
        batch: (0, import_sqlite_core.text)("batch"),
        expiryDate: (0, import_sqlite_core.text)("expiry_date"),
        injectionSite: (0, import_sqlite_core.text)("injection_site"),
        notes: (0, import_sqlite_core.text)("notes"),
        nextDueDate: (0, import_sqlite_core.text)("next_due_date"),
        reminderEnabled: (0, import_sqlite_core.integer)("reminder_enabled", { mode: "boolean" }).default(true),
        reminderInterval: (0, import_sqlite_core.text)("reminder_interval"),
        customInterval: (0, import_sqlite_core.text)("custom_interval"),
        billable: (0, import_sqlite_core.integer)("billable", { mode: "boolean" }).default(true),
        cost: (0, import_sqlite_core.integer)("cost").default(0),
        adminFee: (0, import_sqlite_core.integer)("admin_fee").default(0),
        total: (0, import_sqlite_core.integer)("total").default(0),
        quantity: (0, import_sqlite_core.integer)("quantity").default(0),
        billRef: (0, import_sqlite_core.text)("bill_ref"),
        status: (0, import_sqlite_core.text)("status"),
        items: (0, import_sqlite_core.text)("items", { mode: "json" }),
        createdAt: (0, import_sqlite_core.text)("created_at").default(import_drizzle_orm.sql`CURRENT_TIMESTAMP`),
        updatedAt: (0, import_sqlite_core.text)("updated_at").default(import_drizzle_orm.sql`CURRENT_TIMESTAMP`),
        archivedAt: (0, import_sqlite_core.text)("archived_at").default(import_drizzle_orm.sql`CURRENT_TIMESTAMP`)
      },
      (table) => ({
        clinicIdIdx: (0, import_sqlite_core.index)("idx_archived_vaccinations_clinic_id").on(table.clinicId),
        patientIdIdx: (0, import_sqlite_core.index)("idx_archived_vaccinations_patient_id").on(table.patientId),
        staffIdIdx: (0, import_sqlite_core.index)("idx_archived_vaccinations_staff_id").on(table.staffId)
      })
    );
    dewormings = (0, import_sqlite_core.sqliteTable)(
      "dewormings",
      {
        id: (0, import_sqlite_core.text)("id").primaryKey().$defaultFn(() => (0, import_node_crypto.randomUUID)()),
        clinicId: (0, import_sqlite_core.text)("clinic_id").notNull().references(() => clinics.id),
        patientId: (0, import_sqlite_core.text)("patient_id").notNull().references(() => patients.id),
        staffId: (0, import_sqlite_core.text)("staff_id").notNull(),
        dewormingId: (0, import_sqlite_core.text)("deworming_id").references(() => inventoryItems.id),
        // Reference to inventory item
        productName: (0, import_sqlite_core.text)("product_name").notNull(),
        dewormingName: (0, import_sqlite_core.text)("deworming_name").notNull(),
        type: (0, import_sqlite_core.text)("type").default("Oral"),
        // Oral | Injection | Topical
        adminDate: (0, import_sqlite_core.text)("admin_date"),
        batch: (0, import_sqlite_core.text)("batch"),
        expiryDate: (0, import_sqlite_core.text)("expiry_date"),
        notes: (0, import_sqlite_core.text)("notes"),
        nextDueDate: (0, import_sqlite_core.text)("next_due_date"),
        reminderEnabled: (0, import_sqlite_core.integer)("reminder_enabled", { mode: "boolean" }).default(true),
        reminderInterval: (0, import_sqlite_core.text)("reminder_interval"),
        // Monthly | Quarterly | Custom
        billable: (0, import_sqlite_core.integer)("billable", { mode: "boolean" }).default(true),
        cost: (0, import_sqlite_core.integer)("cost").default(0),
        adminFee: (0, import_sqlite_core.integer)("admin_fee").default(0),
        items: (0, import_sqlite_core.text)("items", { mode: "json" }),
        createdAt: (0, import_sqlite_core.text)("created_at").default(import_drizzle_orm.sql`CURRENT_TIMESTAMP`),
        updatedAt: (0, import_sqlite_core.text)("updated_at").default(import_drizzle_orm.sql`CURRENT_TIMESTAMP`)
      },
      (table) => ({
        clinicIdIdx: (0, import_sqlite_core.index)("idx_dewormings_clinic_id").on(table.clinicId),
        patientIdIdx: (0, import_sqlite_core.index)("idx_dewormings_patient_id").on(table.patientId),
        staffIdIdx: (0, import_sqlite_core.index)("idx_dewormings_staff_id").on(table.staffId)
      })
    );
    archivedDewormings = (0, import_sqlite_core.sqliteTable)(
      "archived_dewormings",
      {
        id: (0, import_sqlite_core.text)("id").primaryKey().$defaultFn(() => (0, import_node_crypto.randomUUID)()),
        clinicId: (0, import_sqlite_core.text)("clinic_id").notNull().references(() => clinics.id),
        patientId: (0, import_sqlite_core.text)("patient_id").notNull(),
        staffId: (0, import_sqlite_core.text)("staff_id").notNull(),
        dewormingId: (0, import_sqlite_core.text)("deworming_id").references(() => inventoryItems.id),
        productName: (0, import_sqlite_core.text)("product_name").notNull(),
        dewormingName: (0, import_sqlite_core.text)("deworming_name").notNull(),
        type: (0, import_sqlite_core.text)("type").default("Oral"),
        adminDate: (0, import_sqlite_core.text)("admin_date"),
        batch: (0, import_sqlite_core.text)("batch"),
        expiryDate: (0, import_sqlite_core.text)("expiry_date"),
        notes: (0, import_sqlite_core.text)("notes"),
        nextDueDate: (0, import_sqlite_core.text)("next_due_date"),
        reminderEnabled: (0, import_sqlite_core.integer)("reminder_enabled", { mode: "boolean" }).default(true),
        reminderInterval: (0, import_sqlite_core.text)("reminder_interval"),
        billable: (0, import_sqlite_core.integer)("billable", { mode: "boolean" }).default(true),
        cost: (0, import_sqlite_core.integer)("cost").default(0),
        adminFee: (0, import_sqlite_core.integer)("admin_fee").default(0),
        items: (0, import_sqlite_core.text)("items", { mode: "json" }),
        createdAt: (0, import_sqlite_core.text)("created_at").default(import_drizzle_orm.sql`CURRENT_TIMESTAMP`),
        updatedAt: (0, import_sqlite_core.text)("updated_at").default(import_drizzle_orm.sql`CURRENT_TIMESTAMP`),
        archivedAt: (0, import_sqlite_core.text)("archived_at").default(import_drizzle_orm.sql`CURRENT_TIMESTAMP`)
      },
      (table) => ({
        clinicIdIdx: (0, import_sqlite_core.index)("idx_archived_dewormings_clinic_id").on(table.clinicId),
        patientIdIdx: (0, import_sqlite_core.index)("idx_archived_dewormings_patient_id").on(table.patientId),
        staffIdIdx: (0, import_sqlite_core.index)("idx_archived_dewormings_staff_id").on(table.staffId)
      })
    );
    diagnoses = (0, import_sqlite_core.sqliteTable)(
      "diagnoses",
      {
        id: (0, import_sqlite_core.text)("id").primaryKey().$defaultFn(() => (0, import_node_crypto.randomUUID)()),
        clinicId: (0, import_sqlite_core.text)("clinic_id").notNull().references(() => clinics.id),
        patientId: (0, import_sqlite_core.text)("patient_id").notNull().references(() => patients.id),
        diagnosisName: (0, import_sqlite_core.text)("diagnosis_name").notNull(),
        diagnosis: (0, import_sqlite_core.text)("diagnosis"),
        date: (0, import_sqlite_core.text)("diagnosis_date"),
        time: (0, import_sqlite_core.text)("diagnosis_time"),
        issueType: (0, import_sqlite_core.text)("issue_type"),
        diagnosedBy: (0, import_sqlite_core.text)("diagnosed_by"),
        visitType: (0, import_sqlite_core.text)("visit_type"),
        reasonForVisit: (0, import_sqlite_core.text)("reason_for_visit"),
        subjective: (0, import_sqlite_core.text)("subjective", { mode: "json" }),
        objective: (0, import_sqlite_core.text)("objective", { mode: "json" }),
        differentials: (0, import_sqlite_core.text)("differentials", { mode: "json" }),
        diagnosticCertainty: (0, import_sqlite_core.text)("diagnostic_certainty"),
        attachments: (0, import_sqlite_core.text)("attachments", { mode: "json" }),
        notes: (0, import_sqlite_core.text)("notes"),
        diagnosedAt: (0, import_sqlite_core.text)("diagnosed_at").default(import_drizzle_orm.sql`CURRENT_TIMESTAMP`),
        createdAt: (0, import_sqlite_core.text)("created_at").default(import_drizzle_orm.sql`CURRENT_TIMESTAMP`)
      },
      (table) => ({
        clinicIdIdx: (0, import_sqlite_core.index)("idx_diagnoses_clinic_id").on(table.clinicId),
        patientIdIdx: (0, import_sqlite_core.index)("idx_diagnoses_patient_id").on(table.patientId)
      })
    );
    archivedDiagnoses = (0, import_sqlite_core.sqliteTable)(
      "archived_diagnoses",
      {
        id: (0, import_sqlite_core.text)("id").primaryKey().$defaultFn(() => (0, import_node_crypto.randomUUID)()),
        clinicId: (0, import_sqlite_core.text)("clinic_id").notNull().references(() => clinics.id),
        patientId: (0, import_sqlite_core.text)("patient_id").notNull(),
        diagnosisName: (0, import_sqlite_core.text)("diagnosis_name").notNull(),
        diagnosis: (0, import_sqlite_core.text)("diagnosis"),
        date: (0, import_sqlite_core.text)("diagnosis_date"),
        time: (0, import_sqlite_core.text)("diagnosis_time"),
        issueType: (0, import_sqlite_core.text)("issue_type"),
        diagnosedBy: (0, import_sqlite_core.text)("diagnosed_by"),
        visitType: (0, import_sqlite_core.text)("visit_type"),
        reasonForVisit: (0, import_sqlite_core.text)("reason_for_visit"),
        subjective: (0, import_sqlite_core.text)("subjective", { mode: "json" }),
        objective: (0, import_sqlite_core.text)("objective", { mode: "json" }),
        differentials: (0, import_sqlite_core.text)("differentials", { mode: "json" }),
        diagnosticCertainty: (0, import_sqlite_core.text)("diagnostic_certainty"),
        attachments: (0, import_sqlite_core.text)("attachments", { mode: "json" }),
        notes: (0, import_sqlite_core.text)("notes"),
        diagnosedAt: (0, import_sqlite_core.text)("diagnosed_at").default(import_drizzle_orm.sql`CURRENT_TIMESTAMP`),
        createdAt: (0, import_sqlite_core.text)("created_at").default(import_drizzle_orm.sql`CURRENT_TIMESTAMP`),
        archivedAt: (0, import_sqlite_core.text)("archived_at").default(import_drizzle_orm.sql`CURRENT_TIMESTAMP`)
      },
      (table) => ({
        clinicIdIdx: (0, import_sqlite_core.index)("idx_archived_diagnoses_clinic_id").on(table.clinicId),
        patientIdIdx: (0, import_sqlite_core.index)("idx_archived_diagnoses_patient_id").on(table.patientId)
      })
    );
    procedures = (0, import_sqlite_core.sqliteTable)(
      "procedures",
      {
        id: (0, import_sqlite_core.text)("id").primaryKey().$defaultFn(() => (0, import_node_crypto.randomUUID)()),
        clinicId: (0, import_sqlite_core.text)("clinic_id").notNull().references(() => clinics.id),
        patientId: (0, import_sqlite_core.text)("patient_id").notNull().references(() => patients.id),
        procedureName: (0, import_sqlite_core.text)("procedure_name").notNull(),
        performedBy: (0, import_sqlite_core.text)("performed_by"),
        category: (0, import_sqlite_core.text)("category"),
        description: (0, import_sqlite_core.text)("description"),
        followUpNotes: (0, import_sqlite_core.text)("follow_up_notes"),
        clinicalNotes: (0, import_sqlite_core.text)("clinical_notes"),
        procedureItems: (0, import_sqlite_core.text)("procedure_items", { mode: "json" }),
        usedInventoryIds: (0, import_sqlite_core.text)("used_inventory_ids", { mode: "json" }),
        durationMinutes: (0, import_sqlite_core.integer)("duration_minutes"),
        outcome: (0, import_sqlite_core.text)("outcome"),
        notes: (0, import_sqlite_core.text)("notes"),
        scheduledAt: (0, import_sqlite_core.text)("scheduled_at"),
        status: (0, import_sqlite_core.text)("status").default("scheduled"),
        // scheduled | completed | cancelled
        createdAt: (0, import_sqlite_core.text)("created_at").default(import_drizzle_orm.sql`CURRENT_TIMESTAMP`)
      },
      (table) => ({
        clinicIdIdx: (0, import_sqlite_core.index)("idx_procedures_clinic_id").on(table.clinicId),
        patientIdIdx: (0, import_sqlite_core.index)("idx_procedures_patient_id").on(table.patientId)
      })
    );
    archivedProcedures = (0, import_sqlite_core.sqliteTable)(
      "archived_procedures",
      {
        id: (0, import_sqlite_core.text)("id").primaryKey().$defaultFn(() => (0, import_node_crypto.randomUUID)()),
        clinicId: (0, import_sqlite_core.text)("clinic_id").notNull().references(() => clinics.id),
        patientId: (0, import_sqlite_core.text)("patient_id").notNull(),
        procedureName: (0, import_sqlite_core.text)("procedure_name").notNull(),
        performedBy: (0, import_sqlite_core.text)("performed_by"),
        category: (0, import_sqlite_core.text)("category"),
        description: (0, import_sqlite_core.text)("description"),
        followUpNotes: (0, import_sqlite_core.text)("follow_up_notes"),
        clinicalNotes: (0, import_sqlite_core.text)("clinical_notes"),
        procedureItems: (0, import_sqlite_core.text)("procedure_items", { mode: "json" }),
        usedInventoryIds: (0, import_sqlite_core.text)("used_inventory_ids", { mode: "json" }),
        durationMinutes: (0, import_sqlite_core.integer)("duration_minutes"),
        outcome: (0, import_sqlite_core.text)("outcome"),
        notes: (0, import_sqlite_core.text)("notes"),
        scheduledAt: (0, import_sqlite_core.text)("scheduled_at"),
        status: (0, import_sqlite_core.text)("status").default("scheduled"),
        createdAt: (0, import_sqlite_core.text)("created_at").default(import_drizzle_orm.sql`CURRENT_TIMESTAMP`),
        archivedAt: (0, import_sqlite_core.text)("archived_at").default(import_drizzle_orm.sql`CURRENT_TIMESTAMP`)
      },
      (table) => ({
        clinicIdIdx: (0, import_sqlite_core.index)("idx_archived_procedures_clinic_id").on(table.clinicId),
        patientIdIdx: (0, import_sqlite_core.index)("idx_archived_procedures_patient_id").on(table.patientId)
      })
    );
    reminders = (0, import_sqlite_core.sqliteTable)(
      "reminders",
      {
        id: (0, import_sqlite_core.text)("id").primaryKey().$defaultFn(() => (0, import_node_crypto.randomUUID)()),
        clinicId: (0, import_sqlite_core.text)("clinic_id").notNull().references(() => clinics.id),
        patientId: (0, import_sqlite_core.text)("patient_id").notNull().references(() => patients.id),
        reminderType: (0, import_sqlite_core.text)("reminder_type").notNull(),
        reminderDate: (0, import_sqlite_core.text)("reminder_date").notNull(),
        message: (0, import_sqlite_core.text)("message"),
        tomorrow: (0, import_sqlite_core.integer)("tomorrow", { mode: "boolean" }).default(false),
        status: (0, import_sqlite_core.text)("status").default("pending"),
        // pending | sent | completed
        createdAt: (0, import_sqlite_core.text)("created_at").default(import_drizzle_orm.sql`CURRENT_TIMESTAMP`)
      },
      (table) => ({
        clinicIdIdx: (0, import_sqlite_core.index)("idx_reminders_clinic_id").on(table.clinicId),
        patientIdIdx: (0, import_sqlite_core.index)("idx_reminders_patient_id").on(table.patientId)
      })
    );
    archivedReminders = (0, import_sqlite_core.sqliteTable)(
      "archived_reminders",
      {
        id: (0, import_sqlite_core.text)("id").primaryKey().$defaultFn(() => (0, import_node_crypto.randomUUID)()),
        clinicId: (0, import_sqlite_core.text)("clinic_id").notNull().references(() => clinics.id),
        patientId: (0, import_sqlite_core.text)("patient_id").notNull(),
        reminderType: (0, import_sqlite_core.text)("reminder_type").notNull(),
        reminderDate: (0, import_sqlite_core.text)("reminder_date").notNull(),
        message: (0, import_sqlite_core.text)("message"),
        tomorrow: (0, import_sqlite_core.integer)("tomorrow", { mode: "boolean" }).default(false),
        status: (0, import_sqlite_core.text)("status").default("pending"),
        createdAt: (0, import_sqlite_core.text)("created_at").default(import_drizzle_orm.sql`CURRENT_TIMESTAMP`),
        archivedAt: (0, import_sqlite_core.text)("archived_at").default(import_drizzle_orm.sql`CURRENT_TIMESTAMP`)
      },
      (table) => ({
        clinicIdIdx: (0, import_sqlite_core.index)("idx_archived_reminders_clinic_id").on(table.clinicId),
        patientIdIdx: (0, import_sqlite_core.index)("idx_archived_reminders_patient_id").on(table.patientId)
      })
    );
    broadcasts = (0, import_sqlite_core.sqliteTable)(
      "broadcasts",
      {
        id: (0, import_sqlite_core.text)("id").primaryKey().$defaultFn(() => (0, import_node_crypto.randomUUID)()),
        clinicId: (0, import_sqlite_core.text)("clinic_id").notNull().references(() => clinics.id),
        title: (0, import_sqlite_core.text)("title").notNull(),
        description: (0, import_sqlite_core.text)("description"),
        imageUrl: (0, import_sqlite_core.text)("image_url"),
        type: (0, import_sqlite_core.text)("type").default("announcement"),
        // offer | announcement | news | emergency | other
        startDate: (0, import_sqlite_core.text)("start_date").notNull().default(import_drizzle_orm.sql`CURRENT_TIMESTAMP`),
        endDate: (0, import_sqlite_core.text)("end_date"),
        active: (0, import_sqlite_core.integer)("active", { mode: "boolean" }).default(true),
        createdAt: (0, import_sqlite_core.text)("created_at").default(import_drizzle_orm.sql`CURRENT_TIMESTAMP`),
        updatedAt: (0, import_sqlite_core.text)("updated_at").default(import_drizzle_orm.sql`CURRENT_TIMESTAMP`)
      },
      (table) => ({
        clinicIdIdx: (0, import_sqlite_core.index)("idx_broadcasts_clinic_id").on(table.clinicId)
      })
    );
    googleCalendarTokens = (0, import_sqlite_core.sqliteTable)(
      "google_calendar_tokens",
      {
        id: (0, import_sqlite_core.text)("id").primaryKey().$defaultFn(() => (0, import_node_crypto.randomUUID)()),
        clinicId: (0, import_sqlite_core.text)("clinic_id").notNull().references(() => clinics.id),
        accessToken: (0, import_sqlite_core.text)("access_token"),
        refreshToken: (0, import_sqlite_core.text)("refresh_token"),
        scope: (0, import_sqlite_core.text)("scope"),
        tokenType: (0, import_sqlite_core.text)("token_type"),
        expiryDate: (0, import_sqlite_core.text)("expiry_date"),
        calendarId: (0, import_sqlite_core.text)("calendar_id"),
        createdAt: (0, import_sqlite_core.text)("created_at").default(import_drizzle_orm.sql`CURRENT_TIMESTAMP`),
        updatedAt: (0, import_sqlite_core.text)("updated_at").default(import_drizzle_orm.sql`CURRENT_TIMESTAMP`)
      },
      (table) => ({
        clinicIdIdx: (0, import_sqlite_core.index)("idx_google_calendar_tokens_clinic_id").on(table.clinicId)
      })
    );
    googleCalendarEvents = (0, import_sqlite_core.sqliteTable)(
      "google_calendar_events",
      {
        id: (0, import_sqlite_core.text)("id").primaryKey().$defaultFn(() => (0, import_node_crypto.randomUUID)()),
        clinicId: (0, import_sqlite_core.text)("clinic_id").notNull().references(() => clinics.id),
        sourceType: (0, import_sqlite_core.text)("source_type").notNull(),
        sourceId: (0, import_sqlite_core.text)("source_id").notNull(),
        eventId: (0, import_sqlite_core.text)("event_id").notNull(),
        calendarId: (0, import_sqlite_core.text)("calendar_id").notNull(),
        createdAt: (0, import_sqlite_core.text)("created_at").default(import_drizzle_orm.sql`CURRENT_TIMESTAMP`),
        updatedAt: (0, import_sqlite_core.text)("updated_at").default(import_drizzle_orm.sql`CURRENT_TIMESTAMP`)
      },
      (table) => ({
        clinicIdIdx: (0, import_sqlite_core.index)("idx_google_calendar_events_clinic_id").on(table.clinicId)
      })
    );
    estimates = (0, import_sqlite_core.sqliteTable)(
      "estimates",
      {
        id: (0, import_sqlite_core.text)("id").primaryKey().$defaultFn(() => (0, import_node_crypto.randomUUID)()),
        clinicId: (0, import_sqlite_core.text)("clinic_id").notNull().references(() => clinics.id),
        patientId: (0, import_sqlite_core.text)("patient_id").notNull(),
        total: (0, import_sqlite_core.integer)("total").notNull(),
        status: (0, import_sqlite_core.text)("status").default("draft"),
        // draft | approved | rejected
        createdAt: (0, import_sqlite_core.text)("created_at").default(import_drizzle_orm.sql`CURRENT_TIMESTAMP`)
      },
      (table) => ({
        clinicIdIdx: (0, import_sqlite_core.index)("idx_estimates_clinic_id").on(table.clinicId),
        patientIdIdx: (0, import_sqlite_core.index)("idx_estimates_patient_id").on(table.patientId)
      })
    );
    archivedEstimates = (0, import_sqlite_core.sqliteTable)(
      "archived_estimates",
      {
        id: (0, import_sqlite_core.text)("id").primaryKey().$defaultFn(() => (0, import_node_crypto.randomUUID)()),
        clinicId: (0, import_sqlite_core.text)("clinic_id").notNull().references(() => clinics.id),
        patientId: (0, import_sqlite_core.text)("patient_id").notNull(),
        total: (0, import_sqlite_core.integer)("total").notNull(),
        status: (0, import_sqlite_core.text)("status").default("draft"),
        createdAt: (0, import_sqlite_core.text)("created_at").default(import_drizzle_orm.sql`CURRENT_TIMESTAMP`),
        archivedAt: (0, import_sqlite_core.text)("archived_at").default(import_drizzle_orm.sql`CURRENT_TIMESTAMP`)
      },
      (table) => ({
        clinicIdIdx: (0, import_sqlite_core.index)("idx_archived_estimates_clinic_id").on(table.clinicId),
        patientIdIdx: (0, import_sqlite_core.index)("idx_archived_estimates_patient_id").on(table.patientId)
      })
    );
    superAdminAccounts = (0, import_sqlite_core.sqliteTable)("super_admin_accounts", {
      id: (0, import_sqlite_core.text)("id").primaryKey().$defaultFn(() => (0, import_node_crypto.randomUUID)()),
      username: (0, import_sqlite_core.text)("username").notNull().unique(),
      email: (0, import_sqlite_core.text)("email"),
      password: (0, import_sqlite_core.text)("password").notNull(),
      name: (0, import_sqlite_core.text)("name"),
      role: (0, import_sqlite_core.text)("role").default("super_admin"),
      isActive: (0, import_sqlite_core.integer)("is_active", { mode: "boolean" }).default(true),
      lastLoginAt: (0, import_sqlite_core.text)("last_login_at"),
      createdAt: (0, import_sqlite_core.text)("created_at").default(import_drizzle_orm.sql`CURRENT_TIMESTAMP`),
      updatedAt: (0, import_sqlite_core.text)("updated_at").default(import_drizzle_orm.sql`CURRENT_TIMESTAMP`)
    });
    activityLogs = (0, import_sqlite_core.sqliteTable)(
      "activity_logs",
      {
        id: (0, import_sqlite_core.text)("id").primaryKey().$defaultFn(() => (0, import_node_crypto.randomUUID)()),
        clinicId: (0, import_sqlite_core.text)("clinic_id").notNull().references(() => clinics.id),
        actionType: (0, import_sqlite_core.text)("action_type").notNull(),
        // login | create_patient | create_appointment | create_bill | update_bill | delete_patient | etc
        actionUser: (0, import_sqlite_core.text)("action_user"),
        // Clinic username or staff name
        entityType: (0, import_sqlite_core.text)("entity_type"),
        // patient | appointment | bill | staff | etc
        entityId: (0, import_sqlite_core.text)("entity_id"),
        description: (0, import_sqlite_core.text)("description"),
        ipAddress: (0, import_sqlite_core.text)("ip_address"),
        userAgent: (0, import_sqlite_core.text)("user_agent"),
        timestamp: (0, import_sqlite_core.text)("timestamp").default(import_drizzle_orm.sql`CURRENT_TIMESTAMP`),
        createdAt: (0, import_sqlite_core.text)("created_at").default(import_drizzle_orm.sql`CURRENT_TIMESTAMP`)
      },
      (table) => ({
        clinicIdIdx: (0, import_sqlite_core.index)("idx_activity_logs_clinic_id").on(table.clinicId)
      })
    );
    dailyReports = (0, import_sqlite_core.sqliteTable)(
      "daily_reports",
      {
        id: (0, import_sqlite_core.text)("id").primaryKey().$defaultFn(() => (0, import_node_crypto.randomUUID)()),
        reportDate: (0, import_sqlite_core.text)("report_date").notNull(),
        // YYYY-MM-DD
        clinicId: (0, import_sqlite_core.text)("clinic_id").references(() => clinics.id),
        // NULL for platform-wide aggregate
        metricsData: (0, import_sqlite_core.text)("metrics_data", { mode: "json" }).notNull(),
        // {totalPatients, newPatients, totalAppointments, newAppointments, totalVaccinations, totalDewormings, totalBills, totalRevenue, ...}
        createdAt: (0, import_sqlite_core.text)("created_at").default(import_drizzle_orm.sql`CURRENT_TIMESTAMP`)
      },
      (table) => ({
        clinicIdIdx: (0, import_sqlite_core.index)("idx_daily_reports_clinic_id").on(table.clinicId)
      })
    );
    AdminSessions = (0, import_sqlite_core.sqliteTable)("admin_sessions", {
      id: (0, import_sqlite_core.text)("id").primaryKey().$defaultFn(() => (0, import_node_crypto.randomUUID)()),
      adminId: (0, import_sqlite_core.text)("admin_id").notNull().references(() => superAdminAccounts.id),
      sessionToken: (0, import_sqlite_core.text)("session_token").notNull().unique(),
      ipAddress: (0, import_sqlite_core.text)("ip_address"),
      userAgent: (0, import_sqlite_core.text)("user_agent"),
      expiresAt: (0, import_sqlite_core.text)("expires_at").notNull(),
      createdAt: (0, import_sqlite_core.text)("created_at").default(import_drizzle_orm.sql`CURRENT_TIMESTAMP`)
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

// server/demoSeedSql.ts
var DEMO_SEED_COUNTS, DEMO_SEED_SQL;
var init_demoSeedSql = __esm({
  "server/demoSeedSql.ts"() {
    "use strict";
    DEMO_SEED_COUNTS = {
      "appointments": 36,
      "archived_reminders": 5,
      "bills": 53,
      "clinics": 1,
      "dewormings": 13,
      "diagnoses": 26,
      "estimates": 21,
      "inventory_items": 81,
      "patients": 33,
      "prescriptions": 24,
      "procedures": 18,
      "reminders": 7,
      "staff": 23,
      "vaccinations": 35
    };
    DEMO_SEED_SQL = `INSERT INTO clinics (id, name, username, password, is_active, created_at, is_demo) VALUES ('clinic-demo', 'Clinic 001', 'admin@clinic-demo', '$2b$10$fVkQiYyPONM8SY.rrXeB8.GbjaIxt3t02RFPVVUc565ObtRVLJvXe', 1, '2026-02-03 13:24:05.906862', 1);
INSERT INTO staff (id, clinic_id, name, role, email, phone, is_active, created_at) VALUES ('d79062fd-d87b-4138-8eb1-a376dc34e539', 'clinic-demo', 'Dr. Smith', 'veterinarian', 'smith@test.com', NULL, 1, '2026-02-03 14:34:43.416771');
INSERT INTO staff (id, clinic_id, name, role, email, phone, is_active, created_at) VALUES ('staff-001', 'clinic-demo', 'Dr. Sarah Johnson', 'Veterinarian', 'sarah.j@clinic001.com', '555-0101', 1, '2026-02-03 20:50:46.950894');
INSERT INTO staff (id, clinic_id, name, role, email, phone, is_active, created_at) VALUES ('staff-002', 'clinic-demo', 'Dr. Michael Chen', 'Senior Veterinarian', 'michael.c@clinic001.com', '555-0102', 1, '2026-02-03 20:50:46.950894');
INSERT INTO staff (id, clinic_id, name, role, email, phone, is_active, created_at) VALUES ('staff-003', 'clinic-demo', 'Emily Rodriguez', 'Veterinary Technician', 'emily.r@clinic001.com', '555-0103', 1, '2026-02-03 20:50:46.950894');
INSERT INTO staff (id, clinic_id, name, role, email, phone, is_active, created_at) VALUES ('staff-004', 'clinic-demo', 'James Wilson', 'Veterinary Assistant', 'james.w@clinic001.com', '555-0104', 1, '2026-02-03 20:50:46.950894');
INSERT INTO staff (id, clinic_id, name, role, email, phone, is_active, created_at) VALUES ('staff-005', 'clinic-demo', 'Lisa Anderson', 'Receptionist', 'lisa.a@clinic001.com', '555-0105', 1, '2026-02-03 20:50:46.950894');
INSERT INTO staff (id, clinic_id, name, role, email, phone, is_active, created_at) VALUES ('staff-006', 'clinic-demo', 'Dr. Amanda Foster', 'Veterinarian', 'amanda.f@clinic001.com', '555-0106', 1, '2026-02-03 20:50:46.950894');
INSERT INTO staff (id, clinic_id, name, role, email, phone, is_active, created_at) VALUES ('staff-007', 'clinic-demo', 'Carlos Martinez', 'Veterinary Nurse', 'carlos.m@clinic001.com', '555-0107', 1, '2026-02-03 20:50:46.950894');
INSERT INTO staff (id, clinic_id, name, role, email, phone, is_active, created_at) VALUES ('staff-008', 'clinic-demo', 'Jennifer Lee', 'Pharmacy Technician', 'jennifer.l@clinic001.com', '555-0108', 1, '2026-02-03 20:50:46.950894');
INSERT INTO staff (id, clinic_id, name, role, email, phone, is_active, created_at) VALUES ('staff-009', 'clinic-demo', 'Robert Taylor', 'Practice Manager', 'robert.t@clinic001.com', '555-0109', 1, '2026-02-03 20:50:46.950894');
INSERT INTO staff (id, clinic_id, name, role, email, phone, is_active, created_at) VALUES ('staff-010', 'clinic-demo', 'Maria Garcia', 'Groomer', 'maria.g@clinic001.com', '555-0110', 1, '2026-02-03 20:50:46.950894');
INSERT INTO staff (id, clinic_id, name, role, email, phone, is_active, created_at) VALUES ('5a8509aa-c8d9-488c-9dad-f6bc96448c0e', 'clinic-demo', 'Test Staff', 'Veterinarian', 'test@clinic.com', '555-0000', 1, '2026-02-04 12:24:15.298099');
INSERT INTO staff (id, clinic_id, name, role, email, phone, is_active, created_at) VALUES ('f05faffa-965b-4fd6-975e-52adef717deb', 'clinic-demo', 'Test Staff', 'Veterinarian', 'test@clinic.com', '555-0000', 1, '2026-02-04 13:21:46.198887');
INSERT INTO staff (id, clinic_id, name, role, email, phone, is_active, created_at) VALUES ('3376c6da-bbd6-4a73-8514-08e3cc16bcc2', 'clinic-demo', 'Test Staff', 'Veterinarian', 'test@clinic.com', '555-0000', 1, '2026-02-04 13:45:29.306664');
INSERT INTO staff (id, clinic_id, name, role, email, phone, is_active, created_at) VALUES ('64dee29e-97ec-4da0-a12b-2ebdacd9de53', 'clinic-demo', 'Test Staff', 'Veterinarian', 'test@clinic.com', '555-0000', 1, '2026-02-04 14:33:10.257449');
INSERT INTO staff (id, clinic_id, name, role, email, phone, is_active, created_at) VALUES ('a3e677a4-9d4e-41df-8fbe-c2977ac9afa9', 'clinic-demo', 'Test Staff', 'Veterinarian', 'test@clinic.com', '555-0000', 1, '2026-02-04 14:35:09.304336');
INSERT INTO staff (id, clinic_id, name, role, email, phone, is_active, created_at) VALUES ('1e603aa6-9b6b-4715-a9ef-84d70102f94c', 'clinic-demo', 'Test Staff', 'Veterinarian', 'test@clinic.com', '555-0000', 1, '2026-02-05 09:06:58.832383');
INSERT INTO staff (id, clinic_id, name, role, email, phone, is_active, created_at) VALUES ('ea11cceb-08cd-4d31-b671-886746b4ea78', 'clinic-demo', 'Test Staff', 'Veterinarian', 'test@clinic.com', '555-0000', 1, '2026-02-05 17:08:10.196168');
INSERT INTO staff (id, clinic_id, name, role, email, phone, is_active, created_at) VALUES ('8c17e00e-fcd9-4bdd-bb14-d01e16c59b40', 'clinic-demo', 'Test Staff', 'Veterinarian', 'test@clinic.com', '555-0000', 1, '2026-02-05 17:28:57.583974');
INSERT INTO staff (id, clinic_id, name, role, email, phone, is_active, created_at) VALUES ('d8b4764e-b187-4a08-83f9-dd5f43eb7c5e', 'clinic-demo', 'Test Staff', 'Veterinarian', 'test@clinic.com', '555-0000', 1, '2026-02-06 23:22:48.996373');
INSERT INTO staff (id, clinic_id, name, role, email, phone, is_active, created_at) VALUES ('84ef1486-9a98-413c-8186-edf5958c584d', 'clinic-demo', 'Test Staff', 'Veterinarian', 'test@clinic.com', '555-0000', 1, '2026-02-08 20:14:32.162549');
INSERT INTO staff (id, clinic_id, name, role, email, phone, is_active, created_at) VALUES ('3460ab74-e9d7-457f-b308-d1c19460e249', 'clinic-demo', 'Test Staff', 'Veterinarian', 'test@clinic.com', '555-0000', 1, '2026-02-09 12:19:31.935734');
INSERT INTO staff (id, clinic_id, name, role, email, phone, is_active, created_at) VALUES ('e67a5851-8544-4f66-950b-337627ba327d', 'clinic-demo', 'Test Staff', 'Veterinarian', 'test@clinic.com', '555-0000', 1, '2026-02-09 15:25:56.688065');
INSERT INTO inventory_items (id, clinic_id, type, name, price, stock_qty, is_active, created_at, updated_at, category, min_stock, barcode) VALUES ('7a071358-ae2f-464f-bc7d-34373244a422', 'clinic-demo', 'medicine', 'Test Item', 1000, 0, 1, '2026-02-08 20:14:33.660242', '2026-02-08 20:14:33.660242', NULL, 0, NULL);
INSERT INTO inventory_items (id, clinic_id, type, name, price, stock_qty, is_active, created_at, updated_at, category, min_stock, barcode) VALUES ('24ced198-9256-4ae9-b0f8-df90ab443b6c', 'clinic-demo', 'medicine', 'Test Item', 1000, 0, 1, '2026-02-09 12:19:35.996413', '2026-02-09 12:19:35.996413', NULL, 0, NULL);
INSERT INTO inventory_items (id, clinic_id, type, name, price, stock_qty, is_active, created_at, updated_at, category, min_stock, barcode) VALUES ('inv-005', 'clinic-demo', 'medication', 'Flea & Tick Treatment', 1500, 22, 1, '2026-02-03 20:56:05.189398', '2026-02-08 13:45:55.099', 'general', 0, NULL);
INSERT INTO inventory_items (id, clinic_id, type, name, price, stock_qty, is_active, created_at, updated_at, category, min_stock, barcode) VALUES ('inv-006', 'clinic-demo', 'medication', 'Dewormer (Pyrantel)', 90, 36, 1, '2026-02-03 20:56:05.189398', '2026-02-03 20:56:05.189398', 'general', 0, NULL);
INSERT INTO inventory_items (id, clinic_id, type, name, price, stock_qty, is_active, created_at, updated_at, category, min_stock, barcode) VALUES ('7af56d24-e98d-45ce-abb3-a16ffd2253d3', 'clinic-demo', 'medicine', 'Medicine 2', 4041, 27, 1, '2026-02-05 02:01:08.100962', '2026-02-05 02:01:08.100962', 'antiparasitic', 0, NULL);
INSERT INTO inventory_items (id, clinic_id, type, name, price, stock_qty, is_active, created_at, updated_at, category, min_stock, barcode) VALUES ('a44bd2a7-e734-4674-99ef-eff4b30428cd', 'clinic-demo', 'medicine', 'Medicine 3', 2433, 18, 1, '2026-02-05 02:01:08.100962', '2026-02-05 02:01:08.100962', 'antibiotic', 0, NULL);
INSERT INTO inventory_items (id, clinic_id, type, name, price, stock_qty, is_active, created_at, updated_at, category, min_stock, barcode) VALUES ('76b565b0-a5ce-445e-b9d8-048354407664', 'clinic-demo', 'medicine', 'Medicine 4', 2837, 29, 1, '2026-02-05 02:01:08.100962', '2026-02-05 02:01:08.100962', 'pain relief', 0, NULL);
INSERT INTO inventory_items (id, clinic_id, type, name, price, stock_qty, is_active, created_at, updated_at, category, min_stock, barcode) VALUES ('16f01a78-97a4-41fe-a2d0-baa7a223758b', 'clinic-demo', 'medicine', 'Test Item', 1000, 0, 1, '2026-02-05 17:08:11.731873', '2026-02-05 17:08:11.731873', NULL, 0, NULL);
INSERT INTO inventory_items (id, clinic_id, type, name, price, stock_qty, is_active, created_at, updated_at, category, min_stock, barcode) VALUES ('06b223b2-08aa-478b-ac15-69abda894692', 'clinic-demo', 'medicine', 'Medicine 5', 3490, 33, 1, '2026-02-05 02:01:08.100962', '2026-02-05 02:01:08.100962', 'supplement', 0, NULL);
INSERT INTO inventory_items (id, clinic_id, type, name, price, stock_qty, is_active, created_at, updated_at, category, min_stock, barcode) VALUES ('inv-002', 'clinic-demo', 'vaccine', 'DHPP Vaccine', 3500, 3, 1, '2026-02-03 20:56:05.189398', '2026-02-08 14:31:43.19', 'booster', 0, NULL);
INSERT INTO inventory_items (id, clinic_id, type, name, price, stock_qty, is_active, created_at, updated_at, category, min_stock, barcode) VALUES ('1e2883ae-fc47-4296-a90d-d9d2c138e3f9', 'clinic-demo', 'medicine', 'Medicine 6', 1206, 28, 1, '2026-02-05 02:01:08.100962', '2026-02-05 02:01:08.100962', 'pain relief', 0, NULL);
INSERT INTO inventory_items (id, clinic_id, type, name, price, stock_qty, is_active, created_at, updated_at, category, min_stock, barcode) VALUES ('5fb6df96-2584-4c8f-a307-5d366a32b507', 'clinic-demo', 'medicine', 'Medicine 7', 3013, 40, 1, '2026-02-05 02:01:08.100962', '2026-02-05 02:01:08.100962', 'antibiotic', 0, NULL);
INSERT INTO inventory_items (id, clinic_id, type, name, price, stock_qty, is_active, created_at, updated_at, category, min_stock, barcode) VALUES ('73a3ec39-86a1-4c46-90c6-efa739d14a50', 'clinic-demo', 'medicine', 'Medicine 8', 1516, 9, 1, '2026-02-05 02:01:08.100962', '2026-02-05 02:01:08.100962', 'pain relief', 0, NULL);
INSERT INTO inventory_items (id, clinic_id, type, name, price, stock_qty, is_active, created_at, updated_at, category, min_stock, barcode) VALUES ('011523ba-0acc-4b1c-8677-c6bf755c5244', 'clinic-demo', 'medicine', 'Medicine 9', 1151, 21, 1, '2026-02-05 02:01:08.100962', '2026-02-05 02:01:08.100962', 'antiparasitic', 0, NULL);
INSERT INTO inventory_items (id, clinic_id, type, name, price, stock_qty, is_active, created_at, updated_at, category, min_stock, barcode) VALUES ('549f94d7-56ab-41e1-89f6-15c891350818', 'clinic-demo', 'medicine', 'Medicine 10', 4659, 24, 1, '2026-02-05 02:01:08.100962', '2026-02-05 02:01:08.100962', 'pain relief', 0, NULL);
INSERT INTO inventory_items (id, clinic_id, type, name, price, stock_qty, is_active, created_at, updated_at, category, min_stock, barcode) VALUES ('a0c78488-3702-4cb5-8f1b-b7674c5129c4', 'clinic-demo', 'medicine', 'Medicine 11', 1730, 19, 1, '2026-02-05 02:01:08.100962', '2026-02-05 02:01:08.100962', 'pain relief', 0, NULL);
INSERT INTO inventory_items (id, clinic_id, type, name, price, stock_qty, is_active, created_at, updated_at, category, min_stock, barcode) VALUES ('b14f320c-33d4-433d-be26-8e6aa6725b1d', 'clinic-demo', 'medicine', 'Medicine 12', 3633, 30, 1, '2026-02-05 02:01:08.100962', '2026-02-05 02:01:08.100962', 'pain relief', 0, NULL);
INSERT INTO inventory_items (id, clinic_id, type, name, price, stock_qty, is_active, created_at, updated_at, category, min_stock, barcode) VALUES ('c9f7d97c-23fa-4492-889a-15bb8f50c2a0', 'clinic-demo', 'medicine', 'Medicine 13', 2003, 43, 1, '2026-02-05 02:01:08.100962', '2026-02-05 02:01:08.100962', 'pain relief', 0, NULL);
INSERT INTO inventory_items (id, clinic_id, type, name, price, stock_qty, is_active, created_at, updated_at, category, min_stock, barcode) VALUES ('7e357981-8886-489a-8ec7-47c34af8c70a', 'clinic-demo', 'medicine', 'Medicine 14', 2479, 42, 1, '2026-02-05 02:01:08.100962', '2026-02-05 02:01:08.100962', 'antiparasitic', 0, NULL);
INSERT INTO inventory_items (id, clinic_id, type, name, price, stock_qty, is_active, created_at, updated_at, category, min_stock, barcode) VALUES ('33b3c2d6-0286-47c1-99da-d856b8542fd0', 'clinic-demo', 'medicine', 'Medicine 15', 3590, 22, 1, '2026-02-05 02:01:08.100962', '2026-02-05 02:01:08.100962', 'pain relief', 0, NULL);
INSERT INTO inventory_items (id, clinic_id, type, name, price, stock_qty, is_active, created_at, updated_at, category, min_stock, barcode) VALUES ('3b88b66b-dd2d-4fa5-a8e4-f4b93f09821a', 'clinic-demo', 'medicine', 'Medicine 16', 3265, 40, 1, '2026-02-05 02:01:08.100962', '2026-02-05 02:01:08.100962', 'antiparasitic', 0, NULL);
INSERT INTO inventory_items (id, clinic_id, type, name, price, stock_qty, is_active, created_at, updated_at, category, min_stock, barcode) VALUES ('4b9789b6-b80f-4c17-8ddd-e9072fb66c45', 'clinic-demo', 'medicine', 'Medicine 17', 3121, 13, 1, '2026-02-05 02:01:08.100962', '2026-02-05 02:01:08.100962', 'supplement', 0, NULL);
INSERT INTO inventory_items (id, clinic_id, type, name, price, stock_qty, is_active, created_at, updated_at, category, min_stock, barcode) VALUES ('322ff23b-9d7c-40d1-8910-3416b37d84a2', 'clinic-demo', 'medicine', 'Medicine 18', 3223, 9, 1, '2026-02-05 02:01:08.100962', '2026-02-05 02:01:08.100962', 'antiparasitic', 0, NULL);
INSERT INTO inventory_items (id, clinic_id, type, name, price, stock_qty, is_active, created_at, updated_at, category, min_stock, barcode) VALUES ('d3999b68-7cd7-48a1-9232-d875011f7bc7', 'clinic-demo', 'medicine', 'Medicine 19', 1508, 21, 1, '2026-02-05 02:01:08.100962', '2026-02-05 02:01:08.100962', 'supplement', 0, NULL);
INSERT INTO inventory_items (id, clinic_id, type, name, price, stock_qty, is_active, created_at, updated_at, category, min_stock, barcode) VALUES ('f23faef4-ffdd-49f2-a442-78fbe8ac0d16', 'clinic-demo', 'medicine', 'Medicine 20', 3512, 34, 1, '2026-02-05 02:01:08.100962', '2026-02-05 02:01:08.100962', 'antibiotic', 0, NULL);
INSERT INTO inventory_items (id, clinic_id, type, name, price, stock_qty, is_active, created_at, updated_at, category, min_stock, barcode) VALUES ('8f2250e0-b114-47e0-89e5-ec15d6a059cc', 'clinic-demo', 'procedure', 'Procedure 1', 20605, 23, 1, '2026-02-05 02:01:08.100962', '2026-02-05 02:01:08.100962', 'consult', 0, NULL);
INSERT INTO inventory_items (id, clinic_id, type, name, price, stock_qty, is_active, created_at, updated_at, category, min_stock, barcode) VALUES ('683d1110-dead-48ae-a91e-fb6a2a03c8af', 'clinic-demo', 'procedure', 'Procedure 2', 17479, 16, 1, '2026-02-05 02:01:08.100962', '2026-02-05 02:01:08.100962', 'surgery', 0, NULL);
INSERT INTO inventory_items (id, clinic_id, type, name, price, stock_qty, is_active, created_at, updated_at, category, min_stock, barcode) VALUES ('c5fc372b-f3a9-4597-aa76-464ce868d8a4', 'clinic-demo', 'procedure', 'Procedure 3', 14934, 21, 1, '2026-02-05 02:01:08.100962', '2026-02-05 02:01:08.100962', 'surgery', 0, NULL);
INSERT INTO inventory_items (id, clinic_id, type, name, price, stock_qty, is_active, created_at, updated_at, category, min_stock, barcode) VALUES ('74f58676-0b8e-4cd7-ab59-5c827d126724', 'clinic-demo', 'procedure', 'Procedure 4', 20360, 41, 1, '2026-02-05 02:01:08.100962', '2026-02-05 02:01:08.100962', 'surgery', 0, NULL);
INSERT INTO inventory_items (id, clinic_id, type, name, price, stock_qty, is_active, created_at, updated_at, category, min_stock, barcode) VALUES ('e680ab48-b6ae-4888-9ce0-d6e49c2bf642', 'clinic-demo', 'procedure', 'Procedure 5', 9497, 37, 1, '2026-02-05 02:01:08.100962', '2026-02-05 02:01:08.100962', 'surgery', 0, NULL);
INSERT INTO inventory_items (id, clinic_id, type, name, price, stock_qty, is_active, created_at, updated_at, category, min_stock, barcode) VALUES ('538f04eb-7c1f-48d4-9dda-4be4cde5fa81', 'clinic-demo', 'procedure', 'Procedure 6', 20630, 24, 1, '2026-02-05 02:01:08.100962', '2026-02-05 02:01:08.100962', 'therapy', 0, NULL);
INSERT INTO inventory_items (id, clinic_id, type, name, price, stock_qty, is_active, created_at, updated_at, category, min_stock, barcode) VALUES ('174c97bc-a77d-4f0c-88f5-a46c7f2af307', 'clinic-demo', 'procedure', 'Procedure 7', 14830, 16, 1, '2026-02-05 02:01:08.100962', '2026-02-05 02:01:08.100962', 'diagnostic', 0, NULL);
INSERT INTO inventory_items (id, clinic_id, type, name, price, stock_qty, is_active, created_at, updated_at, category, min_stock, barcode) VALUES ('5c22dbf7-0a34-4876-baf1-b2c558242cfd', 'clinic-demo', 'procedure', 'Procedure 8', 11315, 16, 1, '2026-02-05 02:01:08.100962', '2026-02-05 02:01:08.100962', 'therapy', 0, NULL);
INSERT INTO inventory_items (id, clinic_id, type, name, price, stock_qty, is_active, created_at, updated_at, category, min_stock, barcode) VALUES ('26b81ca5-c8a3-4f31-9815-fc3faed2ff3b', 'clinic-demo', 'procedure', 'Procedure 9', 19775, 9, 1, '2026-02-05 02:01:08.100962', '2026-02-05 02:01:08.100962', 'surgery', 0, NULL);
INSERT INTO inventory_items (id, clinic_id, type, name, price, stock_qty, is_active, created_at, updated_at, category, min_stock, barcode) VALUES ('624a8d9d-00ba-4a01-83ae-9660b561b81b', 'clinic-demo', 'procedure', 'Procedure 10', 6239, 14, 1, '2026-02-05 02:01:08.100962', '2026-02-05 02:01:08.100962', 'surgery', 0, NULL);
INSERT INTO inventory_items (id, clinic_id, type, name, price, stock_qty, is_active, created_at, updated_at, category, min_stock, barcode) VALUES ('96ae9b01-6207-4fc4-b0ef-485118085657', 'clinic-demo', 'vaccine', 'Vaccine 1', 2254, 0, 1, '2026-02-05 02:01:08.100962', '2026-02-05 20:49:57.549', 'non-core', 0, NULL);
INSERT INTO inventory_items (id, clinic_id, type, name, price, stock_qty, is_active, created_at, updated_at, category, min_stock, barcode) VALUES ('72a59537-3b97-4da2-b8a9-0c64eeda6dab', 'clinic-demo', 'medicine', 'Test Item check reminder', 1000, 7, 1, '2026-02-05 09:07:02.114427', '2026-02-08 17:41:09.392', 'medicine', 10, NULL);
INSERT INTO inventory_items (id, clinic_id, type, name, price, stock_qty, is_active, created_at, updated_at, category, min_stock, barcode) VALUES ('c03da64a-45f7-4339-a496-75dc985b2bfd', 'clinic-demo', 'medicine', 'Medicine 1', 1494, 28, 1, '2026-02-05 02:01:08.100962', '2026-02-05 02:01:08.100962', 'pain relief', 0, 'QQQ111');
INSERT INTO inventory_items (id, clinic_id, type, name, price, stock_qty, is_active, created_at, updated_at, category, min_stock, barcode) VALUES ('da2cd33b-00e6-4647-9543-69398b2cdc88', 'clinic-demo', 'medicine', 'Test Item', 1000, 0, 1, '2026-02-06 23:22:50.560663', '2026-02-06 23:22:50.560663', NULL, 0, NULL);
INSERT INTO inventory_items (id, clinic_id, type, name, price, stock_qty, is_active, created_at, updated_at, category, min_stock, barcode) VALUES ('inv-003', 'clinic-demo', 'medication', 'Amoxicillin 250mg', 75, 9, 1, '2026-02-03 20:56:05.189398', '2026-02-07 00:41:27.335', 'general', 0, NULL);
INSERT INTO inventory_items (id, clinic_id, type, name, price, stock_qty, is_active, created_at, updated_at, category, min_stock, barcode) VALUES ('inv-004', 'clinic-demo', 'medication', 'Carprofen 75mg', 120, 45, 1, '2026-02-03 20:56:05.189398', '2026-02-08 09:47:04.369', 'general', 0, NULL);
INSERT INTO inventory_items (id, clinic_id, type, name, price, stock_qty, is_active, created_at, updated_at, category, min_stock, barcode) VALUES ('inv-007', 'clinic-demo', 'supply', 'Surgical Gloves (L)', 25, 18, 1, '2026-02-03 20:56:05.189398', '2026-02-03 20:56:05.189398', 'general', 0, NULL);
INSERT INTO inventory_items (id, clinic_id, type, name, price, stock_qty, is_active, created_at, updated_at, category, min_stock, barcode) VALUES ('inv-008', 'clinic-demo', 'supply', 'Syringes 3ml', 15, 21, 1, '2026-02-03 20:56:05.189398', '2026-02-03 20:56:05.189398', 'general', 0, NULL);
INSERT INTO inventory_items (id, clinic_id, type, name, price, stock_qty, is_active, created_at, updated_at, category, min_stock, barcode) VALUES ('inv-009', 'clinic-demo', 'supply', 'Bandages', 250, 24, 1, '2026-02-03 20:56:05.189398', '2026-02-03 20:56:05.189398', 'general', 0, NULL);
INSERT INTO inventory_items (id, clinic_id, type, name, price, stock_qty, is_active, created_at, updated_at, category, min_stock, barcode) VALUES ('inv-010', 'clinic-demo', 'medication', 'IV Fluids (Saline)', 800, 15, 1, '2026-02-03 20:56:05.189398', '2026-02-03 20:56:05.189398', 'general', 0, NULL);
INSERT INTO inventory_items (id, clinic_id, type, name, price, stock_qty, is_active, created_at, updated_at, category, min_stock, barcode) VALUES ('inv-011', 'clinic-demo', 'supply', 'Ear Cleaner', 650, 24, 1, '2026-02-03 20:56:05.189398', '2026-02-03 20:56:05.189398', 'general', 0, NULL);
INSERT INTO inventory_items (id, clinic_id, type, name, price, stock_qty, is_active, created_at, updated_at, category, min_stock, barcode) VALUES ('inv-012', 'clinic-demo', 'equipment', 'Dental Cleaning Kit', 4500, 24, 1, '2026-02-03 20:56:05.189398', '2026-02-03 20:56:05.189398', 'general', 0, NULL);
INSERT INTO inventory_items (id, clinic_id, type, name, price, stock_qty, is_active, created_at, updated_at, category, min_stock, barcode) VALUES ('inv-013', 'clinic-demo', 'supply', 'X-Ray Film', 300, 42, 1, '2026-02-03 20:56:05.189398', '2026-02-03 20:56:05.189398', 'general', 0, NULL);
INSERT INTO inventory_items (id, clinic_id, type, name, price, stock_qty, is_active, created_at, updated_at, category, min_stock, barcode) VALUES ('inv-014', 'clinic-demo', 'supply', 'Blood Test Strips', 150, 30, 1, '2026-02-03 20:56:05.189398', '2026-02-03 20:56:05.189398', 'general', 0, NULL);
INSERT INTO inventory_items (id, clinic_id, type, name, price, stock_qty, is_active, created_at, updated_at, category, min_stock, barcode) VALUES ('a6decfd5-318f-4b44-81a2-9eb061c82a18', 'clinic-demo', 'medicine', 'Test Item', 1000, 35, 1, '2026-02-04 12:24:18.97406', '2026-02-04 12:24:18.97406', 'supplement', 0, NULL);
INSERT INTO inventory_items (id, clinic_id, type, name, price, stock_qty, is_active, created_at, updated_at, category, min_stock, barcode) VALUES ('23e1c4e9-5ed1-433c-8c1c-ac7dad40f44f', 'clinic-demo', 'medicine', 'Test Item', 1000, 30, 1, '2026-02-04 13:21:49.091717', '2026-02-04 13:21:49.091717', 'antibiotic', 0, NULL);
INSERT INTO inventory_items (id, clinic_id, type, name, price, stock_qty, is_active, created_at, updated_at, category, min_stock, barcode) VALUES ('d5a0d702-65a9-4386-bd46-ef80923ac821', 'clinic-demo', 'medicine', 'Test Item', 1000, 42, 1, '2026-02-04 13:45:33.087851', '2026-02-04 13:45:33.087851', 'supplement', 0, NULL);
INSERT INTO inventory_items (id, clinic_id, type, name, price, stock_qty, is_active, created_at, updated_at, category, min_stock, barcode) VALUES ('8fc1cacd-8655-4918-afd9-3476ad026c8f', 'clinic-demo', 'medicine', 'Test Item', 1000, 41, 1, '2026-02-04 14:33:15.201084', '2026-02-04 14:33:15.201084', 'pain relief', 0, NULL);
INSERT INTO inventory_items (id, clinic_id, type, name, price, stock_qty, is_active, created_at, updated_at, category, min_stock, barcode) VALUES ('07e5c22f-88cf-45ca-8420-4961cc228ec8', 'clinic-demo', 'medicine', 'Test Item', 1000, 0, 1, '2026-02-05 17:28:59.235939', '2026-02-05 17:28:59.235939', NULL, 0, NULL);
INSERT INTO inventory_items (id, clinic_id, type, name, price, stock_qty, is_active, created_at, updated_at, category, min_stock, barcode) VALUES ('2f3196dc-70c6-47ea-b44a-e6f291174e72', 'clinic-demo', 'medicine', 'Test Item', 1000, 0, 1, '2026-02-09 15:26:02.84394', '2026-02-09 15:26:02.84394', NULL, 0, NULL);
INSERT INTO inventory_items (id, clinic_id, type, name, price, stock_qty, is_active, created_at, updated_at, category, min_stock, barcode) VALUES ('inv-001', 'clinic-demo', 'medicine', 'Test Item', 1000, 24, 1, '2026-02-03 20:56:05.189398', '2026-02-03 20:56:05.189398', 'antiparasitic', 0, NULL);
INSERT INTO inventory_items (id, clinic_id, type, name, price, stock_qty, is_active, created_at, updated_at, category, min_stock, barcode) VALUES ('a64e05e5-8303-4403-9e05-def87df3b041', 'clinic-demo', 'medicine', 'Test Item', 1000, 28, 1, '2026-02-04 14:35:14.836747', '2026-02-04 14:35:14.836747', 'supplement', 0, NULL);
INSERT INTO inventory_items (id, clinic_id, type, name, price, stock_qty, is_active, created_at, updated_at, category, min_stock, barcode) VALUES ('4e8179bc-693d-4c1f-bf9f-7cb8bd648399', 'clinic-demo', 'vaccine', 'Vaccine 6', 6313, 27, 1, '2026-02-05 02:01:08.100962', '2026-02-05 02:01:08.100962', 'optional', 0, NULL);
INSERT INTO inventory_items (id, clinic_id, type, name, price, stock_qty, is_active, created_at, updated_at, category, min_stock, barcode) VALUES ('19883ab2-ffd0-484d-ba34-0aba1fce9907', 'clinic-demo', 'vaccine', 'Vaccine 7', 4513, 40, 1, '2026-02-05 02:01:08.100962', '2026-02-05 02:01:08.100962', 'core', 0, NULL);
INSERT INTO inventory_items (id, clinic_id, type, name, price, stock_qty, is_active, created_at, updated_at, category, min_stock, barcode) VALUES ('65ff0b6e-379d-42a7-99b3-496d6eb65d44', 'clinic-demo', 'vaccine', 'Vaccine 8', 2773, 32, 1, '2026-02-05 02:01:08.100962', '2026-02-05 02:01:08.100962', 'optional', 0, NULL);
INSERT INTO inventory_items (id, clinic_id, type, name, price, stock_qty, is_active, created_at, updated_at, category, min_stock, barcode) VALUES ('b3e867cf-9ddf-4f7e-a2e8-0c3483e45d97', 'clinic-demo', 'vaccine', 'Vaccine 9', 8707, 24, 1, '2026-02-05 02:01:08.100962', '2026-02-05 02:01:08.100962', 'booster', 0, NULL);
INSERT INTO inventory_items (id, clinic_id, type, name, price, stock_qty, is_active, created_at, updated_at, category, min_stock, barcode) VALUES ('64324ca1-7ee0-4668-9f29-fbceda0189c5', 'clinic-demo', 'vaccine', 'Vaccine 10', 2331, 15, 1, '2026-02-05 02:01:08.100962', '2026-02-05 02:01:08.100962', 'optional', 0, NULL);
INSERT INTO inventory_items (id, clinic_id, type, name, price, stock_qty, is_active, created_at, updated_at, category, min_stock, barcode) VALUES ('75e464a7-2286-43f8-83d7-646b74022891', 'clinic-demo', 'deworming', 'Deworming 1', 1134, 9, 1, '2026-02-05 02:01:08.100962', '2026-02-05 02:01:08.100962', 'injectable', 0, NULL);
INSERT INTO inventory_items (id, clinic_id, type, name, price, stock_qty, is_active, created_at, updated_at, category, min_stock, barcode) VALUES ('3668285c-4527-4fc8-907a-b3e900d99818', 'clinic-demo', 'deworming', 'Deworming 5', 3420, 48, 1, '2026-02-05 02:01:08.100962', '2026-02-05 02:01:08.100962', 'topical', 0, NULL);
INSERT INTO inventory_items (id, clinic_id, type, name, price, stock_qty, is_active, created_at, updated_at, category, min_stock, barcode) VALUES ('f720ce82-2da0-40fb-ab3f-ad1b55647759', 'clinic-demo', 'deworming', 'Deworming 6', 1542, 32, 1, '2026-02-05 02:01:08.100962', '2026-02-05 02:01:08.100962', 'injectable', 0, NULL);
INSERT INTO inventory_items (id, clinic_id, type, name, price, stock_qty, is_active, created_at, updated_at, category, min_stock, barcode) VALUES ('1c74808b-21ea-46a6-a2cb-dba347506402', 'clinic-demo', 'deworming', 'Deworming 7', 1050, 39, 1, '2026-02-05 02:01:08.100962', '2026-02-05 02:01:08.100962', 'broad-spectrum', 0, NULL);
INSERT INTO inventory_items (id, clinic_id, type, name, price, stock_qty, is_active, created_at, updated_at, category, min_stock, barcode) VALUES ('abee282a-6fbc-43dd-a16e-395513eaf419', 'clinic-demo', 'deworming', 'Deworming 8', 4168, 40, 1, '2026-02-05 02:01:08.100962', '2026-02-05 02:01:08.100962', 'injectable', 0, NULL);
INSERT INTO inventory_items (id, clinic_id, type, name, price, stock_qty, is_active, created_at, updated_at, category, min_stock, barcode) VALUES ('cbcf182c-5f71-49ea-9ddc-835dda9d7e27', 'clinic-demo', 'deworming', 'Deworming 9', 3602, 26, 1, '2026-02-05 02:01:08.100962', '2026-02-05 02:01:08.100962', 'oral', 0, NULL);
INSERT INTO inventory_items (id, clinic_id, type, name, price, stock_qty, is_active, created_at, updated_at, category, min_stock, barcode) VALUES ('526de73f-b3b1-4147-8730-a31388db69e5', 'clinic-demo', 'deworming', 'Deworming 10', 3069, 9, 1, '2026-02-05 02:01:08.100962', '2026-02-05 02:01:08.100962', 'oral', 0, NULL);
INSERT INTO inventory_items (id, clinic_id, type, name, price, stock_qty, is_active, created_at, updated_at, category, min_stock, barcode) VALUES ('9a565042-991c-4f48-9ad7-f024979b40e8', 'clinic-demo', 'deworming', 'Deworming 11', 2587, 10, 1, '2026-02-05 02:01:08.100962', '2026-02-05 02:01:08.100962', 'oral', 0, NULL);
INSERT INTO inventory_items (id, clinic_id, type, name, price, stock_qty, is_active, created_at, updated_at, category, min_stock, barcode) VALUES ('74d716d6-ab8e-4c3b-b7dc-3e5fe64a51a5', 'clinic-demo', 'deworming', 'Deworming 12', 1016, 16, 1, '2026-02-05 02:01:08.100962', '2026-02-05 02:01:08.100962', 'broad-spectrum', 0, NULL);
INSERT INTO inventory_items (id, clinic_id, type, name, price, stock_qty, is_active, created_at, updated_at, category, min_stock, barcode) VALUES ('8ae14492-7e3f-4c98-b6af-eabed4df13eb', 'clinic-demo', 'deworming', 'Deworming 13', 4135, 23, 1, '2026-02-05 02:01:08.100962', '2026-02-05 02:01:08.100962', 'topical', 0, NULL);
INSERT INTO inventory_items (id, clinic_id, type, name, price, stock_qty, is_active, created_at, updated_at, category, min_stock, barcode) VALUES ('0e78b578-3c87-4997-a351-f904ff12a590', 'clinic-demo', 'deworming', 'Deworming 14', 507, 17, 1, '2026-02-05 02:01:08.100962', '2026-02-05 02:01:08.100962', 'injectable', 0, NULL);
INSERT INTO inventory_items (id, clinic_id, type, name, price, stock_qty, is_active, created_at, updated_at, category, min_stock, barcode) VALUES ('1c1da5ad-0765-4c51-80b4-0d69d34cf06f', 'clinic-demo', 'deworming', 'Deworming 15', 2389, 9, 1, '2026-02-05 02:01:08.100962', '2026-02-05 02:01:08.100962', 'broad-spectrum', 0, NULL);
INSERT INTO inventory_items (id, clinic_id, type, name, price, stock_qty, is_active, created_at, updated_at, category, min_stock, barcode) VALUES ('e99e14cd-31a6-4cfc-946d-4c4734cfb3d0', 'clinic-demo', 'vaccine', 'Vaccine 4', 4778, 42, 1, '2026-02-05 02:01:08.100962', '2026-02-05 20:52:23.284', 'core', 0, NULL);
INSERT INTO inventory_items (id, clinic_id, type, name, price, stock_qty, is_active, created_at, updated_at, category, min_stock, barcode) VALUES ('e5dde498-9fc5-4ee9-8e6e-2370d486856c', 'clinic-demo', 'vaccine', 'Vaccine 5', 3712, 21, 1, '2026-02-05 02:01:08.100962', '2026-02-05 20:52:23.517', 'non-core', 0, NULL);
INSERT INTO inventory_items (id, clinic_id, type, name, price, stock_qty, is_active, created_at, updated_at, category, min_stock, barcode) VALUES ('4151d736-8a88-4074-a13f-ecd5a80286a8', 'clinic-demo', 'vaccine', 'Vaccine 2', 1325, 21, 1, '2026-02-05 02:01:08.100962', '2026-02-05 21:07:15.29', 'core', 0, NULL);
INSERT INTO inventory_items (id, clinic_id, type, name, price, stock_qty, is_active, created_at, updated_at, category, min_stock, barcode) VALUES ('cbed67e9-eae9-4416-ad1f-e427bbe27124', 'clinic-demo', 'deworming', 'Deworming 3', 3033, 29, 1, '2026-02-05 02:01:08.100962', '2026-02-05 22:09:00.605', 'injectable', 0, NULL);
INSERT INTO inventory_items (id, clinic_id, type, name, price, stock_qty, is_active, created_at, updated_at, category, min_stock, barcode) VALUES ('d563fcec-f23a-4b20-a65b-931a9d9b6af7', 'clinic-demo', 'deworming', 'Deworming 2', 4085, 14, 1, '2026-02-05 02:01:08.100962', '2026-02-05 22:09:41.017', 'injectable', 0, NULL);
INSERT INTO inventory_items (id, clinic_id, type, name, price, stock_qty, is_active, created_at, updated_at, category, min_stock, barcode) VALUES ('8f9cfeab-40fe-455e-9a80-1bc2f0b5eb61', 'clinic-demo', 'deworming', 'Deworming 4', 1673, 27, 1, '2026-02-05 02:01:08.100962', '2026-02-08 07:15:23.625', 'oral', 0, NULL);
INSERT INTO inventory_items (id, clinic_id, type, name, price, stock_qty, is_active, created_at, updated_at, category, min_stock, barcode) VALUES ('122fbebc-5baf-4924-83fe-e4d7bb579548', 'clinic-demo', 'vaccine', 'Vaccine 3', 8029, 40, 1, '2026-02-05 02:01:08.100962', '2026-02-08 14:28:35.514', 'booster', 0, NULL);
INSERT INTO patients (id, clinic_id, pet_name, species, breed, age, gender, weight, owner_name, owner_phone, owner_email, assigned_staff_id, status, created_at, updated_at, dob, weight_unit, color, microchip_id, neutered, owner_address, owner_address_structured, emergency_contact, registration_date, clinic, photo_url, medical_alerts, allergies, chronic_conditions, behavioral_warnings, vaccinated, deworming_last_date, deworming_notes, insurance) VALUES ('pet-006', 'clinic-demo', 'Whiskers', 'Cat', 'Maine Coon', '6 years', 'Male', '7 kg', 'Lisa Martinez', '555-1006', 'lisa.m@email.com', 'staff-001', 'active', '2026-02-03 20:56:05.228174', '2026-02-03 20:56:05.228174', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO patients (id, clinic_id, pet_name, species, breed, age, gender, weight, owner_name, owner_phone, owner_email, assigned_staff_id, status, created_at, updated_at, dob, weight_unit, color, microchip_id, neutered, owner_address, owner_address_structured, emergency_contact, registration_date, clinic, photo_url, medical_alerts, allergies, chronic_conditions, behavioral_warnings, vaccinated, deworming_last_date, deworming_notes, insurance) VALUES ('pet-007', 'clinic-demo', 'Daisy', 'Dog', 'Beagle', '3 years', 'Female', '12 kg', 'Robert Taylor', '555-1007', 'robert.t@email.com', 'staff-006', 'active', '2026-02-03 20:56:05.228174', '2026-02-03 20:56:05.228174', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO patients (id, clinic_id, pet_name, species, breed, age, gender, weight, owner_name, owner_phone, owner_email, assigned_staff_id, status, created_at, updated_at, dob, weight_unit, color, microchip_id, neutered, owner_address, owner_address_structured, emergency_contact, registration_date, clinic, photo_url, medical_alerts, allergies, chronic_conditions, behavioral_warnings, vaccinated, deworming_last_date, deworming_notes, insurance) VALUES ('pet-008', 'clinic-demo', 'Shadow', 'Cat', 'British Shorthair', '4 years', 'Male', '5.5 kg', 'Amanda Lee', '555-1008', 'amanda.l@email.com', 'staff-002', 'active', '2026-02-03 20:56:05.228174', '2026-02-03 20:56:05.228174', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO patients (id, clinic_id, pet_name, species, breed, age, gender, weight, owner_name, owner_phone, owner_email, assigned_staff_id, status, created_at, updated_at, dob, weight_unit, color, microchip_id, neutered, owner_address, owner_address_structured, emergency_contact, registration_date, clinic, photo_url, medical_alerts, allergies, chronic_conditions, behavioral_warnings, vaccinated, deworming_last_date, deworming_notes, insurance) VALUES ('pet-009', 'clinic-demo', 'Buddy', 'Dog', 'Poodle', '8 years', 'Male', '15 kg', 'James Anderson', '555-1009', 'james.a@email.com', 'staff-001', 'active', '2026-02-03 20:56:05.228174', '2026-02-03 20:56:05.228174', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO patients (id, clinic_id, pet_name, species, breed, age, gender, weight, owner_name, owner_phone, owner_email, assigned_staff_id, status, created_at, updated_at, dob, weight_unit, color, microchip_id, neutered, owner_address, owner_address_structured, emergency_contact, registration_date, clinic, photo_url, medical_alerts, allergies, chronic_conditions, behavioral_warnings, vaccinated, deworming_last_date, deworming_notes, insurance) VALUES ('pet-010', 'clinic-demo', 'Mittens', 'Cat', 'Ragdoll', '1 year', 'Female', '4 kg', 'Jennifer White', '555-1010', 'jennifer.w@email.com', 'staff-006', 'active', '2026-02-03 20:56:05.228174', '2026-02-03 20:56:05.228174', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO patients (id, clinic_id, pet_name, species, breed, age, gender, weight, owner_name, owner_phone, owner_email, assigned_staff_id, status, created_at, updated_at, dob, weight_unit, color, microchip_id, neutered, owner_address, owner_address_structured, emergency_contact, registration_date, clinic, photo_url, medical_alerts, allergies, chronic_conditions, behavioral_warnings, vaccinated, deworming_last_date, deworming_notes, insurance) VALUES ('pet-011', 'clinic-demo', 'Duke', 'Dog', 'Boxer', '5 years', 'Male', '30 kg', 'Thomas Garcia', '555-1011', 'thomas.g@email.com', 'staff-002', 'active', '2026-02-03 20:56:05.228174', '2026-02-03 20:56:05.228174', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO patients (id, clinic_id, pet_name, species, breed, age, gender, weight, owner_name, owner_phone, owner_email, assigned_staff_id, status, created_at, updated_at, dob, weight_unit, color, microchip_id, neutered, owner_address, owner_address_structured, emergency_contact, registration_date, clinic, photo_url, medical_alerts, allergies, chronic_conditions, behavioral_warnings, vaccinated, deworming_last_date, deworming_notes, insurance) VALUES ('pet-012', 'clinic-demo', 'Chloe', 'Cat', 'Scottish Fold', '2 years', 'Female', '4.2 kg', 'Maria Rodriguez', '555-1012', 'maria.r@email.com', 'staff-006', 'active', '2026-02-03 20:56:05.228174', '2026-02-03 20:56:05.228174', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO patients (id, clinic_id, pet_name, species, breed, age, gender, weight, owner_name, owner_phone, owner_email, assigned_staff_id, status, created_at, updated_at, dob, weight_unit, color, microchip_id, neutered, owner_address, owner_address_structured, emergency_contact, registration_date, clinic, photo_url, medical_alerts, allergies, chronic_conditions, behavioral_warnings, vaccinated, deworming_last_date, deworming_notes, insurance) VALUES ('53c99a3b-d00b-4640-b4c0-7bed1f72b01f', 'clinic-demo', 'Test Pet', 'Dog', 'Labrador', '3 years', 'Male', '30 kg', 'Test Owner', '555-0000', 'owner@email.com', 'staff-001', 'active', '2026-02-04 12:24:17.131411', '2026-02-04 12:24:17.131411', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO patients (id, clinic_id, pet_name, species, breed, age, gender, weight, owner_name, owner_phone, owner_email, assigned_staff_id, status, created_at, updated_at, dob, weight_unit, color, microchip_id, neutered, owner_address, owner_address_structured, emergency_contact, registration_date, clinic, photo_url, medical_alerts, allergies, chronic_conditions, behavioral_warnings, vaccinated, deworming_last_date, deworming_notes, insurance) VALUES ('18c2d05c-3271-4e9c-b888-1fcc869872c7', 'clinic-demo', 'sdsds', 'dog', 'sd', 'sdsd', 'male', NULL, 'sd', 'sd', 'sd', 'staff-001', 'active', '2026-02-05 14:18:18.639811', '2026-02-05 14:18:18.639811', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO patients (id, clinic_id, pet_name, species, breed, age, gender, weight, owner_name, owner_phone, owner_email, assigned_staff_id, status, created_at, updated_at, dob, weight_unit, color, microchip_id, neutered, owner_address, owner_address_structured, emergency_contact, registration_date, clinic, photo_url, medical_alerts, allergies, chronic_conditions, behavioral_warnings, vaccinated, deworming_last_date, deworming_notes, insurance) VALUES ('88ae456a-c98a-4abf-a553-8e0622f34b3d', 'clinic-demo', 'Test Pet', 'Dog', 'Labrador', '3 years', 'Male', '30 kg', 'Test Owner', '555-0000', 'owner@email.com', 'staff-001', 'active', '2026-02-04 13:21:47.138495', '2026-02-04 13:21:47.138495', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO patients (id, clinic_id, pet_name, species, breed, age, gender, weight, owner_name, owner_phone, owner_email, assigned_staff_id, status, created_at, updated_at, dob, weight_unit, color, microchip_id, neutered, owner_address, owner_address_structured, emergency_contact, registration_date, clinic, photo_url, medical_alerts, allergies, chronic_conditions, behavioral_warnings, vaccinated, deworming_last_date, deworming_notes, insurance) VALUES ('90b691c5-2e1b-4b3f-8179-ec643d64a3d6', 'clinic-demo', 'Test Pet', 'Dog', 'Labrador', '3 years', 'Male', '30 kg', 'Test Owner', '555-0000', 'owner@email.com', 'staff-001', 'active', '2026-02-04 13:45:30.336282', '2026-02-04 13:45:30.336282', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO patients (id, clinic_id, pet_name, species, breed, age, gender, weight, owner_name, owner_phone, owner_email, assigned_staff_id, status, created_at, updated_at, dob, weight_unit, color, microchip_id, neutered, owner_address, owner_address_structured, emergency_contact, registration_date, clinic, photo_url, medical_alerts, allergies, chronic_conditions, behavioral_warnings, vaccinated, deworming_last_date, deworming_notes, insurance) VALUES ('pet-004', 'clinic-demo', 'Bella', 'Cat', 'Siamese', '2 years', 'Female', 'sdsd', 'Emily Davis', '555-1004', 'emily.d@email.com', 'staff-006', 'active', '2026-02-03 20:56:05.228174', '2026-02-05 16:31:29.441', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO patients (id, clinic_id, pet_name, species, breed, age, gender, weight, owner_name, owner_phone, owner_email, assigned_staff_id, status, created_at, updated_at, dob, weight_unit, color, microchip_id, neutered, owner_address, owner_address_structured, emergency_contact, registration_date, clinic, photo_url, medical_alerts, allergies, chronic_conditions, behavioral_warnings, vaccinated, deworming_last_date, deworming_notes, insurance) VALUES ('b0423115-61ae-4ec6-870c-090a8ff3ae39', 'clinic-demo', '11', 'dog', '1', '1', 'male', NULL, '1', '1', '1', 'staff-006', 'active', '2026-02-04 14:03:37.252463', '2026-02-04 14:03:37.252463', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO patients (id, clinic_id, pet_name, species, breed, age, gender, weight, owner_name, owner_phone, owner_email, assigned_staff_id, status, created_at, updated_at, dob, weight_unit, color, microchip_id, neutered, owner_address, owner_address_structured, emergency_contact, registration_date, clinic, photo_url, medical_alerts, allergies, chronic_conditions, behavioral_warnings, vaccinated, deworming_last_date, deworming_notes, insurance) VALUES ('0b23c920-3e8d-458f-ab44-e95fb8255fec', 'clinic-demo', 'Test Pet', 'Dog', 'Labrador', '3 years', 'Male', '30 kg', 'Test Owner', '555-0000', 'owner@email.com', 'staff-001', 'active', '2026-02-04 14:33:11.947863', '2026-02-04 14:33:11.947863', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO patients (id, clinic_id, pet_name, species, breed, age, gender, weight, owner_name, owner_phone, owner_email, assigned_staff_id, status, created_at, updated_at, dob, weight_unit, color, microchip_id, neutered, owner_address, owner_address_structured, emergency_contact, registration_date, clinic, photo_url, medical_alerts, allergies, chronic_conditions, behavioral_warnings, vaccinated, deworming_last_date, deworming_notes, insurance) VALUES ('eeae728d-54f8-476f-9ff9-ab3a2d89e619', 'clinic-demo', 'Test Pet', 'Dog', 'Labrador', '3 years', 'Male', '30 kg', 'Test Owner', '555-0000', 'owner@email.com', 'staff-001', 'active', '2026-02-05 17:08:10.712976', '2026-02-05 17:08:10.712976', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO patients (id, clinic_id, pet_name, species, breed, age, gender, weight, owner_name, owner_phone, owner_email, assigned_staff_id, status, created_at, updated_at, dob, weight_unit, color, microchip_id, neutered, owner_address, owner_address_structured, emergency_contact, registration_date, clinic, photo_url, medical_alerts, allergies, chronic_conditions, behavioral_warnings, vaccinated, deworming_last_date, deworming_notes, insurance) VALUES ('50816c92-331b-4f26-b829-f8dbaa11aacb', 'clinic-demo', 'Test Pet', 'Dog', 'Labrador', '3 years', 'Male', '30 kg', 'Test Owner', '555-0000', 'owner@email.com', 'staff-001', 'active', '2026-02-04 14:35:11.480764', '2026-02-04 14:35:11.480764', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO patients (id, clinic_id, pet_name, species, breed, age, gender, weight, owner_name, owner_phone, owner_email, assigned_staff_id, status, created_at, updated_at, dob, weight_unit, color, microchip_id, neutered, owner_address, owner_address_structured, emergency_contact, registration_date, clinic, photo_url, medical_alerts, allergies, chronic_conditions, behavioral_warnings, vaccinated, deworming_last_date, deworming_notes, insurance) VALUES ('8d74709a-2eb7-4ff2-ad64-3022ac2d3748', 'clinic-demo', '12', 'cat', 'uh', 'jj', 'male', NULL, 'jj', '99', 'jj', 'd79062fd-d87b-4138-8eb1-a376dc34e539', 'active', '2026-02-04 14:40:56.839543', '2026-02-04 14:40:56.839543', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO patients (id, clinic_id, pet_name, species, breed, age, gender, weight, owner_name, owner_phone, owner_email, assigned_staff_id, status, created_at, updated_at, dob, weight_unit, color, microchip_id, neutered, owner_address, owner_address_structured, emergency_contact, registration_date, clinic, photo_url, medical_alerts, allergies, chronic_conditions, behavioral_warnings, vaccinated, deworming_last_date, deworming_notes, insurance) VALUES ('a3c7af23-d622-4e20-83b1-9a746f65a1a6', 'clinic-demo', '13', 'dog', '13', '13', 'male', NULL, '13', '13', '13', 'f05faffa-965b-4fd6-975e-52adef717deb', 'active', '2026-02-04 15:05:50.883677', '2026-02-04 15:05:50.883677', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO patients (id, clinic_id, pet_name, species, breed, age, gender, weight, owner_name, owner_phone, owner_email, assigned_staff_id, status, created_at, updated_at, dob, weight_unit, color, microchip_id, neutered, owner_address, owner_address_structured, emergency_contact, registration_date, clinic, photo_url, medical_alerts, allergies, chronic_conditions, behavioral_warnings, vaccinated, deworming_last_date, deworming_notes, insurance) VALUES ('c09e1acc-99ee-4887-b8e0-0485e9c20476', 'clinic-demo', '14', 'dog', 'j', 'j', 'male', NULL, 'j', '6', 'j', 'd79062fd-d87b-4138-8eb1-a376dc34e539', 'active', '2026-02-04 15:08:20.582007', '2026-02-04 15:08:20.582007', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO patients (id, clinic_id, pet_name, species, breed, age, gender, weight, owner_name, owner_phone, owner_email, assigned_staff_id, status, created_at, updated_at, dob, weight_unit, color, microchip_id, neutered, owner_address, owner_address_structured, emergency_contact, registration_date, clinic, photo_url, medical_alerts, allergies, chronic_conditions, behavioral_warnings, vaccinated, deworming_last_date, deworming_notes, insurance) VALUES ('473a8ef5-32b4-45e4-a828-3c2176cd65ae', 'clinic-demo', 'Test Pet', 'Dog', 'Labrador', '3 years', 'Male', '30 kg', 'Test Owner', '555-0000', 'owner@email.com', 'staff-001', 'active', '2026-02-05 09:06:59.817699', '2026-02-05 09:06:59.817699', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO patients (id, clinic_id, pet_name, species, breed, age, gender, weight, owner_name, owner_phone, owner_email, assigned_staff_id, status, created_at, updated_at, dob, weight_unit, color, microchip_id, neutered, owner_address, owner_address_structured, emergency_contact, registration_date, clinic, photo_url, medical_alerts, allergies, chronic_conditions, behavioral_warnings, vaccinated, deworming_last_date, deworming_notes, insurance) VALUES ('ed85f0b7-f824-402d-96bc-0508f09876a8', 'clinic-demo', 'Test Pet', 'Dog', 'Labrador', '3 years', 'Male', '30 kg', 'Test Owner', '555-0000', 'owner@email.com', 'staff-001', 'active', '2026-02-09 12:19:33.339515', '2026-02-09 12:19:33.339515', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO patients (id, clinic_id, pet_name, species, breed, age, gender, weight, owner_name, owner_phone, owner_email, assigned_staff_id, status, created_at, updated_at, dob, weight_unit, color, microchip_id, neutered, owner_address, owner_address_structured, emergency_contact, registration_date, clinic, photo_url, medical_alerts, allergies, chronic_conditions, behavioral_warnings, vaccinated, deworming_last_date, deworming_notes, insurance) VALUES ('b9dccebe-afa8-40b6-b9c8-8f516eb1bbe6', 'clinic-demo', 'Fluffy', 'cat', 'Persian', '3', 'female', 'ZXC', 'John Doe', '555-1234', NULL, 'd79062fd-d87b-4138-8eb1-a376dc34e539', 'active', '2026-02-03 14:35:40.09237', '2026-02-05 09:43:06.72', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO patients (id, clinic_id, pet_name, species, breed, age, gender, weight, owner_name, owner_phone, owner_email, assigned_staff_id, status, created_at, updated_at, dob, weight_unit, color, microchip_id, neutered, owner_address, owner_address_structured, emergency_contact, registration_date, clinic, photo_url, medical_alerts, allergies, chronic_conditions, behavioral_warnings, vaccinated, deworming_last_date, deworming_notes, insurance) VALUES ('8229dc08-7076-4e3b-bb4d-3c92fa149d02', 'clinic-demo', 'Test Pet', 'Dog', 'Labrador', '3 years', 'Male', '30 kg', 'Test Owner', '555-0000', 'owner@email.com', 'staff-001', 'active', '2026-02-05 17:28:58.212757', '2026-02-05 17:28:58.212757', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO patients (id, clinic_id, pet_name, species, breed, age, gender, weight, owner_name, owner_phone, owner_email, assigned_staff_id, status, created_at, updated_at, dob, weight_unit, color, microchip_id, neutered, owner_address, owner_address_structured, emergency_contact, registration_date, clinic, photo_url, medical_alerts, allergies, chronic_conditions, behavioral_warnings, vaccinated, deworming_last_date, deworming_notes, insurance) VALUES ('pet-005', 'clinic-demo', 'Rocky', 'dog', 'German Shepherd', '4 years', 'Male', 's', 'David Wilson', '555-1005', 'david.w@email.com', 'staff-002', 'active', '2026-02-03 20:56:05.228', '2026-02-08 14:33:01.228', '2024-2-26', NULL, 'white grey', '545454', 1, NULL, '{"city": "islamabad", "state": "dsds", "street": "23", "country": "Pakistan", "postalCode": "44750"}', '{"name": "456456456", "phone": "147147147"}', '2026-2-2', 'bahria', 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAlgAAAFSCAYAAAAuFaEnAAAACXBIWXMAAA7EAAAOxAGVKw4bAAAgAElEQVR4nOydB3RUVRPHPyCEEiBA6L333ptIR3rvIF1Aeu+9iUjvvYsgiqKCiBQBUVARxI4oIm2BhJCyCSEw35m7ezdv3763JQH2ZfPnnDm7STZv386d3PvjP3Pn/s8UZiYYfIAYQAwgBhADiAHEAGLA/Nx88D84E39QiAHEAGIAMYAYQAwgBszP1QcALPxR4Y8KMYAYQAwgBhADiIEwABaCABMBYgAxgBhADCAGEANkZB9AwTLAIMDgA8QAYgAxgBhADJh9ygcALAMMAgw+QAwgBhADiAHEgNmnfADAMsAgwOADxABiADGAGEAMmH3KBwAsAwwCDD5ADCAGEAOIAcSA2ad8AMAywCDA4APEAGIAMYAYQAyYfcoHACwDDAIMPkAMIAYQA4gBxIDZp3wAwDLAIMDgA8QAYgAxgBhADJh9ygcALAMMAgw+QAwgBhADiAHEgNmnfADAMsAgwOADxABiADGAGEAMmH3KBwAsAwwCDD5ADCAGEAOIAcSA2ad8AMAywCDA4APEAGIAMYAYQAyYfcoHACwDDAIMPkAMIAYQA4gBxIDZp3wAwDLAIMDgA8QAYgAxgBhADJh9ygcALAMMAgw+QAwgBhADiAHEgNmnfADAMsAgwOADxABiADGAGEAMmH3KBwAsAwwCDD5ADCAGEAOIAcSA2ad8AMAywCDA4APEAGIAMYAYQAyYfcoHACwDDAIMPkAMIAYQA4gBxIDZp3wAwDLAIMDgA8QAYgAxgBhADJh9ygcALAMMAgw+QAwgBhADiAHEgNmnfADAMsAgwOADxABiADGAGEAMmH3KBwAsAwwCDD5ADCAGEAOIAcSA2ad8AMAywCDA4APEAGIAMYAYQAyYfcoHACwDDAIMPkAMIAYQA4gBxIDZp3wAwDLAIMDgA8QAYgAxgBhADJh9ygcALAMMAgw+QAwgBhADiAHEgNmnfADAMsAgwOADxABiADGAGEAMmH3KBwAsAwwCzPg+uPso0vaoa6ERdAcGHyQgBpzFlzIOYfABYsBseB8AsAwwCDDj+kC9uLHxQnj7Ybh45O/fj4imB5GP6UFkDAWbY+iB2fIIgw88iQGOG44jjqd74VG2OGNjeFfHobf/NmDwAWLADMBCEGAiiC9YKaGKjRe+0MdPKfIZ0cPHT8Xid/3uA/rr1l3688Zt+uPGLRh8EK8Y4PjhOPrn7n26FRJGIVFPRJw9iiEBXhK4tJQtGHyAGDAbzgdQsAwwCDDjKlZ3rEoVQ9WjmGf0770QOnLyNC1auoL69B9IrzZoSMVLlKScuXJTpsyZKUNgIAUGZoTBBx7GQCBlzJSJcuXOTUWKFqNadV6h7q/3phlz59PBzz6nP/69RQ+jYynsCYnYlKCljlkYfIAYMBvGBwAsAwwCzPs+UCsCUrEKjXlGweYndOrb72jS9JlUuWo1Spc+Pf3vf/+DwQcvJQZSp05DRYsVp8HDRtBHR74QcBUWawEtWbcF0PL+HAKDD0wALAQBJgJtuJLPeQHjlAwrBkdPnaEer/cR6pRy0UuWLBklT55cPMLggxcRAxxfbMq4S+nvTw0aNaHte/cJuJJpakAW5nXM62bD+QAKlgEGAWaglGBohEjD/HLtXxo2agxlyBBoW9wkUP2PDeoNfPASY0ACl/J7LVu3pZPfXBCpa45fuekCKUPMqVhTzIbwAQDLAIMA8z5cyVQL11q9//FnVLpsOUewAlTBBwaIASVoZQ4KooVLlomdh2x3QsMBWZhTsaaEGcMHACwDDALM+3DFuwN5q/yCxUspVarUboGVMo2DdCHShM8zLaiMJ3dAq3f/AWI3K8cwpwzVMQ6DDxADZgAWggATwcsCLAlXprAo8XzUuAmai5erVA0MPnjRipUeaCm/36xlK7HbkCGLd78CsjCXYj01Q8FCEGAieNnqlXLxCY56QiPGjNNctPQUA39/fypdugx179GTZsycRStXr6H1mzbD4IP4x8DGTbRqzVqaPXce9e3XnypVrkzp0sXtWHWmaMnYbNKsOf19576tbxYgC3Mr1lez13yAFCH+AJPUH6C6eSjXXM2av9ApXCnBKneePDRq9Bg6cvQY3bh1hx6GRVBUTCw9fkoUHfuMHsPgg3jGAMdPDMfRk6cUGh5Jt0336cy5b2nWnLlUpmxZl+qq/H7HLt0cjtZBqtD7cw/MnOR8AMAywCDAXo4PlDUpXKcSHku094OPKEWKFC7hKnXq1DR85Ci68stvZH78hCKjYyg4NIzuh4SS6UEI3b0fTKYHMPggYTFgiaMQEVccX+HmaIp68pSu/3eTFi1+h3Lnzu1UZZXf5walj56QXed3zDOYaxEDZgAWggATwYsCLH5k5YrrVH66+jcVKlJEVxWQi1WFipXo0yOfU0TUYwqNMIsFUC6CMPjgRcbAveCHItZCHoULpfTipZ+oRctWuoqr/Jr/Q/Dhp0dskKWMfxh8gBgwQ8FCEGAieBEKlmjQGB1LfQa8YYUri4KltVC91qw5/XntH4p8/EQsdLzg8cL34OEj2yLIz2HwwfOMAWVsiefBD4W6FRYZJeJw6PARLncXVq9Zi27cfyh2yCJViLkU66n5pfsAKUL84SWJPzxlapD/V//x58coZcqUThcoVgr+vXmbHkWYxeIGsAJEvWyQVkM8wxWnDrlGa9SYsbqQJf+D8PayFRT+FKlCb88/MHOS9AEAywCDAHu5xe3ckLF5q9aaqUH5dZUqVemvf64LuOJFDYoV4MoooMUqKkMWP+/arbtmHCezfl28ZEn688Ztuh/xmO4qzi2EwQeIATMAC0GAiSC+MKUGK1aveNfg0VNnKU2aNLr/6w/MmJGOHjsuaq6kcgWDD1zFwIuGcOW1GfpZxfrtz7+odJkydlCljuclK9dQBFQsrCVYSwgKFoIAE0ECFSplrRUbgxXbzeBHIj04xFq/klxnQZoydZrYJSgL2R88hMEHMgbiQOeedbODrM2T9Xla4PUiIIvhn3e07ti1x2mq+9X6DVCDhXUF60oYAAtBgIkgwWoVwxSD1f3Ix0Kx4sObuSVDFJFowliydGkrUCV3gKvixUsIVYD7W+ktmLCk7QOGG46PiOgYiop5KiCH2ynw9/jnL3ozhPpe+P0aNW6iuxs2bUAAnTx3nh4+fmo7cxPzDNYaxIAZKUIEASYCZ3AlH6VSxfVVDFQMVldv3qXjZ7+l9Vu30/jJU2ngkKHUuOlr5Ofnp1sczH2GWrZqLXYPNmveAgYfOMRA8xYtqV2HDqKLPxeaL1uxUjSe/fPa3yJtx8DFsPUiQUtei9/DomLtdlrszmdsRj6LK3bHvIp5FTFgBmAhCDARuFKteNHgo0EYrP65c180Dx0w+E0qX7EipU0boAtTMPjgecVAqlSpqFix4tSjZ0/aun0nXf37ukgzM3DFpZqfP2QxwHGPrL/++ZdK2ZTZuN5YUtHq1LUbhUTH2hQsQBbmVaytZgAWggATgR5cybPWuK6KD7ld8M5SKl+xkk7T0OSiY7s7BzXza2DwgasYcBZPRYsVo8lTp9Hln3+1df1/3qClbEbKKUo+v1CdJlQ2y7363x2xmxBpQsypWFfNL8UHaNOAP7ZEq1qFRD0RX6/euJlKlirtAEl6x4nA4IMXEQMcb2rgypc/P81f+Bb9d/uugKAXAVkyTbh67ToHBUs+z5I1K33/82+iwa78jwkMPkAMmAFYCIKkPRFowRUXrZ+7+BM1b9nabjFRb1WHwQdGgK3adV6hE6dOi9Yfz7MuSwlYn3x2RFdRY7Xti9Nf06OYZ3QHdVhen9Ng5iThAyhYBhgEmPtwxf/75kXivYOHKF+BAg61Js4WO9iL8YErpTBZsv9RcoMb36M7wOTp5xfQb/15pkyZac269ULJYjhi0EooZClThKfPnqNMmTI5qFjy6w8UZxOiBgvzLtYdMwALQZC0JwItuFq+Zj35+6ey/c/cVS0VVCyoWC9bsdKKRfm66TNmisL05wFZErD4jMLz3/9AOXLk0AQstl37DoiNIAAs789rMHOS8AEULAMMAsxduCJ6e9lK2+Kht6Cpv58+fXoqWbIUNWzUmLr36EEDBr5BQ4YOhSXQB4PffJOGDR9B3Xv2pIAA7d2ayf73P2pbMxdN6FSMRrcrQmPaFzWMjW5flEa1K0ITOxenJpWy6cJRpsyZqV//ATR02HAa8uZQGvjGIPGZGzdtSqVLl6GMGTM6jT+t70+aPEVAkboLfHxULAYsPtLp+4uXKFeu3LqAtW3PewAszLdYb8IAWAiCJD4RqI+44f95r9uy3bZIae8UjFtUuNfVK3Xr0uIlS+mrM1/TjZu36WFYpFiIeGHjlEq4mR9h8fUB+zI69hldvvIL5cyZU3Nh5/Tb5wvqEH3djejLTkQnOhvL+J6+6U47xlW13a86nhjO+dBvrnOS8cOP3IKBi9fPnvtWpP6at2hhU1b1IEf5vYWL3hZxqG5oGz/AigJgGWDegsEHJoUPoGAhIAytXjFcsXJ19NQZcUagHlwpv9e4SRP66NCnYrEyP44VhcW8TV6mU2DPxwd8VAtDxvnvL1KOHPqAdWh2LaKTnenJ4fb09EgHQ1nMZ+2JTnWhTaMq6wJWiRIl6Y+//hZpPfWxOBxXDElRMbHi54ePfkGt27R1qmbJ6/r7+9O+Ax9QZPSTBB0oDsDy/nwFgw9MGj4AYCEwDDc5KPtc8XE3v/97kypVqeoSrrJly0ar1qwVCxT3HpI7rOTWeNjz9YFMTV344UengPXJHAasLhR7pAM9+9xYFnu4A9FXXWjzaOeAdfXaP7rHJ/H3ZIxx3PHrNm/dRnny5nUZs4WLFKGffvlVgKqyHguA5f15CAYfmBLoAwAWgshwE4nysGbe9TRi7DiXCxXXwpw6fVacDceLkxKqnlfPIZh27Y9bgHUqDrDoaEdDmACsI54DlrrRp9Jk3LGixTVR1apVdxm7vfv0FYCldeYhFCzvz0cw+MAEwEIQ+Bpc8eG03LsnMDCj9uJtXaAqVqpEl678Ig7f5bQVoOrlwGBSByz1bj5l3HEccmr6j6vXqG7dV50Wv6dMmZLe//CgeL36PwYALO/PSTD4wATAQhD4VHF7aAQFm2OoS4+emouT/Dp//gJiezqnZgBXL1dlA2Bpg5Z8zvEYZo6mX//4k8qWLec0jps0bWr5XShYXp+DYPCB6Tn5AClCBJOhJhShXj0Mp1BWr776mjIEBloWI40dWXzA7r73D4jdXbyYIRUIwPKWgqWnZnFcchH7kaPHKEOGDLq7C1nF4o0Z8VGxUOTu/XkLBh+YAFgIgkRTexVDNHz0WKf/6x80ZIhQrtTnu6FWCgqWNwFLXZ/F8clxyoc/O0t1cy0Wt1tQFtIDsLw/L8HgA1M8fQAFC8FjOMC6HxFNV2/eoVJlyjosSPI591269NPPogYovruvYEgRvijAUsYj/w7/7p/X/hE9tfRiOl++/HTll99sOwoBWN6fk2DwgSkBPgBgIYAMNYmIpqKxRAc+OSzSJno7r0aNGStSg+oWDIAm1GB5O0Wop2JxvM6eO083Tci2Zdt2sQNRqcoiRej9eQkGH5gAWAiCxDwRyK7t4bFEM+bO1915lTZtAJ386oytCzbUK++ocShy90zFYrX1/Hc/UJYsWRwgS8Y5H8fDdViepAlRg+X9uQsGH5g0fAAFC4FhqPSgfN6mfUcHwJLPa9aqhaJ2A6Q4AVieqVjSZ82aNXeI7WTW53y80517D2wnD0DB8v7cBIMPTPH0AQALwWOYCYTB6l5ENP17L4TKV6jo8L/8FClSiEc+YFidHvQ2bCRFA2C55yd1mnD6zFmOgGWN8/z589O16zdEOvK+m3VYULC8P3fB4AMTAAtBYNSJQO4e5N5Xl/+4Rjlz5dItBl6+cjXFPCWbigUDYBkdsPiRAYvrq7bv2u2Q9pbvlSFDIH174XtxoLS7he4ALO/PXzD4wATAQhAYHbBComPpzIWLFBTkWKci/9e/d//7dgoWAAuAZWTAkpB1LziEwqMeiwOh06dLrxnfadKmpaNfHrfVFwKwvD83weADUzx9gBQhgscQE4i7x+Nwc9FPPjvs0P8KhhSh8QHroVCmTp89R0FBQZrx7e/v79BwFAqW9+cnGHxgAmAhCBI7YHEH98++PEXp0qfX7OCeJk0aOvLFMdsCBLBCDVZiAizeSXju/HeUNVs2TcBKkcKP9h/40KP/QCBF6P35CwYfmDR8AAULgZHIACstACsJFrnz7z37nJ9brqE0sv7M02sbEbD8AFhen4tg8IHpOfkAgIVgMsSEAsDyPjAZFbBsIKWAotjDVlNc0w66AFgOhfTb9rxHYU9I9JqTLVFg8AFiwPzCfADAwh+YIf7AAFjeByajAZYarJ6y2sQ/O9WF6HRXi/Hzox01QQsKFgDL2/MazJykfQDAMsAgwABY3oYlIwHWMx3Vik50ptjD7en9adXpzVaFaGirwnRwRk2RNhQ/04Qs/fdDihBzD+ZexIAJgIUg8PWJAAqW94HJCIClBVbi61Nd6PfNTaltLUt/NKV1qJObft3URLzGBk0a1wNgIUXo7XkOZk5SPoCCZYBBgAGwvA1LRgAsPdWKVahNoypRnixp4nbbJU8mTH6dK3Nq8Rr6oiPRcVa6XKcMoWBh7sHcixgwAbAQBL4+EUDBSrqApQYgO9VqS1Pq+moeRaNZe/VKwpZ83r1+Xvpr22tuqVkALO//3cPgA5MP+wAKlgEGAQbASqqA5aBaHe4gFChWoraPrUK5g1Ir2iY4wpXWz/JmTUPbx1VxqWYBsDD3YO5FDJgAWAgCX58IoGAlLcBSF6E/VahWf+94jXo1zOdUtdIzpZrVs2E+urY9Ts2y7UJUvD/6YHn/bx8GH5h81AdQsAwwCDAAVlICLE0V6XgnoTjtnlCV8mdL61K14vdRv5fW7xTMkZbenVxNV80CYGH+wfyLGDABsBAEvjwRQMFKWoClVq1u7G5OvRu5Vq20oEoPtJRqVr+mBejfXc3s1CwAlvf/7mHwgcmHfQAFywCDAANgJRXAsqu1+rKTsL2Tq1GhHK5Vq+TJk9uet2jZipo1b675Mz01q3CuANo3pTrRMcv78j08OdweR+VgDsIcjBggABaCwGcnAihYSQOwWDl6alWtbu5pQQObFaRkbqhW8rqZM2emufPmk+l+MN29H0zzFiykoKAsLtOGyjMGB7UoSLfebSHuQQDWKZxF6O2/fxh8YPJBH0DBMsAgwABYPg9YJ7vQ48/a21Sr96fVoKK502kCkJ5q1bBRYzp99hxFRsfY7oGfn/n6G2rQsJFLNUv5HsXzpKMPptew1Gad7UYbR1ZyeA0Oe8bchLkZMWACYCEIEvtEAAXLdwHr49kMWJ1F09B7+1rR0FaFbCDjjmqVMWNGmjtvAd023adwczSZHoTQ/ZBQYfw8zBxNt+7eo5mz51BgYKDbahY/vtGsIEUeakt7JlYDYBlgHoDBByYf8gEULAMMAgyA5auAxTVQn8+vI1QiVq1K5kvvkWrFytSp02eFUhUcGmaDK3kPErL4Z/yaE6dO0yt1X/VIzapeIhP1bBBXYA8FC3MS5mTEgAmAhSDwlYkACpZvApZfimTiCJuJnYu5BCv+XQlE6dOnp+kzZjqoVhKqlKYELX4t/870mbMoICDABlnu1GYBsLw/D8DgA5MP+QAKlgEGAQbA8lXAYoAJTOvnkWrFCtTJr85oqlZKqFJ/rVazjh0/SbVq1XapZjnrtcWPJUqUpKvX/qGHYRHiM8fHV3xv0l/nzn9HWbNl0wFSP9p/4ENx/2q1zvk4RNH3Fy9Rrly5Na/Ltg2HPWOuxXpDACwEQZKbCKBg+SZguQMxEnxSp05Nk6dOE/VUEVGPdVUrLXjRAi2+xn+379LEyVMoTZq0LtUsAJb35wEYfGDyIR9AwTLAIMAAWN6GpRcNWK5Uq+o1atDho1+4pVo5U4n01KzPv/hSvIcrNQsKFuYjzMeIARMAC0HgSxMBFKwkBFgq1Wrc+Al049ZtirCmxWQazl2wcqZm8bWkmnX9v1s0Ztx4SpUqlVuQhRSh9+cFGHxgSsQ+gIJlgEGAAbASM2B95wFgKaGmarVq9OnhIwJ+Qh6Fx0u18kTN4vfg9/r4k8+oarXqbtRmoQYLcxPmZ8SAGYCFIEjcEwEUrMQKWFF04fuLlCOna8CyqVZp0tDI0WPo2vUbtmLuhKhWnqhZ94JDxHtev3GTho8YSf7+/rqQJT9LyZKl6OrfKHL39hwBgw9MicwHULAMMAgwAFZiBazQ8Ei68uvvlDdvXl3AUsJLpcqV6eChTyj8BahWrkBLrWaFRUbRgQ8/ovIVKmjea4oUKay7GuvSnXsPRD1XfO8Puwgxz2GeNyc5HwCwDDAIMACWt2EpIeDC7Qv48GXRZsDPj5InTyFAhQElWTILsLBSNGLkKJtqZVGTnr9q5Zma9VDcy9W/r9ObQ4eJe9dS3t5ZuozMj5+43TYBgIU5DXM6YgCAhSAwzESAFKH3gSm+0MBK0FdnvqYiRYpqAkrFSpXo/Q8+FK97WaqVK9CSz/leGBD53t59bz9VqlzFCobJKEOGDKIoPqHqldJX6IPl/bkGBh+YoGAhCJLSRADA8j4wxQca+FFC1o8//Sx6TnXs1Jnad+hInbt0pfkL3qK//r7uFdXKXdBSqlm805BhcOPmrfT1N+dFClQJV1CwvD9XwOADUyLxAVKEBhgEGADL27D0PCCFYSQqJlY8slLFBfD8tbdVq/jsNGTYYmhUvwaAhfkK8zViwATAQhAkpokACpb3gSkhkCJTYHJHoNbXzrqxe/v+lc/vPQixu+/nAYVIEXp/joHBB6aX7AMoWAg6Q0w8ACzfgCxXZuTPoPVZngdcAbC8P7/A4AOTF3wAwELgGWLyAWB5HzJgLxbgUOTu/XkGBh+YAFgIgqQ2EQCwADi+DHgALO/PMTD4wPSSfQAFC0FniIkHgOV9CIABsLw9D8DgA5MP+QCAZYBBgAGwADe+DXhQsDDPYZ43JzkfALAMMAgwAJa3AQAGwMI8hLkYMWAGYCEIfG8iQIoQkOPLkAcFy/tzDAw+ML1kH0DBQtAZYuIBYHkfAmAALG/PAzD4wORDPgBgGWAQYAAswI1vAx4ULMxzmOfNSc4HACwDDAIMgOVtAIABsDAPYS5GDJgBWAgC35sIkCIE5Pgy5EHB8v4cA4MPTC/ZB1CwEHSGmHgAWN6HABgAy9vzAAw+MPmQDwBYBhgEGAALcOPbgAcFC/Mc5nlzkvMBAMsAgwADYHkbAGAALMxDmIsRA2YAFoLA9yYCpAgBOb4MeVCwvD/HwOAD00v2ARQsBJ0hJh4AlvchAAbA8vY8AIMPTD7kAwCWAQYBBsAC3Pg24EHBwjyHed6c5HwAwDLAIMAAWN4GABgAC/MQ5mLEgBmAhSDwvYkAKUJAji9DHhQs788xMPjA9JJ9AAULQWeIiSexABYvlPIRljh9oBxHAJb3//Zh8IHJR30AwDLAIMCMDVhai/S94IewROwDNShDwcI8hHkYMWACYCEIfHEiMDpgyUd+z5BH4eL9YYnTBzx+PI4vE7KQIvT+HAODD0wv2QdQsBB0hph4jApYyoX3fvBD8b7/3rxNX39znk5+dYZOnj5LJ0/zI8zYPjgrxuvsuW/pnxs3xTi+zJQhAMv7cwwMPjABsBAESXEiMDJgycUxLDKK9h/4gCpUqEgpU6ak5MmTwxKZD/z8/KhUqdK0Zdt2Cg2PdKjNAmB5fy6AwQcmH/EBFCwDDALMuIDFdi84hMLN0fT5sS8pvbwvWKL2AYPWgYMf2eIIgIV5CPMwYsAEwEIQ+OJEYFTAkuoVA1afvv3EPbB65W1AgCUMrvixfYeOoh4LCpb3//5h8IHJB30ABcsAgwAzNmDxI79Xk6aviXvgVBMAJ/FCXjJrTNWsVUvU00nIQooQcxHmYsSACYCFIPC1iSAxKFh9+/W3KiApbYs0LPEqWB06doKCZYC/fRh8YPJRH0DBMsAgwIxeg2UBrGPHT1LmzJm9DgiwhPsgTZo0dPDjT1CDhfkH8y9igABYCAKfnggSyy7C9z84SJWrVKHAwEAKSJcOlsh8kCFDBipbrhxt3b6DQiPM2EVogL99GHxg8lEfQMEywCDAjA1YStBiJYvrdk6dOUvHTpykL0+eoi9PwAzvA+s4cS+sv//9T4wj+mBh7sHcixgwAbAQBL4+ERgVsNSQxUpWcGgYhRugIzks/p3cX/ZxOWg06v05BgYfmF6yD6BgIegMMfEkvrMIQ8T7wxKfD9TKFc4i9P7fPww+MPmgDwBYBhgEmLEBCwYfQMHCPIV5GjFgAmAhCBLjRADAAsT4MsgiRej9OQYGH5hesg+gYCHoDDHxALC8DwEwAJa35wEYfGDyIR8AsAwwCDAAFuDGtwEPChbmOczz5iTnAwCWAQYBBsDyNgDAAFiYhzAXIwbMACwEge9NBEgRAnJ8GfKgYHl/joHBB6aX7AMoWAg6Q0w8ACzvQwAMgOXteQAGH5h8yAcALAMMAgyABbjxbcCDgoV5DvO8Ocn5AIBlgEGAAbC8DQAwABbmIczFiAEzAAtB4HsTAVKEgBxfhjwoWN6fY2Dwgekl+wAKFoLOEBMPAMv7EAADYHl7HoDBByYf8gEAywCDAANgAW58G/CgYGGewzxvTnI+AGAZYBBgACxvAwAMgIV5CHMxYsAMwEIQ+N5EgBQhIMeXIQ8KlvfnGBh8YHrJPoCChaAzxMQDwPI+BMAAWN6eB2DwgcmHfADAMsAgwABYgBvfBjwoWJjnMM+bk5wPAFgGGAQYAMvbAAADYGEewlyMGDADsBAEvjcRJIYUIasQ8jEpmfKzw6BgeXuugMEHpkTiAyhYBhgEmLEBSw0a94IfivdOCsafVQ2WgCykCJ39R0k+6hnmO8z5piTiAwCWAQYBZlzA0oKrsMgoiop5Sq+8/WAAACAASURBVNFPfNuiYmIpNDzSAbJets9dKWuJAfp8tQZLCU3y+Z2H4XQrJEz8PfPX/H63FV+rfw8GH5h81AcALAMMAszYgKV85AXyzNff0MrVa+jtd5b4ri1+h9Zv2EQ//nRFAOXLSheq30eqaMGhYRTyKFwY/0wqbHrgZTTzNcBygKrQCHFd/l5ozDMyE4m/5QeRj8V78tchUU/E69gAWZj3TUnABwAsAwwCzLiApVz0eXGfNWcupUuXzmHx8lXLkTMnbd66TSzgSiXrZYAVQ1XUk6cCSm7dvUf/3rxNN27dEfdhjomlyOgn4jUyZWvkujFfACx1qk9CFT9/GB1LEU8t1z5y4iuaNX8h9R34BnXp0ZMGDR1Gi1esonMXL4u/bwYtCWNKWIPBByYf8wEAywCDADMuYMnFnhfz7Tt32e6DF7CkYPxZM2TIQKfOnKVwc/QLgSytNCyPL8PU+o2bqUvXblS+QgXKlz8/FSlalOo3aEDjJ0ykjz/9jP67fVfAiPmxPWzJ+zRKKjGxApZWDZVI+T0MF+oUQ9WDyBgBT7MXvEU167xCadMGaMJ6UFAW6tW3H1346Vd6FPPM7j4AWVgHTD7oAwCWAQYBZmzAYnsYFkEdOnWyLIJ+fl5Xll6WpUiRQjxOnTZdLPovCrDUcPXRoU+ocuUqTu8tZcqUVKZsORoxajQd/PgQ3bh5W9wj147xeGnBlrdSiYkJsLSgSqpV98KjKCyWxHV+u/4fbdqxm1q3a0+ZMme2e6/kyZPHWYoUdveTN19++vjzYzbIUr4n5kKsByYf8gEAywCDADM2YMlFrOlrzWyLh7fB52WZ/KzDho94IQqWEnj42uFRj2n12nXkn8rfBgp8D0pVTS7cahAsVbo0DRk6lPYd+ICuXvtH3G/k4ye2Qn1v7ohMLIClLlrngnX+u3z4+CmFxxLduP+QDh4+SoOHjaDCRYpqQpVeLPE9SWDPkjUbfX7ytPh75/eQ74e5EOuByYd8AMAywCDAEkOKMIZGjxlrWQT9/BwWfV805YK5YdNmASvuLvqeAixfNyI6hva9f8CmEMrF2JnJ+1R/n1OJvfv2pd3vvke//XlVxIsaEF8mZCUGwHKAq9AIoTIFm2PozIUfaPqceVSlWnWHcZF/C+5Cu/z9KtWq0d937tH9iGi0ccA6QL7oAwCWAQYBZlzAkgsYqyCXfvqZypQp43VV6WVbk6aviQJzLvJ/EUDC/uWU3tW//6GSJUu6DVfuwlbhwoWp34ABdPzkVwJw5Hu+TMgyOmAp4Uru8uPC9U++OE5t2negjJkyewxVyjo+x59Zxmnp6rVCGZP3BBUL64HJh3wAwDLAIMASR4qQF8eLl36iPn37UclSpahIkaJWK+JDFveZypUrT2PHT6Crf1+3pdmUPnkevpUKIddNcXsIuXg7W7DdUUu0YCsgIIAmTZ4i3o9h0RVkudOLS4KTXp2Xur4sPoDlzvvzdRMKWPKR66z4+eQZsyhVqtR2UOVOetyd8ZHXeaVefboZ/Ei8JwALa4HJx3wAwDLAIMCMDVhKyGLQeBQZJdoGXLt+w2ft7+s36M69ByKtJgvGn7fio75Wg4aNnAKWJwqJ+nVKRWzgoMEOsGi5l0dOAUrZ3Z5/R/bmYv+wBYdaenTdD7F/rRqE3AEsTpfevR9M9xRd9ZXvycbP+br8upCwCLrww0XKlStXvABLwhXbA3MMjZ042fZ77Dt31Cr19/Lky0/lK1WhgAD9tiZp0qalw8dPid5ZshEpVCysCSYf8QEAywCDADMuYGlBlrrxpa+abHvwItNpsjP+txe+t+1E01qss+fMSR279aSmLdtQvgIFxQ5CT2FL+fM58+YLeFSrRFogxfDE98itIKJjn4nY49dyi4jr/92yASm3lWAoZQjnTvj8epmS5OsxCLkDWO/tP0ARUTHC//xe0U+eCUWL39PWD+zmbbptui+uza95RkRXfv2Ncuf2XMFStl949IRo43b7diSeAG6mzEFUu249GjxyDC1auZbW79xLPfsNdKpiDRs1Wrwv0oRYC0w+5gMAlgEGAWZswHInTeTL9iLgSpkeZBhZvGSp0wW976ChtG3fh7Rm2256Z/UGGjlhCr3Wqi0VLFKU/P1TuZ2mkot6tmzZhOLDwCNBiqGS4UhCDT/evR8iUqQnT5+hrdt30szZc2jgG4OoTdt2VOeVulSlalUqW648lStfnmrVri3q1Xr07EVTpk4TfdN++PGyACuGLaF+Rpjp7DfndQErRQo/+uSzI8Inv/z+J3106FNa8NYiGjT4TWrTrp3oAVa9Rg2qUbMmNWzYiDp07EhDhg6jZctX0tr1GyhbtuzxUrD4ay42/+vmXSpXoaJTJTGZxt9k6XIVqNvr/Wj2oqW0ZusuWr/jXVq5aTut2ryDFq9eTzk1UpfyecnSZeiPf2+JvlrK43Rg8IEpkfsAgGWAQYAZH7BgL04VZGvWvIXjom4d+6CsWWnB0lViwV6+fotYtNdt3yMW8SVrN9K4qTOpVftOVKxkKUqdOq5mSM/ke0yeMlV0ipeq1c07Jrp85RfRU2vJsuU0dNhwAUwFCxYU3fs92SknASIoSxaqV78BzZk7j85+861Qon68fEVfwfLzEwDXs9frlDt3HvL3t7SrcMdY1XN2j1t37xV/X+oGn1K9Cn9KtP3dfW69F/uwQKHC1LJdB5o0cy6t2LhNqFWrt+wSz5dv2Gp7XLfjXWrSopVT8N353vt28AfIwrpg8gEfALAMMAgwAFZSAzi74uwfL1FQUJCuwlG9Vh3bwi2NF242hq2123aLxX3pus00ccYcatuxC5UsXZZSp0njVIHJmzcvde/Rkzp17kKNmzShsuXKUY4cOZxCmmycKQu+7VpbKJtraqg/nALt9frrtHzFKsqSJatT4FDfr9Z7yq/dqZFi23PgIMWQBWLYlDVP4j83Mc9o6KjRTtUr/gx16jWgN0ePF8oUQy77X8CvFarYVirGiWGYIVid1lW+T7der9vOKgRgYU0w+YgPAFgGGAQYACupwZUyPbh85SqnsNF74GABUHYL+KbtDrDF35OwxV9PmbOAypS3pLvioz4pgcaT39W6jvIaDETO2lBo/c7zsLYdOormngwx3I2dj7ixdGgPs4FNyzZtHQBL3kfBwkVo5sLFApjYGG6l75Xw62DWsSpeqrQuROfKnVscoRMSFYs0IdYE8hUfALAMMAgwAFZShSwuIG/foaOGapLMVjTNdT1SwWKIUsKV2uSCz7Z17wc0aLhFkXGqSKmUoecJNVrg9KKu746lDQigxk1fo7Wbt9HP165T6ONnArYeRj8V81BjjdMKZM+qRq+1oI2799Gy9VucQpV6jPi1G3bupc49XncALOXXfCA03wvShFgTTD7iAwCWAQYBBsBKanAlW15c/vkXyqnRWkA+r1K9Bq3eslNzAVealqrFKku7Lt00F/V4AZK4zv8oOYOStOQqs36fX/f8wEzjPZVfu/l+ah8UKlyE+gwYSDv27qdvL12h63cfUEerv/QUrHfWbNAEXK0xsb1uw1Zas3U3zViwmNJnyKAJufxYr2EjnE2I9YB8yQcALAMMAgyAlRTTg+aYWFq/cbNTKOjV/w3N9KDTBV3xuhKlysQvRagEm+TxByb+3fiClaegJu7XjXvVUtEYcitXrWaDXb3fGzZ2oihalylZT8aDdxdWrlZDdzwC0qWjL746a+mJ5eJAahh8YEoEPgBgGWAQYACspAZYUsHq0rWbbnowMGMmmrnwHbEwr9hoWdDdMV78uRZr8uz5onu7M/iRlsJqzkAsfUAqKpgrE9WtWIB6NatA43vWoXmDG9GSkc3o7eFNacaA+jSwbRVqUKUQ5cnmqNTEF8qCAtNSpRK5qHOjMjSya02a2q8eTenzKg3vXIM6NSxDlYrnoiwZ03oMd56kLKVf6jZoRGu37/EYeOVuwv5DhjuFvvGTp2I3IdYE8hUfALAMMAgwAFZS3D145ZffKG/efA6KhnxermJlt9KD6gWdF3NWvTp176WrljgzvxTJKVP61FQ8fxZq82pJmtznVdo6vT2dXN+frh8aR2GnZpD5zCyKOTeHYr+dS8/Oz6On5+fSk2/mUNTZWRR+agb9cWAU7Z3XmQa0qULZMulDnh4QpU2dklrULk6rx7ei73a8ScFfThXv+fjr2eJ92Ph55JmZFHJ8Kn2/cwhtnNqW+rSsRAVyZvRYCbPBlp6vrN/PkjUbLVi60m5c3BkTNv6dhcvXUA6tnlhWwCpfsRJdu2WyHQCNuRHrgykR+wCAZYBBgAGwklx68PET2rp9h1O1pOvrfeOVHpRflypbXhewWPHp1bwC9WtdWdiobrVo7uBGtHZiazq0pCf9uHsY3TkyScBU7DdziS7ME0AVcXqm+N6jk9Mp9MR0enhiGj08brUT0yj05HTxM34NXXqLruwdQSXyZ7Heh35qTz5Pl8afBrWrSqc3DhTXYHCL/nq2w3uGCot7r+izswXoMeBdOziWdszsQB0blKYMAfZNWEUKMZ7KmrTeA4fYxsWTNKEA3x3vUqPXmuuOC0Met5NATyysCyYf8AEAywCDAANgJSXAYgUrPOqxaKapTA8pLV269DR17kKR6pMLuTsmC6qnz1skanr0VKLXm1cQ4MRAwvaEIeq7+cJYlWJgifjKAlMSokIVAOXMQo5PEzB2YfsQKppP9vdyrVq1fqWEACv+XTa+luV9Xb+nAC9+7cnpFHlmloAtVrzObxtCE3vXpaJ5gxygzlPYkkBUqWo1WrXZfWVRvfFg9KRpmm0qZBz06N0XPbGwLpAv+ACAZYBBgAGwkgpgydqr3/78i4oUKaqbHixdrrzosxSf9OCGXe9R1159nKYHt81oL0Aq5MupNlWIwYjNohA5BxqpKKkfGXI4fffVhgG2VB2n6DThSvaAypJepAL5GgxWAuhOTIt7v1OO76l+XzvYst4HP+c0In/OG5+MF6pW89rFKGP61E6L+l2lExlcGX752KIV8VAXuSFs4WLFdcc+d568dPHXPyjY2niU50ekC7FOmBKhDwBYBhgEGAArKaUH+biYvfv2O1VJuGfS+h3x2z3ItT4VKlfVWMAtj3mzB4oaKVZ61CClBBYJMs7MEa7m0qn1/SlnFstRT1w47ywl+GqlAvT9jiFCcRLXsIKVp/ehvB8HZevENIo8PZOefjtXvOaHXW/SwqFNqFG1wm7Xh9nM6s82HbvEK31rSRPupbadumoCsPx6+dr14uge9MTC+mBKxD4AYBlgEGAArKSWHuw/YKBuejBN2rQ0ZfZ8W3rQo0LqrbtEY9IMgYG6ilG3puUEcKjBKj4go1auvlzTl3JnzeAWXA3uUI3ufj5ZqEysnCUErFzBn1LV4pqup+fnCfj66d3h9NE7PWjpqGY0pe+rNK5nHQFf6ya2tu2EVN6zBKDCRYvT0rWbNGvfnAMwp3B30bS5b4k0sF6asGnzFmJelMfmQMHCOmFKhD4AYBlgEGAArKRgDFfcuf2Pv/6mEiVL6qaISpQuo9nTyh11hNODPftZ4E3PNk9rJ4rHJXDEVyVSK1cMVzmC0um2SJCAxz9b8GZjirLWebHCpHXt52Fa6pys1xLF8WJX4lyRRpQm6tG+X0C9W1TUTXFyDdWoiVNFTVV8VEZO/2r1xJLPAzNmpJPnLojDqZEmxBphSqQ+AGAZYBBgAKyklB7cf+BDzdoo+T0+rJmPVolverBK9Zq66UGud/p53whRAM6g8byUq6Or+lCurOldwlVA6pS0YXIboVpJ2LG/7vODK3tzUhxvrfmSxi0huBbsg0XdnaZxGzZtHi/Akm00+rzxpnZtmlXFmjJzNnYTYn2gxOwDAJYBBgEGwEoKgMUKVkTUYxr85pu66cGU/v40YcYcu2aW7vdZ2kVzFy8TDUr1AIf7WrFqFJ/0oB5cfbGqj1vKFcPVzlkdhUqkbLHwvFUrjz7LSe0iefbR7cMTqWKxnA4qlgSsnLly04Jlq+LdE2v+0lWUNVt263Udr1+hUmX65859uhdu6YmFNCHWClMi8wEAywCDAANgJQXICnkUTv/cuEnlypXXPe+uSPES4jBhd/orKV8jDxTuPXCwjupieVw5rqUo9vY8PaiCqxMK5cpa0K4JV9bvpU/rT3vmdqKYbyy7BL0JV+6AF/uH/TSpd13dNCEbd2aXR+d4qjZyjV3dBo0d1EZbGtLPj94/9JntAGieJwFZWC9MicgHACwDDAIscQAWQ4JSkUkqpvzs8fWbTA9+dOhTSpkypW7aqWW7DrRh53ueL9jW43Gq1aytmx7MnjmALu4aKnpceZoe1IKrwyt6i2u6gituHvre/C5CuTIyXNkB1glLL6/TGwZQan8/3fHiOipPuu2rj84ZNnaC055Y/QcNtpxNGBoBFQtrBSU2HwCwDDAIMGMDlho0+H053eVt8HnRxp+RP6saLBOSHhwzdpxlgdZID/r5paTx02bFMz24UxzhEpQ1q0PcSPWlWc1idhAR31YMrEJ9vrK387Sg9XvcSZ3hioHM6HClhix+ziBav3JB3c/JuzWnz18kmrt6OmYrN+2gd9ZspAKFi2hAseV5wUKF6Zdr/9KDyMc2yMJ8iTXDlEh8AMAywCDAjAtYWioOH/MSFhkldsT5srGPWXVS+8ATyJKvDw4Noxu37lClSpUdACtu638x0YSSF17Peyu9SwOHjnCaHlw+poWdiuQO4FheZ3ku4erEurg+V67g6sBb3UTHeDVceRui3E4Tnp8n/Kb0o3rc+MxH9n98D4Dmnlp6aUK2tZu3oScW1glKjD4AYBlgEGDGBiz5yNBx2/SANm3ZRoMGD6HXe/fxaRs2YgS9/+FBAUdsnqYLJVzJ9OAnnx2h1Kk1uohLhalVG9FmIV4L9fY9VPvV+o5KiPUxKDCNODaGd++5mx5UQhjDxuNzc+ibrYOoUO5MLuEqMF0qOrCom2h5kJjgSvnZ2U98jNAv+0ZSjszpdHtilShVxu5cQnfGTdbNcVp38qx5lDZtgG6asFWbdnQvPAo9sbBWUGLzAQDLAIMAMy5gSVBgwPjv1h3q0k1767ov2/gJExOkXon0YHQMTZg4yW7htFtMVX2V3Clyt0sPLltF2XLkdAAsmR5sWLWw5nE3bsHViWkCzH7cPZSK5cviEq74KBpu3qmlXCUmwJKQxb2yejYrr/u5/VOlojGTp9u1bHA3TShfW7ZCRUcVS9ET68x3F+lhdCxqsbBeUGLyAQDLAIMAMy5gSQWG04KL31lqvSdLo0UGBV82ZfHxwY8/sfncUwWLn98x3adq1avrpgfz5stPb69ab3f+oCdppiEjx2rCoQSsBUObeJQeVNYgRZ6ZKc7yq1Uun26HdhtcpUtFH77d/bnAldbxPa4s7t4TBnJK5Y79tm+B5Wgbtcnxa9KiVfx7Yu3YSz369te+vjVWZi9YRJHPeDdhGIrdsWZQYvEBAMsAgwAzNmBJSGjVurVlgdXY9eSrJj8rF6ezz2Vxv7upVR4j/r1jx09SQEA63WLmRq81j9d2f1l/9WrDxrrpQa6FOrNpoO0gZXfhSglZ3ZqU01euktkrV6KgPZ5H37jTDJT7VMnXiyNw5Pc1emslRDGz9cQ6PZP++3QClSyQVTdNmCt3HnprxRobILtSsJTjyP3L5ry9VHuDghWwatauQzeDH9mlCjFvYu0wGdwHACwDDALM2IAln7do2dJu0k8KJj/rqNFjKNwc7RFgKeuvZs2Zq+s7/h5v11+3PQ6w3F2ceUFftHId5c6bTzc9WLdiAXHWn7uwo2xVwOrNstHN7YBNC664z5UoaFf02PL0/RygSp4deHa2UMT42nzET9SZWeJnskaKv8c/4xoxed/PIy2p9sOobrV0IZPtjWGj4n1A95ptu6mORg2dND8/P/r02Al6xC0bHoYDsrBuUGLwAQDLAIMASxwpwgUL37IBQdJIEcb1P3r/g4MClNxNESqVv7v3H9Ardevqpgdz5cnrUXpQLs6yuH34uEmabR+k0jJnUEOPdw9a4GU2XX53GOXM4ljgrfw6TSo/aysG9+BK7kzUgyp+Ddc9PbswT3RU5yJzLpif3r++OKi6UbXCVLt8PnqlQn7xvFfzCrRkVDM6t2UQhZ+aIT6rvF5CU5QWX1h6Yp1Y289pT6wadeqKg5zj2xNr6OjxugDOj4OGDqdwa9NRqFhYN0yJwAcALAMMAsy4gKXsQv7vzdvUpm1br6tKL9t4N6GWoudK9WO1K8wcTadOnxX9ktTqhHxer1GTBNTvvCvSi3rKR9rUKen0xgFupwfVzUTH9azjVLXheqxV41q6bCJqafWgoVRZ2yHwcwY6hir+3oXtQ2jekEbUrFYxymntt+XK+LM2r1VMwFjk6ZlC+RJKl0Ytl6cqFj9nFfDVSgUs/tDwdabMQTR70RJabYUsdzYqKJXIxas3UL4CBXXjpHCRovTbP//Rg8gY9MTCukGJwQcALAMMAsy4gKWEBW7T8N/tu7R85Srq0bMXte/Q0aetT99+tGPXHtsuSnfbNCjTg+aYWJozb76dEmFnyf5Hg0aMtqWWPF6UV63XXJQlAHBh+oNjU4Sy40kdFCtHdz+fTNVL59EECvn18M41iC7ME/ChPrjZvg7KEapEAf3pmeJIGn68tGcYLR7xGjWoUkh0f3dUiiygp2Vqda1L47J0ec8w27XjC1r2PbHm0jsjm9nuRQvyur7eN15pQgnLzdu004Rl+fXmnbvREwtrBiUWHwCwDDAIMGMDlhKyGDSiYmLpUYSZgkPDhbLli8afjWuuODWqhCp3WjWofdagYSNHwLKOa7bsOWjhstW0ysMDg2VaaeT4ydpHrVivz2fpcbNMT84elIB1+8gkqlQilyZgyXqsMoWzi8aj/B7hX1l23cnUnEORuvUeJFSxqnb90DjaOasDdW5UlrJkTKsJVHowo2VKpS131vQ0d3Ajuv7xOPF+XKwui+TV0Oc6TWip97r87nDbfSbTAKBSZcp51BNLOZ7cwZ87+Wv1SpOx07ZDRwqJQrsGrBnmROEDAJYBBgFmXMBSAwOOynEPrhisHkVG0Tfnv6NMmTLppn3q1GuQoLqdpi1b66YHU/olp2Or+3qUHrTtnrP2f2KFSqYCHRQl62NQYFpaMbYF3Ts6WYAM98ximGHVjKHLfGaW6ADPEMZw9c/H42j/wq40uH01Kpo3SBOq3AUqd0CreP4solCfW03EaoCWqx2Hyp/z/XdsUNrhPaSlSp2axvFxR9s8T/nK56XLlteNlyxZs9H5yz/b9cTC/Ik1xGRQHwCwDDAIMGMDljpd6O0zAl+2uZMW1EoPstK3eMkyXQBiG/DmcFq/0/OUEj9fum4TFdQ4x06qTZVL5KI7RyYJNcrTAm8GLAaj3/aPohL5nTQXVbxvrXJ5BWh9vfkNATOcNmTo+v39UfTFqj60fExz0bCToUq9I1EoVS6gScBXsmTC+Dl/ZmcKl3z9/xRqG98ft1yIlalDN0BLFuTLnljbZ3bQeT9rR/7W7eJ9dA7/Xrfe/Zxef+E7S5EmxLpBicEHACwDDAIscQAWzHO1r2WrVnYpHuVCmTVbdpq/ZKXoxB6f3YNjp8wQXcT1oGd0t9p2bRM8UbD4URa6H13ZR/S40oMsNeBkypCGiuTNTKULZaMSBbJSvuyBFJA6pabK5Cr9p4YkZ6/TAzT2t/J9yhbJblO0eOejK0VLWTsmFbhi+YJ0e2JxTdzi1fa7Qt2FLFYzuVCeC+Yt13XsiVWn7qt0KyRMzJvYTYj1w2RgHwCwDDAIMACWL8CbXXowwkzfXbxEWbJk0U33JGhb//Z3qVX7TrrqmF+K5HRkRW+P04PqlBj/Lqf3ds7uKNox6EGWBDtnwKRUn+IDVbmzZRCtGXo2q0Cju9WiEV1qUocGpalwnsx20KZ/Xfv3LlM4m1DVpKIlQUurWamynoz7bfF76wJn8uT05qhxdo1jV3owtnw+IceG3thyjZboifUkrmUD5lCsIyYD+gCAZYBBgAGwfAmwZHpw2YqVTkGiz8Ah8U4PLlu/hYoUL+GwCEswYZXm1uGJAhpCE9ADygIVFsjaPqODaIWgV5NlAwyNdJ5LBUoH0IrkyUz921Sm3XM6iV2BnHZkaJTGdWJ/fjCaZr3RgIIypHHwgzsgWL5oDlvqUChaX1l2HWqBllT1Pl/Zm/xTOm4ukGPBB2+v2bo7XvDMaUJuWqp571YVa8SYcRSmACxAFtYRkwF9AMAywCDAAFi+BFiyb5jsGaa1e9DSM2mpXc8kd0zuNuNC6tRp4oBCreAM61TD4+aiev2fpHLDQPPR4h5UKHcmt0DGXahSXyNX1vSizcKuOZ3o2sGxQjHiz8J9rWR9mNK4VozB6OymgaIAnYv73bk/oWgpvmYoXT6mBd0+PFG8Hxfp6/X24tYXNcrk1X2PTEFBNPvtuPH15ADoVZt30qIVazW788vnJUqVpqv/3aH7EdF0NzQCcyjWETKiDwBYBhgEGADLVwBLpgcvXfmFcuTIobtAVqpaXSyk7iocyvorVjjadu7qtHheHLhsBSylIpUQyJLqzcVdQ6l13ZIOYOesDspO2dKoveLzEhtXK0zLxjQXrRAYmkQh+plZtjYP6vYP6jYQrGbxrkWGQO7wrlat3FW0qpbKTVumtRcQxZ9XefyO8ugcbgHh7No9+g6Il0Ipd4g2ad7K6Rjv2neAwtDZHetHmHF9AMAywCDAAFi+ol5ZjhWKpfUbNztVb3r1eyNeO82kilW8ZGkNeLM88i49LuCOjGd60BVkcT8ofs79q2qUzasLGK52BWbOkEY0FZ0/pDGd3fSGuCaDi7y+uvBc637UKhs/ysOm+fie+pUtTVjjo2jVrVCA9s3vIq7P6p1SNeNWFOe3DRYtKpS+V45J2QoV7cbOE8DiNg/jps7U3sRgVUS79OhJweYntnYNSBNidV3I6wAAIABJREFULTEZzAcALAMMAgyA5SuAJRWsrt262y2GFrMsvBkzZaIZC962FLhbm1K6nR7ctpsmz55PAQGOx8fIuqiBbavYgCA+6UFnkCVTdPzIIMNtGPYv6Er9W1emUgWzUfq0qTTrs1L5+wmgqlAshzg7kHfxMaDI1gePz1nSf2qlSuv93YFAy/3NpeAvp9K7cztTvUrug5byZ/y81SslRD8xVsgY/mQzVVbL2tQtoXu9NGnT0pTZC8RBziviC9KltEDa8jxnrtz03ZXfKCTKAlmYR7GWmAzmAwCWAQYBBsDyBcBiuAoNj6Sff/2d8ubTr5+pULmqXWsGzwqg91KnHq87TR3tW9BFNPyUBycnFLCcgQxDhqyP4tql73YMofff6kYbp7QVZxSundiads7qKHY0/vzeCLr7+SSR/nt2fp6tpio+UOVs56MatGKtoMV+aVC1ULxAi3dQMrj+9O5w8XlZWePasK3T2+uqYfzIOz3jmybcsHMvderey3JNnaNzFi1bgZ5YWEPIqD4AYBlgEGAALF9JD0ZGP6Ft23dqL9rWRbHb6/3inR7kx7LlK+qmBwvmyiSOn3ke6UF3IMuWyjsxXexYZJWHlS0+t48hiru3M5Cwosbqj2x6qj5Sxw6STiU8pane+adUtDjtx6lJt0FLocjlyZaBlo5qRve/mCI+HzdRZZ/rpQm5Eew7azba9cRyZ6xlT6wZCxZTuvQZdNOE9Rs2tqUGkSbEWmIymA8AWAYYBBgAyxcAixUsPr+we48eGulBi6VPn4Gmzl0oUn22Hkkui9vZtooFd9rct+Ka0GpAQL/WlUV90PNKD3oCMupzB20mAEy/SD0+apXWPTi7L3vQmkMhxxMGWvWrFKLTGwcSXVwolC31z5WgNXzsRLueWJ5AFiudVWrU0lAsLc85Fo6d/ppCY57RnYfhmEuxnpCRfADAMsAgwABYid1kevC3P/+igoUK6aYH+Zw5CzBtS1jKSNHhW2m7ZncUyoqyj9OLNnfgJg6C+PH57WpUmrv3YUsdfjtX9NXiGq065fPbqYHOjt+RP8uYLjWtmdCKPl7Sk1I56YlVr1FjjxVLWYPF6cX+Q4bpAJ8F4CdOnW7XdBTF7lhTTAbxAQDLAIMAA2AldgXLsnvwCe19b7+uAsLGgBQfNUN+Xb5SZd30IKevrn4wRtQ4vYj0oDdNS6XitCNDkkxBKtsp6P1OHORZ0pQCtL6ZSw+OTRVnDFYpmdtOsdLbCalUq7gInhuiirHQAKxs2bPTgqWrPD4SydITawctWrmWcuTMpQvtlatWo3/vhdA97omFru5YT8KM4wMAlgEGAQbA8hXA6j9goG56MG1AAE2eNV9swXc/PRhXjzPrrSWUITCj7mLPzTlF7ZWqEaewBKblvG1KUOIGoJFnZtIXq/vSzIENaNbABmKXH392ZTsF16ClKNY/NUNsDOAi/CUjm9nqqvRSfw41V06gmq3voKFuF7sr1U3ZE6tBk2a6gJU5KIi+vXTFtpsQkIU1xWQQHwCwDDAIMABWYges4NAwunnHRJWsCpPW4c6lypQTC6aWMuVy9+DOvdSz30CnC/2GyW0sPaBOTBMqFtdisfFuPXFkjrU+KjGCllqBmtS7rl29FHdv53MJT60fID6vaKegqPtyC7SOW3ZFMmj99eEYmtDrFdsh12qgsvO/E7CSY1++chW7ru4OY6/4vtKWrdssDvYeNnaiJrSzBaRLJ84mDH38DICF9YSM5AMAlgEGAQbASswme1/9ePkK5cmTR6Mg2WLtOncTi+Xy9Vs0F1NnSsaqLTupas3auulBbnh5ac8wUXTNO+WufjiGLr87jH7cPYx+3TdSnEsoU2qs1uiBh1FNKk0MkPsXdrVTl5SglS6NPw1qV1WcW8i7Bhk07Y4LclIUrwQt0UneevxOi9rFXKpZrowhSL25wZlJEOfXb9l7QDSmdbyutdA9XTo6fPwUhT5+CsDCekJG8gEAywCDAANgJXbACouMogs//EjZs2fXBay+g96kze++bytgdrbQKgGLlQ8+147PL9RTr8oUzk5nNg6k6f3ri51x+XNkpIA0KSm1vx9lyZiWKhbPSX1bVqJ9C7qKeiNWtvTqlYwMWAyI3NSUP7NfCntFRwk/2TOnEyoXHwTNv+PsAGetr6XaJxugbprSlvLlCLT53FVKUEvFate5q0OaUA1VMh3M/c6WrN1EoyZOpQZNXtNs1RBX45WDLv76JwUjRYi1JMxYPgBgGWAQYAAsX9hB+Ovvf1LhwoV1AatAwUI0fNwkWrxqvVCyeGeZPI9Qveiqzx7sPXCw00U8MF1qAVLuLPh8fMzJ9f2FGpRYlCwlYPVsVkF8Dq2O8eIAacX3+WDqt0e85tYBzlppRPlaThtyk9H29Uu5TBnqgVDhosVo+YYtDulf2Y6B4YuL2qfPWyTUziLFipOfn5/udWXKsF6DRmIHIc+jqL/CemIykA8AWAYYBJjxAUv2elI+Tyqm/vx6vgkODaf6DRrYLX5ai2KefPmpQdNmNGTkWHpr+RqbYqENW1tp9ZZdVL1WHV1ws7t+smQOhykL6EiWzA5I+Nga3jXHjUGVOw6NDlgMOqvGt7QBju45iKqfVSqRizZNbSsahKoPcHYLtI7zGYysZk2nGQPqi5ovTyBLKG5+fjR60jRau30PLVu/WYAWF7BzGnDekhUCoitWrebQ50xvzJMls9zDklVrcOgz1hEyog8AWAYYBJixAUsJF6zWsPFzLuz2ZZOf937IQ6eQJXcRRsXE0rz5C5wClt0CmTw5Zc+Zi+o2aEQDh40UW/kFbO3cKxQNBi1+nL9kJQVlzWr9PSeHFbu50EvQ4hQbF8bzkS/qJqBGBCyxg/CrGWKnX9t6Je2gUu+zq3ta8ZmEB97qJq4pdhwqDonWAiulL2T/LP49htP0af3dhiwJSfUbNaWNu/cJBXPJ2o2ieL1ewyaUJVs2+9/hz+QEplOksPTdqlSlKl27ZaL73KIB5xFiLQkzlg8AWAYYBJhxAUsNV5wK43ojfm/eNeerduuOydaZPeRRuA0qtSDL7hzC336nfPnyO4WsZJqLZzLKliMH1a5bj/oNHkpzFi8T6aJNu/dTn4FD3FZJ3DWZRkubOiV9uqyXgAYJEEYFLH5kIOJ2DLcPT6JZbzQUvb/Un0nz8yr8zYDZrl4p0drBfMZyvI+y07wz0AqVStr5eQJOtdKUzixV6tTUuHlLcUZhwcJFbaDkSq1S/lz+Drdn+OSL45bidqQIsY6EGc8HACwDDALM2ICl3Cn30y+/0ZvDhlGlypWpVOnSVLp0afHoSyY/U/UaNWj6zFn0z42b9DAswg6ytCCUx4PHZd2GjYpF34WSpaNUZA7KInYNNm7WgjJlyuw5QKl2GmqpLBIOyhbJTv98bH9+odEgSw05XLTOqT4+QHpk15p27RQ8OcC5T8tKdH7bYKHi2Vo7uDjOhx/5NbzTsGuTci7f05VZxt81WCljKXeePLT/408tR+RYe1+hizvWEpPBfADAMsAgwIwLWErl6uff/qAqVas+dzXF6Na2XXuhanHaUC9FqDSGsanTpsct6smTu5cydJEWcm+x9uxnEgy4rijG2kNLDyqMBFmyhoqhiBWos5vfEMXvvGtSC6YcPrdCeeLNAWN71BHtLBjaGDT1dhzK7/HPuY2DsmWE+2NkGWd31Cp13KRPn546de1OZ767SI8UcMVzKArcsZaYDOYDAJYBBgFmXMCSykzk4yc0fsJEcQ8pUvjZoMHXTS6Cm7dup8joJ8IXepClfGTIWrl6LeXNm1e1sCcXtVfuLK6eApcEKE77DW5fTdQafbbsdVo0rCnlyx7XYkD9PvxYLF8Q/f3RWNGQ1P6QZv1WBkaALNm1ndtOsKL0+co+1KpO8bjP54GilTd7IM0d3Ij+PTTeZWsH+Z7fbB1EmazqmVYdmKfALKHKvtdZcipXoSKNnzKNjp/9hh5EPqaQ6FiRFgRcYf0wGdgHACwDDALM2IAlVazXmjW3QUJCVJbEZPKzDh8xUtRjWYre9VUs5XMeo4uXr9CUqdOE8pc2rX0bBTXEJcTk4s6F13vndRZNNhkS+PHZhXl0dtMbVDRvkFOV69CSnkTfL6CoM7PEgdH8+6wOudpx96LgSa9XlZ6axWk7eVQOH+Bcu3w+tw9wVoJW2cLZacXYFnTnyCThA6FYqT6/BCxOL2YJtIyrfqF9Moe/Y8fXOKqcefLmo559+tKeAwfpr1smCntCYn6Qc4WcN5EaxBpiMqgPAFgGGASYsQFLpr3ad+go7kFdmOvLJj/r5CnTKCIqRhewtCBL1q1FRsfQbdM9OnrsOM2YNZtq164jUj3qRTghsCUBgRuN0nfz41So49NEZ3eGLAYorjvSu0al4rmoU8My1KF+KRrcviqtndCKftg1lCLPzLKBy4uCLK22CMp0nDsF6BK0+Dmn77glw/rJbUSNmdJPzkBL+bPKJXLRlmntKOT4VAGqStAMOW7pKs8Kod71/P39KW++fHaxJMdYjrcaqgIzZqSmzVvQqvWb6PIffwmlKiyWxC5BVqzUKUGkBbF+mAzsAwCWAQYBZmzAkgcZb9q8NW6hMkD67mUYf1ZWnr48ccqpguUMsu49CBH1WzxmDFt37j2gE6dO06w5c6levfoUGBjoAFtyMXZH5ZILPDfV5DP05IHPFnixV4IaVyvs0ZEvmTKkoe5Ny9Hxtf2EYsNtEuS1nxdkadV6sXLEn0M2+XR2tqCzA5z5Ojc+GU/zBjcS3e3j4td52lAJTfWrFKIPFnUXn52hiq8r7uv8XBrTvZYd4Mrx48f8BQrQ0VNnqHf/gZQyZUp9iPfzo0pVqtDk6TPpxLnzYj4MjyUKNseIOYGbiCqL2AFWWDNMicQHACwDDALMuIClTBOyTZoylVKlSuV1ZellWVBQEK1eu04U+buCK1cpQx4vOWYMa+bHsQK+zp2/QIsWvyNSsJkye75jUMLA4hGvCaCQ6o/SGDhYhWJY0u2CnszyfXG+n+rnrHxNfP0VoYYpAe55QJYSjBhi+HHbjPbUoX5palarKE3vX0/sFhTQxWcLOilA11LCuK6MFa0/Doyi8b3q2HW8d7e1A/umZZ3i9MnSXmQ6Ollc8+DiHrbdi8r0oATzuvUb0L3wKAFKnxw7QcPHjKVXGzSkkqVKU+myZal+o8Y0atwE+uCTw/SvKVhA1cPHT8kUFimgSrk70AS1CutEWOLzAQDLAIMAMy5gKSGBVRhOFR47foIWLFwkWhhwymvGrFk+ZrPFZ3tnyTL69sL3ou+XGpg8TbGqYYthTY4fXz/6yVPx/e9++JGWLl9BPXr2onr161ONmjXFLsYyZcraqSNqCKhQNCfd+myiWPhDVfAh2hqcnkk3P5so0oBqeHAKbyoYY0AzfT7Z4X2el4oVeWYmTej1isN9cL+rOYMaikJ8VwXoNrOqd7J3FRfBM2R+v/NN6tuqktgMoAVTzkCLm7NWK5WbXqtZlAIDUmnWXknAmjhthoCmWyFh9CiGxPObwaF09eZd+uvWXboZ/Eh8j2urGMQcoAppQKwNYYnbBwAsAwwCzNiApYYDVl+injwVUODLxp3ZuYZKqVx5AlfxgS1+v6iYp2J8OZXI3//jr7+pTFltwJKL+8YpbUUqjaFDrSzJM/z4qJj4KnnKQvB+rSsLwImDmYRBlq1o/NwckYqUx9CkSJHcdvSPvI/CeTLTklHNnBag6/aush7gzIX7bF9tGEDt65e2fS5XnfC1IEz9O3J8OO178tx5ehj9VICTNAYp3gXINVUmK1QpU4BKqEJ9FdYGUyL3AQDLAIMAMy5gaUGWBIKkYGq4Sghg6cGW0qRv5ZFEDHkzZs5yql7VLJuX7h2dbEuv2bUTsDblvHXYtXolYMZqWoXbSpjYMr2dKPxW9s1KCGAxGPLOxYVDm2jeo9bZgttmdBC/py5Adwe02FjNYiXuw7e7U92KBTyATYuPnG2K6DPgDUsrBY2idPE9HaUKUIX1wORDPgBgGWAQYMYGLD0lK6lYQpUrt30bYq9qcTqWO+fnz285ekev0F22ZbDsoFPVXnFDzG/n0tLRlhYbmuCku6vO8f0kWJQqmFWk62Q9lh3IeKhoKQGL1SlLmk3/EGfl/TIY7V/Q1e5sQXdBS75O+o6brbpb/O8MrgoWKkw//PIHBUc9sbVTADhhnjclQR8AsAwwCDDjAxbs5flAuXNzybLl2uqVFQSa1SzqUHOlVK8YgBiEShTIqp1iVMBKtdK5qXeLiuKcvlxZ7NtIaP3OmgmtBNRw4TsDSnwbk0pVKersbPp+x5sUmC61LUXoTrqO76fVKyXo6Mo+oocX73aUKpU7rR245QLvDOQdgv1bV3aq8umBqISrDIGBtP/jT0SXdU79Aa4wv5uSsA8AWAYYBBgACwBnD1iyh1brNm2sQOUIG/5+KejTpb0EGCgPalbuHOSfzRxQ3ylcZc2YVvR7YhWJ4ST67Gz6/f1R1LlRGU2FS8IHQ41sZsrvw7DFheR6KhKra04h6+R08d7rJ7URDVPVMOkKtFL5pxBF+FxbxTVWDGzutnZgyOL7P7V+AAWk8XeeHtRpn1G4SBH64NMjlsOXcYQN5vUw+ACAhSAwxEQABQsqmQQshquQR+F07foNKluunANgSahoXbeErSeTPTBIRWiWaG+QO1sGp6nATVPaig7uykJwLjjnRp2yG7qdYmR9zBGUjpaNbi7SjwxFh5e/Tn9+MFpAFgOXvJ4rNUsNPwxZpzcOoPb1Solde1ow5QBaCgjLEJCKhnSoRj/uHmo5W5BbO6hqxbRAi+uxrh8aJ/qJOfOX2rJlz0H9Bg4SaUGcD+j9uRRmNowPAFgGGAQYAAsKVhxgSvXqx59+pjzWswy16qE4RacuNLfre/XNHBrTvbYmnMivm9QoYlN4lLVUovv7+Xlid6K7qTK+Jjfz7P5aedEviovuGbakuqbf0sGxCP3xudmiOJ+v07RmURvUJfMAtLJnDhA9tK4dHCP6YDk9W9CaTv3zwGhxJqEeYLVu157GTJhE/QcNoTETJ9PqjZvp20s/08PoWFFzJXcEyv80ofYK87spCfsAgGWAQYABsABY9oDFvbG+//ES5ciRUxew9sztLNJaanWGAYVVIO73ZDsnTwMWuB0CH58jr2HXO4uv8fVsOrGuPwUo+kW5a6w8dWtaTjT31Lq+Xh8srQL00BPTxNmCvFtSmd7ULc5XgRYfZL18TAu6fXiiSGky+KmhVB4ntH9hV93rsor43ocf0xMi0WqB+1dFPiMKsRazKwvaAVeY103wAQALQWCMiQApQqQIlYDFneOv/Po7FSpU2AGwJADMGthAAEjIl1Mddg4yHNkKtlU1TPLrLo3KarZ2YEVJ1m99tLiHXZrOlYl2Cor3K10omzhommu7XEGWHmjxcwaju59PonWTWlOFYjnsVDN3D3GWZwty6vOJVdGS7yuP1NFKicqNJnxO4NnvfxSd2eN6W4XhfEADzJ8wsyF9AAXLAIMAA2BBwbIvcueu+bdN90Und6meqAGrTOHs9O8n460qT1yqi+upPl32uij61gOhdGn86dT6/prqki3FeG4ODe1UXTPF6I7JDvAFc2Wii7uGCuhjNUpeX3mIs1YbBTVoMQwKEPp0Ar09vCkVyZPZHrScQJ/yZ9zaYe/8LqJZqVSvTqztR/UqF9RU+6Tva7/yKt0KDhPzlVbHdcxjmMsRA2YAFoLAeBMBFCwoWOpdhHww9ICBbzgAlkyDyZ18XMzNaow8HPnjJT11C7UlKPFRMVwE79DDSqYYv55NF7YPoSCZYnSmWDlRkVKksLxfo2qF6f6xKbb3YCjkw5LFrkNFSwV3zxbk3//9wCia0vdVyp3VUsSvpdZpfXYJf2ULZ6dmtYpRjTJ5bTsHtT6n9P1bS5eLo23Unddh8AFiwAwFC0Fg3IkAgAXAsgOsByGi19n+Ax/oNhiVli1TALWpW0KkBFmF8U9pUa7U0CO/5sOOz28fbFWUNAq+rcfW6KUYtVQhrfeL+77l93nHIf2wQChHR1f1oYNv96Bf940UqUiGPdFSwcUhzuqzBfl3f3p3OA3vXIMyZ0jjAKCuQEvrPrXgqmjxEvT79Zui9krWWsHgA8SAGSlCBIHxJwIAFgBL3dmd04Q375iodp1XdHthOas/0gML3lnIu/S01CvZouH0xoEijejq2vmyB1KFojnEjj1XQFOpeE76dFkvql+5IKVKmUJ8v0DOjDTx9br02/5RYqcfq3CuDnFWny3IcMaweG7LIOrapKzt/lydLSjVN730ohK4Nm7fJYraoV55f66EmROND1CDZYBBgAGwUINlX4PFj9zNndOE+94/YIMrLZVFCQr66ozlkVsQ/LJvpC09qAUxrAx1alhaU72S1+EeWCvHtRRg9N+nE+jSnmHiqJk0qSw7DrWAhYvluUeV1v1xe4f5bzamfw+Nj9vp5wFoybQmf67V41sJgHMGV65MCbOTps0QOwVRc4W5GmuVGYCFIEh8EwEULChYagVLGu8oHD5ypA2wXKUMnaW/pvevb+v8rqVecW0T957ys9ZO2V3D+pg+bSo6tKQX0XfzBYwxDDHY8NfLxzR3DS+qHZHKr8sUzkbrJrYm09HJArTEfWmAll4hPKcPn56fRyO71vSoWajST0q4GjV+It0Lj7L9jSofYfABYsAMBQtBYPyJAIAFwFKfR6jcUXj3fjD16dfPtvDz2XfugpaEjOL5s4imm9zZXLPDuvWQZi5I11KvJAgxvDz9dq44XkamGSUEsdWtaDmcWktNc7rTz+5cxDy0e04nseuQU4fK3ljOQEu2qOACfb0UpwQp9qE0dfo1X/4CtG7LNgo2PxF/n+oeV96eL2DwgSkR+AApQgMMAgyAhRSh44HPErLk0TmcMpw6bTqlT5/BARS06rPUUMNH2jCsaKpXx6cJxei9+V2cQhrv2OOicrn7Twk4on7r69k0rmcdXcByR91SQliT6kWEosa1Wdw2QtZd6aUORUf2M7PEAddF8wV5pGL5+/tTyVKladzkqXTx1z9FzZU6LQi4wnyN9coMwEIQJK6JAAoWFCxXkMWPvLPwqzNfU/cePSlz5sxupwYrlchFt49MEu0ctOCE03zcgLNWOY1Gm4rryOamWsfzyN2HCQEsrTQiK2l8LuGpDQPE9dm0WjvIFhMMf3xYdc6gdI6AZb1u9169afqc+TRk+Ehx9M2ipcvp48+P0d937lFYLAnlCsfeeH9ehJkTtQ+gYBlgEGAALChYriFL9scKN0eLswq/v3iJlq1YSYMGD6H6DRo4VZ64Nor7TrFSFaahXnHKb/3kNpppPHkNPnKGlSFWk/QahHLa8JUK+ilCj0FLkabkI3sGtKlC32wZJNKAbKJhqbX2iu+Jm4ZyLdiW6e2cXvfQ0S+J/4XGPCMzkbBHMUT3I6IFWMlGovI/P1CuME9jnTIDsBAEiXMigIIFBcsTyJIHQpsf88l4RF+ePKVbk5XaPwWdWNdPs7idwYRVrZufTaRyRbLrqFeWxyUjmwkQU9ZbqVOMfGZgQqHKFWilT+svGqVynRUfaM2pQ4Y+Vq4Yri7tHmbr8q5Ur6R/sufIQV//cInuRz6mW8GP6FZImDB1CwaAlffnRZg5UfsACpYBBgEGwIKCFT/QunPvvjgY+uix4/q1RSlT0Jdr+moClgSjd0Y206xXkrDF5//d/HSC6KLOUKYuMg8/NYMeHJuqfZbfCwItPsiae3p9tWEAXf1gNF1+dxhtmNxGKG2an8Vap9agcRM7gEL7BczBWIPMACwEge9OBFCwoGC5C5nKFg4yZfjN+e8oIMCx2aeEjHdGvkZ0YZ5Iocn6pZAvLU06r344hgrndlR8lLZ5ajsBYiLFqD630Appm6a0dQlIro7WcceSqUCLdwvyeYfcm0v9ue3f2/I7azZuEXVWyhorGHyAGDBDwUIQ+OZEAMACYMVHxWPAehgWQX9e+4dKliplBxLqFg2/7BtBdMHSu0oeM8OPXNek/j2lCsWHI7M6xSqVQ1E5pxhPc4pxAlUsllNXvfKk47wWUOmCljqdqdfF3qpe1arzCl03BdO98GikAA0w78HMPu0DpAgNMAgwABZShJ7DlVLFCjNHi52FSphQA0rZItlpx8wOdGXvCLHL7sTaftStSTmXgLNxShvRvFNTvbL2qVo0vKkT5SjuedG8QVSzbF4qli+LR5DlLOUoocrVWYgZM2Wiz748KQrbWb2S/7HB/IM5GDFgBmAhCHx3IoCCBQUrPpDJgCWO1Hn8hPbsfc8tFShPtgxUJG8Qpfb3cwk2aVOnpG+2WnbtKXcOypYI3HOKm5dqFZUrv+afb5raVuxCDP9qJl0/NI7WTWotgMuZSpUxfWpxOLW76UNngDVr/kIKV6QGUcTu/XkPZvZpH0DBMsAgwABYULASfjD0nXsPqHYdSw8qbj7qTjrOVTE6QxgXkVsAy17BYkWLd/HxGYRKkFG/HxedX9w1VKQnOZ3Iv8uPrIpd2TucKhbP6XB/ccX1OenY6r7Ur3Vlh87yntqufQfoEQ5sxnyLNYcAWAiCJDURQMGCgpXQg6G5CelHhz4VHcm1UoVK8HGr9km2ZxjVTLQ/eCAL5E9a+k1x13ZON3J3d2epPm7dwHAlC+wfKXtWXZhPK8a2cFCx5LW4eJ0PgOYC/UXDmiaoOH7r7r2iO7u6HQMMPkAMmKFgIQh8dyIAYAGwnteOwgVvLYpTgpwcoeMuYLEC9eNuiwLFRfHcc4p3DYZ8OZU6NiitqV5JtalF7WIOhfHK+i3uYcUApwdY/N68yzHyzEzxvu3qlYp3G4hte96zAyxv/83D4AOTj/sAKUIDDAIMgIUUYfwBU9kbiy003Eyz58y1QQ8/MmjpNSJ19jPlLsS1E1vTpT3D6Lf3R9FH7/SgZrWKOQUavxTJ6cild/IZAAASqUlEQVSK3rb+W1pnB1qgqaQDNMnnfOjz/WNTRHqSYYxVLD21LHXq1JQqVSoAFuZUrClhxvABAMsAgwADYAGwEgZYDpAVYRZF7+XLV9CAJu5D5b4CpISZbJkDREowpZ++MibhqFPDMgKg1FBlO7fw69n07dbBlCl9agcFSypgXZuUo8fnZtO9L6aIo37G9qitq2BlypxZGBQszKlYU8yG8AEAywCDAANgAbCef5f3yOgY+ufGf+K8wnr161OmTJkc4COlvz+VLVuWJkycRNWq19BNK8anQP7g4h66zUktB0PPpmGdqju91vaZHYguLxI1YFwQXyh3Jt37KVKkKOXPbzkHUQsgkSLEXIu1xgzAQhAkvYkANViowXrekMWF7yGPwsV5hbzD8OtvztPe9/bT8pWr6J2ly2jr9h30xZcnRJPSWCI6/PkXlCZNGl3IkmDjTqF5QBp/OrdlkEjrKY/nke0deFfi+W2DbS0Y9No0dGxYmvYv7Eo7Z3WkKiVz68IVW4eOnahIkSIALAPMZzD4gGMAChYCwRCTAQALgPW8i96VoMXPuQCeYSsymi3G+jxGQNjd+8Hi56x2SWDRavXgVkrR+rh/QVdxOHSISsFiwOIjevq0rOSWEuaOBaRLR2vWrqfChQFY3p7LYPCByeoDABaCwRATAgALgPWiQEu5y5BhS238fWXt1tuLl9haPTgrkNer5ZLA1LpuCbHrUO4Y5EeGLVa1jq/tJ5qYuoQ1q2Kmp5xJCGzTpi1d+P4i5c4tVS6kCL09p8HMSd4HACwEgSH+CABYAKwXVYemLoDXMuXPuZ/Wp4c/pxo1ayZYWRI9tC7ME8XuIjV4draoyWpYtXCC1SuZxkybNi2dOn2Wrvz6O+XIIZuWArC8PafBzEneBwAsBIEh/ggAWAAsbxX6a6UUOXV4846J1m/cTE1fe42yZctmU7UscJOCMmcOonz58jlNE/Juw+n964lmoZwm5CNy+raq5LTuyhO4YuO+XzFPib45/x1lz55dF7B2v/8B+mAZYK6DmZOMDwBYBhgEGAALuwiNB1l8/E5UTKyo0WJ16KNPPqUt27bTpi1b6b39B+jipZ/o4uWfqEDBgppQowQoPouw1SslxBmIbtVxKVKTSlOmK/n57LnzxH1y/djJ02coMDBQ+16SJaODh4/aHZWDeQdzL2LADMBCEPj+RAAFCwqWUUHL0rw0UqhaDFxRMU/F84dhEWSOiaUFb73loCqp66icfa20lClTUkBAgEsAK1W6NO3cvYceRUaJe+SC/Q8/PuT0use//pYexTyjO6EALG/PdzBzkvABFCwDDAIMgOVtsIDpQ5azAnl+zW3TfWrcpKnTnYcMVdw81FWLB+7Evmz5Slr8zlJq1LixaLvAzUOzZMlCJUuWorbt2tGqNevo2vUbolZM3hfvjHz7nSUO6pV8nit3bvrxt6sUEvWE7oRGYM7BvIsYCANgIQiSyEQABQuQk5ggTwIYA86jCDNdvHxFqErOIMsd4989+PEh4n/cu+vXP67SD5cui+v/8dffIl0p05ZSXRP3EG6mTp06Oyhp8nm1GjXpnzv36X5ENA56NsB8BzMnCR9AwTLAIMAAWN4GBlj8U4kMOmGRUXT++x+oQsWKdnDjyZE8bH4p/GgfF6NHRglw4tQkP2fjlKQybSnhil/z08+/anZxl4DVu/9AFLhjrsVaEwbAQhAkwYkAChYgxxcgixWnbt17aBesJ0/uEroYsPYf+FDUeMkeXUpTt5eQ9VdLl6/Q3T3ItnL9Jop4igJ3b89zMHOS8gEULAMMAgyA5W1YgMUfsuRzhh1Wk3hX37vv7admzZtTRo3zD10pWErAUl5f/Z4MXJwq/Off/2zKmVb9VVCWrPTdlV9t9VfYQYg5F2uOGYCFIEg6EwEULECOLyhZUmViQOKvvzrzNa1eu47GjhtP/QcMpNFjxtL4CRNt7RQ8BSy1esX1WNwHS0u9kunB1u3aU7A5BrVXBpjnYOYk5QMoWAYYBBgAy9uQAHt+kKWsk+L+VAxB/Mg1VNFPntKPl69QNp2GoM4AS52S5GsywDlrLsq24739FB5rSQ/K/8xgzsG8ixgwA7AQBEljIoCCBcjx5fMP5SOnEM+e+5ayZs3qNmDFgVUcXPHOxat/X6fq1Ws47BxUfl2rzit0KyTM9jcGuPL+XAczJxkfQMEywCDAAFjehgPYi4Et5XPZ0uHctxcoa9ZsHgGWvM7d+8Giuej1/25R85YtNeFKWYO1a98Bu92DACzMt1hvzAAsBEHSmgigYAFyfBnyEgpYUgXjdOPln3+lBg0b6qYFZR+udh072dVeAbC8P8/BzEnKB1CwDDAIMACWtwEAZgzASmEFrIioGNFoVIJVuPkxhYabad/7B6hEyZK6ypX8Xp68eencxct2nduhXmGuxVpjBmAhCJLeRAAFC5Djy5DniYLFjUYjHz8R9VqsWHFx/Mn/t3fuwVUWZxj/A+ikdEIkBC+EOmIhmdZOi07Ty1QBq05rLRepHbmEahVbseggVXFqReulCkVnWtvBEBSk1UFtK6NWFAoIahGx0oJFigoSSAgh5IZZcn877x6+ky/nlgtoNnt+fzxzOGeAP573d3af8+5+u5tel+mFM6IBKlG4Cv4vfV321Eo2tjswriGT1h7QwXKgCKg7AeuzsvqVtfYetuAuOIQHPnWwVj3/gtTWG7sZfnFRsUyYOEkyg++D/psU4Up156/vk+qGluiZVywNMsYyxxgCFhCk70DQMWBtSBGwBsrqNf8gYDkQGlAPA9aWrTL01MQBSztTXysosMrOzk64/JcqXN009xaprG+MfqfCrwgPYMB8qh7QweJL51zAennDJhk0KCvhBJSRkSF/X/1yNGAlOuka4YGrAUuv03ntn5slJycn5dlV4fCU6nqdcOi6+dZ59jJn/T6F910RsHp/fEMmLT0gYDlQBNQesHRpY+ObWyV7yJDEe1T695e//O05u0eFgNX7wQF1L2Dp4aBr1q2PnuSeKDh1FqqCvxMsFeqPkYf/sNg+MahjCeGKMZU5xTjhAQHLgSKg9oB15FizvP3uLjnttNPjJqDgz48uKZbGljZ7JhATPCHHdQZiL2Ze+cyz0q9/5CiF7ioIX8H7gm98U15cu96edWW7VXSuGE+ZU8QVDwhYDhQBtS9l6BLHnoMVkn/8UfRwwArO97n9l3fYK0foYPV+eEDdC1jHmltlwcJFKfdUdRaqVMNyh8v8e+6XveWVUtPUFj1IVMcSlgUZU5lTjBMeELAcKAKKeBBMEDpZXPLdS+OemAomme9d+n05UlMXc40Ikz0euMlAmNOq2qMyZeq0lOdY6Q+JZOHr7JEj5ebb5snW7TultlnsDxLCFWMoc4hx0gMClgNFQO2/uiMb3dtkzi23xU1CQTdL73Hbtn2HfSJL97UEk1hvT6QID5KFK+VUz7PauWu3nDViRJc2uEf2HA6Qs0acLT+aMk0efXy57NxTIrVNbfYAURusWBJk/GQOEVc9IGA5UATU7oFOGh+3iix/amXKR9IX/HaRPYQx9r42hAcudq4i+69apKh4acpApXuqCq++RmbPmSsPPfJHu79qx/t77dELR1vFvuqPkOCMK/3OsCTIGMocYpz0gIDlQBFQzEZ30yTb3tstnz/zzLhf+kFH6ytfHS37DpTZJRe6WL0fJlDqgKXv9aGMseMuTNqZHZKTI2/+e4c0ikhdi9iN69qtCu4T1B8fBCvGS+YL02c8IGA5UATUHrCCJ6F0CeTK6YUJ96oEE9LCRQ/ZLlbwNCGdLIKOK0EvzOKhw0fs04PFjz2e8iyry8ZPlIqjx2yQKquqiwaq2BPZ6VgxZjJnmD7hAQHLgSKgdg+CX+r6C/7Pz/w15Z1rw4blylv/ekfqTEP02hxCVu+Hi3RXh3BVWWX3Cm7/73syKi8v5d6rpSuetF2rYNN6OEgRqhgnmSdMn/OAgOVAEVBHD3Qy0V/y+ytr5IKx4xJ2sYL3F118iRw4eMhuICZk9X64SHeFw5UuXevTrvrnyT+8IiXHo887Tz4sq7BPBXLyOmMic4LxwgMClgNFQB3DVbSL1Syy7MnEm93DnYDphTPspBaErGCCo5vV+4EjnRR+0EI51HClewR/PvvGpJ2r4LPfL15iu7bh7hXjAmMjDJg+7QEBy4EioI4exC6P/GDi5Z0ezKghq6S0LHpHoXYPCFq9Hzp8VzjEB8cx6J5AvXNQ318/64akzAY8j7voYik5XG27tlzQzHjIfGC88YCA5UARUHzA0teD1UelurFVNmx+S4YOPbXTLsAFY8bIa29slvqGpmg3K3yMQ6x6e3JGfT9Qhc+5Uta0Y6UPXmx9Z5tcNn58p93XzEGD5KV1r0ZPYw/zj/AABkyf9oCA5UARUHzAil0qfKSoOG5ySjRhZWdny6/m3yXv7/nITnR6ua5OhsEEqN0FfaoL4cGJMGA5Ot4pVb6UM72+ac++/faMttPPOCP1YaLHP7/3wYVJN7YjPIAB06c9IGA5UAQU70Hs01N6FtANN82JTFpJlgrDS4h5efly67zbZd2rG+VgRaV9kksnwKZWsRdFIzw4EQaUI+VJlwI1aG18/Q2586675ZxzvpyQx0ScXnXtdXFLgoQrxkPmA+ONBwQsB4qAOlkqrPnY7k/R1yunFUY7A8k6WeHPBw78nIw+91z5yTXXyn2/eUCKliyVZU/8SZavQHjQMwaUn6Lix+SBBxfIzOt+KgUFX5fMzMykDCY882rCJCmpqLJPDSrXhCvGQeYB450HBCwHioCSB6xwyNLJaH9ltUz/8dWddgl0gku1KR7hwclmQHlLFqzCn0+4fLJ8UFpuu7K6zzCWdYQHMGC88ICA5UARUDdCVn2jfX/j3F90GrIiinQT9O8ECjoMCA96ykBHnpIHq1g+Z14/y57vVmmaOmxqJ1wxDjIPGO88IGA5UATUvZClr9UNLVK07AkZlpvbxaCF8ODTZSDMo94zuODh39kubOyyIOGKMZA5wHjpAQHLgSKg7ocsva9Qn77a8p93ZWrhDOnXr1+XlmoQHnySDMQuTev78ZMmy6Ytb9uDRIMLzQlXjHuM+8Z7DwhYDhQBdc2D2LvZdIlFO1naEXj6ueftZbkZGRkdJ7yYZRyEByebgWCpMMzdgAGfkTEXfkdWrHzW8lrd0Bo9ioFwxZjHmG/SwgMClgNFQN3zILykYrtZtfW2m6XvX1y7XmbPmSv5X/xSXNhCePBJMqChamRensz82SxZ9dIr0UvLy+siXSvCFWMdY71JKw8IWA4UAZ2cbpa+1jaL1DS2ye79ZbJq9RqZf+/9Mm3GVXL+mLEyKj9fcocPl8HZ2ZKVlSVZWacgPOgmA1lyyuDB9iDRL4wcJd/69vlyxZSpcsfd98jTq16QXfsOSFVDSzTw07VifGN8N2nrAQHLgSKgnnsQPv06CFraLaisb5TapjapbxN73Y5+/lF5pXxYekh2l5TJ/0pKER70iAHl54MD5bK3/LCUVtVJ1bFmy5mGe+VO+Yu9tJmN7IxzjPMm7TwgYDlQBHTiHsROZroJXs8YCgKXfq57tXQC1Efk9Qyi4BXhQVcYCHOjHClPkQuaI4EqYI2lQMY0xnQYIGABgXcDQezkllAavhAenAADqfgKc4jwAAZM2npAB8uBIiA8gAEYgAEYgAHjlQcELAeKgPAABmAABmAABoxXHhCwHCgCwgMYgAEYgAEYMF55QMByoAgID2AABmAABmDAeOUBAcuBIiA8gAEYgAEYgAHjlQcELAeKgPAABmAABmAABoxXHhCwHCgCwgMYgAEYgAEYMF55QMByoAgID2AABmAABmDAeOUBAcuBIiA8gAEYgAEYgAHjlQcELAeKgPAABmAABmAABoxXHhCwHCgCwgMYgAEYgAEYMF55QMByoAgID2AABmAABmDAeOUBAcuBIiA8gAEYgAEYgAHjlQcELAeKgPAABmAABmAABoxXHhCwHCgCwgMYgAEYgAEYMF55QMByoAgID2AABmAABmDAeOUBAcuBIiA8gAEYgAEYgAHjlQcELAeKgPAABmAABmAABoxXHhCwHCgCwgMYgAEYgAEYMF55QMByoAgID2AABmAABmDAeOUBAcuBIiA8gAEYgAEYgAHjlQcELAeKgPAABmAABmAABoxXHhCwHCgCwgMYgAEYgAEYMF55QMByoAgID2AABmAABmDAeOUBAcuBIiA8gAEYgAEYgAHjlQcELAeKgPAABmAABmAABoxXHhCwHCgCwgMYgAEYgAEYMF55QMByoAgID2AABmAABmDAeOUBAcuBIiA8gAEYgAEYgAHjlQcELAeKgPAABmAABmAABoxXHhCwHCgCwgMYgAEYgAEYMF558H/7ODHgSQY5mAAAAABJRU5ErkJggg==', '[]', '["chroni"]', '["condition"]', '["warning"]', 1, NULL, NULL, NULL);
INSERT INTO patients (id, clinic_id, pet_name, species, breed, age, gender, weight, owner_name, owner_phone, owner_email, assigned_staff_id, status, created_at, updated_at, dob, weight_unit, color, microchip_id, neutered, owner_address, owner_address_structured, emergency_contact, registration_date, clinic, photo_url, medical_alerts, allergies, chronic_conditions, behavioral_warnings, vaccinated, deworming_last_date, deworming_notes, insurance) VALUES ('8f1e71b2-97b2-42ae-b134-29c87a623934', 'clinic-demo', 'my full name', 'dog', 'a', 'a', 'female', 'a', 'my full namea', '(123) 456-7890', 'me@mydomain.com', '5a8509aa-c8d9-488c-9dad-f6bc96448c0e', 'active', '2026-02-05 19:18:47.877956', '2026-02-05 19:19:16.03', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO patients (id, clinic_id, pet_name, species, breed, age, gender, weight, owner_name, owner_phone, owner_email, assigned_staff_id, status, created_at, updated_at, dob, weight_unit, color, microchip_id, neutered, owner_address, owner_address_structured, emergency_contact, registration_date, clinic, photo_url, medical_alerts, allergies, chronic_conditions, behavioral_warnings, vaccinated, deworming_last_date, deworming_notes, insurance) VALUES ('227bd49a-d917-45ed-9229-e58f14ea0f37', 'clinic-demo', 'qwerty', 'cat', 'a', 'a', 'female', NULL, 'a', 'a', 'a', 'staff-001', 'active', '2026-02-05 21:10:49.719196', '2026-02-05 21:10:49.719196', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO patients (id, clinic_id, pet_name, species, breed, age, gender, weight, owner_name, owner_phone, owner_email, assigned_staff_id, status, created_at, updated_at, dob, weight_unit, color, microchip_id, neutered, owner_address, owner_address_structured, emergency_contact, registration_date, clinic, photo_url, medical_alerts, allergies, chronic_conditions, behavioral_warnings, vaccinated, deworming_last_date, deworming_notes, insurance) VALUES ('402bdb9e-860a-4bfd-ba4a-de88dcc00e63', 'clinic-demo', 'Test Pet', 'Dog', 'Labrador', '3 years', 'Male', '30 kg', 'Test Owner', '555-0000', 'owner@email.com', 'staff-001', 'active', '2026-02-06 23:22:49.61643', '2026-02-06 23:22:49.61643', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO patients (id, clinic_id, pet_name, species, breed, age, gender, weight, owner_name, owner_phone, owner_email, assigned_staff_id, status, created_at, updated_at, dob, weight_unit, color, microchip_id, neutered, owner_address, owner_address_structured, emergency_contact, registration_date, clinic, photo_url, medical_alerts, allergies, chronic_conditions, behavioral_warnings, vaccinated, deworming_last_date, deworming_notes, insurance) VALUES ('37b661ab-589b-4051-afca-41cd0a4db1ab', 'clinic-demo', 'oey', 'dog', 'fefefe', '3', 'male', NULL, '43434343tefsadf', '343434343', 'fdsafasdfasdfasdfsad', 'a3e677a4-9d4e-41df-8fbe-c2977ac9afa9', 'active', '2026-02-08 17:42:15.885464', '2026-02-08 17:42:15.885464', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '["asdfasd"]', NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO patients (id, clinic_id, pet_name, species, breed, age, gender, weight, owner_name, owner_phone, owner_email, assigned_staff_id, status, created_at, updated_at, dob, weight_unit, color, microchip_id, neutered, owner_address, owner_address_structured, emergency_contact, registration_date, clinic, photo_url, medical_alerts, allergies, chronic_conditions, behavioral_warnings, vaccinated, deworming_last_date, deworming_notes, insurance) VALUES ('6a36e6ef-a661-4b4f-abe8-d07e60175854', 'clinic-demo', 'Test Pet', 'Dog', 'Labrador', '3 years', 'Male', '30 kg', 'Test Owner', '555-0000', 'owner@email.com', 'staff-001', 'active', '2026-02-09 15:25:58.245061', '2026-02-09 15:25:58.245061', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO patients (id, clinic_id, pet_name, species, breed, age, gender, weight, owner_name, owner_phone, owner_email, assigned_staff_id, status, created_at, updated_at, dob, weight_unit, color, microchip_id, neutered, owner_address, owner_address_structured, emergency_contact, registration_date, clinic, photo_url, medical_alerts, allergies, chronic_conditions, behavioral_warnings, vaccinated, deworming_last_date, deworming_notes, insurance) VALUES ('b07f9ee9-bbfc-4291-a031-0883ba3cc37a', 'clinic-demo', 'Test Pet', 'Dog', 'Labrador', '3 years', 'Male', '30 kg', 'Test Owner', '555-0000', 'owner@email.com', 'staff-001', 'active', '2026-02-08 20:14:32.699744', '2026-02-08 20:14:32.699744', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO patients (id, clinic_id, pet_name, species, breed, age, gender, weight, owner_name, owner_phone, owner_email, assigned_staff_id, status, created_at, updated_at, dob, weight_unit, color, microchip_id, neutered, owner_address, owner_address_structured, emergency_contact, registration_date, clinic, photo_url, medical_alerts, allergies, chronic_conditions, behavioral_warnings, vaccinated, deworming_last_date, deworming_notes, insurance) VALUES ('pet-001', 'clinic-demo', 'Test Pet', 'Dog', 'Labrador', '3 years', 'Male', '30 kg', 'Test Owner', '555-0000', 'owner@email.com', 'staff-001', 'active', '2026-02-03 20:56:05.228174', '2026-02-09 15:25:59.034', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO patients (id, clinic_id, pet_name, species, breed, age, gender, weight, owner_name, owner_phone, owner_email, assigned_staff_id, status, created_at, updated_at, dob, weight_unit, color, microchip_id, neutered, owner_address, owner_address_structured, emergency_contact, registration_date, clinic, photo_url, medical_alerts, allergies, chronic_conditions, behavioral_warnings, vaccinated, deworming_last_date, deworming_notes, insurance) VALUES ('pet-002', 'clinic-demo', 'Luna', 'Cat', 'Persian', '3 years', 'Female', 'sad', 'Sarah Johnson', '555-1002', 'sarah.j@email.com', 'staff-002', 'active', '2026-02-03 20:56:05.228174', '2026-02-05 12:44:46.381', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO patients (id, clinic_id, pet_name, species, breed, age, gender, weight, owner_name, owner_phone, owner_email, assigned_staff_id, status, created_at, updated_at, dob, weight_unit, color, microchip_id, neutered, owner_address, owner_address_structured, emergency_contact, registration_date, clinic, photo_url, medical_alerts, allergies, chronic_conditions, behavioral_warnings, vaccinated, deworming_last_date, deworming_notes, insurance) VALUES ('pet-003', 'clinic-demo', 'Charlie', 'Dog', 'Labrador', '7 years', 'Male', 'D', 'Michael Brown', '555-1003', 'michael.b@email.com', 'staff-001', 'active', '2026-02-03 20:56:05.228174', '2026-02-05 13:14:05.744', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO appointments (id, clinic_id, patient_id, scheduled_at, status, created_at, type, notes, assigned_staff) VALUES ('appt-001', 'clinic-demo', 'pet-001', '2026-02-01 09:00:00', 'completed', '2026-02-03 20:56:05.269365', NULL, NULL, NULL);
INSERT INTO appointments (id, clinic_id, patient_id, scheduled_at, status, created_at, type, notes, assigned_staff) VALUES ('appt-002', 'clinic-demo', 'pet-002', '2026-02-01 10:30:00', 'completed', '2026-02-03 20:56:05.269365', NULL, NULL, NULL);
INSERT INTO appointments (id, clinic_id, patient_id, scheduled_at, status, created_at, type, notes, assigned_staff) VALUES ('appt-003', 'clinic-demo', 'pet-003', '2026-02-02 11:00:00', 'completed', '2026-02-03 20:56:05.269365', NULL, NULL, NULL);
INSERT INTO appointments (id, clinic_id, patient_id, scheduled_at, status, created_at, type, notes, assigned_staff) VALUES ('appt-004', 'clinic-demo', 'pet-004', '2026-02-02 14:00:00', 'completed', '2026-02-03 20:56:05.269365', NULL, NULL, NULL);
INSERT INTO appointments (id, clinic_id, patient_id, scheduled_at, status, created_at, type, notes, assigned_staff) VALUES ('appt-006', 'clinic-demo', 'pet-006', '2026-02-03 15:00:00', 'completed', '2026-02-03 20:56:05.269365', NULL, NULL, NULL);
INSERT INTO appointments (id, clinic_id, patient_id, scheduled_at, status, created_at, type, notes, assigned_staff) VALUES ('appt-007', 'clinic-demo', 'pet-007', '2026-02-04 10:00:00', 'confirmed', '2026-02-03 20:56:05.269365', NULL, NULL, NULL);
INSERT INTO appointments (id, clinic_id, patient_id, scheduled_at, status, created_at, type, notes, assigned_staff) VALUES ('appt-008', 'clinic-demo', 'pet-008', '2026-02-04 11:30:00', 'confirmed', '2026-02-03 20:56:05.269365', NULL, NULL, NULL);
INSERT INTO appointments (id, clinic_id, patient_id, scheduled_at, status, created_at, type, notes, assigned_staff) VALUES ('appt-009', 'clinic-demo', 'pet-009', '2026-02-05 09:00:00', 'confirmed', '2026-02-03 20:56:05.269365', NULL, NULL, NULL);
INSERT INTO appointments (id, clinic_id, patient_id, scheduled_at, status, created_at, type, notes, assigned_staff) VALUES ('appt-011', 'clinic-demo', 'pet-011', '2026-02-06 10:30:00', 'confirmed', '2026-02-03 20:56:05.269365', NULL, NULL, NULL);
INSERT INTO appointments (id, clinic_id, patient_id, scheduled_at, status, created_at, type, notes, assigned_staff) VALUES ('appt-012', 'clinic-demo', 'pet-012', '2026-02-06 15:00:00', 'confirmed', '2026-02-03 20:56:05.269365', NULL, NULL, NULL);
INSERT INTO appointments (id, clinic_id, patient_id, scheduled_at, status, created_at, type, notes, assigned_staff) VALUES ('appt-013', 'clinic-demo', 'pet-001', '2026-02-07 09:00:00', 'pending', '2026-02-03 20:56:05.269365', NULL, NULL, NULL);
INSERT INTO appointments (id, clinic_id, patient_id, scheduled_at, status, created_at, type, notes, assigned_staff) VALUES ('appt-014', 'clinic-demo', 'pet-003', '2026-02-08 11:00:00', 'pending', '2026-02-03 20:56:05.269365', NULL, NULL, NULL);
INSERT INTO appointments (id, clinic_id, patient_id, scheduled_at, status, created_at, type, notes, assigned_staff) VALUES ('appt-016', 'clinic-demo', 'pet-007', '2026-02-12 14:00:00', 'pending', '2026-02-03 20:56:05.269365', NULL, NULL, NULL);
INSERT INTO appointments (id, clinic_id, patient_id, scheduled_at, status, created_at, type, notes, assigned_staff) VALUES ('appt-017', 'clinic-demo', 'pet-002', '2026-02-15 09:30:00', 'pending', '2026-02-03 20:56:05.269365', NULL, NULL, NULL);
INSERT INTO appointments (id, clinic_id, patient_id, scheduled_at, status, created_at, type, notes, assigned_staff) VALUES ('appt-018', 'clinic-demo', 'pet-006', '2026-02-18 10:00:00', 'pending', '2026-02-03 20:56:05.269365', NULL, NULL, NULL);
INSERT INTO appointments (id, clinic_id, patient_id, scheduled_at, status, created_at, type, notes, assigned_staff) VALUES ('appt-019', 'clinic-demo', 'pet-008', '2026-02-20 11:00:00', 'pending', '2026-02-03 20:56:05.269365', NULL, NULL, NULL);
INSERT INTO appointments (id, clinic_id, patient_id, scheduled_at, status, created_at, type, notes, assigned_staff) VALUES ('4772ed82-a62f-484c-895b-53004dc47620', 'clinic-demo', 'b9dccebe-afa8-40b6-b9c8-8f516eb1bbe6', '2026-02-04 15:33:00', 'cancelled', '2026-02-04 15:33:47.426307', NULL, NULL, NULL);
INSERT INTO appointments (id, clinic_id, patient_id, scheduled_at, status, created_at, type, notes, assigned_staff) VALUES ('bf74e7cf-c03b-4c23-a7f2-a5474f2fc16c', 'clinic-demo', 'pet-006', '2026-02-06 16:30:00', 'scheduled', '2026-02-05 01:13:15.412132', NULL, NULL, NULL);
INSERT INTO appointments (id, clinic_id, patient_id, scheduled_at, status, created_at, type, notes, assigned_staff) VALUES ('appt-020', 'clinic-demo', 'pet-009', '2026-02-25 15:00:00', 'scheduled', '2026-02-03 20:56:05.269365', 'checkup', '', 'Dr. Sarah Johnson');
INSERT INTO appointments (id, clinic_id, patient_id, scheduled_at, status, created_at, type, notes, assigned_staff) VALUES ('16f5717a-512a-4b6e-9f96-33ca55886469', 'clinic-demo', 'b9dccebe-afa8-40b6-b9c8-8f516eb1bbe6', '2026-02-05 16:30:00', 'scheduled', '2026-02-05 01:03:33.836615', 'vaccination', 'qhere are the notes', 'Dr. Smith');
INSERT INTO appointments (id, clinic_id, patient_id, scheduled_at, status, created_at, type, notes, assigned_staff) VALUES ('d0ec5a06-f7a8-456c-9a54-1607c109b38b', 'clinic-demo', 'b9dccebe-afa8-40b6-b9c8-8f516eb1bbe6', '2026-02-04 15:28:00', 'in_progress', '2026-02-04 15:29:06.196047', 'vaccination', '', 'Dr. Smith');
INSERT INTO appointments (id, clinic_id, patient_id, scheduled_at, status, created_at, type, notes, assigned_staff) VALUES ('262173f0-7a1f-4a71-a8d1-147b21b01986', 'clinic-demo', 'b9dccebe-afa8-40b6-b9c8-8f516eb1bbe6', '2026-02-04 15:29:00', 'in_progress', '2026-02-04 15:29:22.25677', 'vaccination', '', 'Dr. Smith');
INSERT INTO appointments (id, clinic_id, patient_id, scheduled_at, status, created_at, type, notes, assigned_staff) VALUES ('e9620899-77e3-4191-b0d2-5d0031cb3446', 'clinic-demo', 'b9dccebe-afa8-40b6-b9c8-8f516eb1bbe6', '2026-02-04 15:31:00', 'completed', '2026-02-04 15:31:10.892684', 'vaccination', '', 'Dr. Smith');
INSERT INTO appointments (id, clinic_id, patient_id, scheduled_at, status, created_at, type, notes, assigned_staff) VALUES ('cef7cdea-024e-40db-8f94-c0410104d206', 'clinic-demo', 'b9dccebe-afa8-40b6-b9c8-8f516eb1bbe6', '2026-02-04 15:34:00', 'cancelled', '2026-02-04 15:34:20.638507', 'vaccination', '', 'Dr. Smith');
INSERT INTO appointments (id, clinic_id, patient_id, scheduled_at, status, created_at, type, notes, assigned_staff) VALUES ('appt-010', 'clinic-demo', 'pet-010', '2026-02-05 14:00:00', 'confirmed', '2026-02-03 20:56:05.269365', 'procedure', '', 'Dr. Sarah Johnson');
INSERT INTO appointments (id, clinic_id, patient_id, scheduled_at, status, created_at, type, notes, assigned_staff) VALUES ('467fbaa9-6564-4101-908f-bb50929b37b9', 'clinic-demo', 'b9dccebe-afa8-40b6-b9c8-8f516eb1bbe6', '2026-02-05 07:24:00', 'in_progress', '2026-02-05 07:24:57.181982', 'procedure', 'hdd', 'Dr. Sarah Johnson');
INSERT INTO appointments (id, clinic_id, patient_id, scheduled_at, status, created_at, type, notes, assigned_staff) VALUES ('4a35e353-5a3a-4568-bfea-f680bda15b56', 'clinic-demo', 'b9dccebe-afa8-40b6-b9c8-8f516eb1bbe6', '2026-02-05 07:24:00', 'in_progress', '2026-02-05 07:24:57.419041', 'procedure', 'hdd', 'Dr. Sarah Johnson');
INSERT INTO appointments (id, clinic_id, patient_id, scheduled_at, status, created_at, type, notes, assigned_staff) VALUES ('69d804d5-bcf1-419b-aafa-c85cbba192b2', 'clinic-demo', 'b9dccebe-afa8-40b6-b9c8-8f516eb1bbe6', '2026-02-05 09:08:00', 'in_progress', '2026-02-05 09:08:36.54916', 'procedure', 'asdasd', 'Dr. Sarah Johnson');
INSERT INTO appointments (id, clinic_id, patient_id, scheduled_at, status, created_at, type, notes, assigned_staff) VALUES ('acd4cac7-7074-4528-b221-52e46df1224c', 'clinic-demo', 'pet-003', '2026-02-05 13:14:00', 'scheduled', '2026-02-05 13:14:19.261486', 'checkup', '', 'Dr. Sarah Johnson');
INSERT INTO appointments (id, clinic_id, patient_id, scheduled_at, status, created_at, type, notes, assigned_staff) VALUES ('43c2090f-773a-439a-8136-675d50ebbda0', 'clinic-demo', 'pet-003', '2026-02-05 13:14:00', 'in_progress', '2026-02-05 13:14:41.345979', 'vaccination', '', 'Dr. Sarah Johnson');
INSERT INTO appointments (id, clinic_id, patient_id, scheduled_at, status, created_at, type, notes, assigned_staff) VALUES ('10646b72-833a-48e2-8443-7cdd7fceac78', 'clinic-demo', 'pet-004', '2026-02-05 14:16:00', 'in_progress', '2026-02-05 14:17:00.630351', 'procedure', 'asdasd', 'Dr. Sarah Johnson');
INSERT INTO appointments (id, clinic_id, patient_id, scheduled_at, status, created_at, type, notes, assigned_staff) VALUES ('a503da78-9bc9-480d-b1fb-f0582a94ca05', 'clinic-demo', '8f1e71b2-97b2-42ae-b134-29c87a623934', '2026-02-05 14:20:00', 'in_progress', '2026-02-05 19:20:41.380039', 'procedure', '', 'Dr. Sarah Johnson');
INSERT INTO appointments (id, clinic_id, patient_id, scheduled_at, status, created_at, type, notes, assigned_staff) VALUES ('3451bf76-2c72-4709-a252-6aa54335d621', 'clinic-demo', 'b0423115-61ae-4ec6-870c-090a8ff3ae39', '2026-02-05 10:30:00', 'scheduled', '2026-02-05 21:10:04.552474', 'procedure', 'qqqqqq', 'Dr. Sarah Johnson');
INSERT INTO appointments (id, clinic_id, patient_id, scheduled_at, status, created_at, type, notes, assigned_staff) VALUES ('5c4b0538-b883-44bc-9016-e747f5da81c8', 'clinic-demo', 'pet-005', '2026-02-08 09:31:00', 'in_progress', '2026-02-08 14:31:59.476401', 'procedure', 'aja o ', 'Dr. Michael Chen');
INSERT INTO appointments (id, clinic_id, patient_id, scheduled_at, status, created_at, type, notes, assigned_staff) VALUES ('4c344f00-f38c-443d-8bd5-34d0bd19e08d', 'clinic-demo', 'b0423115-61ae-4ec6-870c-090a8ff3ae39', '2026-02-08 05:00:00', 'scheduled', '2026-02-08 15:48:35.616981', 'procedure', 'assdasd', 'Jennifer Lee');
INSERT INTO appointments (id, clinic_id, patient_id, scheduled_at, status, created_at, type, notes, assigned_staff) VALUES ('c142b5b9-6af5-4e0d-9990-f7c13432be3f', 'clinic-demo', 'b0423115-61ae-4ec6-870c-090a8ff3ae39', '2026-02-08 05:00:00', 'scheduled', '2026-02-08 17:12:52.536058', 'procedure', '', 'Dr. Sarah Johnson');
INSERT INTO prescriptions (id, clinic_id, patient_id, medicine_name, dosage, frequency, duration, created_at, staff_id, diagnosis, notes, prescription_date, status, medications) VALUES ('presc-001', 'clinic-demo', 'pet-002', 'Albuterol Inhaler', '2 puffs', 'Twice daily', '30 days', '2026-02-03 21:01:12.598784', 'staff-001', NULL, NULL, '2026-02-03', NULL, NULL);
INSERT INTO prescriptions (id, clinic_id, patient_id, medicine_name, dosage, frequency, duration, created_at, staff_id, diagnosis, notes, prescription_date, status, medications) VALUES ('presc-002', 'clinic-demo', 'pet-003', 'Carprofen 75mg', '1 tablet', 'Twice daily', '60 days', '2026-02-03 21:01:12.598784', 'staff-001', NULL, NULL, '2026-02-03', NULL, NULL);
INSERT INTO prescriptions (id, clinic_id, patient_id, medicine_name, dosage, frequency, duration, created_at, staff_id, diagnosis, notes, prescription_date, status, medications) VALUES ('presc-004', 'clinic-demo', 'pet-006', 'Enalapril 5mg', '1 tablet', 'Once daily', '90 days', '2026-02-03 21:01:12.598784', 'staff-001', NULL, NULL, '2026-02-03', NULL, NULL);
INSERT INTO prescriptions (id, clinic_id, patient_id, medicine_name, dosage, frequency, duration, created_at, staff_id, diagnosis, notes, prescription_date, status, medications) VALUES ('presc-005', 'clinic-demo', 'pet-008', 'Insulin (Glargine)', '3 units', 'Twice daily', '30 days', '2026-02-03 21:01:12.598784', 'staff-001', NULL, NULL, '2026-02-03', NULL, NULL);
INSERT INTO prescriptions (id, clinic_id, patient_id, medicine_name, dosage, frequency, duration, created_at, staff_id, diagnosis, notes, prescription_date, status, medications) VALUES ('presc-006', 'clinic-demo', 'pet-009', 'Gabapentin 100mg', '1 capsule', 'Three times daily', '60 days', '2026-02-03 21:01:12.598784', 'staff-001', NULL, NULL, '2026-02-03', NULL, NULL);
INSERT INTO prescriptions (id, clinic_id, patient_id, medicine_name, dosage, frequency, duration, created_at, staff_id, diagnosis, notes, prescription_date, status, medications) VALUES ('presc-007', 'clinic-demo', 'pet-001', 'Heartgard Plus', '1 chewable', 'Monthly', '180 days', '2026-02-03 21:01:12.598784', 'staff-001', NULL, NULL, '2026-02-03', NULL, NULL);
INSERT INTO prescriptions (id, clinic_id, patient_id, medicine_name, dosage, frequency, duration, created_at, staff_id, diagnosis, notes, prescription_date, status, medications) VALUES ('presc-008', 'clinic-demo', 'pet-003', 'Rimadyl 75mg', '1 tablet', 'Once daily', '30 days', '2026-02-03 21:01:12.598784', 'staff-001', NULL, NULL, '2026-02-03', NULL, NULL);
INSERT INTO prescriptions (id, clinic_id, patient_id, medicine_name, dosage, frequency, duration, created_at, staff_id, diagnosis, notes, prescription_date, status, medications) VALUES ('presc-009', 'clinic-demo', 'pet-006', 'Azodyl', '2 capsules', 'Once daily', '90 days', '2026-02-03 21:01:12.598784', 'staff-001', NULL, NULL, '2026-02-03', NULL, NULL);
INSERT INTO prescriptions (id, clinic_id, patient_id, medicine_name, dosage, frequency, duration, created_at, staff_id, diagnosis, notes, prescription_date, status, medications) VALUES ('presc-010', 'clinic-demo', 'pet-007', 'Apoquel 16mg', '1 tablet', 'Twice daily', '30 days', '2026-02-03 21:01:12.598784', 'staff-001', NULL, NULL, '2026-02-03', NULL, NULL);
INSERT INTO prescriptions (id, clinic_id, patient_id, medicine_name, dosage, frequency, duration, created_at, staff_id, diagnosis, notes, prescription_date, status, medications) VALUES ('presc-011', 'clinic-demo', 'pet-011', 'Pimobendan 5mg', '1 tablet', 'Twice daily', '60 days', '2026-02-03 21:01:12.598784', 'staff-001', NULL, NULL, '2026-02-03', NULL, NULL);
INSERT INTO prescriptions (id, clinic_id, patient_id, medicine_name, dosage, frequency, duration, created_at, staff_id, diagnosis, notes, prescription_date, status, medications) VALUES ('presc-012', 'clinic-demo', 'pet-002', 'Prednisolone 5mg', '1/2 tablet', 'Once daily', '30 days', '2026-02-03 21:01:12.598784', 'staff-001', NULL, NULL, '2026-02-03', NULL, NULL);
INSERT INTO prescriptions (id, clinic_id, patient_id, medicine_name, dosage, frequency, duration, created_at, staff_id, diagnosis, notes, prescription_date, status, medications) VALUES ('presc-014', 'clinic-demo', 'pet-008', 'Metformin 500mg', '1 tablet', 'Twice daily', '60 days', '2026-02-03 21:01:12.598784', 'staff-001', NULL, NULL, '2026-02-03', NULL, NULL);
INSERT INTO prescriptions (id, clinic_id, patient_id, medicine_name, dosage, frequency, duration, created_at, staff_id, diagnosis, notes, prescription_date, status, medications) VALUES ('presc-015', 'clinic-demo', 'pet-009', 'Tramadol 50mg', '1 tablet', 'As needed', '30 days', '2026-02-03 21:01:12.598784', 'staff-001', NULL, NULL, '2026-02-03', NULL, NULL);
INSERT INTO prescriptions (id, clinic_id, patient_id, medicine_name, dosage, frequency, duration, created_at, staff_id, diagnosis, notes, prescription_date, status, medications) VALUES ('presc-016', 'clinic-demo', 'pet-012', 'Amoxicillin 50mg', '1/2 tablet', 'Twice daily', '7 days', '2026-02-03 21:01:12.598784', 'staff-001', NULL, NULL, '2026-02-03', NULL, NULL);
INSERT INTO prescriptions (id, clinic_id, patient_id, medicine_name, dosage, frequency, duration, created_at, staff_id, diagnosis, notes, prescription_date, status, medications) VALUES ('presc-017', 'clinic-demo', 'pet-001', 'Simparica Trio', '1 chewable', 'Monthly', '180 days', '2026-02-03 21:01:12.598784', 'staff-001', NULL, NULL, '2026-02-03', NULL, NULL);
INSERT INTO prescriptions (id, clinic_id, patient_id, medicine_name, dosage, frequency, duration, created_at, staff_id, diagnosis, notes, prescription_date, status, medications) VALUES ('presc-018', 'clinic-demo', 'pet-007', 'Cerenia 60mg', '1 tablet', 'Once daily', '5 days', '2026-02-03 21:01:12.598784', 'staff-001', NULL, NULL, '2026-02-03', NULL, NULL);
INSERT INTO prescriptions (id, clinic_id, patient_id, medicine_name, dosage, frequency, duration, created_at, staff_id, diagnosis, notes, prescription_date, status, medications) VALUES ('e573d13e-0f46-47e6-b45b-e3942fe2a807', 'clinic-demo', 'pet-002', 'Prescription', NULL, NULL, NULL, '2026-02-05 11:12:00.940149', 'Dr. Smith', NULL, 'aa', '2026-02-05', NULL, NULL);
INSERT INTO prescriptions (id, clinic_id, patient_id, medicine_name, dosage, frequency, duration, created_at, staff_id, diagnosis, notes, prescription_date, status, medications) VALUES ('ae7cf4e7-9fc2-49ed-8e48-67c994c3e139', 'clinic-demo', 'pet-003', 'Prescription', NULL, NULL, NULL, '2026-02-05 13:13:14.194967', 'ASD', NULL, 'ASD', '2026-02-05', NULL, NULL);
INSERT INTO prescriptions (id, clinic_id, patient_id, medicine_name, dosage, frequency, duration, created_at, staff_id, diagnosis, notes, prescription_date, status, medications) VALUES ('8126e2fe-a504-4e94-98d5-e16651dd685c', 'clinic-demo', 'pet-004', 'Test Item', 'asd', 'dads', '23 days', '2026-02-05 14:16:10.278007', 'Clinic 001', 'diag-004', 'asd', '2026-02-05', NULL, NULL);
INSERT INTO prescriptions (id, clinic_id, patient_id, medicine_name, dosage, frequency, duration, created_at, staff_id, diagnosis, notes, prescription_date, status, medications) VALUES ('63067545-46e3-4b8b-96e1-e7d4fb415a14', 'clinic-demo', 'pet-004', 'Test Item', 'sd', 'sd', '32 days', '2026-02-05 16:32:33.48818', 'Dr. Smith', NULL, 'sd', '2026-02-05', NULL, NULL);
INSERT INTO prescriptions (id, clinic_id, patient_id, medicine_name, dosage, frequency, duration, created_at, staff_id, diagnosis, notes, prescription_date, status, medications) VALUES ('7e26c67d-cb65-495c-a221-c9fcb5f70e23', 'clinic-demo', '8f1e71b2-97b2-42ae-b134-29c87a623934', 'sa', 'a', NULL, NULL, '2026-02-05 19:19:41.512372', 'Clinic 001', NULL, 'a', '2026-02-05', NULL, NULL);
INSERT INTO prescriptions (id, clinic_id, patient_id, medicine_name, dosage, frequency, duration, created_at, staff_id, diagnosis, notes, prescription_date, status, medications) VALUES ('b52147a1-94e7-4b3b-9d10-df775e28fe8a', 'clinic-demo', '8f1e71b2-97b2-42ae-b134-29c87a623934', 'sa', 'a', NULL, NULL, '2026-02-05 19:19:46.101412', 'Clinic 001', NULL, 'a', '2026-02-05', NULL, NULL);
INSERT INTO prescriptions (id, clinic_id, patient_id, medicine_name, dosage, frequency, duration, created_at, staff_id, diagnosis, notes, prescription_date, status, medications) VALUES ('ffd2d4c4-f5b3-4cf3-b3f8-6617152225b2', 'clinic-demo', 'pet-005', 'dasdfa', 'asdfas', 'asdf', '2 days', '2026-02-08 14:30:53.277012', 'Clinic 001', 'ced0a400-ce9d-46a7-91f2-a30c99d6620d', 'asd ada d', '2026-02-08', 'active', '[{"id": "m_mldubmw0gu5bo8", "form": "tablet", "name": "dasdfa", "route": "sdasd", "dosage": "asdfas", "strength": "asd", "frequency": "asdf", "durationDays": 2, "instructions": "sadasd"}, {"id": "m_mldubt48xl9dxb", "form": "tablet", "name": "Test Item", "route": "dfasd", "dosage": "asdfasd", "strength": "dadvd", "frequency": "asda", "inventoryId": "72a59537-3b97-4da2-b8a9-0c64eeda6dab", "durationDays": 32, "instructions": "asd"}]');
INSERT INTO prescriptions (id, clinic_id, patient_id, medicine_name, dosage, frequency, duration, created_at, staff_id, diagnosis, notes, prescription_date, status, medications) VALUES ('327f261c-c0d3-4491-8715-05417e0c8db9', 'clinic-demo', 'pet-006', 'Test Item check reminder', 'xzvzx', 'xcvzxc', '4 days', '2026-02-08 17:14:58.956851', 'Dr. Smith', NULL, 'xzvxzvxz', '2026-02-08', 'active', '[{"id": "m_mle06kg1h3972f", "form": "tablet", "name": "Test Item check reminder", "route": "vxw", "dosage": "xzvzx", "strength": "vvz", "frequency": "xcvzxc", "inventoryId": "72a59537-3b97-4da2-b8a9-0c64eeda6dab", "durationDays": 4}]');
INSERT INTO bills (id, clinic_id, patient_id, total, paid_amount, balance_amount, created_at, staff_id, subtotal, discount, tax, pdf_url, billable, payment_mode, status, ref, date, notes, discount_percent, tax_percent) VALUES ('3ce33d7d-3306-4b40-ae1f-93a11ed01183', 'clinic-demo', 'pet-007', 2433, 0, 2433, '2026-02-05 18:36:01.642435', 'Dr. Michael Chen', 2433, 0, 0, NULL, 1, 'Cash', 'issued', 'INV-1770316561613', '2026-02-05', '', NULL, NULL);
INSERT INTO bills (id, clinic_id, patient_id, total, paid_amount, balance_amount, created_at, staff_id, subtotal, discount, tax, pdf_url, billable, payment_mode, status, ref, date, notes, discount_percent, tax_percent) VALUES ('f0a670f1-7096-4ce6-a6b8-07b79cb076e3', 'clinic-demo', 'pet-006', 4041, 0, 4041, '2026-02-05 18:46:28.425337', 'Dr. Sarah Johnson', 4041, 0, 0, NULL, 1, 'Cash', 'issued', 'INV-1770317188358', '2026-02-05', '', NULL, NULL);
INSERT INTO bills (id, clinic_id, patient_id, total, paid_amount, balance_amount, created_at, staff_id, subtotal, discount, tax, pdf_url, billable, payment_mode, status, ref, date, notes, discount_percent, tax_percent) VALUES ('c3a9827e-1413-441a-8b8c-e71b4ac45afb', 'clinic-demo', 'pet-001', 10000, 0, NULL, '2026-02-06 23:22:53.631976', 'staff-001', 10000, 0, 0, NULL, 1, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO bills (id, clinic_id, patient_id, total, paid_amount, balance_amount, created_at, staff_id, subtotal, discount, tax, pdf_url, billable, payment_mode, status, ref, date, notes, discount_percent, tax_percent) VALUES ('050e7cef-1497-464b-8063-601c2e7d8cb2', 'clinic-demo', 'pet-001', 10000, 0, NULL, '2026-02-05 17:43:17.808', 'staff-001', 10000, 0, 0, NULL, 1, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO bills (id, clinic_id, patient_id, total, paid_amount, balance_amount, created_at, staff_id, subtotal, discount, tax, pdf_url, billable, payment_mode, status, ref, date, notes, discount_percent, tax_percent) VALUES ('bill-012', 'clinic-demo', 'pet-012', 14980, 14980, 0, '2026-02-03 21:01:12.607145', 'staff-001', 14980, 0, 0, NULL, 1, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO bills (id, clinic_id, patient_id, total, paid_amount, balance_amount, created_at, staff_id, subtotal, discount, tax, pdf_url, billable, payment_mode, status, ref, date, notes, discount_percent, tax_percent) VALUES ('bill-013', 'clinic-demo', 'pet-012', 60990, 0, 60990, '2026-02-03 21:01:12.607145', 'staff-001', 60990, 0, 0, NULL, 1, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO bills (id, clinic_id, patient_id, total, paid_amount, balance_amount, created_at, staff_id, subtotal, discount, tax, pdf_url, billable, payment_mode, status, ref, date, notes, discount_percent, tax_percent) VALUES ('bill-014', 'clinic-demo', 'pet-001', 11770, 11770, 0, '2026-02-03 21:01:12.607145', 'staff-001', 11770, 0, 0, NULL, 1, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO bills (id, clinic_id, patient_id, total, paid_amount, balance_amount, created_at, staff_id, subtotal, discount, tax, pdf_url, billable, payment_mode, status, ref, date, notes, discount_percent, tax_percent) VALUES ('bill-015', 'clinic-demo', 'pet-003', 16585, 16585, 0, '2026-02-03 21:01:12.607145', 'staff-001', 16585, 0, 0, NULL, 1, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO bills (id, clinic_id, patient_id, total, paid_amount, balance_amount, created_at, staff_id, subtotal, discount, tax, pdf_url, billable, payment_mode, status, ref, date, notes, discount_percent, tax_percent) VALUES ('e0278c74-c542-4099-ad97-7b9577d0d118', 'clinic-demo', 'pet-001', 10000, 0, NULL, '2026-02-04 12:24:26.465577', 'staff-001', 10000, 0, 0, NULL, 1, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO bills (id, clinic_id, patient_id, total, paid_amount, balance_amount, created_at, staff_id, subtotal, discount, tax, pdf_url, billable, payment_mode, status, ref, date, notes, discount_percent, tax_percent) VALUES ('7923a9d8-ea71-4477-9e3f-1353980805e7', 'clinic-demo', 'pet-001', 10000, 0, NULL, '2026-02-04 13:21:54.803571', 'staff-001', 10000, 0, 0, NULL, 1, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO bills (id, clinic_id, patient_id, total, paid_amount, balance_amount, created_at, staff_id, subtotal, discount, tax, pdf_url, billable, payment_mode, status, ref, date, notes, discount_percent, tax_percent) VALUES ('33a3474d-a089-4516-b984-1d14e35634b2', 'clinic-demo', 'pet-001', 10000, 0, NULL, '2026-02-04 13:45:39.221898', 'staff-001', 10000, 0, 0, NULL, 1, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO bills (id, clinic_id, patient_id, total, paid_amount, balance_amount, created_at, staff_id, subtotal, discount, tax, pdf_url, billable, payment_mode, status, ref, date, notes, discount_percent, tax_percent) VALUES ('708444e7-31ce-43d9-80d7-95a850e4ad7b', 'clinic-demo', 'pet-001', 10000, 0, NULL, '2026-02-04 14:33:24.323094', 'staff-001', 10000, 0, 0, NULL, 1, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO bills (id, clinic_id, patient_id, total, paid_amount, balance_amount, created_at, staff_id, subtotal, discount, tax, pdf_url, billable, payment_mode, status, ref, date, notes, discount_percent, tax_percent) VALUES ('eb82bbc8-6bb8-42bd-abd5-a68f1bcc9708', 'clinic-demo', 'pet-001', 10000, 0, NULL, '2026-02-04 14:35:25.89447', 'staff-001', 10000, 0, 0, NULL, 1, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO bills (id, clinic_id, patient_id, total, paid_amount, balance_amount, created_at, staff_id, subtotal, discount, tax, pdf_url, billable, payment_mode, status, ref, date, notes, discount_percent, tax_percent) VALUES ('74c98cfa-247d-4af6-8e77-5965aebd1979', 'clinic-demo', 'pet-001', 10000, 0, NULL, '2026-02-05 09:07:07.838089', 'staff-001', 10000, 0, 0, NULL, 1, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO bills (id, clinic_id, patient_id, total, paid_amount, balance_amount, created_at, staff_id, subtotal, discount, tax, pdf_url, billable, payment_mode, status, ref, date, notes, discount_percent, tax_percent) VALUES ('aec38da2-04da-420c-9f0e-77079e9d681a', 'clinic-demo', 'pet-003', 4041, 0, NULL, '2026-02-05 13:15:00.736254', 'Dr. Sarah Johnson', 4041, 0, 0, NULL, 1, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO bills (id, clinic_id, patient_id, total, paid_amount, balance_amount, created_at, staff_id, subtotal, discount, tax, pdf_url, billable, payment_mode, status, ref, date, notes, discount_percent, tax_percent) VALUES ('bill-001', 'clinic-demo', 'pet-001', 10000, 15515, 0, '2026-02-03 21:01:12.607145', 'staff-001', 10000, 0, 0, NULL, 1, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO bills (id, clinic_id, patient_id, total, paid_amount, balance_amount, created_at, staff_id, subtotal, discount, tax, pdf_url, billable, payment_mode, status, ref, date, notes, discount_percent, tax_percent) VALUES ('b5622a01-6d9e-4143-a35d-62453edf9846', 'clinic-demo', 'pet-004', 1000, 0, NULL, '2026-02-05 14:16:27.077579', 'Dr. Smith', 1000, 0, 0, NULL, 1, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO bills (id, clinic_id, patient_id, total, paid_amount, balance_amount, created_at, staff_id, subtotal, discount, tax, pdf_url, billable, payment_mode, status, ref, date, notes, discount_percent, tax_percent) VALUES ('b72b9290-2893-4cf5-ace0-e589fd4c1ee4', 'clinic-demo', 'pet-004', 14934, 0, NULL, '2026-02-05 14:16:51.213913', 'Dr. Sarah Johnson', 14934, 0, 0, NULL, 1, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO bills (id, clinic_id, patient_id, total, paid_amount, balance_amount, created_at, staff_id, subtotal, discount, tax, pdf_url, billable, payment_mode, status, ref, date, notes, discount_percent, tax_percent) VALUES ('14adaf4f-f155-4863-a308-b0aa7d9c2f6d', 'clinic-demo', 'pet-005', 1000, 0, 1000, '2026-02-07 00:07:44.183', 'Emily Rodriguez', 1000, 0, 0, NULL, 1, 'Bank Transfer', 'issued', 'INV-1770422864150', '2026-02-07', '', NULL, NULL);
INSERT INTO bills (id, clinic_id, patient_id, total, paid_amount, balance_amount, created_at, staff_id, subtotal, discount, tax, pdf_url, billable, payment_mode, status, ref, date, notes, discount_percent, tax_percent) VALUES ('8c2a90a5-f492-4214-a1ae-b353095b97ce', 'clinic-demo', 'pet-005', 25895, 0, 25895, '2026-02-06 23:45:09.362', 'Dr. Smith', 25895, 0, 0, NULL, 1, 'Cash', 'issued', 'INV-1770421509317', '2026-02-06', '', NULL, NULL);
INSERT INTO bills (id, clinic_id, patient_id, total, paid_amount, balance_amount, created_at, staff_id, subtotal, discount, tax, pdf_url, billable, payment_mode, status, ref, date, notes, discount_percent, tax_percent) VALUES ('140ba5ff-f463-4fbc-8f9f-5a9f0e8d6a04', 'clinic-demo', 'pet-005', 4041, 0, 4041, '2026-02-06 23:24:18.207', 'Dr. Sarah Johnson', 4041, 0, 0, NULL, 1, 'Cash', 'issued', 'INV-1770420258157', '2026-02-06', '', NULL, NULL);
INSERT INTO bills (id, clinic_id, patient_id, total, paid_amount, balance_amount, created_at, staff_id, subtotal, discount, tax, pdf_url, billable, payment_mode, status, ref, date, notes, discount_percent, tax_percent) VALUES ('7b5aec0e-7eb8-4dda-ac14-51e8484e33f6', 'clinic-demo', 'pet-005', 4041, 0, 4041, '2026-02-06 23:40:43.156', 'Dr. Sarah Johnson', 4041, 0, 0, NULL, 1, 'Cash', 'issued', 'INV-1770421243125', '2026-02-06', '', NULL, NULL);
INSERT INTO bills (id, clinic_id, patient_id, total, paid_amount, balance_amount, created_at, staff_id, subtotal, discount, tax, pdf_url, billable, payment_mode, status, ref, date, notes, discount_percent, tax_percent) VALUES ('3439e694-cf70-4384-baab-71e918c0f297', 'clinic-demo', 'pet-005', 1494, 0, 1494, '2026-02-06 23:41:27.719', 'Dr. Sarah Johnson', 1494, 0, 0, NULL, 1, 'Cash', 'issued', 'INV-1770421287684', '2026-02-06', '', NULL, NULL);
INSERT INTO bills (id, clinic_id, patient_id, total, paid_amount, balance_amount, created_at, staff_id, subtotal, discount, tax, pdf_url, billable, payment_mode, status, ref, date, notes, discount_percent, tax_percent) VALUES ('a1e50b77-331d-49c6-a42a-a6f885c2f4d0', 'clinic-demo', 'pet-005', 2433, 0, 2433, '2026-02-05 18:11:17.072', 'Dr. Sarah Johnson', 2433, 0, 0, NULL, 1, 'Cash', 'issued', 'INV-1770315077004', '2026-02-05', '', NULL, NULL);
INSERT INTO bills (id, clinic_id, patient_id, total, paid_amount, balance_amount, created_at, staff_id, subtotal, discount, tax, pdf_url, billable, payment_mode, status, ref, date, notes, discount_percent, tax_percent) VALUES ('41d8410a-8605-4a9d-9775-9ab10d420211', 'clinic-demo', 'pet-005', 1000, 0, 1000, '2026-02-06 23:23:28.214', 'Dr. Sarah Johnson', 1000, 0, 0, NULL, 1, 'Cash', 'issued', 'INV-1770420208173', '2026-02-06', '', NULL, NULL);
INSERT INTO bills (id, clinic_id, patient_id, total, paid_amount, balance_amount, created_at, staff_id, subtotal, discount, tax, pdf_url, billable, payment_mode, status, ref, date, notes, discount_percent, tax_percent) VALUES ('157c88b9-38e6-41c0-95f2-6bbe1b520a95', 'clinic-demo', 'pet-005', 1494, 0, 1494, '2026-02-05 18:47:00.544', 'Dr. Michael Chen', 1494, 0, 0, NULL, 1, 'Cash', 'issued', 'INV-1770317220517', '2026-02-05', '', NULL, NULL);
INSERT INTO bills (id, clinic_id, patient_id, total, paid_amount, balance_amount, created_at, staff_id, subtotal, discount, tax, pdf_url, billable, payment_mode, status, ref, date, notes, discount_percent, tax_percent) VALUES ('a1672477-0db7-41d2-983e-cd77d723e197', 'clinic-demo', 'pet-005', 1000, 0, 1000, '2026-02-05 19:17:01.436', 'Dr. Sarah Johnson', 1000, 0, 0, NULL, 1, 'Cash', 'issued', 'INV-1770319021367', '2026-02-05', '', NULL, NULL);
INSERT INTO bills (id, clinic_id, patient_id, total, paid_amount, balance_amount, created_at, staff_id, subtotal, discount, tax, pdf_url, billable, payment_mode, status, ref, date, notes, discount_percent, tax_percent) VALUES ('71cf8680-8afa-4740-bf12-708422daff2b', 'clinic-demo', 'pet-005', 1000, 0, 1000, '2026-02-05 19:20:22.72', 'Dr. Sarah Johnson', 1000, 0, 0, NULL, 1, 'Cash', 'issued', 'INV-1770319222674', '2026-02-05', '', NULL, NULL);
INSERT INTO bills (id, clinic_id, patient_id, total, paid_amount, balance_amount, created_at, staff_id, subtotal, discount, tax, pdf_url, billable, payment_mode, status, ref, date, notes, discount_percent, tax_percent) VALUES ('b673d0e8-ba5d-426c-9146-c0a86edb4872', 'clinic-demo', 'pet-005', 4041, 0, 4041, '2026-02-05 22:09:57.598', 'Dr. Sarah Johnson', 4041, 0, 0, NULL, 1, 'Cash', 'issued', 'INV-1770329397477', '2026-02-05', '', NULL, NULL);
INSERT INTO bills (id, clinic_id, patient_id, total, paid_amount, balance_amount, created_at, staff_id, subtotal, discount, tax, pdf_url, billable, payment_mode, status, ref, date, notes, discount_percent, tax_percent) VALUES ('b88f46f4-4fd1-4c69-86ee-71b3ff4b0f58', 'clinic-demo', 'pet-005', 4041, 0, 4041, '2026-02-05 17:59:00.365', 'Dr. Sarah Johnson', 4041, 0, 0, NULL, 1, 'Cash', 'issued', 'INV-1770314340300', '2026-02-05', '', NULL, NULL);
INSERT INTO bills (id, clinic_id, patient_id, total, paid_amount, balance_amount, created_at, staff_id, subtotal, discount, tax, pdf_url, billable, payment_mode, status, ref, date, notes, discount_percent, tax_percent) VALUES ('463d4fb1-6cc7-460b-8af8-51458d1cbd8d', 'clinic-demo', 'pet-005', 0, 10000, 16881, '2026-02-07 01:09:53.977', 'Dr. Sarah Johnson', 0, 0, 0, NULL, 1, 'Bank Transfer', 'partially_paid', 'INV-1770426593947', '2026-02-09', '', NULL, NULL);
INSERT INTO bills (id, clinic_id, patient_id, total, paid_amount, balance_amount, created_at, staff_id, subtotal, discount, tax, pdf_url, billable, payment_mode, status, ref, date, notes, discount_percent, tax_percent) VALUES ('235bd68a-9f7d-4e31-a035-5c1b23400b7d', 'clinic-demo', 'pet-007', 1494, 0, 1494, '2026-02-05 18:35:34.978009', 'Dr. Sarah Johnson', 1494, 0, 0, NULL, 1, 'Cash', 'issued', 'INV-1770316534909', '2026-02-05', '', NULL, NULL);
INSERT INTO bills (id, clinic_id, patient_id, total, paid_amount, balance_amount, created_at, staff_id, subtotal, discount, tax, pdf_url, billable, payment_mode, status, ref, date, notes, discount_percent, tax_percent) VALUES ('14e431d3-0d16-4f60-b8db-1314bf2e01b1', 'clinic-demo', 'pet-006', 3000, 0, 3000, '2026-02-08 17:18:31.80071', 'Dr. Smith', 3000, 0, 0, NULL, 1, 'Cash', 'issued', 'INV-1770571111777', '2026-02-08', '', 0, 0);
INSERT INTO bills (id, clinic_id, patient_id, total, paid_amount, balance_amount, created_at, staff_id, subtotal, discount, tax, pdf_url, billable, payment_mode, status, ref, date, notes, discount_percent, tax_percent) VALUES ('58b41f68-fa95-4856-a332-8200a70e5ca4', 'clinic-demo', 'pet-006', 6500, 0, 6500, '2026-02-08 17:25:45.262792', 'Dr. Smith', 6500, 0, 0, NULL, 1, 'JazzCash', 'paid', 'INV-1770571545241', '2026-02-08', '', 0, 0);
INSERT INTO bills (id, clinic_id, patient_id, total, paid_amount, balance_amount, created_at, staff_id, subtotal, discount, tax, pdf_url, billable, payment_mode, status, ref, date, notes, discount_percent, tax_percent) VALUES ('cb53c543-b368-44e7-8215-30f6fbf0f686', 'clinic-demo', 'pet-005', 28847, 0, 28847, '2026-02-07 00:34:13.443', 'Dr. Michael Chen', 20605, 0, 8242, NULL, 1, 'JazzCash', 'issued', 'INV-1770424453416', '2026-02-07', '', NULL, NULL);
INSERT INTO bills (id, clinic_id, patient_id, total, paid_amount, balance_amount, created_at, staff_id, subtotal, discount, tax, pdf_url, billable, payment_mode, status, ref, date, notes, discount_percent, tax_percent) VALUES ('811217f9-4c5e-4229-abfd-bb16744051d7', 'clinic-demo', 'pet-005', 0, 500, 994, '2026-02-07 01:00:16.78', 'Dr. Sarah Johnson', 0, 0, 0, NULL, 1, 'JazzCash', 'partially_paid', 'INV-1770426016754', '2026-02-11', '', NULL, NULL);
INSERT INTO bills (id, clinic_id, patient_id, total, paid_amount, balance_amount, created_at, staff_id, subtotal, discount, tax, pdf_url, billable, payment_mode, status, ref, date, notes, discount_percent, tax_percent) VALUES ('dd023beb-df89-49f9-96ab-f3a7f416420e', 'clinic-demo', 'pet-005', 0, 10000, 10605, '2026-02-07 00:33:55.93', 'Lisa Anderson', 0, 0, 0, NULL, 1, 'JazzCash', 'partially_paid', 'INV-1770424435904', '2026-02-09', '', NULL, NULL);
INSERT INTO bills (id, clinic_id, patient_id, total, paid_amount, balance_amount, created_at, staff_id, subtotal, discount, tax, pdf_url, billable, payment_mode, status, ref, date, notes, discount_percent, tax_percent) VALUES ('bill-002', 'clinic-demo', 'pet-002', 11770, 11770, 0, '2026-02-03 21:01:12.607145', 'staff-001', 11770, 0, 0, NULL, 1, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO bills (id, clinic_id, patient_id, total, paid_amount, balance_amount, created_at, staff_id, subtotal, discount, tax, pdf_url, billable, payment_mode, status, ref, date, notes, discount_percent, tax_percent) VALUES ('bill-003', 'clinic-demo', 'pet-003', 30495, 30495, 0, '2026-02-03 21:01:12.607145', 'staff-001', 30495, 0, 0, NULL, 1, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO bills (id, clinic_id, patient_id, total, paid_amount, balance_amount, created_at, staff_id, subtotal, discount, tax, pdf_url, billable, payment_mode, status, ref, date, notes, discount_percent, tax_percent) VALUES ('bill-004', 'clinic-demo', 'pet-004', 9630, 9630, 0, '2026-02-03 21:01:12.607145', 'staff-001', 9630, 0, 0, NULL, 1, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO bills (id, clinic_id, patient_id, total, paid_amount, balance_amount, created_at, staff_id, subtotal, discount, tax, pdf_url, billable, payment_mode, status, ref, date, notes, discount_percent, tax_percent) VALUES ('d74e0680-59bd-4286-b1b8-a1e4af2f3aff', 'clinic-demo', 'pet-005', 20605, 0, 20605, '2026-02-06 23:58:15.299', 'Dr. Michael Chen', 20605, 0, 0, NULL, 1, 'Cash', 'issued', 'INV-1770422295270', '2026-02-06', '', NULL, NULL);
INSERT INTO bills (id, clinic_id, patient_id, total, paid_amount, balance_amount, created_at, staff_id, subtotal, discount, tax, pdf_url, billable, payment_mode, status, ref, date, notes, discount_percent, tax_percent) VALUES ('bill-006', 'clinic-demo', 'pet-006', 26215, 26215, 0, '2026-02-03 21:01:12.607145', 'staff-001', 26215, 0, 0, NULL, 1, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO bills (id, clinic_id, patient_id, total, paid_amount, balance_amount, created_at, staff_id, subtotal, discount, tax, pdf_url, billable, payment_mode, status, ref, date, notes, discount_percent, tax_percent) VALUES ('bill-007', 'clinic-demo', 'pet-007', 51895, 0, 51895, '2026-02-03 21:01:12.607145', 'staff-001', 51895, 0, 0, NULL, 1, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO bills (id, clinic_id, patient_id, total, paid_amount, balance_amount, created_at, staff_id, subtotal, discount, tax, pdf_url, billable, payment_mode, status, ref, date, notes, discount_percent, tax_percent) VALUES ('bill-008', 'clinic-demo', 'pet-008', 27285, 20000, 7285, '2026-02-03 21:01:12.607145', 'staff-001', 27285, 0, 0, NULL, 1, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO bills (id, clinic_id, patient_id, total, paid_amount, balance_amount, created_at, staff_id, subtotal, discount, tax, pdf_url, billable, payment_mode, status, ref, date, notes, discount_percent, tax_percent) VALUES ('bill-009', 'clinic-demo', 'pet-009', 34240, 0, 34240, '2026-02-03 21:01:12.607145', 'staff-001', 34240, 0, 0, NULL, 1, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO bills (id, clinic_id, patient_id, total, paid_amount, balance_amount, created_at, staff_id, subtotal, discount, tax, pdf_url, billable, payment_mode, status, ref, date, notes, discount_percent, tax_percent) VALUES ('bill-010', 'clinic-demo', 'pet-010', 17655, 17655, 0, '2026-02-03 21:01:12.607145', 'staff-001', 17655, 0, 0, NULL, 1, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO bills (id, clinic_id, patient_id, total, paid_amount, balance_amount, created_at, staff_id, subtotal, discount, tax, pdf_url, billable, payment_mode, status, ref, date, notes, discount_percent, tax_percent) VALUES ('bill-011', 'clinic-demo', 'pet-011', 32100, 0, 32100, '2026-02-03 21:01:12.607145', 'staff-001', 32100, 0, 0, NULL, 1, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO bills (id, clinic_id, patient_id, total, paid_amount, balance_amount, created_at, staff_id, subtotal, discount, tax, pdf_url, billable, payment_mode, status, ref, date, notes, discount_percent, tax_percent) VALUES ('bill-005', 'clinic-demo', 'pet-005', 10700, 10700, 0, '2026-02-03 21:01:12.607', 'staff-001', 10700, 0, 0, NULL, 1, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO bills (id, clinic_id, patient_id, total, paid_amount, balance_amount, created_at, staff_id, subtotal, discount, tax, pdf_url, billable, payment_mode, status, ref, date, notes, discount_percent, tax_percent) VALUES ('8e6b21bf-e647-4393-a0eb-ad786fb0204e', 'clinic-demo', 'pet-005', 17479, 0, 17479, '2026-02-07 00:34:35.25', 'Emily Rodriguez', 17479, 0, 0, NULL, 1, 'Cash', 'issued', 'INV-1770424475224', '2026-02-07', '', NULL, NULL);
INSERT INTO bills (id, clinic_id, patient_id, total, paid_amount, balance_amount, created_at, staff_id, subtotal, discount, tax, pdf_url, billable, payment_mode, status, ref, date, notes, discount_percent, tax_percent) VALUES ('c755bcaa-a2bd-4601-8101-c03b160cc3e4', 'clinic-demo', 'pet-005', 0, 200, 1294, '2026-02-07 00:38:39.201', 'James Wilson', 0, 0, 0, NULL, 1, 'Bank Transfer', 'partially_paid', 'INV-1770424719177', '2026-02-11', '', NULL, NULL);
INSERT INTO bills (id, clinic_id, patient_id, total, paid_amount, balance_amount, created_at, staff_id, subtotal, discount, tax, pdf_url, billable, payment_mode, status, ref, date, notes, discount_percent, tax_percent) VALUES ('1796823c-0a65-457b-84f2-2264f163f61e', 'clinic-demo', 'pet-005', 0, 20000, 0, '2026-02-06 23:50:16.278', 'Dr. Michael Chen', 0, 0, 0, NULL, 1, 'JazzCash', 'partially_paid', 'INV-1770421816253', '2026-02-10', '', NULL, NULL);
INSERT INTO bills (id, clinic_id, patient_id, total, paid_amount, balance_amount, created_at, staff_id, subtotal, discount, tax, pdf_url, billable, payment_mode, status, ref, date, notes, discount_percent, tax_percent) VALUES ('8f9b6999-6fd2-4189-af5a-b42529a69c7d', 'clinic-demo', 'pet-005', 0, 3000, 1041, '2026-02-07 00:26:02.529', 'Emily Rodriguez', 0, 0, 0, NULL, 1, 'Bank Transfer', 'partially_paid', 'INV-1770423962417', '2026-02-11', '', NULL, NULL);
INSERT INTO bills (id, clinic_id, patient_id, total, paid_amount, balance_amount, created_at, staff_id, subtotal, discount, tax, pdf_url, billable, payment_mode, status, ref, date, notes, discount_percent, tax_percent) VALUES ('e790a115-067b-4306-8d5b-efd04d63ca08', 'clinic-demo', 'pet-006', 5000, 5000, 0, '2026-02-08 17:41:09.37436', 'Dr. Smith', 5000, 0, 0, NULL, 1, 'Cash', 'paid', 'INV-1770572469267', '2026-02-08', '', 0, 0);
INSERT INTO vaccinations (id, clinic_id, patient_id, vaccine_name, created_at, staff_id, vaccine_id, category, admin_date, batch, expiry_date, injection_site, notes, next_due_date, reminder_enabled, reminder_interval, billable, cost, admin_fee, updated_at, items, custom_interval, total, quantity, bill_ref, status) VALUES ('ff14c7ae-43b0-4bd0-b1cc-4a075dc4191c', 'clinic-demo', 'pet-001', 'Test Vaccine', '2026-02-08 20:14:34.664052', 'staff-001', NULL, 'Core', '2026-02-01', NULL, NULL, NULL, NULL, NULL, 1, NULL, 1, 0, 0, '2026-02-08 20:14:34.664052', NULL, NULL, 0, 0, NULL, 'given');
INSERT INTO vaccinations (id, clinic_id, patient_id, vaccine_name, created_at, staff_id, vaccine_id, category, admin_date, batch, expiry_date, injection_site, notes, next_due_date, reminder_enabled, reminder_interval, billable, cost, admin_fee, updated_at, items, custom_interval, total, quantity, bill_ref, status) VALUES ('0ebbfe4d-d3a2-4fc7-af6e-2c7440aa2d87', 'clinic-demo', 'pet-001', 'Test Vaccine', '2026-02-09 12:19:39.531715', 'staff-001', NULL, 'Core', '2026-02-01', NULL, NULL, NULL, NULL, NULL, 1, NULL, 1, 0, 0, '2026-02-09 12:19:39.531715', NULL, NULL, 0, 0, NULL, NULL);
INSERT INTO vaccinations (id, clinic_id, patient_id, vaccine_name, created_at, staff_id, vaccine_id, category, admin_date, batch, expiry_date, injection_site, notes, next_due_date, reminder_enabled, reminder_interval, billable, cost, admin_fee, updated_at, items, custom_interval, total, quantity, bill_ref, status) VALUES ('vacc-001', 'clinic-demo', 'pet-001', 'Test Vaccine', '2026-02-03 20:59:47.248121', 'staff-001', NULL, 'Core', '2026-02-01', NULL, NULL, NULL, NULL, '2026-02-01 00:00:00', 1, NULL, 1, 0, 0, '2026-02-03 21:30:25.676856', NULL, NULL, NULL, NULL, NULL, 'given');
INSERT INTO vaccinations (id, clinic_id, patient_id, vaccine_name, created_at, staff_id, vaccine_id, category, admin_date, batch, expiry_date, injection_site, notes, next_due_date, reminder_enabled, reminder_interval, billable, cost, admin_fee, updated_at, items, custom_interval, total, quantity, bill_ref, status) VALUES ('vacc-002', 'clinic-demo', 'pet-001', 'DHPP', '2026-02-03 20:59:47.248121', 'staff-001', NULL, 'Core', '2025-02-01 00:00:00', NULL, NULL, NULL, NULL, '2026-02-01 00:00:00', 1, NULL, 1, 0, 0, '2026-02-03 21:30:25.676856', NULL, NULL, NULL, NULL, NULL, 'given');
INSERT INTO vaccinations (id, clinic_id, patient_id, vaccine_name, created_at, staff_id, vaccine_id, category, admin_date, batch, expiry_date, injection_site, notes, next_due_date, reminder_enabled, reminder_interval, billable, cost, admin_fee, updated_at, items, custom_interval, total, quantity, bill_ref, status) VALUES ('vacc-003', 'clinic-demo', 'pet-001', 'Bordetella', '2026-02-03 20:59:47.248121', 'staff-001', NULL, 'Core', '2025-08-01 00:00:00', NULL, NULL, NULL, NULL, '2026-08-01 00:00:00', 1, NULL, 1, 0, 0, '2026-02-03 21:30:25.676856', NULL, NULL, NULL, NULL, NULL, 'given');
INSERT INTO vaccinations (id, clinic_id, patient_id, vaccine_name, created_at, staff_id, vaccine_id, category, admin_date, batch, expiry_date, injection_site, notes, next_due_date, reminder_enabled, reminder_interval, billable, cost, admin_fee, updated_at, items, custom_interval, total, quantity, bill_ref, status) VALUES ('vacc-004', 'clinic-demo', 'pet-002', 'FVRCP', '2026-02-03 20:59:47.248121', 'staff-001', NULL, 'Core', '2025-03-15 00:00:00', NULL, NULL, NULL, NULL, '2026-03-15 00:00:00', 1, NULL, 1, 0, 0, '2026-02-03 21:30:25.676856', NULL, NULL, NULL, NULL, NULL, 'given');
INSERT INTO vaccinations (id, clinic_id, patient_id, vaccine_name, created_at, staff_id, vaccine_id, category, admin_date, batch, expiry_date, injection_site, notes, next_due_date, reminder_enabled, reminder_interval, billable, cost, admin_fee, updated_at, items, custom_interval, total, quantity, bill_ref, status) VALUES ('vacc-005', 'clinic-demo', 'pet-002', 'Rabies', '2026-02-03 20:59:47.248121', 'staff-001', NULL, 'Core', '2025-03-15 00:00:00', NULL, NULL, NULL, NULL, '2028-03-15 00:00:00', 1, NULL, 1, 0, 0, '2026-02-03 21:30:25.676856', NULL, NULL, NULL, NULL, NULL, 'given');
INSERT INTO vaccinations (id, clinic_id, patient_id, vaccine_name, created_at, staff_id, vaccine_id, category, admin_date, batch, expiry_date, injection_site, notes, next_due_date, reminder_enabled, reminder_interval, billable, cost, admin_fee, updated_at, items, custom_interval, total, quantity, bill_ref, status) VALUES ('vacc-006', 'clinic-demo', 'pet-003', 'Rabies', '2026-02-03 20:59:47.248121', 'staff-001', NULL, 'Core', '2024-01-10 00:00:00', NULL, NULL, NULL, NULL, '2027-01-10 00:00:00', 1, NULL, 1, 0, 0, '2026-02-03 21:30:25.676856', NULL, NULL, NULL, NULL, NULL, 'given');
INSERT INTO vaccinations (id, clinic_id, patient_id, vaccine_name, created_at, staff_id, vaccine_id, category, admin_date, batch, expiry_date, injection_site, notes, next_due_date, reminder_enabled, reminder_interval, billable, cost, admin_fee, updated_at, items, custom_interval, total, quantity, bill_ref, status) VALUES ('vacc-007', 'clinic-demo', 'pet-003', 'DHPP', '2026-02-03 20:59:47.248121', 'staff-001', NULL, 'Core', '2025-01-10 00:00:00', NULL, NULL, NULL, NULL, '2026-01-10 00:00:00', 1, NULL, 1, 0, 0, '2026-02-03 21:30:25.676856', NULL, NULL, NULL, NULL, NULL, 'given');
INSERT INTO vaccinations (id, clinic_id, patient_id, vaccine_name, created_at, staff_id, vaccine_id, category, admin_date, batch, expiry_date, injection_site, notes, next_due_date, reminder_enabled, reminder_interval, billable, cost, admin_fee, updated_at, items, custom_interval, total, quantity, bill_ref, status) VALUES ('vacc-008', 'clinic-demo', 'pet-004', 'FVRCP', '2026-02-03 20:59:47.248121', 'staff-001', NULL, 'Core', '2025-06-20 00:00:00', NULL, NULL, NULL, NULL, '2026-06-20 00:00:00', 1, NULL, 1, 0, 0, '2026-02-03 21:30:25.676856', NULL, NULL, NULL, NULL, NULL, 'given');
INSERT INTO vaccinations (id, clinic_id, patient_id, vaccine_name, created_at, staff_id, vaccine_id, category, admin_date, batch, expiry_date, injection_site, notes, next_due_date, reminder_enabled, reminder_interval, billable, cost, admin_fee, updated_at, items, custom_interval, total, quantity, bill_ref, status) VALUES ('vacc-009', 'clinic-demo', 'pet-004', 'Rabies', '2026-02-03 20:59:47.248121', 'staff-001', NULL, 'Core', '2025-06-20 00:00:00', NULL, NULL, NULL, NULL, '2026-06-20 00:00:00', 1, NULL, 1, 0, 0, '2026-02-03 21:30:25.676856', NULL, NULL, NULL, NULL, NULL, 'given');
INSERT INTO vaccinations (id, clinic_id, patient_id, vaccine_name, created_at, staff_id, vaccine_id, category, admin_date, batch, expiry_date, injection_site, notes, next_due_date, reminder_enabled, reminder_interval, billable, cost, admin_fee, updated_at, items, custom_interval, total, quantity, bill_ref, status) VALUES ('vacc-019', 'clinic-demo', 'pet-009', 'DHPP', '2026-02-03 20:59:47.248121', 'staff-001', NULL, 'Core', '2025-03-20 00:00:00', NULL, NULL, NULL, NULL, '2026-03-20 00:00:00', 1, NULL, 1, 0, 0, '2026-02-03 21:30:25.676856', NULL, NULL, NULL, NULL, NULL, 'given');
INSERT INTO vaccinations (id, clinic_id, patient_id, vaccine_name, created_at, staff_id, vaccine_id, category, admin_date, batch, expiry_date, injection_site, notes, next_due_date, reminder_enabled, reminder_interval, billable, cost, admin_fee, updated_at, items, custom_interval, total, quantity, bill_ref, status) VALUES ('vacc-020', 'clinic-demo', 'pet-010', 'FVRCP', '2026-02-03 20:59:47.248121', 'staff-001', NULL, 'Core', '2025-12-01 00:00:00', NULL, NULL, NULL, NULL, '2026-12-01 00:00:00', 1, NULL, 1, 0, 0, '2026-02-03 21:30:25.676856', NULL, NULL, NULL, NULL, NULL, 'given');
INSERT INTO vaccinations (id, clinic_id, patient_id, vaccine_name, created_at, staff_id, vaccine_id, category, admin_date, batch, expiry_date, injection_site, notes, next_due_date, reminder_enabled, reminder_interval, billable, cost, admin_fee, updated_at, items, custom_interval, total, quantity, bill_ref, status) VALUES ('vacc-021', 'clinic-demo', 'pet-010', 'Rabies', '2026-02-03 20:59:47.248121', 'staff-001', NULL, 'Core', '2025-12-01 00:00:00', NULL, NULL, NULL, NULL, '2026-12-01 00:00:00', 1, NULL, 1, 0, 0, '2026-02-03 21:30:25.676856', NULL, NULL, NULL, NULL, NULL, 'given');
INSERT INTO vaccinations (id, clinic_id, patient_id, vaccine_name, created_at, staff_id, vaccine_id, category, admin_date, batch, expiry_date, injection_site, notes, next_due_date, reminder_enabled, reminder_interval, billable, cost, admin_fee, updated_at, items, custom_interval, total, quantity, bill_ref, status) VALUES ('vacc-022', 'clinic-demo', 'pet-011', 'Rabies', '2026-02-03 20:59:47.248121', 'staff-001', NULL, 'Core', '2024-07-15 00:00:00', NULL, NULL, NULL, NULL, '2027-07-15 00:00:00', 1, NULL, 1, 0, 0, '2026-02-03 21:30:25.676856', NULL, NULL, NULL, NULL, NULL, 'given');
INSERT INTO vaccinations (id, clinic_id, patient_id, vaccine_name, created_at, staff_id, vaccine_id, category, admin_date, batch, expiry_date, injection_site, notes, next_due_date, reminder_enabled, reminder_interval, billable, cost, admin_fee, updated_at, items, custom_interval, total, quantity, bill_ref, status) VALUES ('vacc-023', 'clinic-demo', 'pet-011', 'DHPP', '2026-02-03 20:59:47.248121', 'staff-001', NULL, 'Core', '2025-07-15 00:00:00', NULL, NULL, NULL, NULL, '2026-07-15 00:00:00', 1, NULL, 1, 0, 0, '2026-02-03 21:30:25.676856', NULL, NULL, NULL, NULL, NULL, 'given');
INSERT INTO vaccinations (id, clinic_id, patient_id, vaccine_name, created_at, staff_id, vaccine_id, category, admin_date, batch, expiry_date, injection_site, notes, next_due_date, reminder_enabled, reminder_interval, billable, cost, admin_fee, updated_at, items, custom_interval, total, quantity, bill_ref, status) VALUES ('vacc-024', 'clinic-demo', 'pet-012', 'FVRCP', '2026-02-03 20:59:47.248121', 'staff-001', NULL, 'Core', '2025-10-10 00:00:00', NULL, NULL, NULL, NULL, '2026-10-10 00:00:00', 1, NULL, 1, 0, 0, '2026-02-03 21:30:25.676856', NULL, NULL, NULL, NULL, NULL, 'given');
INSERT INTO vaccinations (id, clinic_id, patient_id, vaccine_name, created_at, staff_id, vaccine_id, category, admin_date, batch, expiry_date, injection_site, notes, next_due_date, reminder_enabled, reminder_interval, billable, cost, admin_fee, updated_at, items, custom_interval, total, quantity, bill_ref, status) VALUES ('6359f8a4-7294-4fd5-8f70-ec4a09c12465', 'clinic-demo', 'pet-001', 'Test Vaccine', '2026-02-04 12:24:20.886119', 'staff-001', NULL, 'Core', '2026-02-01', NULL, NULL, NULL, NULL, NULL, 1, NULL, 1, 0, 0, '2026-02-04 12:24:20.886119', NULL, NULL, NULL, NULL, NULL, 'given');
INSERT INTO vaccinations (id, clinic_id, patient_id, vaccine_name, created_at, staff_id, vaccine_id, category, admin_date, batch, expiry_date, injection_site, notes, next_due_date, reminder_enabled, reminder_interval, billable, cost, admin_fee, updated_at, items, custom_interval, total, quantity, bill_ref, status) VALUES ('f646ec4d-0882-4ca6-b5bb-b28e95a75f97', 'clinic-demo', 'pet-001', 'Test Vaccine', '2026-02-04 13:21:51.050746', 'staff-001', NULL, 'Core', '2026-02-01', NULL, NULL, NULL, NULL, NULL, 1, NULL, 1, 0, 0, '2026-02-04 13:21:51.050746', NULL, NULL, NULL, NULL, NULL, 'given');
INSERT INTO vaccinations (id, clinic_id, patient_id, vaccine_name, created_at, staff_id, vaccine_id, category, admin_date, batch, expiry_date, injection_site, notes, next_due_date, reminder_enabled, reminder_interval, billable, cost, admin_fee, updated_at, items, custom_interval, total, quantity, bill_ref, status) VALUES ('793b2b24-6af9-47ed-a738-ad7adfba22ed', 'clinic-demo', 'pet-001', 'Test Vaccine', '2026-02-04 13:45:35.17764', 'staff-001', NULL, 'Core', '2026-02-01', NULL, NULL, NULL, NULL, NULL, 1, NULL, 1, 0, 0, '2026-02-04 13:45:35.17764', NULL, NULL, NULL, NULL, NULL, 'given');
INSERT INTO vaccinations (id, clinic_id, patient_id, vaccine_name, created_at, staff_id, vaccine_id, category, admin_date, batch, expiry_date, injection_site, notes, next_due_date, reminder_enabled, reminder_interval, billable, cost, admin_fee, updated_at, items, custom_interval, total, quantity, bill_ref, status) VALUES ('e2aaac91-1b3d-47c8-98aa-ba8a09f4f225', 'clinic-demo', 'pet-001', 'Test Vaccine', '2026-02-04 14:33:18.599719', 'staff-001', NULL, 'Core', '2026-02-01', NULL, NULL, NULL, NULL, NULL, 1, NULL, 1, 0, 0, '2026-02-04 14:33:18.599719', NULL, NULL, NULL, NULL, NULL, 'given');
INSERT INTO vaccinations (id, clinic_id, patient_id, vaccine_name, created_at, staff_id, vaccine_id, category, admin_date, batch, expiry_date, injection_site, notes, next_due_date, reminder_enabled, reminder_interval, billable, cost, admin_fee, updated_at, items, custom_interval, total, quantity, bill_ref, status) VALUES ('dfa35a48-293e-42c8-9cf8-d3c5d34804d8', 'clinic-demo', 'pet-001', 'Test Vaccine', '2026-02-04 14:35:19.15449', 'staff-001', NULL, 'Core', '2026-02-01', NULL, NULL, NULL, NULL, NULL, 1, NULL, 1, 0, 0, '2026-02-04 14:35:19.15449', NULL, NULL, NULL, NULL, NULL, 'given');
INSERT INTO vaccinations (id, clinic_id, patient_id, vaccine_name, created_at, staff_id, vaccine_id, category, admin_date, batch, expiry_date, injection_site, notes, next_due_date, reminder_enabled, reminder_interval, billable, cost, admin_fee, updated_at, items, custom_interval, total, quantity, bill_ref, status) VALUES ('92a94089-1d0d-4920-8a3d-5c8417050389', 'clinic-demo', 'pet-001', 'Test Vaccine', '2026-02-05 09:07:03.992205', 'staff-001', NULL, 'Core', '2026-02-01', NULL, NULL, NULL, NULL, NULL, 1, NULL, 1, 0, 0, '2026-02-05 09:07:03.992205', NULL, NULL, NULL, NULL, NULL, 'given');
INSERT INTO vaccinations (id, clinic_id, patient_id, vaccine_name, created_at, staff_id, vaccine_id, category, admin_date, batch, expiry_date, injection_site, notes, next_due_date, reminder_enabled, reminder_interval, billable, cost, admin_fee, updated_at, items, custom_interval, total, quantity, bill_ref, status) VALUES ('vacc-012', 'clinic-demo', 'pet-006', 'FVRCP', '2026-02-03 20:59:47.248121', 'staff-001', NULL, 'Core', '2024-11-15 00:00:00', NULL, NULL, NULL, NULL, '2025-11-15 00:00:00', 1, NULL, 1, 0, 0, '2026-02-03 21:30:25.676856', NULL, NULL, NULL, NULL, NULL, 'given');
INSERT INTO vaccinations (id, clinic_id, patient_id, vaccine_name, created_at, staff_id, vaccine_id, category, admin_date, batch, expiry_date, injection_site, notes, next_due_date, reminder_enabled, reminder_interval, billable, cost, admin_fee, updated_at, items, custom_interval, total, quantity, bill_ref, status) VALUES ('vacc-013', 'clinic-demo', 'pet-006', 'Rabies', '2026-02-03 20:59:47.248121', 'staff-001', NULL, 'Core', '2023-11-15 00:00:00', NULL, NULL, NULL, NULL, '2026-11-15 00:00:00', 1, NULL, 1, 0, 0, '2026-02-03 21:30:25.676856', NULL, NULL, NULL, NULL, NULL, 'given');
INSERT INTO vaccinations (id, clinic_id, patient_id, vaccine_name, created_at, staff_id, vaccine_id, category, admin_date, batch, expiry_date, injection_site, notes, next_due_date, reminder_enabled, reminder_interval, billable, cost, admin_fee, updated_at, items, custom_interval, total, quantity, bill_ref, status) VALUES ('vacc-014', 'clinic-demo', 'pet-007', 'Rabies', '2026-02-03 20:59:47.248121', 'staff-001', NULL, 'Core', '2025-04-10 00:00:00', NULL, NULL, NULL, NULL, '2026-04-10 00:00:00', 1, NULL, 1, 0, 0, '2026-02-03 21:30:25.676856', NULL, NULL, NULL, NULL, NULL, 'given');
INSERT INTO vaccinations (id, clinic_id, patient_id, vaccine_name, created_at, staff_id, vaccine_id, category, admin_date, batch, expiry_date, injection_site, notes, next_due_date, reminder_enabled, reminder_interval, billable, cost, admin_fee, updated_at, items, custom_interval, total, quantity, bill_ref, status) VALUES ('vacc-015', 'clinic-demo', 'pet-007', 'DHPP', '2026-02-03 20:59:47.248121', 'staff-001', NULL, 'Core', '2025-04-10 00:00:00', NULL, NULL, NULL, NULL, '2026-04-10 00:00:00', 1, NULL, 1, 0, 0, '2026-02-03 21:30:25.676856', NULL, NULL, NULL, NULL, NULL, 'given');
INSERT INTO vaccinations (id, clinic_id, patient_id, vaccine_name, created_at, staff_id, vaccine_id, category, admin_date, batch, expiry_date, injection_site, notes, next_due_date, reminder_enabled, reminder_interval, billable, cost, admin_fee, updated_at, items, custom_interval, total, quantity, bill_ref, status) VALUES ('vacc-016', 'clinic-demo', 'pet-008', 'FVRCP', '2026-02-03 20:59:47.248121', 'staff-001', NULL, 'Core', '2024-09-01 00:00:00', NULL, NULL, NULL, NULL, '2025-09-01 00:00:00', 1, NULL, 1, 0, 0, '2026-02-03 21:30:25.676856', NULL, NULL, NULL, NULL, NULL, 'given');
INSERT INTO vaccinations (id, clinic_id, patient_id, vaccine_name, created_at, staff_id, vaccine_id, category, admin_date, batch, expiry_date, injection_site, notes, next_due_date, reminder_enabled, reminder_interval, billable, cost, admin_fee, updated_at, items, custom_interval, total, quantity, bill_ref, status) VALUES ('vacc-017', 'clinic-demo', 'pet-008', 'Rabies', '2026-02-03 20:59:47.248121', 'staff-001', NULL, 'Core', '2024-09-01 00:00:00', NULL, NULL, NULL, NULL, '2027-09-01 00:00:00', 1, NULL, 1, 0, 0, '2026-02-03 21:30:25.676856', NULL, NULL, NULL, NULL, NULL, 'given');
INSERT INTO vaccinations (id, clinic_id, patient_id, vaccine_name, created_at, staff_id, vaccine_id, category, admin_date, batch, expiry_date, injection_site, notes, next_due_date, reminder_enabled, reminder_interval, billable, cost, admin_fee, updated_at, items, custom_interval, total, quantity, bill_ref, status) VALUES ('vacc-018', 'clinic-demo', 'pet-009', 'Rabies', '2026-02-03 20:59:47.248121', 'staff-001', NULL, 'Core', '2023-03-20 00:00:00', NULL, NULL, NULL, NULL, '2026-03-20 00:00:00', 1, NULL, 1, 0, 0, '2026-02-03 21:30:25.676856', NULL, NULL, NULL, NULL, NULL, 'given');
INSERT INTO vaccinations (id, clinic_id, patient_id, vaccine_name, created_at, staff_id, vaccine_id, category, admin_date, batch, expiry_date, injection_site, notes, next_due_date, reminder_enabled, reminder_interval, billable, cost, admin_fee, updated_at, items, custom_interval, total, quantity, bill_ref, status) VALUES ('6ce51d68-64c3-4f4d-a03c-26d8b66467eb', 'clinic-demo', 'pet-001', 'Test Vaccine', '2026-02-09 15:26:07.341986', 'staff-001', NULL, 'Core', '2026-02-01', NULL, NULL, NULL, NULL, NULL, 1, NULL, 1, 0, 0, '2026-02-09 15:26:07.341986', NULL, NULL, 0, 0, NULL, NULL);
INSERT INTO vaccinations (id, clinic_id, patient_id, vaccine_name, created_at, staff_id, vaccine_id, category, admin_date, batch, expiry_date, injection_site, notes, next_due_date, reminder_enabled, reminder_interval, billable, cost, admin_fee, updated_at, items, custom_interval, total, quantity, bill_ref, status) VALUES ('ac7b3859-a645-4d92-98fa-69c777403328', 'clinic-demo', 'pet-001', 'Test Vaccine', '2026-02-05 17:08:12.840109', 'staff-001', NULL, 'Core', '2026-02-01', NULL, NULL, NULL, NULL, NULL, 1, NULL, 1, 0, 0, '2026-02-05 17:08:12.840109', NULL, NULL, NULL, NULL, NULL, 'given');
INSERT INTO vaccinations (id, clinic_id, patient_id, vaccine_name, created_at, staff_id, vaccine_id, category, admin_date, batch, expiry_date, injection_site, notes, next_due_date, reminder_enabled, reminder_interval, billable, cost, admin_fee, updated_at, items, custom_interval, total, quantity, bill_ref, status) VALUES ('2624b94e-0972-4198-bf85-4a67b9cebe19', 'clinic-demo', 'pet-001', 'Test Vaccine', '2026-02-05 17:29:00.355504', 'staff-001', NULL, 'Core', '2026-02-01', NULL, NULL, NULL, NULL, NULL, 1, NULL, 1, 0, 0, '2026-02-05 17:29:00.355504', NULL, NULL, NULL, NULL, NULL, 'given');
INSERT INTO vaccinations (id, clinic_id, patient_id, vaccine_name, created_at, staff_id, vaccine_id, category, admin_date, batch, expiry_date, injection_site, notes, next_due_date, reminder_enabled, reminder_interval, billable, cost, admin_fee, updated_at, items, custom_interval, total, quantity, bill_ref, status) VALUES ('6746d6d7-602f-4903-acc0-91d10cc92b45', 'clinic-demo', 'pet-001', 'Test Vaccine', '2026-02-06 23:22:51.708982', 'staff-001', NULL, 'Core', '2026-02-01', NULL, NULL, NULL, NULL, NULL, 1, NULL, 1, 0, 0, '2026-02-06 23:22:51.708982', NULL, NULL, NULL, NULL, NULL, 'given');
INSERT INTO vaccinations (id, clinic_id, patient_id, vaccine_name, created_at, staff_id, vaccine_id, category, admin_date, batch, expiry_date, injection_site, notes, next_due_date, reminder_enabled, reminder_interval, billable, cost, admin_fee, updated_at, items, custom_interval, total, quantity, bill_ref, status) VALUES ('0c76a13b-0042-4033-985c-e4b00ae943c5', 'clinic-demo', 'pet-005', 'DHPP Vaccine', '2026-02-08 14:31:43.164487', 'Dr. Sarah Johnson', 'inv-002', 'Core', '2026-02-08', '', '', 'Left shoulder', 'kuch nahi', '', 1, '1y', 1, 3500, 0, '2026-02-08 14:31:43.164487', '[{"cost": 35, "dosage": "byt", "passage": "ybt", "process": "yby", "quantity": 1, "vaccineId": "inv-002", "description": " d ty", "vaccineName": "DHPP Vaccine"}]', NULL, 3500, 1, 'VAC-20260208-2985', 'given');
INSERT INTO dewormings (id, clinic_id, patient_id, product_name, created_at, staff_id, deworming_id, deworming_name, type, admin_date, batch, expiry_date, notes, next_due_date, reminder_enabled, reminder_interval, billable, cost, admin_fee, updated_at, items) VALUES ('dew-002', 'clinic-demo', 'pet-002', 'Fenbendazole', '2026-02-03 20:59:47.263528', 'staff-001', NULL, 'Fenbendazole', 'Oral', '2025-12-15 00:00:00', NULL, NULL, NULL, '2026-06-15 00:00:00', 1, NULL, 1, 0, 0, '2026-02-03 21:30:26.876166', NULL);
INSERT INTO dewormings (id, clinic_id, patient_id, product_name, created_at, staff_id, deworming_id, deworming_name, type, admin_date, batch, expiry_date, notes, next_due_date, reminder_enabled, reminder_interval, billable, cost, admin_fee, updated_at, items) VALUES ('dew-003', 'clinic-demo', 'pet-003', 'Pyrantel Pamoate', '2026-02-03 20:59:47.263528', 'staff-001', NULL, 'Pyrantel Pamoate', 'Oral', '2025-10-20 00:00:00', NULL, NULL, NULL, '2026-04-20 00:00:00', 1, NULL, 1, 0, 0, '2026-02-03 21:30:26.876166', NULL);
INSERT INTO dewormings (id, clinic_id, patient_id, product_name, created_at, staff_id, deworming_id, deworming_name, type, admin_date, batch, expiry_date, notes, next_due_date, reminder_enabled, reminder_interval, billable, cost, admin_fee, updated_at, items) VALUES ('dew-004', 'clinic-demo', 'pet-004', 'Fenbendazole', '2026-02-03 20:59:47.263528', 'staff-001', NULL, 'Fenbendazole', 'Oral', '2025-11-30 00:00:00', NULL, NULL, NULL, '2026-05-30 00:00:00', 1, NULL, 1, 0, 0, '2026-02-03 21:30:26.876166', NULL);
INSERT INTO dewormings (id, clinic_id, patient_id, product_name, created_at, staff_id, deworming_id, deworming_name, type, admin_date, batch, expiry_date, notes, next_due_date, reminder_enabled, reminder_interval, billable, cost, admin_fee, updated_at, items) VALUES ('dew-006', 'clinic-demo', 'pet-006', 'Fenbendazole', '2026-02-03 20:59:47.263528', 'staff-001', NULL, 'Fenbendazole', 'Oral', '2025-09-15 00:00:00', NULL, NULL, NULL, '2026-03-15 00:00:00', 1, NULL, 1, 0, 0, '2026-02-03 21:30:26.876166', NULL);
INSERT INTO dewormings (id, clinic_id, patient_id, product_name, created_at, staff_id, deworming_id, deworming_name, type, admin_date, batch, expiry_date, notes, next_due_date, reminder_enabled, reminder_interval, billable, cost, admin_fee, updated_at, items) VALUES ('dew-001', 'clinic-demo', 'pet-001', 'Test Deworming', '2026-02-03 20:59:47.263528', 'staff-001', NULL, 'Test Deworming', 'Oral', '2026-02-01', NULL, NULL, NULL, '2026-05-01 00:00:00', 1, NULL, 1, 0, 0, '2026-02-03 21:30:26.876166', NULL);
INSERT INTO dewormings (id, clinic_id, patient_id, product_name, created_at, staff_id, deworming_id, deworming_name, type, admin_date, batch, expiry_date, notes, next_due_date, reminder_enabled, reminder_interval, billable, cost, admin_fee, updated_at, items) VALUES ('dew-007', 'clinic-demo', 'pet-007', 'Pyrantel Pamoate', '2026-02-03 20:59:47.263528', 'staff-001', NULL, 'Pyrantel Pamoate', 'Oral', '2025-11-10 00:00:00', NULL, NULL, NULL, '2026-05-10 00:00:00', 1, NULL, 1, 0, 0, '2026-02-03 21:30:26.876166', NULL);
INSERT INTO dewormings (id, clinic_id, patient_id, product_name, created_at, staff_id, deworming_id, deworming_name, type, admin_date, batch, expiry_date, notes, next_due_date, reminder_enabled, reminder_interval, billable, cost, admin_fee, updated_at, items) VALUES ('dew-008', 'clinic-demo', 'pet-008', 'Fenbendazole', '2026-02-03 20:59:47.263528', 'staff-001', NULL, 'Fenbendazole', 'Oral', '2025-10-05 00:00:00', NULL, NULL, NULL, '2026-04-05 00:00:00', 1, NULL, 1, 0, 0, '2026-02-03 21:30:26.876166', NULL);
INSERT INTO dewormings (id, clinic_id, patient_id, product_name, created_at, staff_id, deworming_id, deworming_name, type, admin_date, batch, expiry_date, notes, next_due_date, reminder_enabled, reminder_interval, billable, cost, admin_fee, updated_at, items) VALUES ('dew-009', 'clinic-demo', 'pet-009', 'Pyrantel Pamoate', '2026-02-03 20:59:47.263528', 'staff-001', NULL, 'Pyrantel Pamoate', 'Oral', '2025-09-20 00:00:00', NULL, NULL, NULL, '2026-03-20 00:00:00', 1, NULL, 1, 0, 0, '2026-02-03 21:30:26.876166', NULL);
INSERT INTO dewormings (id, clinic_id, patient_id, product_name, created_at, staff_id, deworming_id, deworming_name, type, admin_date, batch, expiry_date, notes, next_due_date, reminder_enabled, reminder_interval, billable, cost, admin_fee, updated_at, items) VALUES ('dew-010', 'clinic-demo', 'pet-010', 'Fenbendazole', '2026-02-03 20:59:47.263528', 'staff-001', NULL, 'Fenbendazole', 'Oral', '2025-12-20 00:00:00', NULL, NULL, NULL, '2026-06-20 00:00:00', 1, NULL, 1, 0, 0, '2026-02-03 21:30:26.876166', NULL);
INSERT INTO dewormings (id, clinic_id, patient_id, product_name, created_at, staff_id, deworming_id, deworming_name, type, admin_date, batch, expiry_date, notes, next_due_date, reminder_enabled, reminder_interval, billable, cost, admin_fee, updated_at, items) VALUES ('dew-011', 'clinic-demo', 'pet-011', 'Pyrantel Pamoate', '2026-02-03 20:59:47.263528', 'staff-001', NULL, 'Pyrantel Pamoate', 'Oral', '2025-10-25 00:00:00', NULL, NULL, NULL, '2026-04-25 00:00:00', 1, NULL, 1, 0, 0, '2026-02-03 21:30:26.876166', NULL);
INSERT INTO dewormings (id, clinic_id, patient_id, product_name, created_at, staff_id, deworming_id, deworming_name, type, admin_date, batch, expiry_date, notes, next_due_date, reminder_enabled, reminder_interval, billable, cost, admin_fee, updated_at, items) VALUES ('dew-012', 'clinic-demo', 'pet-012', 'Fenbendazole', '2026-02-03 20:59:47.263528', 'staff-001', NULL, 'Fenbendazole', 'Oral', '2025-11-05 00:00:00', NULL, NULL, NULL, '2026-05-05 00:00:00', 1, NULL, 1, 0, 0, '2026-02-03 21:30:26.876166', NULL);
INSERT INTO dewormings (id, clinic_id, patient_id, product_name, created_at, staff_id, deworming_id, deworming_name, type, admin_date, batch, expiry_date, notes, next_due_date, reminder_enabled, reminder_interval, billable, cost, admin_fee, updated_at, items) VALUES ('dew-013', 'clinic-demo', 'pet-001', 'Pyrantel Pamoate', '2026-02-03 20:59:47.263528', 'staff-001', NULL, 'Pyrantel Pamoate', 'Oral', '2026-01-15 00:00:00', NULL, NULL, NULL, '2026-07-15 00:00:00', 1, NULL, 1, 0, 0, '2026-02-03 21:30:26.876166', NULL);
INSERT INTO dewormings (id, clinic_id, patient_id, product_name, created_at, staff_id, deworming_id, deworming_name, type, admin_date, batch, expiry_date, notes, next_due_date, reminder_enabled, reminder_interval, billable, cost, admin_fee, updated_at, items) VALUES ('dew-014', 'clinic-demo', 'pet-003', 'Pyrantel Pamoate', '2026-02-03 20:59:47.263528', 'staff-001', NULL, 'Pyrantel Pamoate', 'Oral', '2026-01-20 00:00:00', NULL, NULL, NULL, '2026-07-20 00:00:00', 1, NULL, 1, 0, 0, '2026-02-03 21:30:26.876166', NULL);
INSERT INTO diagnoses (id, clinic_id, patient_id, diagnosis_name, notes, diagnosed_at, created_at, diagnosis, diagnosis_date, diagnosis_time, issue_type, diagnosed_by, visit_type, reason_for_visit, subjective, objective, differentials, diagnostic_certainty, attachments) VALUES ('b2713755-3625-48e9-ad94-2e32381fe685', 'clinic-demo', 'pet-001', 'Test Diagnosis', 'Test notes', '2026-02-09 12:19:52.840531', '2026-02-09 12:19:52.840531', 'Test Diagnosis', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO diagnoses (id, clinic_id, patient_id, diagnosis_name, notes, diagnosed_at, created_at, diagnosis, diagnosis_date, diagnosis_time, issue_type, diagnosed_by, visit_type, reason_for_visit, subjective, objective, differentials, diagnostic_certainty, attachments) VALUES ('2da37109-d848-49f6-a195-2e8ffb182dd7', 'clinic-demo', 'pet-003', 'D', 'D', '2026-02-05 13:13:00', '2026-02-05 13:14:06.672827', 'D', '2026-02-05', '18:13', 'Acute', 'Dr. Sarah Johnson', 'Follow-up', 'ASD', '{"duration": "SD", "ownerReported": "DSD", "appetiteActivity": "SD", "behavioralChanges": "SD"}', '{"vitals": "HR: D, CRT: D, Temp: D, MM: D, Weight: D, RR: D | D", "examNotes": "D", "observableSigns": "D"}', NULL, 'medium', NULL);
INSERT INTO diagnoses (id, clinic_id, patient_id, diagnosis_name, notes, diagnosed_at, created_at, diagnosis, diagnosis_date, diagnosis_time, issue_type, diagnosed_by, visit_type, reason_for_visit, subjective, objective, differentials, diagnostic_certainty, attachments) VALUES ('4f81ddeb-896c-42cc-a22f-eb14061eee7d', 'clinic-demo', 'pet-004', 'sd', 'sd', '2026-02-05 16:31:00', '2026-02-05 16:31:23.629349', 'sd', '2026-02-05', '21:31', 'Acute', 'Dr. Smith', 'Consult', NULL, '{"duration": "d", "ownerReported": "sd", "appetiteActivity": "sd", "behavioralChanges": "sd"}', '{"vitals": "HR: sd, CRT: sd, Temp: sd, MM: sd, Weight: sdsd, RR: sd, Respiration: sd | sd", "examNotes": "sd", "observableSigns": "sd"}', NULL, 'medium', NULL);
INSERT INTO diagnoses (id, clinic_id, patient_id, diagnosis_name, notes, diagnosed_at, created_at, diagnosis, diagnosis_date, diagnosis_time, issue_type, diagnosed_by, visit_type, reason_for_visit, subjective, objective, differentials, diagnostic_certainty, attachments) VALUES ('1d3c708e-e27c-4a5f-958a-0b53471fbc89', 'clinic-demo', 'pet-001', 'Test Diagnosis', 'Test notes', '2026-02-09 15:26:19.02426', '2026-02-09 15:26:19.02426', 'Test Diagnosis', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO diagnoses (id, clinic_id, patient_id, diagnosis_name, notes, diagnosed_at, created_at, diagnosis, diagnosis_date, diagnosis_time, issue_type, diagnosed_by, visit_type, reason_for_visit, subjective, objective, differentials, diagnostic_certainty, attachments) VALUES ('6a52e316-d665-4d85-bf94-fa356132b09e', 'clinic-demo', 'pet-004', 'sd', 'sd', '2026-02-05 16:31:00', '2026-02-05 16:31:29.558961', 'sd', '2026-02-05', '21:31', 'Acute', 'Dr. Smith', 'Consult', NULL, '{"duration": "d", "ownerReported": "sd", "appetiteActivity": "sd", "behavioralChanges": "sd"}', '{"vitals": "HR: sd, CRT: sd, Temp: sd, MM: sd, Weight: sdsd, RR: sd, Respiration: sd | sd", "examNotes": "sd", "observableSigns": "sd"}', NULL, 'medium', NULL);
INSERT INTO diagnoses (id, clinic_id, patient_id, diagnosis_name, notes, diagnosed_at, created_at, diagnosis, diagnosis_date, diagnosis_time, issue_type, diagnosed_by, visit_type, reason_for_visit, subjective, objective, differentials, diagnostic_certainty, attachments) VALUES ('a8841621-4415-46e4-a5d4-371265ee3412', 'clinic-demo', 'pet-001', 'Test Diagnosis', 'Test notes', '2026-02-05 17:08:15.641728', '2026-02-05 17:08:15.641728', 'Test Diagnosis', '2026-02-05', '17:08', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO diagnoses (id, clinic_id, patient_id, diagnosis_name, notes, diagnosed_at, created_at, diagnosis, diagnosis_date, diagnosis_time, issue_type, diagnosed_by, visit_type, reason_for_visit, subjective, objective, differentials, diagnostic_certainty, attachments) VALUES ('ced0a400-ce9d-46a7-91f2-a30c99d6620d', 'clinic-demo', 'pet-005', 'asd', 'asdas', '2026-02-08 10:51:00', '2026-02-08 10:51:59.897188', 'asd', '2026-02-08', '15:51', 'Chronic', 'Dr. Michael Chen', 'Follow-up', 'asdas', '{"duration": "asd", "ownerReported": "asdaasdada", "appetiteActivity": "asdad", "behavioralChanges": "ad"}', '{"vitals": "HR: av, CRT: asdwe, Temp: 34, MM: ad, Teeth: w34, Weight: dfds, RR: ads, Respiration: ewew4 | HR: av, CRT: asdwe, Temp: 34, MM: ad, Teeth: w34, Weight: dfds, RR: ads, Respiration: ewew4 | HR: av, CRT: asdwe, Temp: 34, MM: ad, Teeth: w34, Weight: dfds, RR: ads, Respiration: ewew4 | HR: av, CRT: asdwe, Temp: 34, MM: ad, Teeth: w34, Weight: dfds, RR: ads, Respiration: ewew4 | HR: av, CRT: asdwe, Temp: 34, MM: ad, Teeth: w34, Weight: dfds, RR: ads, Respiration: ewew4 | HR: av, CRT: asdwe, Temp: 34, MM: ad, Teeth: w34, Weight: dfds, RR: ads, Respiration: ewew4 | fsfsd", "examNotes": "dasdasd", "observableSigns": "fsd"}', '["sdadsf"]', 'medium', '[{"id": "1770547916089", "uri": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAABAAAAAYACAIAAABn4K39AACtpmNhQlgAAK2manVtYgAAAB5qdW1kYzJwYQARABCAAACqADibcQNjMnBhAAAANvRqdW1iAAAAR2p1bWRjMm1hABEAEIAAAKoAOJtxA3VybjpjMnBhOjFiNTM2NGU0LTRlNDctNGM0Yi1hODAzLTNlNmIwMzMxZDZkNAAAAAHBanVtYgAAAClqdW1kYzJhcwARABCAAACqADibcQNjMnBhLmFzc2VydGlvbnMAAAAA5Wp1bWIAAAApanVtZGNib3IAEQAQgAAAqgA4m3EDYzJwYS5hY3Rpb25zLnYyAAAAALRjYm9yoWdhY3Rpb25zgqNmYWN0aW9ubGMycGEuY3JlYXRlZG1zb2Z0d2FyZUFnZW50v2RuYW1lZkdQVC00b/9xZGlnaXRhbFNvdXJjZVR5cGV4Rmh0dHA6Ly9jdi5pcHRjLm9yZy9uZXdzY29kZXMvZGlnaXRhbHNvdXJjZXR5cGUvdHJhaW5lZEFsZ29yaXRobWljTWVkaWGhZmFjdGlvbm5jMnBhLmNvbnZlcnRlZAAAAKtqdW1iAAAAKGp1bWRjYm9yABEAEIAAAKoAOJtxA2MycGEuaGFzaC5kYXRhAAAAAHtjYm9ypWpleGNsdXNpb25zgaJlc3RhcnQYIWZsZW5ndGgZNyZkbmFtZW5qdW1iZiBtYW5pZmVzdGNhbGdmc2hhMjU2ZGhhc2hYIHohfvTIIXyWtWbIhELSudorVGEISbBxe8QBYQ6DscrqY3BhZEgAAAAAAAAAAAAAAe1qdW1iAAAAJ2p1bWRjMmNsABEAEIAAAKoAOJtxA2MycGEuY2xhaW0udjIAAAABvmNib3Kmamluc3RhbmNlSUR4LHhtcDppaWQ6NzA0MDdlYmYtMzFjMy00NjNkLWFkODMtYjdlZjJmMjM3NTU2dGNsYWltX2dlbmVyYXRvcl9pbmZvv2RuYW1lZ0NoYXRHUFR3b3JnLmNvbnRlbnRhdXRoLmMycGFfcnNlMC4wLjD/aXNpZ25hdHVyZXhNc2VsZiNqdW1iZj0vYzJwYS91cm46YzJwYToxYjUzNjRlNC00ZTQ3LTRjNGItYTgwMy0zZTZiMDMzMWQ2ZDQvYzJwYS5zaWduYXR1cmVyY3JlYXRlZF9hc3NlcnRpb25zgqJjdXJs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AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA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ACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAjinilklSKVHeFgkiqwJRsBsEdjgg/QigCSgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAyda1yHR7zTo72KVbW8kMH2sY8uGU42K/cbySAemQAeWFAGnNGs0LxSDKOpVh6g0AYngOC5s/Buj2d/u+12dutrKW6s0Y2Fvx25/GgBPCOnTWX9s3F0mye/1Ke4I/2RiKM/jHEh/GgC1Za1De65e6baxTSCyVfPuQB5SSHkRZzkvtwxAGACMnJxQBq0AFABQAUAFABQAUAFABQAUAFABQAUAFABQAUAFABQAUAFABQAUAFABQAUAFABQAUAFABQAUAFABQAUAFABQAhIAJJAA5JNAFe5gtNTsJILiOG6s7hCrowDpIpHT0INAElrCttbRQIzskahVLuXbA6ZY8k+55oAwvE3iy20K+tLIWGp6nfXPzC306385o0zjfJyAi54yT6+hwAUbvxsLaCR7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CgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKACgAoAKAP/2QAABeZqdW1iAAAALGp1bWRjYm9yABEAEIAAAKoAOJtxA2MycGEuaW5ncmVkaWVudC52MwAAAAWyY2JvcqhscmVsYXRpb25zaGlwaHBhcmVudE9maGRjOnRpdGxlaWltYWdlLnBuZ2lkYzpmb3JtYXRjcG5ncXZhbGlkYXRpb25SZXN1bHRzoW5hY3RpdmVNYW5pZmVzdKNnc3VjY2Vzc4WjZGNvZGV4HWNsYWltU2lnbmF0dXJlLmluc2lkZVZhbGlkaXR5Y3VybHhNc2VsZiNqdW1iZj0vYzJwYS91cm46YzJwYToxYjUzNjRlNC00ZTQ3LTRjNGItYTgwMy0zZTZiMDMzMWQ2ZDQvYzJwYS5zaWduYXR1cmVrZXhwbGFuYXRpb251Y2xhaW0gc2lnbmF0dXJlIHZhbGlko2Rjb2RleBhjbGFpbVNpZ25hdHVyZS52YWxpZGF0ZWRjdXJseE1zZWxmI2p1bWJmPS9jMnBhL3VybjpjMnBhOjFiNTM2NGU0LTRlNDctNGM0Yi1hODAzLTNlNmIwMzMxZDZkNC9jMnBhLnNpZ25hdHVyZWtleHBsYW5hdGlvbnVjbGFpbSBzaWduYXR1cmUgdmFsaWSjZGNvZGV4GWFzc2VydGlvbi5oYXNoZWRVUkkubWF0Y2hjdXJseF5zZWxmI2p1bWJmPS9jMnBhL3VybjpjMnBhOjFiNTM2NGU0LTRlNDctNGM0Yi1hODAzLTNlNmIwMzMxZDZkNC9jMnBhLmFzc2VydGlvbnMvYzJwYS5hY3Rpb25zLnYya2V4cGxhbmF0aW9ueD5oYXNoZWQgdXJpIG1hdGNoZWQ6IHNlbGYjanVtYmY9YzJwYS5hc3NlcnRpb25zL2MycGEuYWN0aW9ucy52MqNkY29kZXgZYXNzZXJ0aW9uLmhhc2hlZFVSSS5tYXRjaGN1cmx4XXNlbGYjanVtYmY9L2MycGEvdXJuOmMycGE6MWI1MzY0ZTQtNGU0Ny00YzRiLWE4MDMtM2U2YjAzMzFkNmQ0L2MycGEuYXNzZXJ0aW9ucy9jMnBhLmhhc2guZGF0YWtleHBsYW5hdGlvbng9aGFzaGVkIHVyaSBtYXRjaGVkOiBzZWxmI2p1bWJmPWMycGEuYXNzZXJ0aW9ucy9jMnBhLmhhc2guZGF0YaNkY29kZXgYYXNzZXJ0aW9uLmRhdGFIYXNoLm1hdGNoY3VybHhdc2VsZiNqdW1iZj0vYzJwYS91cm46YzJwYToxYjUzNjRlNC00ZTQ3LTRjNGItYTgwMy0zZTZiMDMzMWQ2ZDQvYzJwYS5hc3NlcnRpb25zL2MycGEuaGFzaC5kYXRha2V4cGxhbmF0aW9ub2RhdGEgaGFzaCB2YWxpZG1pbmZvcm1hdGlvbmFsgGdmYWlsdXJlgGppbnN0YW5jZUlEeCx4bXA6aWlkOmNhZjhhM2E5LWQ3ZDItNDNjMy04NmExLWJhYTFlMWIwNDUyM25hY3RpdmVNYW5pZmVzdKNjdXJseD5zZWxmI2p1bWJmPS9jMnBhL3VybjpjMnBhOjFiNTM2NGU0LTRlNDctNGM0Yi1hODAzLTNlNmIwMzMxZDZkNGNhbGdmc2hhMjU2ZGhhc2hYICj+QssDUG6AcjKKBmIQRnOWvvWtEnx1amTpiQT1XulkbmNsYWltU2lnbmF0dXJlo2N1cmx4TXNlbGYjanVtYmY9L2MycGEvdXJuOmMycGE6MWI1MzY0ZTQtNGU0Ny00YzRiLWE4MDMtM2U2YjAzMzFkNmQ0L2MycGEuc2lnbmF0dXJlY2FsZ2ZzaGEyNTZkaGFzaFgg99wTwMkkcmeSLiAQcHhDVYKigdaXO2u3qpgR9obk7AVpdGh1bWJuYWlsomN1cmx4NHNlbGYjanVtYmY9YzJwYS5hc3NlcnRpb25zL2MycGEudGh1bWJuYWlsLmluZ3JlZGllbnRkaGFzaFggMMyJxuWHEpwE4GKGJRihdHoJz5P0g69tjcwkJfZgp7cAAADManVtYgAAAClqdW1kY2JvcgARABCAAACqADibcQNjMnBhLmFjdGlvbnMudjIAAAAAm2Nib3KhZ2FjdGlvbnOBomZhY3Rpb25rYzJwYS5vcGVuZWRqcGFyYW1ldGVyc79raW5ncmVkaWVudHOBomN1cmx4LXNlbGYjanVtYmY9YzJwYS5hc3NlcnRpb25zL2MycGEuaW5ncmVkaWVudC52M2RoYXNoWCC0FzME6bPyE3yFoPlPxUgjoa5XKO+0UIWgrhpjJYPMsf8AAACtanVtYgAAAChqdW1kY2JvcgARABCAAACqADibcQNjMnBhLmhhc2guZGF0YQAAAAB9Y2JvcqVqZXhjbHVzaW9uc4GiZXN0YXJ0GCFmbGVuZ3RoGa2yZG5hbWVuanVtYmYgbWFuaWZlc3RjYWxnZnNoYTI1NmRoYXNoWCB6IX70yCF8lrVmyIRC0rnaK1RhCEmwcXvEAWEOg7HK6mNwYWRKAAAAAAAAAAAAAAAAAr9qdW1iAAAAJ2p1bWRjMmNsABEAEIAAAKoAOJtxA2MycGEuY2xhaW0udjIAAAACkGNib3Knamluc3RhbmNlSUR4LHhtcDppaWQ6YTg2NGQ1N2EtZTQ1YS00YTZkLWE4ZTgtNTk5OTdjYTg0OTkzdGNsYWltX2dlbmVyYXRvcl9pbmZvv2RuYW1lZ0NoYXRHUFR3b3JnLmNvbnRlbnRhdXRoLmMycGFfcnNlMC4wLjD/aXNpZ25hdHVyZXhNc2VsZiNqdW1iZj0vYzJwYS91cm46YzJwYTpiNTQxMTkzMC0xNzA0LTQyMGYtYjllOC01YzQwN2MxNjMzOTcvYzJwYS5zaWduYXR1cmVyY3JlYXRlZF9hc3NlcnRpb25zhKJjdXJseDRzZWxmI2p1bWJmPWMycGEuYXNzZXJ0aW9ucy9jMnBhLnRodW1ibmFpbC5pbmdyZWRpZW50ZGhhc2hYIDDMicblhxKcBOBihiUYoXR6Cc+T9IOvbY3MJCX2YKe3omN1cmx4LXNlbGYjanVtYmY9YzJwYS5hc3NlcnRpb25zL2MycGEuaW5ncmVkaWVudC52M2RoYXNoWCC0FzME6bPyE3yFoPlPxUgjoa5XKO+0UIWgrhpjJYPMsaJjdXJseCpzZWxmI2p1bWJmPWMycGEuYXNzZXJ0aW9ucy9jMnBhLmFjdGlvbnMudjJkaGFzaFgg76oVq2HAi5wBWyLxe69uTPEZja29c3qPnVD8IL89up6iY3VybHgpc2VsZiNqdW1iZj1jMnBhLmFzc2VydGlvbnMvYzJwYS5oYXNoLmRhdGFkaGFzaFggSYX4piE6waoUoWJAzbtzsL6GY9vbWDAtdljyJiOmjvZoZGM6dGl0bGVpaW1hZ2UucG5nc3JlZGFjdGVkX2Fzc2VydGlvbnOAY2FsZ2ZzaGEyNTYAADL3anVtYgAAAChqdW1kYzJjcwARABCAAACqADibcQNjMnBhLnNpZ25hdHVyZQAAADLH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AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAPZYQBNb9OB6VaEmsE85ggLG9feHGDKeKQbnIUjfXdLshMj3QfILcx6H6Dsihq01GdS8g1l+Gaxzqeg365/N4QIe18VwQrwcAAEAAElEQVR4nOzddXwU1xYH8HNnVuKEEEGDu7s7xaVAsQKVV2+xllKgBWqUCi1QoAUKBdriUqC4u7sGSQgB4u5Zmbnvj9ndbIInu7H9fT99vGSzOzNrM+dcOZfJskwAAAAAAFCkMSJORERCPh8IAAAAAADYEVP+5ebfkQAAAAAAABRh3JwDmCABAAAAAAAo2rj1L0gAAAAAAACKNmb+lxESAAAAAAAAh4IEAAAAAADAgSABAAAAAAAo2rj1NABVPh4IAAAAAADkFVMOgB4AAAAAAAAHggQAAAAAAMCBIAEAAAAAAHAgSAAAAAAAABwIEgAAAAAAAAeCBAAAAAAAwIEgAQAAAAAAcCBIAAAAAAAAHAgSAAAAAAAAB4IEAAAAAADAgSABAAAAAABwIEgAAAAAAAAcCBIAAAAAAAAHggQAAAAAAMCBIAEAAAAAAHAgSAAAAAAAABwIEgAAAAAAAAeCBAAAAAAAwIEgAQAAAAAAcCBIAAAAAAAAHAgSAAAAAAAAB4IEAAAAAADAgSABAAAAAABwIEgAAAAAAAAcCBIAAAAAAAAHggQAAAAAAMCBIAEAAAAAAHAgSAAAAAAAABwIEgAAAAAAAAeCBAAAAAAAwIEgAQAAAAAAcCBIAAAAAAAAHAgSAAAAAAAAB4IEAAAAAADAgSABAAAAAABwIEgAAAAAAAAcCBIAAAAAAAAHggQAAAAAAMCBIAEAAAAAAHAgSAAAAAAAABwIEgAAAAAAAAeCBAAAAAAAwIEgAQAAAAAAcCBIAAAAAAAAHAgSAAAAAAAAB4IEAAAAAADAgSABAAAAAABwIEgAAAAAAAAcCBIAAAAAAAAHggQAAAAAAMCBIAEAAAAAAHAgSAAAAAAAABwIEgAAAAAAAAeCBAAAAAAAwIEgAQAAAAAAcCBIAAAAAAAAHAgSAAAAAAAAB4IEAAAAAADAgSABAAAAAABwIEgAAAAAAAAcCBIAAAAAAAAHggQAAAAAAMCBIAEAAAAAAHAgSAAAAAAAABwIEgAAAAAAAAeCBAAAAAAAwIEgAQAAAAAAcCBIAAAAAAAAHAgSAAAAAAAAB4IEAAAAAADAgSABAAAAAABwIEgAAAAAAAAcCBIAAAAAAAAHggQAAAAAAMCBIAEAAAAAAHAgSAAAAAAAABwIEgAAAAAAAAeCBAAAAAAAwIEgAQAAAAAAcCBIAAAAAAAAHAgSAAAAAAAAB4IEAAAAAADAgSABAAAAAABwIEgAAAAAAAAcCBIAAAAAAAAHggQAAAAAAMCBIAEAAAAAAHAgSAAAAAAAABwIEgAAAAAAAAeCBAAAAAAAwIEgAQAAAAAAcCBIAAAAAAAAHAgSAAAAAAAAB4IEAAAAAADAgSABAAAAAABwIEgAAAAAAAAcCBIAAAAAAAAHggQAAAAAAMCBIAEAAAAAAHAgSAAAAAAAABwIEgAAAAAAAAeCBAAAAAAAwIEgAQAAAAAAcCBIAAAAAAAAHAgSAAAAAAAAB4IEAAAAAADAgSABAAAAAABwIEgAAAAAAAAcCBIAAAAAAAAHggQAAAAAAMCBIAEAAAAAAHAgSAAAAAAAABwIEgAAAAAAAAeCBAAAAAAAwIEgAQAAAAAAcCBIAAAAAAAAHAgSAAAAAAAAB4IEAAAAAADAgSABAAAAAABwIEgAAAAAAAAcCBIAAAAAAAAHggQAAAAAAMCBIAEAAAAAAHAgSAAAAAAAABwIEgAAAAAAAAeCBAAAAAAAwIEgAQAAAAAAcCBIAAAAAAAAHAgSAAAAAAAAB4IEAAAAAADAgSABAAAAAABwIEgAAAAAAAAcCBIAAAAAAAAHggQAAAAAAMCBIAEAAAAAAHAgSAAAAAAAABwIEgAAAAAAAAeCBAAAAAAAwIEgAQAAAAAAcCBIAAAAAAAAHAgSAAAAAAAAB4IEAAAAAADAgSABAAAAAABwIEgAAAAAAAAcCBIAAAAAAAAHggQAAAAAAMCBIAEAAAAAAHAgSAAAAAAAABwIEgAAAAAAAAeCBAAAAAAAwIEgAQAAAAAAcCBIAAAAAAAAHAgSAAAAAAAAB4IEAAAAAADAgSABAAAAAABwIEgAAAAAAAAcCBIAAAAAAAAHggQAAAAAAMCBIAEAAAAAAHAgSAAAAAAAABwIEgAAAAAAAAeCBAAAAAAAwIEgAQAAAAAAcCBIAAAAAAAAHAgSAAAAAAAAB4IEAAAAAADAgSABAAAAAABwIEgAAAAAAAAcCBIAAAAAAAAHggQAAAAAAMCBIAEAAAAAAHAgSAAAAAAAABwIEgAAAAAAAAeCBAAAAAAAwIEgAQAAAAAAcCBIAAAAAAAAHAgSAAAAAAAAB4IEAAAAAADAgSABAAAAAABwIEgAAAAAAAAcCBIAAAAAAAAHggQAAAAAAMCBIAEAAAAAAHAgSAAAAAAAABwIEgAAAAAAAAeCBAAAAAAAwIEgAQAAAAAAcCBIAAAAAAAAHAgSAAAAAAAAB4IEAAAAAADAgSABAAAAAABwIEgAAAAAAAAcCBIAAAAAAAAHggQAAAAAAMCBIAEAAAAAAHAgSAAAAAAAABwIEgAAAAAAAAeCBAAAAAAAwIEgAQAAAAAAcCBIAAAAAAAAHAgSAAAAAAAAB4IEAAAAAADAgSABAAAAAABwIEgAAAAAAAAcCBIAAAAAAAAHggQAAAAAAMCBIAEAAAAAAHAgSAAAAAAAABwIEgAAAAAAAAeCBAAAAAAAwIEgAQAAAAAAcCBIAAAAAAAAHAgSAAAAAAAAB4IEAAAAAADAgSABAAAAAABwIEgAAAAAAAAcCBIAAAAAAAAHggQAAAAAAMCBIAEAAAAAAHAgSAAAAAAAABwIEgAAAAAAAAeCBAAAAAAAwIEgAQAAAAAAcCBIAAAAAAAAHAgSAAAAAAAAB4IEAAAAAADAgSABAAAAAABwIEgAAAAAAAAcCBIAAAAAAAAHggQAAAAAAMCBIAEAAAAAAHAgSAAAAAAAABwIEgAAAAAAAAeCBAAAAAAAwIEgAQAAAAAAcCBIAAAAAAAAHAgSAAAAAAAAB4IEAAAAAADAgSABAAAAAABwIEgAAAAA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t1VV1WYVLwlEAmI0FhsfN+kmAC1Nzbfc+plk6cFzf5cWDgCYWWhLV37s4x/XVvvPlTYiJa588jM39/f1a5knIn7u85876eST9DtjTVX1TR+5SUBBVdT/95VvPvfcU/qtp4GII8MjN77r3T6fBzHzS7mz/EckilJra6vR6Tgx7ev99FOPHzxwGBFvvvVmAK4LTUrODQBVpaeffObd737nqaef8uMf/mhoeBgAALC9rfV73/3O7b/57ZatG7SxJNqixGeccSoA3HLrrXt27QJEM8/syiytVSsUCvu8XqPTMovWpqbf3/GHlpYmAkprQloqnw7jAICZgrY+9Msvv/rEk4+JophbG8QcPnjg/335y6l8s7yi/Nvf/HZVdaUe5xIQP/CBj3R0tgLAs889+/Of/1DX/nQiAoQXXnj+9l/9Tnti6u+XTEseWygCQMQNGzYYnZA50Wa+PvbEk4i4ed0Gm91udIpMh5K9AQDw6ivbPnzTh7ds2fT2d7x9167dRCSK4lVXXH7PfX957/vfZ7M7iMhqkc4976xnn3/xN7/4ldbMY/AfkEUqqQAQDAaDIXOtASoIePGFl/79gX+cdPJWREzuycDDfpYWDgCYKWjl7i233KIoCqWNQ8wVv/zFL+69//7Uwy1bt9z88U9ZLZaMn6h7dfeHPvIBAPQH/J/+zC1Bf1DvK6WVDd//wf95vd60gUCplSI4BmAntm7deqOTMA9/vv9PROQqLcuJjgtDpFYKAoD+o/2/++3vTt6y+eorr37yySeDwVBDbd2PfvDD7//gewhQW1NXWlJ0443viClx0GFDaDNTFZWIAgF/JBIxOCmpUT4IHe0dP//pL+6+986uFV1c41/KOABgxlOJEODQocNPPv2EKIo5M/onTVyO3/TBD+/atStVHf7Ix266+qoMryRos1j/80tfcZWWENFXv/qt5599JgtLNmifxsGDB3/y458QzdpExDEAOyYttl+/fn2B/pPjF0/7tm/f/kpclp1O54VXXArJai6bScurEVFADIbDf/nbXy668PxTTz751s/c2j8w8K4bb7zls595/wfe/1///eW9e14XEHMwa18UbVdGvz8QjUWNSgNqK/sQIcD6deu/8fVvPfzwI++88R0FzgKtf86ohDHDcQDATIAIAO664w/RSDQXm/81Q8ND173phoH+fi1DtVptX/v6V1Zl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zcfM1EoE/bYY8N2c2bG4004jPvn0E3O/nVtQX9E5LyzDrCdsADARxXXdhfMWQLFd721QXV1z2a+vCDYEDiEiP9+/DkUedq089+xzV115ZYFeEhnJGKbdGL3tKCFlEaYjIvruu3mPPfYkAISe+Fc8EICgV69eX035qp2m2BUrVp585qmLvy/05vDcxXRd2ABgIkomk6mrqwtbCp/nnn7i5RdeMY0yi7xmENHypcuLOeL68M//96/f/f760G0zhmlv0G9gA3vstucee4yHwrKXdkOTev75Z1atWt3eA0ULBE20zdajnnziiXYa4ctPP992zHY33Pin2to60/u4nQZimOjDBgATUVKpVINvAIQ8R5vudeecd071mur225KsOc2GcF23/UfcAIz685cb/nTDDX9RygtZGoZpT0ykS2udSMSPPeEEIURxcnJmzpj5xGOPF2GgSGG2IDzuuOOPOfqIdhqitqb6d9f+fsTIYW++9S4CKK3ZDGC6JmwAMBElnUmlU2mA0PV/IABEWLli5c9+fr5SqvirhetGS8kO9iiA66//3T/+fqtWKmSBGKadMb3ITjj2hHG77CSw3ddNBCDSL7/2WmNjY3uPFRnQ1AUIgQBw330PJxPJdhkGAQCWL1t56KEHPvzQI9KUBLANwHQ92ABgoggiNjY2ZrPZiDTBNqvDc8899cRjTwghirxaRHOzDhMM+e3vr/3v/93OcQCmK9CrV69f/vrXsVh7VanmMImGb7w68dWJr0EE6qCKgt+fBxGJoFv38sefbZdEIHMtEUF56qxzzvr3//1HCGEqg9tjOIaJLGwAMJHDTMNr1qzSpCEyNXAmD/iyyy9bMH8+IravXdL8rCmSBgARIILneldc/et//fPfnutCV9FUmC6If0sedfQxx55wTDHGQ/CU9/xLLzXfh6RzQwBoJhYiOuzAQ3bffY/2GokAEbTWl11y6a9+9ct0Os02ANPVYAOAiR5EALDkh8UQpR7YxjW1avWqn597LhH5+0i222i5H1HWqY1k6VTm6quvuPLKq2pqakz/1giLzDAbh/+VlkL89rrf9uzTuzgDvvTCc1/PmAFRDQO2AwSQ23Yd//znG9pxJAIA0ES33nrbwQcfNGfObMT2ndYZJlKwAcBEDjP7z5wxC4IKvIhARAD49ltv//631wFg+3Xo7libVCKC66l//eufxxx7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1qFL/7zWmTqTm2q+mz/v+Wee+2zSZ4u/X1xTU5NKp6SU5d27DRw4cLvtxpx0wolbbz1i7QfRTz31zOTJU5KJhEfKkrHtx46eMGFCIpHw/RHBWACgPO/vN/191arVGrTredKyTjrxJ+PH7ZI7mtb6vfff/eqrKVoRotKuPva4E4YOHwIAc+bMue/++957593vlyxubGySQpSVlQ0astVxxx531hlnJJPJddl4BCiQtHrnvQ+efOLxyVOnLF78QzaTsSysrKradvTo88+9YM8994gnYpYjjfefAIhAoGgzrpIb64vPv3jq2WemTP5q8fdL6mprAaGkpKRP/75bDRp8+mmn7rXXPmsLYr/w4guffDDJiUsCAiVOOePUrYcPU8p78cWX7r33nilTp9XW1O240w5PPfFkRWXFBpnwTETRDBNtvvjyix4V3RHAsizHcaQQN93099Yvy285WYB5rPBl06dN22+/AxPxeDweKy0tqajo0b17t+7du5WXlZaVlsbjMVtKidirV88rrrxi5apVWmulVNDlQiulSOvf/va3AJBIJBzHtiw5dMiQBfMXaCIVCJIbrqGhYbsxY6QU8XgsFnMQcd99Jnielzua1vq5558rLSmNObG4HSstLXngvvveef/dwYOGGH+MZVuObcdijm3bjm0b745jyf+7/XalPC8nWQHmsF9M+nzo0OGIaFkyHo+XlZeVlZd169atrLw8mUxKIfr363PTjTfuvucedsyJJxLxRBwAbv37bSamUXA4rbX2PPc///nv1sO3lkIKIeLxeDweTyaT8XgsHk84jm1JKYUYPGjgY48+XvCp+JeiqanpyCOOAkDbsS1pxROJOXNnP/H4045lI2I8Ho8n4pYl99xjT89TbZ0T08HwPI+0vvDCCxBASimlQIR+/fquXLmqxSsp92/Lm9c/zrbbbguQDwAce/Qx2Wy2xUGUUkT0yisvl5SUWtIWQiIKRHzh2RdzhyKiL778YtjwrXPL35aDBy5fvvS9d9/fbbc9Lcs2DyKiQDS7lQnEnpVVd9xxh7ln1/HVfOmllwcP2koIgYjSsizLsm3HsixznJht3XTT3//05xuEELGYY1lSIFZWVNbW1rWYoHJ88fmXe+05wUQ7EVBKYVnSsqQUQgoUiIO2HPDQw4+s+26pq687/9yLLGkBAAIIgbZt2bZlWZZxplRWlP/nP/85+5yzhcCSZDIejwkhzj7rrKZUap0fb+GV9+64885kaYmU0nGceCKOiG+/9Q4RaaWazYZak6YWj7Rm3vz5Pz375z179TKfICJKIaSUUkpjUiBgZVXlJZdesnT5Mu3Pz80ugudmjzrqWASUQph/jzniyNWrV/syFHzBiKimpta2/Otj/r3++utbiHTNb64TgTAC8fFHHvU891e/+nUiWdr8O+Nr1gLxkMMO/n7xEr2274zSWuvlK5b/5KTTEsmkZclY3Ikn4qWlpcmSEsexpRBxx77kkktnfztz5DYjbcdOliQTJUkh5MMPPUKacouI/yEopbVetnTpGWec3b1HhRBCoJBS2rZlvmzm3/LyklNOPWXud9+1eeVPOvm0QuXwiceedLPZ004+1XHiUlpOLG5Z9tix261YsWKdHyDTYeAIANMBaBGlldIGE18ucPg3a8ZT4J0oDHi+8drrPz3v3OVLl5aWlKAUnuvWVNfkaqoQ0XFsO+5opVevWnPzP26ePHnyXXfeNXDgQKW1DHJXADGdTQOA2e2SNCmlCpxdLd1bFOR0mre3dt4IgEQyQU0ISjlO7OPPPrnq6t+sWLEsFot5nqs8zyMQ0kSKUSBK2/I8ddklF23Rd8DhRxyiiQS28KLiO++9e9zxJ9RVVycSCbPYpZoaPc931ElL2o6zbPnKf9x6a0kyads2aV9sJ+ZAgbJlLm02m73kkl/ed9/dWisnHvc8N5vJAKCUwihegBiLOwhi0aLvzzjjNDebPfX0UwuvvrFkUKCUUmnPjtlvv/nO7373W6VVPJEwva211pYlTWXwhjggmegipCgIJ6EQMpfLkPuICxPVoSAvH03BqBBlZaVCCNtxSGvP8xKJxNqGQwQnHtNAAKCVVp7bIhkjkUj0rOwx33YsS2TSmf59+r3z7geXXnbpimXLHMeRVpy0MslGQgjlKQJYXb3mwosurF5dc8VVa92c+P77HjrvvJ95yrNty+x3q7UmUppIWlII4Xnu9df/duutt3ZijlYqd3/l8/0KrgMRPfDg/df85rcrli21bceJSdfNKhXcvFLEYnEEWLp82VlnnD596pQ//+UvxvBoIdWKFcuPPPqESZ9+aFmWE3NAk6m71VoLgTJmI8CaNXV/+OMfthwwwOyz7hcCyQ2KAOS7FGAwdRhpW3v619IyIX+gRx565NdXX7Vi+TLLtmIxx2xPrrVWnieEsCwbhdBKV6+p/tc///XyxFceuu/BcePHaa0LLyYRWLYQUtiOTZq0XkeKJijlxZNJkUkjCiDylCeoMFOLADGZjNmOLS0LiUpKyyp6V51x5tn/e+ThWDwWT8RJ66COOp/9/+rLr5599tmPPfq/ioqKNi4X4uLvvz/siKO/njE1kUzG4nGTlaq08pQnpeXEYqT1f/79/xbM/85TXuFVazHb51rKvv3uO7/4xUVz58yxLCueSHjKczNZpfy3WrYlhEilMo/+79Evv/jiySee2nb0trm1w4hUVpYAgEQioRVp0BVVFdf+7nePPPa/eDxhWU4u1ysXkGc6OmwAMFFHCIEFyfFCCCdmA8C6ElX9/Jpmef9fTPr8/AsvWL1qZUlpCRGlU2nPze46btfdd9u9rLx7Tc2aKVOnfvLRB9l0xrZtJ2Z7nn77rbevvPKqBx96wLEdrbUplYNgzs05LfMjthEV9ZV//wcAYF4wg7SkQFTKQ4B0KvXAffe7rhKWSKfTji17VFV5rldbV+u5yrIkIGilLUu6We+Gv9yw7357J5PJgsFACJw799vTTj2lvqYmFotprVFgJp0tLUtuP3angVsObGhsmDNn9pw5sy1L1tXW1tfVoRAQFDc7jmNOp7Bs4g/X//Huu2+PxeMoHOW5JSWJY48+7fDDDuvdt099fd206dP++3//XTB/ge3Y8UQ8nc5cedWV48bvOmTo0PwHgihtCQRaKdIEim655ZZVK1dZjp1uasrladXXN1KrBCSm4yJbNvPxE5TXWYkIGNQ7mm8FmXx5rSi4mdb6fiLQGjQRaADTMKVZdopARCGIyPM8IFq4aOG1116zcvlyJ+Zk0hkIzA8isqSUlkQgrZGUvvGmP++5x+7j99jNnwf80UgIfO21N84/72fSktKSxpTNZrIEYFkyZttaUzabdRxbKf3NzG/Mwf1q27YnMHr44Ycuv/yXjQ2N8WRSua7neoMGDhy29QgprFWrls+cMaOxKRWLO7ZlWcK69ZZbRozY5qyzz9SaCvZYg6ampp///PzPP/0wFosZDRUQslk3+CAg0PXF6pWraqurpbRMfjkiWH6R1foRJGsF/zPW17rTfNpuNPTgAw+de965BBRPJIBIa5VqSgNAsiRRkki4ntvUmAIAy7Ys21Ke+m7O3KOPO+aNV18fPWa01rrQpNRB8DeYd0nIQG0lgHwPYtBaAymttTBlX/4OzQGIYCwiQFJak06lmi677LI538wqKSlJp1M5wwwAhEAphfmGOI79zltv/u/BRy667OLAKvCvOiLW1tYeeeSxX8+YWlKSVEojQiqVUp6XSMbLSko9z2toaLAdJxaPv/X2O0Z396+aqVDPu7f8A7711ltnnHnm6lWrSspLlaeyqZQlxaBBg3pW9QKEFSuWL1q0UHkqFncsy/52zrdXXHHFs889G4/HW3tbTEQlnkjccdftr098zbJtAnJdjwi08qS0OUWz08AGABN1sHnvCgB47dWJlu2UJOLxRNySllnplfIQhGUhSelm3N12G7/FFv1z8+OKFSuv++3vlixZEo/HtVJmSb7njkdOOuX43HKutXrumecuvfyyZUuXWrZlSUS0nn/+uacee/LUM04r9F0VyONLCNDWggaQX2rXsSCiyJXK+doNAil9wvEnXH31NcNHDPVc76uvJl9//R8//OA9aUnfhyfFlMlffPnZl3vtu1du8UMEz/MuvvTyZUuXx+IxT3lCyGw6s88+E/55679GjR6BKABozZrVD9z3wM233bJm9RrLkppIKxKWgIKqTQqk//DDD//93//YjgMA2XS6W/fy2/72n1PPOim3bBx00MHnnP3TIw8/8pNPP0GBjuMsW77s9v/e+feb/5aziRDBXFAARImZdHru3LmA6GazI0aMOOHEE8ZsN1aQqOrZM+cAZjoBUuZ1BfQLExt6dC8HKEzGzmtj5ktFANgqiJezsxFwbXdT3sD2DfJWJQbCGADaVH+uWL7cKIpuNrvnHnuecurJI0eOamxsfOWViffce1c2k7UsSURSiLq6+gcfemjc7uMx0ODNz5rq6osu+gUBCSk81wUA5XlDhg494/QzDzjogPLy8h+WLHn6mWeefvqp6jXVjm1r0gC5jjRQqLOaR76cPPl31/+hqbHJicWVUo4tr/3NHy7+9aXJZBwAiGjut3N/c821zz73NDhgWRYi3nrrzQcffFCfvn0KlbnHnnj8tVcnWrattSICIPI8NWrUqNPPOGPbbcd4yp0185uJEyd+9tnHWmvbtpXWQdVOyy5GP0bhRTbXHl3IQkvNkgr+A6V0LmphxJ49a/bV115DQJZlKc9FIbJZd+zYsVdfefUuu+0aj8Wrq6tff/312267beHChYgopLCFvWLZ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L/+td0fdPBgRQth5+c7/cNlXP3D2BxYsWlgUZa/XK3pFPVoyMNBuD7TrNVdFtzcxNjE+NlYW5Te+fvno6PrNZx+SNMtDCEVRFL2iLMqyqFL3aJ7WTAHiN1pIksWLF1922aUPrlnTaDSyNG02B/bb79lP4gZTf4A4ffkrX3HYy176w1tuu/6GG277j9vuuvOusU1jQ0MzlyxZsv9+zz3ilUfssdczpo8pb+doSZIkzzvweddff/2N193w3Ru+e/uPf/rwxofTJNtrzz1++9DDDnrRi4aHR5IkOeCA/b/6D5eMd8Y2jY3nofGc5+6/1aF2222PL/3VhWVRZlmeZmkWwk7LltZ38h59/iedfPKrX/PawYHBsiqropozZ86s4VlTv5tsnmKTNBrND/7pOe847dQbrrvu32+5ZdUvV42PTYzMGdl9xS4H/dbBez9rn+Hh4SpURx555HP3269Kk84jE2UVnrXP3kkStpr9WX815ozM+cAHP3DqaafedusPb/uP227/ye33379648aNzWZzzpw5O+2005577vmcfZ+72zN2HRkeSbe6qMqy095z2jFHvyHUd7DKbOddVzzRmQY8VdRz2sqybLebcxfMC2UoijJNk52WLHnSU79e/Zojr/vuv77nfaffetutmx7eWOdllmXDI8P77bfficefeMxb3tjI8/HxjSPz586eMbPXK8bHx0LoPy+2lqXz5y/Ydbfde91uryjKoli0dHG9idCjP2On29l1l10H2oNFryyKIs/zhYsWbvXB9RzF+Qvmf+2ySy//x8svuOiCH9x8y7p163qdTgghz7Kdd172woNf+M5T3vlbLzxobNOmoqyWLV+R51nZ6y1dsjRLs+kDbpNfvBBazda5n/zESSef9Onzzrvu+uvvW7XqkY0bi3ryd5o28saMoRkjI8N77PGM3z/+rYcf/t8WLloY+uE+fdb54S9/2TVXX/O3F1506Te/cffP7xodHS2KIkvTefPn7rbr7r9z1O8e++Y3LVmy+NZbbxmZO3fvwZlJkuVpunDR/FDvV/Z46uqYOTRj+YpdR9etT5Ikz/MZ7faM2TOe8De4f8jfP+mkV7z61V/4/Oeu+PZ37r7n7vWjoxPjnSRUaZbNHJq509Klhx162KnvOm2vvfdM6sld25qqXq8F32WXFVd+56pPfvKTX//G1+++596JTZuqqsqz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ICICAAAAIiIAAAAgIgIAAAAiIgAAACAiAgAAACIiAAAAICICAAAAIiIAAAAgIgIAAAAiIgAAACAiAgAAACIiAAAAICICAAAAIiIAAAAgIgIAAAAiIgAAACAiAgAAACIiAAAAICICAAAAIiIAAAAgIgIAAAAiIgAAACAiAgAAACIiAAAAICICAAAAIiIAAAAgIgIAAAAiIgAAACAiAgAAACIiAAAAICICAAAAIiIAAAAgIgIAAAAiIgAAACAiAgAAACIiAAAAICICAAAAIiIAAAAgIgIAAAAiIgAAACAiAgAAACIiAAAAICICAAAAIiIAAAAgIgIAAAAiIgAAACAiAgAAACIiAAAAICICAAAAIiIAAAAgIgIAAAAiIgAAACAiAgAAACIiAAAAICICAAAAIiIAAAAgIgIAAAAiIgAAACAiAgAAACIiAAAAICICAAAAIiIAAAAgIgIAAAAiIgAAACAiAgAAACIiAAAAICICAAAAIiIAAAAgIgIAAAAiIgAAACAiAgAAACIiAAAAICICAAAAIiIAAAAgIgIAAAAiIgAAACAiAgAAACIiAAAAICICAAAAIiIAAAAgIgIAAAAiIgAAACAiAgAAACIiAAAAICICAAAAIiIAAAAgIgIAAAAiIgAAACAiAgAAACIiAAAAICICAAAAIiIAAAAgIgIAAAAiIgAAACAiAgAAACIiAAAAICICAAAAIiIAAAAgIgIAAAAiIgAAACAiAgAAACIiAAAAICICAAAAIiIAAAAgIgIAAAAiIgAAACAiAgAAACIiAAAAICICAAAAIiIAAAAgIgIAAAAiIgAAACAiAgAAACIiAAAAICICAAAAIiIAAAAgIgIAAAAiIgAAACAiAgAAACIiAAAAICICAAAAIiIAAAAgIgIAAAAiIgAAACAiAgAAACIiAAAAICICAAAAIiIAAAAgIgIAAAAiIgAAACAiAgAAACIiAAAAICICAAAAIiIAAAAgIgIAAAAiIgAAACAiAgAAACIiAAAAICICAAAAIiIAAAAgIgIAAAAiIgAAACAiAgAAACIiAAAAICICAAAAIiIAAAAgIgIAAAAiIgAAACAiAgAAACIiAAAAICICAAAAIiIAAAAgIgIAAAAiIgAAACAiAgAAACIiAAAAICICAAAAIiIAAAAgIgIAAAAiIgAAACAiAgAAACIiAAAAICICAAAAIiIAAAAgIgIAAAAiIgAAACAiAgAAACIiAAAAICICAAAAIiIAAAAgIgIAAAAiIgAAACAiAgAAACIiAAAAICICAAAAIiIAAAAgIgIAAAAiIgAAACAiAgAAACIiAAAAICICAAAAIiIAAAAgIgIAAAAiIgAAACAiAgAAACIiAAAAICICAAAAIiIAAAAgIgIAAAAiIgAAACAiAgAAACIiAAAAICICAAAAIiIAAAAgIgIAAAAiIgAAACAiAgAAACIiAAAAICICAAAAIiIAAAAgIgIAAAAiIgAAACAiAgAAACIiAAAAICICAAAAIiIAAAAgIgIAAAAiIgAAACAiAgAAACIiAAAAICICAAAAIiIAAAAgIgIAAAAiIgAAACAiAgAAACIiAAAAICICAAAAIiIAAAAgIgIAAAAiIgAAACAiAgAAACIiAAAAICICAAAAIiIAAAAgIgIAAAAiIgAAACAiAgAAACIiAAAAICICAAAAIiIAAAAgIgIAAAAiIgAAACAiAgAAACIiAAAAICICAAAAIiIAAAAgIgIAAAAiIgAAACAiAgAAACIiAAAAICICAAAAIiIAAAAgIgIAAAAiIgAAACAiAgAAACIiAAAAICICAAAAIiIAAAAgIgIAAAAiIgAAACAiAgAAACIiAAAAICICAAAAIiIAAAAgIgIAAAAiIgAAACAiAgAAACIiAAAAICICAAAAIiIAAAAgIgIAAAAiIgAAACAiAgAAACIiAAAAICICAAAAIiIAAAAgIgIAAAAiIgAAACAiAgAAACIiAAAAICICAAAAIiIAAAAgIgIAAAAiIgAAACAiAgAAACIiAAAAICICAAAAIiIAAAAgIgIAAAAiIgAAACAiAgAAACIiAAAAICICAAAAIiIAAAAgIgIAAAAiIgAAACAiAgAAACIiAAAAICICAAAAIiIAAAAgIgIAAAAiIgAAACAiAgAAACIiAAAAICICAAAAIiIAAAAgIgIAAAAiIgAAACAi/x+03drN6JSkhQAAAABJRU5ErkJggg==", "name": "ChatGPT Image Feb 7, 2026, 03_22_41 AM.png", "type": "image"}]');
INSERT INTO diagnoses (id, clinic_id, patient_id, diagnosis_name, notes, diagnosed_at, created_at, diagnosis, diagnosis_date, diagnosis_time, issue_type, diagnosed_by, visit_type, reason_for_visit, subjective, objective, differentials, diagnostic_certainty, attachments) VALUES ('eecee29c-e215-4723-99e7-641548311ae5', 'clinic-demo', 'pet-001', 'Test Diagnosis', 'Test notes', '2026-02-05 17:29:03.420232', '2026-02-05 17:29:03.420232', 'Test Diagnosis', '2026-02-05', '17:29', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO diagnoses (id, clinic_id, patient_id, diagnosis_name, notes, diagnosed_at, created_at, diagnosis, diagnosis_date, diagnosis_time, issue_type, diagnosed_by, visit_type, reason_for_visit, subjective, objective, differentials, diagnostic_certainty, attachments) VALUES ('bde04848-bf6e-45b1-b957-cb2b44d615c0', 'clinic-demo', 'pet-001', 'Test Diagnosis', 'Test notes', '2026-02-08 20:14:37.387108', '2026-02-08 20:14:37.387108', 'Test Diagnosis', '2026-02-08', '20:14', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO diagnoses (id, clinic_id, patient_id, diagnosis_name, notes, diagnosed_at, created_at, diagnosis, diagnosis_date, diagnosis_time, issue_type, diagnosed_by, visit_type, reason_for_visit, subjective, objective, differentials, diagnostic_certainty, attachments) VALUES ('d08adef4-fc77-4a8b-a0bf-1d44228284fe', 'clinic-demo', '8f1e71b2-97b2-42ae-b134-29c87a623934', 'a', 'a', '2026-02-04 19:18:00', '2026-02-05 19:19:15.871183', 'a', '2026-02-05', '00:18', 'Acute', 'Dr. Sarah Johnson', 'Follow-up', NULL, '{"duration": "a", "ownerReported": "a", "appetiteActivity": "a", "behavioralChanges": "a"}', '{"vitals": "HR: a, CRT: a, Temp: a, MM: a, Weight: a, RR: a, Respiration: a | a", "examNotes": "a", "observableSigns": "a"}', NULL, 'medium', NULL);
INSERT INTO diagnoses (id, clinic_id, patient_id, diagnosis_name, notes, diagnosed_at, created_at, diagnosis, diagnosis_date, diagnosis_time, issue_type, diagnosed_by, visit_type, reason_for_visit, subjective, objective, differentials, diagnostic_certainty, attachments) VALUES ('e6d04667-e50b-4f9c-ad91-28277590d962', 'clinic-demo', '8f1e71b2-97b2-42ae-b134-29c87a623934', 'a', 'a', '2026-02-04 19:18:00', '2026-02-05 19:19:16.177459', 'a', '2026-02-05', '00:18', 'Acute', 'Dr. Sarah Johnson', 'Follow-up', NULL, '{"duration": "a", "ownerReported": "a", "appetiteActivity": "a", "behavioralChanges": "a"}', '{"vitals": "HR: a, CRT: a, Temp: a, MM: a, Weight: a, RR: a, Respiration: a | a", "examNotes": "a", "observableSigns": "a"}', NULL, 'medium', NULL);
INSERT INTO diagnoses (id, clinic_id, patient_id, diagnosis_name, notes, diagnosed_at, created_at, diagnosis, diagnosis_date, diagnosis_time, issue_type, diagnosed_by, visit_type, reason_for_visit, subjective, objective, differentials, diagnostic_certainty, attachments) VALUES ('e194e89e-473d-4ebe-ba33-3ba875c6b0d4', 'clinic-demo', 'pet-001', 'Test Diagnosis', 'Test notes', '2026-02-06 23:22:54.349668', '2026-02-06 23:22:54.349668', 'Test Diagnosis', '2026-02-06', '23:22', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO diagnoses (id, clinic_id, patient_id, diagnosis_name, notes, diagnosed_at, created_at, diagnosis, diagnosis_date, diagnosis_time, issue_type, diagnosed_by, visit_type, reason_for_visit, subjective, objective, differentials, diagnostic_certainty, attachments) VALUES ('diag-002', 'clinic-demo', 'pet-002', 'Feline Asthma', 'Mild wheezing; continue inhaler', '2026-02-01 00:00:00', '2026-02-03 21:08:01.071189', 'Feline Asthma', '2026-02-01', '00:00', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO diagnoses (id, clinic_id, patient_id, diagnosis_name, notes, diagnosed_at, created_at, diagnosis, diagnosis_date, diagnosis_time, issue_type, diagnosed_by, visit_type, reason_for_visit, subjective, objective, differentials, diagnostic_certainty, attachments) VALUES ('diag-003', 'clinic-demo', 'pet-003', 'Hip Arthritis', 'Mild arthritis in left hip', '2026-02-02 00:00:00', '2026-02-03 21:08:01.071189', 'Hip Arthritis', '2026-02-02', '00:00', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO diagnoses (id, clinic_id, patient_id, diagnosis_name, notes, diagnosed_at, created_at, diagnosis, diagnosis_date, diagnosis_time, issue_type, diagnosed_by, visit_type, reason_for_visit, subjective, objective, differentials, diagnostic_certainty, attachments) VALUES ('diag-004', 'clinic-demo', 'pet-004', 'Healthy', 'No issues noted', '2026-02-02 00:00:00', '2026-02-03 21:08:01.071189', 'Healthy', '2026-02-02', '00:00', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO diagnoses (id, clinic_id, patient_id, diagnosis_name, notes, diagnosed_at, created_at, diagnosis, diagnosis_date, diagnosis_time, issue_type, diagnosed_by, visit_type, reason_for_visit, subjective, objective, differentials, diagnostic_certainty, attachments) VALUES ('diag-006', 'clinic-demo', 'pet-006', 'Chronic Kidney Disease', 'Stage 2; stable', '2026-02-03 00:00:00', '2026-02-03 21:08:01.071189', 'Chronic Kidney Disease', '2026-02-03', '00:00', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO diagnoses (id, clinic_id, patient_id, diagnosis_name, notes, diagnosed_at, created_at, diagnosis, diagnosis_date, diagnosis_time, issue_type, diagnosed_by, visit_type, reason_for_visit, subjective, objective, differentials, diagnostic_certainty, attachments) VALUES ('e9abd642-c7fb-412a-aa03-764fecd77851', 'clinic-demo', 'pet-001', 'Test Diagnosis', 'Test notes', '2026-02-04 12:24:30.123763', '2026-02-04 12:24:30.123763', 'Test Diagnosis', '2026-02-04', '12:24', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO diagnoses (id, clinic_id, patient_id, diagnosis_name, notes, diagnosed_at, created_at, diagnosis, diagnosis_date, diagnosis_time, issue_type, diagnosed_by, visit_type, reason_for_visit, subjective, objective, differentials, diagnostic_certainty, attachments) VALUES ('738473e8-ae52-4948-bd85-34ef67bee006', 'clinic-demo', 'pet-001', 'Test Diagnosis', 'Test notes', '2026-02-04 13:21:56.226434', '2026-02-04 13:21:56.226434', 'Test Diagnosis', '2026-02-04', '13:21', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO diagnoses (id, clinic_id, patient_id, diagnosis_name, notes, diagnosed_at, created_at, diagnosis, diagnosis_date, diagnosis_time, issue_type, diagnosed_by, visit_type, reason_for_visit, subjective, objective, differentials, diagnostic_certainty, attachments) VALUES ('0979f93a-e6d3-4fa3-a9f8-449ff78d25ad', 'clinic-demo', 'pet-001', 'Test Diagnosis', 'Test notes', '2026-02-04 13:45:42.378816', '2026-02-04 13:45:42.378816', 'Test Diagnosis', '2026-02-04', '13:45', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO diagnoses (id, clinic_id, patient_id, diagnosis_name, notes, diagnosed_at, created_at, diagnosis, diagnosis_date, diagnosis_time, issue_type, diagnosed_by, visit_type, reason_for_visit, subjective, objective, differentials, diagnostic_certainty, attachments) VALUES ('b2c61312-e8ce-4100-a4be-8722902df20c', 'clinic-demo', 'pet-001', 'Test Diagnosis', 'Test notes', '2026-02-04 14:33:27.022199', '2026-02-04 14:33:27.022199', 'Test Diagnosis', '2026-02-04', '14:33', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO diagnoses (id, clinic_id, patient_id, diagnosis_name, notes, diagnosed_at, created_at, diagnosis, diagnosis_date, diagnosis_time, issue_type, diagnosed_by, visit_type, reason_for_visit, subjective, objective, differentials, diagnostic_certainty, attachments) VALUES ('41a4b1aa-a3e9-4c38-b0f0-514af814984b', 'clinic-demo', 'pet-001', 'Test Diagnosis', 'Test notes', '2026-02-04 14:35:28.456318', '2026-02-04 14:35:28.456318', 'Test Diagnosis', '2026-02-04', '14:35', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO diagnoses (id, clinic_id, patient_id, diagnosis_name, notes, diagnosed_at, created_at, diagnosis, diagnosis_date, diagnosis_time, issue_type, diagnosed_by, visit_type, reason_for_visit, subjective, objective, differentials, diagnostic_certainty, attachments) VALUES ('f83c186e-bbec-43ce-b826-f8aa660b3bd8', 'clinic-demo', 'b9dccebe-afa8-40b6-b9c8-8f516eb1bbe6', 'df', 'dsf', '2026-02-05 00:00:00', '2026-02-05 07:15:25.714528', 'df', '2026-02-05', '00:00', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO diagnoses (id, clinic_id, patient_id, diagnosis_name, notes, diagnosed_at, created_at, diagnosis, diagnosis_date, diagnosis_time, issue_type, diagnosed_by, visit_type, reason_for_visit, subjective, objective, differentials, diagnostic_certainty, attachments) VALUES ('3ae159e5-733b-440f-a205-0c7142da71f2', 'clinic-demo', 'pet-001', 'Test Diagnosis', 'Test notes', '2026-02-05 09:07:09.252491', '2026-02-05 09:07:09.252491', 'Test Diagnosis', '2026-02-05', '09:07', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO diagnoses (id, clinic_id, patient_id, diagnosis_name, notes, diagnosed_at, created_at, diagnosis, diagnosis_date, diagnosis_time, issue_type, diagnosed_by, visit_type, reason_for_visit, subjective, objective, differentials, diagnostic_certainty, attachments) VALUES ('9b5f1cc4-9975-491c-9363-4ad39a7ee795', 'clinic-demo', 'b9dccebe-afa8-40b6-b9c8-8f516eb1bbe6', 'asd', 'asd', '2026-02-05 00:00:00', '2026-02-05 09:08:21.303135', 'asd', '2026-02-05', '00:00', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO diagnoses (id, clinic_id, patient_id, diagnosis_name, notes, diagnosed_at, created_at, diagnosis, diagnosis_date, diagnosis_time, issue_type, diagnosed_by, visit_type, reason_for_visit, subjective, objective, differentials, diagnostic_certainty, attachments) VALUES ('3ae7e2c7-d9de-4a46-a52e-ea1da19a5e03', 'clinic-demo', 'b9dccebe-afa8-40b6-b9c8-8f516eb1bbe6', 'ZXC', 'ZXC', '2026-02-05 00:00:00', '2026-02-05 09:43:07.0085', 'ZXC', '2026-02-05', '00:00', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO diagnoses (id, clinic_id, patient_id, diagnosis_name, notes, diagnosed_at, created_at, diagnosis, diagnosis_date, diagnosis_time, issue_type, diagnosed_by, visit_type, reason_for_visit, subjective, objective, differentials, diagnostic_certainty, attachments) VALUES ('diag-001', 'clinic-demo', 'pet-001', 'Test Diagnosis', 'Test notes', '2026-02-01 00:00:00', '2026-02-03 21:08:01.071189', 'Test Diagnosis', '2026-02-01', '00:00', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO procedures (id, clinic_id, patient_id, procedure_name, notes, scheduled_at, status, created_at, performed_by, category, description, follow_up_notes, clinical_notes, procedure_items, used_inventory_ids, duration_minutes, outcome) VALUES ('ac650b38-3acd-4773-98f8-42ca1b42e641', 'clinic-demo', 'pet-005', 'Procedure 2', 'a dsfasd', '2026-02-08 00:00:00', 'scheduled', '2026-02-08 14:31:13.350016', 'Dr. Sarah Johnson', 'asda', 'a dsfasd', 'gfhgf', ' jhgjyh', '[{"id": "683d1110-dead-48ae-a91e-fb6a2a03c8af", "name": "Procedure 2"}]', '["683d1110-dead-48ae-a91e-fb6a2a03c8af"]', NULL, NULL);
INSERT INTO procedures (id, clinic_id, patient_id, procedure_name, notes, scheduled_at, status, created_at, performed_by, category, description, follow_up_notes, clinical_notes, procedure_items, used_inventory_ids, duration_minutes, outcome) VALUES ('90ffd86c-015d-472a-acd2-ec5712ff335f', 'clinic-demo', 'pet-001', 'Test Procedure', 'Test notes', NULL, 'scheduled', '2026-02-08 20:14:38.36209', NULL, NULL, 'Test notes', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO procedures (id, clinic_id, patient_id, procedure_name, notes, scheduled_at, status, created_at, performed_by, category, description, follow_up_notes, clinical_notes, procedure_items, used_inventory_ids, duration_minutes, outcome) VALUES ('f32097fd-f495-4ee4-85fa-f4ea84c56c2a', 'clinic-demo', 'pet-001', 'Test Procedure', 'Test notes', NULL, 'scheduled', '2026-02-09 12:19:55.042675', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO procedures (id, clinic_id, patient_id, procedure_name, notes, scheduled_at, status, created_at, performed_by, category, description, follow_up_notes, clinical_notes, procedure_items, used_inventory_ids, duration_minutes, outcome) VALUES ('3329cee1-d174-45a2-9c79-0540999a63ab', 'clinic-demo', 'pet-001', 'Test Procedure', 'Test notes', NULL, 'scheduled', '2026-02-09 15:26:22.503415', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO procedures (id, clinic_id, patient_id, procedure_name, notes, scheduled_at, status, created_at, performed_by, category, description, follow_up_notes, clinical_notes, procedure_items, used_inventory_ids, duration_minutes, outcome) VALUES ('proc-001', 'clinic-demo', 'pet-001', 'Test Procedure', 'Test notes', NULL, NULL, '2026-02-03 21:08:01.103444', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO procedures (id, clinic_id, patient_id, procedure_name, notes, scheduled_at, status, created_at, performed_by, category, description, follow_up_notes, clinical_notes, procedure_items, used_inventory_ids, duration_minutes, outcome) VALUES ('proc-002', 'clinic-demo', 'pet-012', 'Spay Surgery', 'Standard spay procedure', '2026-02-06 15:00:00', 'scheduled', '2026-02-03 21:08:01.103444', NULL, NULL, 'Standard spay procedure', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO procedures (id, clinic_id, patient_id, procedure_name, notes, scheduled_at, status, created_at, performed_by, category, description, follow_up_notes, clinical_notes, procedure_items, used_inventory_ids, duration_minutes, outcome) VALUES ('proc-003', 'clinic-demo', 'pet-003', 'Hip X-Ray', 'Two views required', '2026-02-02 11:00:00', 'completed', '2026-02-03 21:08:01.103444', NULL, NULL, 'Two views required', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO procedures (id, clinic_id, patient_id, procedure_name, notes, scheduled_at, status, created_at, performed_by, category, description, follow_up_notes, clinical_notes, procedure_items, used_inventory_ids, duration_minutes, outcome) VALUES ('proc-004', 'clinic-demo', 'pet-011', 'EKG', 'Baseline ECG', '2026-02-06 10:30:00', 'completed', '2026-02-03 21:08:01.103444', NULL, NULL, 'Baseline ECG', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO procedures (id, clinic_id, patient_id, procedure_name, notes, scheduled_at, status, created_at, performed_by, category, description, follow_up_notes, clinical_notes, procedure_items, used_inventory_ids, duration_minutes, outcome) VALUES ('proc-005', 'clinic-demo', 'pet-008', 'Glucose Test', 'Fasting glucose check', '2026-02-04 11:30:00', 'completed', '2026-02-03 21:08:01.103444', NULL, NULL, 'Fasting glucose check', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO procedures (id, clinic_id, patient_id, procedure_name, notes, scheduled_at, status, created_at, performed_by, category, description, follow_up_notes, clinical_notes, procedure_items, used_inventory_ids, duration_minutes, outcome) VALUES ('ac10f915-dae6-41db-afec-26fb819acd8a', 'clinic-demo', 'pet-001', 'Test Procedure', 'Test notes', NULL, 'scheduled', '2026-02-04 12:24:32.032721', NULL, NULL, 'Test notes', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO procedures (id, clinic_id, patient_id, procedure_name, notes, scheduled_at, status, created_at, performed_by, category, description, follow_up_notes, clinical_notes, procedure_items, used_inventory_ids, duration_minutes, outcome) VALUES ('8df01f9a-6458-49ad-9614-ea97c3ecef8f', 'clinic-demo', 'pet-001', 'Test Procedure', 'Test notes', NULL, 'scheduled', '2026-02-04 13:21:58.225591', NULL, NULL, 'Test notes', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO procedures (id, clinic_id, patient_id, procedure_name, notes, scheduled_at, status, created_at, performed_by, category, description, follow_up_notes, clinical_notes, procedure_items, used_inventory_ids, duration_minutes, outcome) VALUES ('d1b16f18-6704-4409-a9f6-4977d4ed116e', 'clinic-demo', 'pet-001', 'Test Procedure', 'Test notes', NULL, 'scheduled', '2026-02-04 13:45:44.425063', NULL, NULL, 'Test notes', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO procedures (id, clinic_id, patient_id, procedure_name, notes, scheduled_at, status, created_at, performed_by, category, description, follow_up_notes, clinical_notes, procedure_items, used_inventory_ids, duration_minutes, outcome) VALUES ('2acde0f4-fab0-4ad3-9191-4c6c4a826fa2', 'clinic-demo', 'pet-001', 'Test Procedure', 'Test notes', NULL, 'scheduled', '2026-02-04 14:33:30.150219', NULL, NULL, 'Test notes', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO procedures (id, clinic_id, patient_id, procedure_name, notes, scheduled_at, status, created_at, performed_by, category, description, follow_up_notes, clinical_notes, procedure_items, used_inventory_ids, duration_minutes, outcome) VALUES ('f238c1d8-dfbe-40da-8fd7-d71ca62465cc', 'clinic-demo', 'pet-001', 'Test Procedure', 'Test notes', NULL, 'scheduled', '2026-02-04 14:35:32.346722', NULL, NULL, 'Test notes', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO procedures (id, clinic_id, patient_id, procedure_name, notes, scheduled_at, status, created_at, performed_by, category, description, follow_up_notes, clinical_notes, procedure_items, used_inventory_ids, duration_minutes, outcome) VALUES ('fad4d55f-b377-491c-a408-fde430de91b8', 'clinic-demo', 'pet-001', 'Test Procedure', 'Test notes', NULL, 'scheduled', '2026-02-05 09:07:11.616192', NULL, NULL, 'Test notes', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO procedures (id, clinic_id, patient_id, procedure_name, notes, scheduled_at, status, created_at, performed_by, category, description, follow_up_notes, clinical_notes, procedure_items, used_inventory_ids, duration_minutes, outcome) VALUES ('87824254-84a3-4403-9efb-ccbd41e040d3', 'clinic-demo', 'pet-001', 'Test Procedure', 'Test notes', NULL, 'scheduled', '2026-02-05 17:08:16.638001', NULL, NULL, 'Test notes', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO procedures (id, clinic_id, patient_id, procedure_name, notes, scheduled_at, status, created_at, performed_by, category, description, follow_up_notes, clinical_notes, procedure_items, used_inventory_ids, duration_minutes, outcome) VALUES ('ce5dd8e3-c764-4469-bbd6-fbeedf970f9d', 'clinic-demo', 'pet-001', 'Test Procedure', 'Test notes', NULL, 'scheduled', '2026-02-05 17:29:04.484974', NULL, NULL, 'Test notes', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO procedures (id, clinic_id, patient_id, procedure_name, notes, scheduled_at, status, created_at, performed_by, category, description, follow_up_notes, clinical_notes, procedure_items, used_inventory_ids, duration_minutes, outcome) VALUES ('68818cc8-2fb1-4aea-8272-12fe96465cc9', 'clinic-demo', 'pet-001', 'Test Procedure', 'Test notes', NULL, 'scheduled', '2026-02-06 23:22:55.28821', NULL, NULL, 'Test notes', NULL, NULL, NULL, NULL, NULL, NULL);
INSERT INTO reminders (id, clinic_id, patient_id, reminder_type, reminder_date, message, status, created_at, tomorrow) VALUES ('rem-001', 'clinic-demo', 'pet-001', 'vaccination', '2026-02-22 00:00:00', '{"title":"Bordetella booster due","tasks":[]}', 'completed', '2026-02-03 21:08:01.108767', 0);
INSERT INTO reminders (id, clinic_id, patient_id, reminder_type, reminder_date, message, status, created_at, tomorrow) VALUES ('rem-003', 'clinic-demo', 'pet-003', 'medication', '2026-03-15 00:00:00', '{"title":"Charlie \xD4\xC7\xF3 Medication","tasks":[]}', 'completed', '2026-02-03 21:08:01.108767', 0);
INSERT INTO reminders (id, clinic_id, patient_id, reminder_type, reminder_date, message, status, created_at, tomorrow) VALUES ('78cd980d-0acf-4cca-812d-2e708ad188a3', 'clinic-demo', 'pet-005', 'followup', '2026-02-07 00:00:00', '{"title":"Deworming: Deworming 1","tasks":[]}', 'completed', '2026-02-05 22:00:14.957', 0);
INSERT INTO reminders (id, clinic_id, patient_id, reminder_type, reminder_date, message, status, created_at, tomorrow) VALUES ('44b0531f-df80-460d-9b88-09f619324b2f', 'clinic-demo', 'pet-005', 'vaccination', '2026-02-07 00:00:00', '{"title":"Vaccination: Vaccine 1","tasks":[]}', 'completed', '2026-02-05 20:20:47.671', 0);
INSERT INTO reminders (id, clinic_id, patient_id, reminder_type, reminder_date, message, status, created_at, tomorrow) VALUES ('457787fa-2f38-4ae0-b1a5-11b98d65cb33', 'clinic-demo', 'pet-005', 'vaccination', '2026-02-07 00:00:00', '{"title":"Vaccination: Vaccine 1","tasks":[]}', 'completed', '2026-02-05 20:19:05.458', 0);
INSERT INTO reminders (id, clinic_id, patient_id, reminder_type, reminder_date, message, status, created_at, tomorrow) VALUES ('rem-004', 'clinic-demo', 'pet-004', 'vaccination', '2026-06-22 00:00:00', '{"title":"Bella \xD4\xC7\xF3 Vaccination","tasks":[]}', 'completed', '2026-02-03 21:08:01.108767', 0);
INSERT INTO reminders (id, clinic_id, patient_id, reminder_type, reminder_date, message, status, created_at, tomorrow) VALUES ('ef26dace-baed-4a9d-908f-6549cb634b33', 'clinic-demo', 'pet-005', 'followup', '2026-02-09 00:00:00', '{"title":"Deworming: Deworming 2","tasks":[]}', 'completed', '2026-02-05 22:00:14.806', 0);
INSERT INTO archived_reminders (id, clinic_id, patient_id, reminder_type, reminder_date, message, status, created_at, archived_at, tomorrow) VALUES ('756d725a-d322-4daf-b947-061d04cae8a4', 'clinic-demo', 'pet-001', 'task', '2026-02-05 17:44:34.137', 'Test reminder', 'pending', '2026-02-05 17:44:34.293', '2026-02-05 17:44:34.373', 0);
INSERT INTO archived_reminders (id, clinic_id, patient_id, reminder_type, reminder_date, message, status, created_at, archived_at, tomorrow) VALUES ('rem-007', 'clinic-demo', 'pet-007', 'procedure', '2026-02-04 00:00:00', 'Dental cleaning today', 'sent', '2026-02-03 21:08:01.108', '2026-02-05 19:21:49.79', 0);
INSERT INTO archived_reminders (id, clinic_id, patient_id, reminder_type, reminder_date, message, status, created_at, archived_at, tomorrow) VALUES ('rem-002', 'clinic-demo', 'pet-002', 'appointment', '2026-02-15 00:00:00', 'Asthma recheck appointment', 'pending', '2026-02-03 21:08:01.108', '2026-02-05 19:21:54.432', 0);
INSERT INTO archived_reminders (id, clinic_id, patient_id, reminder_type, reminder_date, message, status, created_at, archived_at, tomorrow) VALUES ('rem-006', 'clinic-demo', 'pet-006', 'checkup', '2026-02-18 00:00:00', 'Kidney blood work check', 'pending', '2026-02-03 21:08:01.108', '2026-02-05 19:21:55.041', 0);
INSERT INTO archived_reminders (id, clinic_id, patient_id, reminder_type, reminder_date, message, status, created_at, archived_at, tomorrow) VALUES ('rem-005', 'clinic-demo', 'pet-005', 'appointment', '2026-02-10 00:00:00', 'Vaccination booster appointment', 'pending', '2026-02-03 21:08:01.108', '2026-02-08 15:23:32.24', 0);
INSERT INTO estimates (id, clinic_id, patient_id, total, status, created_at) VALUES ('est-002', 'clinic-demo', 'pet-012', 60990, 'pending', '2026-02-03 21:08:01.114684');
INSERT INTO estimates (id, clinic_id, patient_id, total, status, created_at) VALUES ('est-003', 'clinic-demo', 'pet-003', 28500, 'approved', '2026-02-03 21:08:01.114684');
INSERT INTO estimates (id, clinic_id, patient_id, total, status, created_at) VALUES ('1a1bfbaa-e78a-4698-95c3-7bee969d14bd', 'clinic-demo', 'pet-001', 50000, 'draft', '2026-02-04 12:24:35.813119');
INSERT INTO estimates (id, clinic_id, patient_id, total, status, created_at) VALUES ('est-1770570809501', 'clinic-demo', 'pet-010', 22520, 'draft', '2026-02-08 17:13:29.550589');
INSERT INTO estimates (id, clinic_id, patient_id, total, status, created_at) VALUES ('65eca23c-86f5-40b9-a694-5f9991305dfe', 'clinic-demo', 'pet-001', 50000, 'draft', '2026-02-04 13:22:02.745337');
INSERT INTO estimates (id, clinic_id, patient_id, total, status, created_at) VALUES ('ee0727b3-627a-4d5f-86f8-b566fc25e7cf', 'clinic-demo', 'pet-006', 0, 'draft', '2026-02-08 17:16:21.632904');
INSERT INTO estimates (id, clinic_id, patient_id, total, status, created_at) VALUES ('3dfb8824-e426-4745-817f-59766dff77c6', 'clinic-demo', 'pet-001', 50000, 'draft', '2026-02-04 13:45:47.710911');
INSERT INTO estimates (id, clinic_id, patient_id, total, status, created_at) VALUES ('522a70de-299b-4668-b83f-4cae8cf3ee95', 'clinic-demo', 'pet-001', 50000, 'draft', '2026-02-08 20:14:39.778841');
INSERT INTO estimates (id, clinic_id, patient_id, total, status, created_at) VALUES ('e1333102-bfd8-44f1-b040-7e5008209daf', 'clinic-demo', 'pet-001', 50000, 'draft', '2026-02-04 14:33:34.86883');
INSERT INTO estimates (id, clinic_id, patient_id, total, status, created_at) VALUES ('6cdadcdd-08a8-4f40-9ffc-f08752493a17', 'clinic-demo', 'pet-001', 50000, 'draft', '2026-02-04 14:35:37.470545');
INSERT INTO estimates (id, clinic_id, patient_id, total, status, created_at) VALUES ('a33e93b8-c378-41c1-a7ee-40362bc71fa2', 'clinic-demo', 'pet-001', 50000, 'draft', '2026-02-09 12:19:57.968116');
INSERT INTO estimates (id, clinic_id, patient_id, total, status, created_at) VALUES ('4e79fa1e-990a-454a-820d-c63b83f79ce2', 'clinic-demo', 'pet-001', 50000, 'draft', '2026-02-05 09:07:14.672561');
INSERT INTO estimates (id, clinic_id, patient_id, total, status, created_at) VALUES ('23d17606-77fd-4614-8670-cffefa902d68', 'clinic-demo', 'pet-001', 50000, 'draft', '2026-02-05 17:08:18.128125');
INSERT INTO estimates (id, clinic_id, patient_id, total, status, created_at) VALUES ('f30a2739-61f7-437a-9d09-f5488be4bc13', 'clinic-demo', 'pet-001', 50000, 'draft', '2026-02-09 15:26:29.439109');
INSERT INTO estimates (id, clinic_id, patient_id, total, status, created_at) VALUES ('1061a245-9649-4cc4-bce1-87bd0aa62719', 'clinic-demo', 'pet-001', 50000, 'draft', '2026-02-05 17:29:06.298868');
INSERT INTO estimates (id, clinic_id, patient_id, total, status, created_at) VALUES ('est-001', 'clinic-demo', 'pet-001', 50000, 'draft', '2026-02-03 21:08:01.114684');
INSERT INTO estimates (id, clinic_id, patient_id, total, status, created_at) VALUES ('80695d18-b07c-42a7-bdac-53791a2eb277', 'clinic-demo', 'pet-001', 50000, 'draft', '2026-02-06 23:22:56.804003');
INSERT INTO estimates (id, clinic_id, patient_id, total, status, created_at) VALUES ('est-1770424735953', 'clinic-demo', 'pet-005', 20605, 'draft', '2026-02-07 00:38:55.978');
INSERT INTO estimates (id, clinic_id, patient_id, total, status, created_at) VALUES ('27ba873d-4ee2-4c08-a556-ee527cbd4ed9', 'clinic-demo', 'pet-005', 1494, 'draft', '2026-02-07 01:05:58.851');
INSERT INTO estimates (id, clinic_id, patient_id, total, status, created_at) VALUES ('est-1770424340656', 'clinic-demo', 'pet-005', 8372, 'draft', '2026-02-07 00:32:20.684');
INSERT INTO estimates (id, clinic_id, patient_id, total, status, created_at) VALUES ('est-1770565692423', 'clinic-demo', 'unknown', 0, 'draft', '2026-02-08 15:48:12.464459');`;
  }
});

// server/demoSeed.ts
function isDemoSeeded(sqlite2) {
  const row = sqlite2.prepare("SELECT COUNT(*) AS n FROM clinics WHERE id = ?").get(DEMO_CLINIC_ID);
  return row.n > 0;
}
function seedDemoClinic(sqlite2) {
  if (isDemoSeeded(sqlite2)) {
    return { seeded: false, counts: DEMO_SEED_COUNTS };
  }
  sqlite2.pragma("foreign_keys = OFF");
  try {
    const run = sqlite2.transaction(() => {
      sqlite2.exec(DEMO_SEED_SQL);
    });
    run();
  } finally {
    sqlite2.pragma("foreign_keys = ON");
  }
  const violations = sqlite2.prepare("PRAGMA foreign_key_check").all();
  if (violations.length > 0) {
    throw new Error(
      `Demo seed violates foreign keys: ${JSON.stringify(violations.slice(0, 5))}`
    );
  }
  return { seeded: true, counts: DEMO_SEED_COUNTS };
}
function seedDemoIfNeeded(sqlite2) {
  return seedDemoClinic(sqlite2);
}
var DEMO_CLINIC_ID;
var init_demoSeed = __esm({
  "server/demoSeed.ts"() {
    "use strict";
    init_demoSeedSql();
    DEMO_CLINIC_ID = "clinic-demo";
  }
});

// server/db.ts
var db_exports = {};
__export(db_exports, {
  closeDb: () => closeDb,
  db: () => db,
  ensureSchema: () => ensureSchema,
  getDb: () => getDb,
  getDbPath: () => getDbPath,
  getSqlite: () => getSqlite,
  migrateLegacyOwnerToUsers: () => migrateLegacyOwnerToUsers,
  reopenDbAfterRestore: () => reopenDbAfterRestore,
  resolveDbPath: () => resolveDbPath
});
function resolveDbPath() {
  if (process.env.PETOPS_DB_PATH) return process.env.PETOPS_DB_PATH;
  const dataDir = process.env.PETOPS_DATA_DIR;
  if (dataDir) return path.join(dataDir, "petops.db");
  return path.join(process.cwd(), "data", "petops.db");
}
function getDbPath() {
  return resolveDbPath();
}
function sqlToText(value) {
  let out = "";
  const chunks = value.queryChunks ?? [];
  for (const chunk of chunks) {
    if (typeof chunk === "string") {
      out += chunk;
    } else if (Array.isArray(chunk.value)) {
      out += (chunk.value ?? []).join("");
    } else if (chunk instanceof import_drizzle_orm2.SQL) {
      out += sqlToText(chunk);
    } else if (chunk !== null && typeof chunk === "object" && "name" in chunk && typeof chunk.name === "string") {
      out += `"${chunk.name}"`;
    } else {
      throw new Error(`ensureSchema: unsupported SQL chunk ${JSON.stringify(chunk)}`);
    }
  }
  return out;
}
function escapeLiteral(value) {
  return `'${value.replace(/'/g, "''")}'`;
}
function defaultClause(column) {
  if (!column.hasDefault || column.default === void 0) return null;
  const d = column.default;
  if (d instanceof import_drizzle_orm2.SQL) return ` DEFAULT ${sqlToText(d)}`;
  if (typeof d === "string") return ` DEFAULT ${escapeLiteral(d)}`;
  if (typeof d === "number") return ` DEFAULT ${d}`;
  if (typeof d === "boolean") return ` DEFAULT ${d ? "true" : "false"}`;
  if (d === null) return " DEFAULT NULL";
  throw new Error(`ensureSchema: unsupported default ${JSON.stringify(d)}`);
}
function buildTableDdl(table) {
  const cfg = (0, import_sqlite_core2.getTableConfig)(table);
  const tableName = cfg.name;
  const lines = [];
  for (const column of cfg.columns) {
    let def = `  "${column.name}" ${column.getSQLType()}`;
    if (column.primary) def += " PRIMARY KEY";
    if (column.notNull) def += " NOT NULL";
    if (column.isUnique) def += " UNIQUE";
    const dflt = defaultClause(column);
    if (dflt) def += dflt;
    lines.push(def);
  }
  for (const fk of cfg.foreignKeys ?? []) {
    const ref = fk.reference();
    let clause = `  FOREIGN KEY (${ref.columns.map((c) => `"${c.name}"`).join(", ")}) REFERENCES "${(0, import_drizzle_orm2.getTableName)(ref.foreignTable)}" (${ref.foreignColumns.map((c) => `"${c.name}"`).join(", ")})`;
    if (ref.onDelete) clause += ` ON DELETE ${ref.onDelete.toUpperCase()}`;
    if (ref.onUpdate) clause += ` ON UPDATE ${ref.onUpdate.toUpperCase()}`;
    lines.push(clause);
  }
  for (const chk of cfg.checks ?? []) {
    const check2 = chk;
    lines.push(`  CONSTRAINT "${check2.name}" CHECK (${sqlToText(check2.value)})`);
  }
  const createTable = `CREATE TABLE IF NOT EXISTS "${tableName}" (
${lines.join(",\n")}
);`;
  const createIndexes = (cfg.indexes ?? []).map((idx) => {
    const iconfig = idx.config;
    const cols = iconfig.columns.map((c) => c instanceof import_drizzle_orm2.SQL ? sqlToText(c) : `"${c.name}"`).join(", ");
    let stmt = `CREATE ${iconfig.unique ? "UNIQUE " : ""}INDEX IF NOT EXISTS "${iconfig.name}" ON "${tableName}" (${cols})`;
    if (iconfig.where) stmt += ` WHERE ${sqlToText(iconfig.where)}`;
    return stmt + ";";
  });
  return { createTable, createIndexes };
}
function orderedTables() {
  const tables = Object.values(schema_exports).filter((v) => (0, import_drizzle_orm2.isTable)(v));
  const byName = new Map(tables.map((t) => [(0, import_drizzle_orm2.getTableName)(t), t]));
  const deps = /* @__PURE__ */ new Map();
  for (const t of tables) {
    const cfg = (0, import_sqlite_core2.getTableConfig)(t);
    const d = /* @__PURE__ */ new Set();
    for (const fk of cfg.foreignKeys ?? []) {
      const ref = fk.reference();
      d.add((0, import_drizzle_orm2.getTableName)(ref.foreignTable));
    }
    d.delete((0, import_drizzle_orm2.getTableName)(t));
    deps.set((0, import_drizzle_orm2.getTableName)(t), d);
  }
  const ordered = [];
  const done = /* @__PURE__ */ new Set();
  let remaining = [...tables];
  while (remaining.length) {
    const ready = remaining.filter(
      (t) => [...deps.get((0, import_drizzle_orm2.getTableName)(t)) ?? []].every((dep) => done.has(dep) || !byName.has(dep))
    );
    const pick = ready.length ? ready : remaining.slice(0, 1);
    for (const t of pick) {
      ordered.push(t);
      done.add((0, import_drizzle_orm2.getTableName)(t));
    }
    remaining = remaining.filter((t) => !pick.includes(t));
  }
  return ordered;
}
function ensureSchema(sqlite2) {
  for (const table of orderedTables()) {
    const { createTable, createIndexes } = buildTableDdl(table);
    sqlite2.exec(createTable);
    for (const stmt of createIndexes) sqlite2.exec(stmt);
  }
}
function migrateLegacyOwnerToUsers(sqlite2) {
  const clinics2 = sqlite2.prepare(`SELECT id, name, username, password, is_active FROM clinics WHERE is_demo = 0`).all();
  for (const clinic of clinics2) {
    const existing = sqlite2.prepare(`SELECT id FROM users WHERE clinic_id = ? LIMIT 1`).get(clinic.id);
    if (existing) continue;
    sqlite2.prepare(
      `INSERT INTO users (id, clinic_id, username, password_hash, role, display_name, staff_id, is_active, must_change_password, created_by, created_at) VALUES (?, ?, ?, ?, 'admin', ?, NULL, ?, 0, NULL, CURRENT_TIMESTAMP)`
    ).run(
      (0, import_node_crypto2.randomUUID)(),
      clinic.id,
      clinic.username,
      clinic.password,
      clinic.name,
      clinic.is_active === 0 ? 0 : 1
    );
    sqlite2.prepare(`DELETE FROM local_sessions WHERE clinic_id = ?`).run(clinic.id);
  }
}
function openDatabase(seedDemo) {
  const dbPath = resolveDbPath();
  fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  sqlite = new import_better_sqlite3.default(dbPath);
  sqlite.pragma("journal_mode = WAL");
  sqlite.pragma("foreign_keys = ON");
  sqlite.pragma("busy_timeout = 5000");
  ensureSchema(sqlite);
  migrateLegacyOwnerToUsers(sqlite);
  drizzleDb = (0, import_better_sqlite32.drizzle)(sqlite, { schema: schema_exports });
  if (seedDemo) seedDemoIfNeeded(sqlite);
}
function liveRaw() {
  if (!drizzleDb) openDatabase(true);
  return drizzleDb;
}
function getSqlite() {
  if (!sqlite) openDatabase(true);
  return sqlite;
}
function getDb() {
  liveRaw();
  return db;
}
function reopenDbAfterRestore() {
  if (sqlite || drizzleDb) {
    throw new Error("reopenDbAfterRestore: closeDb() must be called first");
  }
  openDatabase(false);
  return db;
}
function closeDb() {
  if (sqlite) {
    try {
      sqlite.close();
    } catch {
    }
  }
  sqlite = null;
  drizzleDb = null;
}
var import_better_sqlite3, import_better_sqlite32, import_drizzle_orm2, import_sqlite_core2, fs, path, import_node_crypto2, sqlite, drizzleDb, db;
var init_db = __esm({
  "server/db.ts"() {
    "use strict";
    import_better_sqlite3 = __toESM(require("better-sqlite3"));
    import_better_sqlite32 = require("drizzle-orm/better-sqlite3");
    import_drizzle_orm2 = require("drizzle-orm");
    import_sqlite_core2 = require("drizzle-orm/sqlite-core");
    fs = __toESM(require("node:fs"));
    path = __toESM(require("node:path"));
    import_node_crypto2 = require("node:crypto");
    init_schema();
    init_demoSeed();
    sqlite = null;
    drizzleDb = null;
    db = new Proxy({}, {
      get(_target, prop) {
        if (prop === "execute") {
          return (query) => liveRaw().run(query);
        }
        const live = liveRaw();
        const value = live[prop];
        return typeof value === "function" ? value.bind(live) : value;
      },
      has(_target, prop) {
        return prop in liveRaw();
      },
      set(_target, prop, value) {
        liveRaw()[prop] = value;
        return true;
      }
    });
  }
});

// server/index.ts
var import_dotenv = __toESM(require("dotenv"));
var import_express5 = __toESM(require("express"));
var import_drizzle_orm8 = require("drizzle-orm");

// server/routes.ts
var import_node_http = require("node:http");
var import_node_fs = require("node:fs");
var path4 = __toESM(require("node:path"));
init_db();
var import_node_crypto4 = __toESM(require("node:crypto"));
init_demoSeed();
init_schema();
var import_drizzle_orm7 = require("drizzle-orm");

// server/auth/auth.routes.ts
var import_express = require("express");
var import_express2 = __toESM(require("express"));
var import_crypto = __toESM(require("crypto"));
var import_bcryptjs = __toESM(require("bcryptjs"));
var import_drizzle_orm3 = require("drizzle-orm");
init_db();
init_schema();
var router = (0, import_express.Router)();
router.use(import_express2.default.json());
var SESSION_TTL_MS = 24 * 60 * 60 * 1e3;
async function pruneExpiredSessions() {
  await db.delete(localSessions).where((0, import_drizzle_orm3.lt)(localSessions.expiresAt, (/* @__PURE__ */ new Date()).toISOString()));
}
async function createSession(clinicId, isDemo, userId, role) {
  await pruneExpiredSessions().catch((error) => console.error("Session prune error:", error));
  const token = import_crypto.default.randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS);
  await db.insert(localSessions).values({
    token,
    clinicId,
    isDemo,
    userId: userId ?? null,
    role: role ?? null,
    expiresAt: expiresAt.toISOString()
  });
  return { token, expiresAt };
}
async function validateLocalSession(token) {
  const [row] = await db.select().from(localSessions).where((0, import_drizzle_orm3.and)((0, import_drizzle_orm3.eq)(localSessions.token, token), (0, import_drizzle_orm3.gt)(localSessions.expiresAt, (/* @__PURE__ */ new Date()).toISOString()))).limit(1);
  if (!row) return null;
  const [clinic] = await db.select({ isActive: clinics.isActive }).from(clinics).where((0, import_drizzle_orm3.eq)(clinics.id, row.clinicId)).limit(1);
  if (!clinic || clinic.isActive === false) return null;
  if (row.userId) {
    const [user] = await db.select({ isActive: users.isActive, role: users.role }).from(users).where((0, import_drizzle_orm3.eq)(users.id, row.userId)).limit(1);
    if (!user || user.isActive === false) return null;
    return { clinicId: row.clinicId, isDemo: row.isDemo, userId: row.userId, role: user.role };
  }
  return { clinicId: row.clinicId, isDemo: row.isDemo, userId: null, role: null };
}
var sessionPruneTimer = setInterval(() => {
  pruneExpiredSessions().catch((error) => console.error("Session prune error:", error));
}, 60 * 60 * 1e3);
sessionPruneTimer.unref();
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
  req.sessionUserId = session.userId;
  req.sessionRole = session.role;
  next();
}
function publicClinic(clinic) {
  const { password: _password, ...rest } = clinic;
  return { ...rest, clinicId: clinic.id };
}
function publicUser(user, clinicName) {
  return {
    id: user.id,
    username: user.username,
    name: user.displayName,
    displayName: user.displayName,
    role: user.role,
    staffId: user.staffId ?? null,
    clinicId: user.clinicId,
    clinicName,
    isDemo: false,
    mustChangePassword: user.mustChangePassword === true,
    lastLoginAt: user.lastLoginAt ?? null
  };
}
async function migrateClinicToUser(clinic) {
  const existing = await db.select({ id: users.id }).from(users).where((0, import_drizzle_orm3.eq)(users.clinicId, clinic.id)).limit(1);
  if (existing.length > 0) return null;
  const [user] = await db.insert(users).values({
    clinicId: clinic.id,
    username: clinic.username,
    passwordHash: clinic.password,
    role: "admin",
    displayName: clinic.name,
    staffId: null,
    isActive: clinic.isActive !== false,
    mustChangePassword: false,
    createdBy: null
  }).returning();
  await db.delete(localSessions).where((0, import_drizzle_orm3.eq)(localSessions.clinicId, clinic.id));
  return user;
}
async function isSetupDone() {
  const rows = await db.select({ id: clinics.id }).from(clinics).where((0, import_drizzle_orm3.eq)(clinics.isDemo, false)).limit(1);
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
    const [existing] = await db.select({ id: clinics.id }).from(clinics).where(import_drizzle_orm3.sql`lower(${clinics.username}) = lower(${username})`).limit(1);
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
    const [owner] = await db.insert(users).values({
      clinicId: clinic.id,
      username: String(username).trim(),
      passwordHash,
      role: "admin",
      displayName: String(clinicName),
      staffId: null,
      isActive: true,
      mustChangePassword: false,
      createdBy: null
    }).returning();
    const { token } = await createSession(clinic.id, false, owner.id, "admin");
    res.json({ success: true, doctor: publicUser(owner, clinic.name), token });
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
    const normalized = String(username).trim();
    const [user] = await db.select().from(users).where(import_drizzle_orm3.sql`lower(${users.username}) = lower(${normalized})`).limit(1);
    if (user) {
      const passwordMatch2 = await import_bcryptjs.default.compare(String(password), user.passwordHash);
      if (!passwordMatch2) {
        return res.status(401).json({ error: "Invalid credentials" });
      }
      if (user.isActive === false) {
        return res.status(403).json({ error: "Account is deactivated" });
      }
      const [clinic2] = await db.select().from(clinics).where((0, import_drizzle_orm3.eq)(clinics.id, user.clinicId)).limit(1);
      if (!clinic2 || clinic2.isActive === false) {
        return res.status(403).json({ error: "Account is deactivated" });
      }
      await db.update(users).set({ lastLoginAt: (/* @__PURE__ */ new Date()).toISOString() }).where((0, import_drizzle_orm3.eq)(users.id, user.id));
      const { token: token2 } = await createSession(user.clinicId, false, user.id, user.role);
      res.json({ success: true, doctor: publicUser(user, clinic2.name), token: token2 });
      return;
    }
    const [clinic] = await db.select().from(clinics).where(import_drizzle_orm3.sql`lower(${clinics.username}) = lower(${normalized})`).limit(1);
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
    const migrated = await migrateClinicToUser(clinic);
    const adminUser = migrated ?? null;
    if (!adminUser) {
      return res.status(401).json({ error: "Invalid credentials" });
    }
    await db.update(users).set({ lastLoginAt: (/* @__PURE__ */ new Date()).toISOString() }).where((0, import_drizzle_orm3.eq)(users.id, adminUser.id));
    const { token } = await createSession(clinic.id, false, adminUser.id, "admin");
    res.json({ success: true, doctor: publicUser(adminUser, clinic.name), token });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});
router.post("/demo", async (_req, res) => {
  try {
    const [clinic] = await db.select().from(clinics).where((0, import_drizzle_orm3.eq)(clinics.isDemo, true)).limit(1);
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
      await db.delete(localSessions).where((0, import_drizzle_orm3.eq)(localSessions.token, authHeader.substring(7)));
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
    const userId = req.sessionUserId;
    if (!userId) {
      return res.status(401).json({ error: "Unauthorized \u2014 please sign in again" });
    }
    const clinicId = req.sessionClinicId;
    const [user] = await db.select().from(users).where((0, import_drizzle_orm3.and)((0, import_drizzle_orm3.eq)(users.id, userId), (0, import_drizzle_orm3.eq)(users.clinicId, clinicId))).limit(1);
    if (!user) return res.status(404).json({ error: "Account not found" });
    const ok = await import_bcryptjs.default.compare(String(oldPassword), user.passwordHash);
    if (!ok) return res.status(401).json({ error: "Current password is incorrect" });
    await db.update(users).set({
      passwordHash: await import_bcryptjs.default.hash(String(newPassword), 10),
      mustChangePassword: false
    }).where((0, import_drizzle_orm3.eq)(users.id, user.id));
    const authHeader = req.headers.authorization || "";
    await db.delete(localSessions).where((0, import_drizzle_orm3.and)((0, import_drizzle_orm3.eq)(localSessions.userId, user.id), import_drizzle_orm3.sql`${localSessions.token} <> ${authHeader.substring(7)}`));
    res.json({ success: true });
  } catch (error) {
    console.error("Change-password error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});
var auth_routes_default = router;

// server/auth/users.routes.ts
var import_express3 = require("express");
var import_bcryptjs2 = __toESM(require("bcryptjs"));
var import_drizzle_orm4 = require("drizzle-orm");
init_db();
init_schema();

// server/auth/roles.ts
var ROLE_RULES = [
  // Users & roles — admin only, every method (defense in depth: the
  // users router enforces this too).
  { method: "*", pattern: /^\/api\/users(\/|$)/, roles: ["admin"] },
  // Export / import / backup / restore — admin only (defense in depth:
  // the export/import router enforces requireRole('admin') too).
  { method: "*", pattern: /^\/api\/export(\/|$)/, roles: ["admin"] },
  { method: "*", pattern: /^\/api\/import(\/|$)/, roles: ["admin"] },
  { method: "*", pattern: /^\/api\/backup(\/|$)/, roles: ["admin"] },
  { method: "*", pattern: /^\/api\/restore(\/|$)/, roles: ["admin"] },
  // Demo management — admin only (demo sessions are barred separately).
  { method: "*", pattern: /^\/api\/demo\/(reset|remove)$/, roles: ["admin"] },
  // Clinic settings / config writes — admin only.
  { method: "PUT", pattern: /^\/api\/clinics\/[^/]+$/, roles: ["admin"] },
  { method: "PUT", pattern: /^\/api\/config\/[^/]+$/, roles: ["admin"] },
  // Announcements writes — admin only (doctor/cashier read-only).
  { method: "POST", pattern: /^\/api\/announcements$/, roles: ["admin"] },
  { method: "PUT", pattern: /^\/api\/announcements\/[^/]+$/, roles: ["admin"] },
  { method: "DELETE", pattern: /^\/api\/announcements\/[^/]+$/, roles: ["admin"] },
  // Google Calendar connect/sync — admin only.
  { method: "POST", pattern: /^\/api\/google-calendar\/sync$/, roles: ["admin"] },
  // Staff directory writes — admin only (doctor/cashier read-only).
  { method: "POST", pattern: /^\/api\/staff$/, roles: ["admin"] },
  { method: "PUT", pattern: /^\/api\/staff\/[^/]+$/, roles: ["admin"] },
  { method: "DELETE", pattern: /^\/api\/staff\/[^/]+$/, roles: ["admin"] },
  // Inventory writes — admin only; explicit decrement is admin + doctor
  // (stock used in a procedure/prescription). Cashiers never decrement
  // directly — billing decrements server-side instead.
  { method: "POST", pattern: /^\/api\/inventory\/[^/]+\/decrement$/, roles: ["admin", "doctor"] },
  { method: "POST", pattern: /^\/api\/inventory$/, roles: ["admin"] },
  { method: "PUT", pattern: /^\/api\/inventory\/[^/]+$/, roles: ["admin"] },
  { method: "DELETE", pattern: /^\/api\/inventory\/[^/]+$/, roles: ["admin"] },
  // Patients — cashier read-only (archive/restore is medical-record work).
  { method: "POST", pattern: /^\/api\/pets$/, roles: ["admin", "doctor"] },
  { method: "PUT", pattern: /^\/api\/pets\/[^/]+$/, roles: ["admin", "doctor"] },
  { method: "POST", pattern: /^\/api\/pets\/[^/]+\/archive$/, roles: ["admin", "doctor"] },
  { method: "POST", pattern: /^\/api\/archived-pets\/[^/]+\/restore$/, roles: ["admin", "doctor"] },
  // Clinical writes — doctor's core work; cashier read-only.
  { method: "POST", pattern: /^\/api\/prescriptions$/, roles: ["admin", "doctor"] },
  { method: "PUT", pattern: /^\/api\/prescriptions\/[^/]+$/, roles: ["admin", "doctor"] },
  { method: "DELETE", pattern: /^\/api\/prescriptions\/[^/]+$/, roles: ["admin", "doctor"] },
  { method: "POST", pattern: /^\/api\/vaccinations$/, roles: ["admin", "doctor"] },
  { method: "PUT", pattern: /^\/api\/vaccinations\/[^/]+$/, roles: ["admin", "doctor"] },
  { method: "DELETE", pattern: /^\/api\/vaccinations\/[^/]+$/, roles: ["admin", "doctor"] },
  { method: "POST", pattern: /^\/api\/dewormings$/, roles: ["admin", "doctor"] },
  { method: "PUT", pattern: /^\/api\/dewormings\/[^/]+$/, roles: ["admin", "doctor"] },
  { method: "DELETE", pattern: /^\/api\/dewormings\/[^/]+$/, roles: ["admin", "doctor"] },
  { method: "POST", pattern: /^\/api\/diagnoses$/, roles: ["admin", "doctor"] },
  { method: "PUT", pattern: /^\/api\/diagnoses\/[^/]+$/, roles: ["admin", "doctor"] },
  { method: "DELETE", pattern: /^\/api\/diagnoses\/[^/]+$/, roles: ["admin", "doctor"] },
  { method: "POST", pattern: /^\/api\/procedures$/, roles: ["admin", "doctor"] },
  { method: "PUT", pattern: /^\/api\/procedures\/[^/]+$/, roles: ["admin", "doctor"] },
  { method: "DELETE", pattern: /^\/api\/procedures\/[^/]+$/, roles: ["admin", "doctor"] },
  // Billing — delete/archive is admin + cashier (doctor never deletes or
  // archives a bill); create/update is every role (doctor bills from own
  // consultations, cashier runs billing).
  { method: "DELETE", pattern: /^\/api\/bills\/[^/]+$/, roles: ["admin", "cashier"] },
  { method: "POST", pattern: /^\/api\/bills\/[^/]+\/archive$/, roles: ["admin", "cashier"] },
  { method: "POST", pattern: /^\/api\/archived-bills\/[^/]+\/restore$/, roles: ["admin", "cashier"] },
  // Walk-in invoices / estimates — reception/billing work; doctor never
  // creates them.
  { method: "POST", pattern: /^\/api\/walkin-invoices$/, roles: ["admin", "cashier"] },
  { method: "PUT", pattern: /^\/api\/walkin-invoices\/[^/]+$/, roles: ["admin", "cashier"] },
  { method: "DELETE", pattern: /^\/api\/walkin-invoices\/[^/]+$/, roles: ["admin", "cashier"] },
  { method: "POST", pattern: /^\/api\/walkin-estimates$/, roles: ["admin", "cashier"] },
  { method: "PUT", pattern: /^\/api\/walkin-estimates\/[^/]+$/, roles: ["admin", "cashier"] },
  { method: "DELETE", pattern: /^\/api\/walkin-estimates\/[^/]+$/, roles: ["admin", "cashier"] },
  // Patient estimates — delete is admin + cashier (same as bills).
  { method: "DELETE", pattern: /^\/api\/estimates\/[^/]+$/, roles: ["admin", "cashier"] }
];
var DEMO_BARRED = [
  { method: "*", pattern: /^\/api\/users(\/|$)/ },
  { method: "*", pattern: /^\/api\/demo\/(reset|remove)$/ },
  { method: "PUT", pattern: /^\/api\/clinics\/[^/]+$/ },
  { method: "PUT", pattern: /^\/api\/config\/[^/]+$/ },
  { method: "POST", pattern: /^\/api\/announcements$/ },
  { method: "PUT", pattern: /^\/api\/announcements\/[^/]+$/ },
  { method: "DELETE", pattern: /^\/api\/announcements\/[^/]+$/ },
  { method: "POST", pattern: /^\/api\/google-calendar\/sync$/ },
  { method: "*", pattern: /^\/api\/export(\/|$)/ },
  { method: "*", pattern: /^\/api\/import(\/|$)/ },
  { method: "*", pattern: /^\/api\/backup(\/|$)/ },
  { method: "*", pattern: /^\/api\/restore(\/|$)/ }
];
function enforceRouteRole(req, res) {
  const path6 = req.path;
  const method = req.method.toUpperCase();
  const isDemo = req.sessionIsDemo === true;
  if (isDemo) {
    const barred = DEMO_BARRED.some(
      (rule) => (rule.method === "*" || rule.method === method) && rule.pattern.test(path6)
    );
    if (barred) {
      res.status(403).json({ error: "Demo sessions cannot perform this action" });
      return false;
    }
    return true;
  }
  const role = req.sessionRole;
  for (const rule of ROLE_RULES) {
    if ((rule.method === "*" || rule.method === method) && rule.pattern.test(path6)) {
      if (!role || !rule.roles.includes(role)) {
        res.status(403).json({ error: "Your role does not allow this action" });
        return false;
      }
      return true;
    }
  }
  return true;
}
function requireRole(...roles) {
  return (req, res, next) => {
    const role = req.sessionRole;
    if (!role || !roles.includes(role)) {
      return res.status(403).json({ error: "Your role does not allow this action" });
    }
    next();
  };
}
var MONEY_FIELDS = [
  "subtotal",
  "discount",
  "discountPercent",
  "discountAmount",
  "tax",
  "taxPercent",
  "total",
  "paidAmount",
  "balanceAmount",
  "insuranceClaimAmount",
  "insuranceCoveragePercent",
  "unitPrice",
  "lineTotal",
  "cost",
  "adminFee"
];
var CLINICAL_FIELDS = {
  diagnoses: [
    "diagnosisName",
    "diagnosis",
    "subjective",
    "objective",
    "differentials",
    "attachments",
    "notes"
  ],
  procedures: ["procedureName", "procedureItems", "usedInventoryIds", "notes"],
  prescriptions: ["medicineName", "medications", "notes"],
  vaccinations: ["vaccineName", "vaccineId", "items", "notes", "cost", "adminFee", "total"],
  dewormings: ["productName", "dewormingName", "items", "notes", "cost", "adminFee"]
};
var PATIENT_MEDICAL_FIELDS = [
  "medicalAlerts",
  "allergies",
  "chronicConditions",
  "behavioralWarnings"
];
function stripFields(row, fields) {
  if (!row || typeof row !== "object") return row;
  const copy = { ...row };
  for (const field of fields) delete copy[field];
  return copy;
}
function redactMoneyRows(role, rows) {
  if (role !== "doctor") return rows;
  return rows.map((row) => {
    const copy = stripFields(row, MONEY_FIELDS);
    if (Array.isArray(row.items)) {
      copy.items = row.items.map((item) => stripFields(item, MONEY_FIELDS));
    }
    return copy;
  });
}
function redactMoneyRow(role, row) {
  if (!row) return row;
  return redactMoneyRows(role, [row])[0];
}
function redactClinicalRows(role, kind, rows) {
  if (role !== "cashier") return rows;
  const fields = CLINICAL_FIELDS[kind];
  return rows.map((row) => stripFields(row, fields));
}
function redactPatientRows(role, rows) {
  if (role !== "cashier") return rows;
  return rows.map((row) => stripFields(row, PATIENT_MEDICAL_FIELDS));
}
function redactPatientRow(role, row) {
  if (!row) return row;
  return redactPatientRows(role, [row])[0];
}

// server/auth/users.routes.ts
var router2 = (0, import_express3.Router)();
router2.use(requireLocalAuth, requireRole("admin"));
var VALID_ROLES = ["admin", "doctor", "cashier"];
function publicUserRow(user, staffName) {
  const { passwordHash: _hash, ...rest } = user;
  return { ...rest, staffName: staffName ?? null };
}
async function countActiveAdmins(clinicId) {
  const rows = await db.select({ id: users.id }).from(users).where(
    (0, import_drizzle_orm4.and)((0, import_drizzle_orm4.eq)(users.clinicId, clinicId), (0, import_drizzle_orm4.eq)(users.role, "admin"), (0, import_drizzle_orm4.eq)(users.isActive, true))
  );
  return rows.length;
}
async function getClinicUser(req, id) {
  const clinicId = req.sessionClinicId;
  const [user] = await db.select().from(users).where((0, import_drizzle_orm4.and)((0, import_drizzle_orm4.eq)(users.id, id), (0, import_drizzle_orm4.eq)(users.clinicId, clinicId))).limit(1);
  return user ?? null;
}
async function invalidateUserSessions(userId) {
  await db.delete(localSessions).where((0, import_drizzle_orm4.eq)(localSessions.userId, userId));
}
router2.get("/", async (req, res) => {
  try {
    const clinicId = req.sessionClinicId;
    const list = await db.select().from(users).where((0, import_drizzle_orm4.eq)(users.clinicId, clinicId));
    const staffRows = await db.select({ id: staff.id, name: staff.name }).from(staff).where((0, import_drizzle_orm4.eq)(staff.clinicId, clinicId));
    const staffNames = new Map(staffRows.map((s) => [s.id, s.name]));
    res.json(list.map((u) => publicUserRow(u, u.staffId ? staffNames.get(u.staffId) : null)));
  } catch (error) {
    console.error("List users error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});
router2.post("/", async (req, res) => {
  try {
    const clinicId = req.sessionClinicId;
    const { username, password, displayName, role, staffId } = req.body || {};
    if (!username || !password || !displayName || !role) {
      return res.status(400).json({ error: "Username, password, display name and role are required" });
    }
    if (String(password).length < 6) {
      return res.status(400).json({ error: "Password must be at least 6 characters" });
    }
    if (!VALID_ROLES.includes(role)) {
      return res.status(400).json({ error: "Role must be admin, doctor or cashier" });
    }
    const normalizedUsername = String(username).trim();
    const [duplicate] = await db.select({ id: users.id }).from(users).where(
      (0, import_drizzle_orm4.and)(
        (0, import_drizzle_orm4.eq)(users.clinicId, clinicId),
        import_drizzle_orm4.sql`lower(${users.username}) = lower(${normalizedUsername})`
      )
    ).limit(1);
    if (duplicate) {
      return res.status(400).json({ error: "That username is already taken" });
    }
    let staffName = null;
    if (staffId) {
      const [linked] = await db.select({ id: staff.id, name: staff.name }).from(staff).where((0, import_drizzle_orm4.and)((0, import_drizzle_orm4.eq)(staff.id, String(staffId)), (0, import_drizzle_orm4.eq)(staff.clinicId, clinicId))).limit(1);
      if (!linked) {
        return res.status(400).json({ error: "Linked staff member not found in this clinic" });
      }
      staffName = linked.name;
    }
    const [created] = await db.insert(users).values({
      clinicId,
      username: normalizedUsername,
      passwordHash: await import_bcryptjs2.default.hash(String(password), 10),
      role,
      displayName: String(displayName),
      staffId: staffId ? String(staffId) : null,
      isActive: true,
      mustChangePassword: true,
      createdBy: req.sessionUserId
    }).returning();
    res.status(201).json(publicUserRow(created, staffName));
  } catch (error) {
    console.error("Create user error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});
router2.put("/:id/role", async (req, res) => {
  try {
    const { role } = req.body || {};
    if (!VALID_ROLES.includes(role)) {
      return res.status(400).json({ error: "Role must be admin, doctor or cashier" });
    }
    const user = await getClinicUser(req, String(req.params.id));
    if (!user) return res.status(404).json({ error: "User not found" });
    if (user.role === "admin" && role !== "admin" && user.isActive !== false) {
      const clinicId = req.sessionClinicId;
      if (await countActiveAdmins(clinicId) <= 1) {
        return res.status(400).json({ error: "Cannot demote the last active admin" });
      }
    }
    const [updated] = await db.update(users).set({ role }).where((0, import_drizzle_orm4.eq)(users.id, user.id)).returning();
    res.json(publicUserRow(updated));
  } catch (error) {
    console.error("Change role error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});
router2.put("/:id/active", async (req, res) => {
  try {
    const { isActive } = req.body || {};
    if (typeof isActive !== "boolean") {
      return res.status(400).json({ error: "isActive (boolean) is required" });
    }
    const user = await getClinicUser(req, String(req.params.id));
    if (!user) return res.status(404).json({ error: "User not found" });
    if (user.role === "admin" && isActive === false && user.isActive !== false) {
      const clinicId = req.sessionClinicId;
      if (await countActiveAdmins(clinicId) <= 1) {
        return res.status(400).json({ error: "Cannot deactivate the last active admin" });
      }
    }
    const [updated] = await db.update(users).set({ isActive }).where((0, import_drizzle_orm4.eq)(users.id, user.id)).returning();
    if (isActive === false) {
      await invalidateUserSessions(user.id);
    }
    res.json(publicUserRow(updated));
  } catch (error) {
    console.error("Set user active error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});
router2.post("/:id/reset-password", async (req, res) => {
  try {
    const { newPassword } = req.body || {};
    if (!newPassword || String(newPassword).length < 6) {
      return res.status(400).json({ error: "New password (min 6 characters) is required" });
    }
    const user = await getClinicUser(req, String(req.params.id));
    if (!user) return res.status(404).json({ error: "User not found" });
    await db.update(users).set({
      passwordHash: await import_bcryptjs2.default.hash(String(newPassword), 10),
      mustChangePassword: true
    }).where((0, import_drizzle_orm4.eq)(users.id, user.id));
    await invalidateUserSessions(user.id);
    res.json({ success: true });
  } catch (error) {
    console.error("Reset password error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});
router2.delete("/:id", async (req, res) => {
  try {
    const user = await getClinicUser(req, String(req.params.id));
    if (!user) return res.status(404).json({ error: "User not found" });
    if (user.role === "admin" && user.isActive !== false) {
      const clinicId = req.sessionClinicId;
      if (await countActiveAdmins(clinicId) <= 1) {
        return res.status(400).json({ error: "Cannot delete the last active admin" });
      }
    }
    await db.update(users).set({ createdBy: null }).where((0, import_drizzle_orm4.eq)(users.createdBy, user.id));
    await invalidateUserSessions(user.id);
    await db.delete(users).where((0, import_drizzle_orm4.eq)(users.id, user.id));
    res.json({ success: true });
  } catch (error) {
    console.error("Delete user error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});
var users_routes_default = router2;

// server/exportImport.routes.ts
var import_express4 = require("express");
var fs3 = __toESM(require("node:fs"));
var os = __toESM(require("node:os"));
var path3 = __toESM(require("node:path"));

// server/backup.ts
var fs2 = __toESM(require("node:fs"));
var path2 = __toESM(require("node:path"));
var import_better_sqlite33 = __toESM(require("better-sqlite3"));
init_db();
var REQUIRED_TABLES = [
  "clinics",
  "patients",
  "staff",
  "inventory_items",
  "appointments",
  "bills",
  "vaccinations",
  "local_sessions"
];
function defaultBackupPath() {
  const stamp = (/* @__PURE__ */ new Date()).toISOString().replace(/[-:]/g, "").replace(/\..+$/, "").replace("T", "-");
  return path2.join(path2.dirname(getDbPath()), `petops-backup-${stamp}.db`);
}
function checkIntegrity(dbPath) {
  const ro = new import_better_sqlite33.default(dbPath, { readonly: true });
  try {
    const integrityRow = ro.prepare("PRAGMA integrity_check").get();
    const integrity = integrityRow?.integrity_check ?? "unknown";
    const foreignKeyViolations = ro.prepare("PRAGMA foreign_key_check").all();
    const present = new Set(
      ro.prepare("SELECT name FROM sqlite_master WHERE type = 'table'").all().map((r) => r.name)
    );
    const missingTables = REQUIRED_TABLES.filter((t) => !present.has(t));
    return {
      ok: integrity === "ok" && foreignKeyViolations.length === 0 && missingTables.length === 0,
      integrity,
      foreignKeyViolations,
      missingTables
    };
  } finally {
    ro.close();
  }
}
async function backupDatabase(destPath = defaultBackupPath()) {
  fs2.mkdirSync(path2.dirname(destPath), { recursive: true });
  await getSqlite().backup(destPath);
  const result = checkIntegrity(destPath);
  if (!result.ok) {
    throw new Error(
      `Backup failed integrity check (${destPath}): integrity=${result.integrity}, fkViolations=${result.foreignKeyViolations.length}, missingTables=${result.missingTables.join(",")}`
    );
  }
  return { path: destPath, bytes: fs2.statSync(destPath).size, integrity: result.integrity };
}
function restoreDatabase(backupPath) {
  if (!fs2.existsSync(backupPath)) {
    throw new Error(`Restore file not found: ${backupPath}`);
  }
  const fd = fs2.openSync(backupPath, "r");
  try {
    const buf = Buffer.alloc(16);
    fs2.readSync(fd, buf, 0, 16, 0);
    if (buf.toString("latin1") !== "SQLite format 3\0") {
      throw new Error(`Restore file is not a SQLite database: ${backupPath}`);
    }
  } finally {
    fs2.closeSync(fd);
  }
  const result = checkIntegrity(backupPath);
  if (!result.ok) {
    throw new Error(
      `Restore file failed validation (${backupPath}): integrity=${result.integrity}, fkViolations=${result.foreignKeyViolations.length}, missingTables=${result.missingTables.join(",")}`
    );
  }
  const livePath = getDbPath();
  const previousBackupPath = `${livePath}.bak`;
  closeDb();
  try {
    if (fs2.existsSync(livePath)) {
      fs2.copyFileSync(livePath, previousBackupPath);
    }
    fs2.copyFileSync(backupPath, livePath);
    const reopened = reopenDbAfterRestore();
    getSqlite().prepare("SELECT 1").get();
    void reopened;
    const post = checkIntegrity(livePath);
    if (!post.ok) {
      throw new Error(`Restored database failed post-restore check: ${post.integrity}`);
    }
  } catch (err) {
    try {
      if (fs2.existsSync(previousBackupPath)) {
        fs2.copyFileSync(previousBackupPath, livePath);
      }
      closeDb();
      reopenDbAfterRestore();
    } catch {
    }
    throw err;
  }
  return { path: livePath, bytes: fs2.statSync(livePath).size, previousBackupPath };
}

// server/exportImport.routes.ts
init_db();
init_demoSeed();

// server/exportImport.ts
var import_node_crypto3 = require("node:crypto");
var import_sqlite_core3 = require("drizzle-orm/sqlite-core");
var import_drizzle_orm5 = require("drizzle-orm");
init_schema();
init_db();
var FORMAT_VERSION = 1;
function toCentsExact(value) {
  if (value === null || value === void 0) return null;
  let text2;
  if (typeof value === "number") {
    if (!Number.isFinite(value)) return null;
    text2 = String(value);
  } else {
    text2 = String(value).trim();
  }
  if (!text2) return null;
  text2 = text2.replace(/[£$\s]/g, "");
  if (!text2) return null;
  const match = /^([+-]?)(\d*)(?:\.(\d*))?$/.exec(text2);
  if (!match) {
    const num = Number(text2);
    if (!Number.isFinite(num)) return null;
    return Math.round(num * 100);
  }
  const sign = match[1] === "-" ? -1 : 1;
  const whole = match[2] || "0";
  const frac = match[3] || "";
  const centsPart = (frac + "00").slice(0, 2);
  let cents = parseInt(whole, 10) * 100 + parseInt(centsPart, 10);
  if (frac.length > 2 && frac[2] >= "5") cents += 1;
  const result = sign * cents;
  return result < 0 ? null : result;
}
function formatCentsText(cents) {
  const c = typeof cents === "number" && Number.isFinite(cents) ? Math.trunc(cents) : 0;
  const sign = c < 0 ? "-" : "";
  const abs = Math.abs(c);
  return `${sign}${Math.trunc(abs / 100)}.${String(abs % 100).padStart(2, "0")}`;
}
function remappedIdFor(sourceId, clinicId) {
  const hex = (0, import_node_crypto3.createHash)("sha256").update(`${clinicId}:${sourceId}`).digest("hex").slice(0, 32);
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-5${hex.slice(13, 16)}-8${hex.slice(17, 20)}-${hex.slice(20, 32)}`;
}
function parseCsv(text2) {
  const src = text2.replace(/^\uFEFF/, "");
  const rows = [];
  let row = [];
  let field = "";
  let inQuotes = false;
  let fieldStarted = false;
  let i = 0;
  const pushField = () => {
    row.push(field);
    field = "";
    fieldStarted = false;
  };
  const pushRow = () => {
    pushField();
    rows.push(row);
    row = [];
  };
  while (i < src.length) {
    const ch = src[i];
    if (inQuotes) {
      if (ch === '"') {
        if (src[i + 1] === '"') {
          field += '"';
          i += 2;
        } else {
          inQuotes = false;
          i += 1;
        }
      } else {
        field += ch;
        i += 1;
      }
      continue;
    }
    if (ch === '"' && !fieldStarted && field === "") {
      inQuotes = true;
      fieldStarted = true;
      i += 1;
      continue;
    }
    if (ch === ",") {
      pushField();
      i += 1;
      continue;
    }
    if (ch === "\r") {
      if (src[i + 1] === "\n") i += 1;
      pushRow();
      i += 1;
      continue;
    }
    if (ch === "\n") {
      pushRow();
      i += 1;
      continue;
    }
    field += ch;
    fieldStarted = true;
    i += 1;
  }
  if (inQuotes) throw new Error("CSV parse error: unterminated quoted field");
  if (field !== "" || fieldStarted || row.length > 0) pushRow();
  while (rows.length > 0) {
    const last = rows[rows.length - 1];
    if (last.length === 1 && last[0] === "") rows.pop();
    else break;
  }
  return rows;
}
function csvEscape(cell) {
  if (/[",\n\r]/.test(cell)) return `"${cell.replace(/"/g, '""')}"`;
  return cell;
}
function toCsv(rows) {
  return rows.map((r) => r.map(csvEscape).join(",")).join("\r\n") + "\r\n";
}
function buildTableMeta() {
  const map = /* @__PURE__ */ new Map();
  for (const v of Object.values(schema_exports)) {
    if (!(0, import_drizzle_orm5.isTable)(v)) continue;
    const cfg = (0, import_sqlite_core3.getTableConfig)(v);
    const columns = [];
    for (const [jsKey, col] of Object.entries(v)) {
      const c = col;
      if (!c || typeof c !== "object" || typeof c.getSQLType !== "function") continue;
      if (typeof c.name !== "string") continue;
      columns.push({
        jsKey,
        dbName: c.name,
        dataType: c.dataType ?? "string",
        notNull: !!c.notNull,
        hasDefault: !!c.hasDefault
      });
    }
    map.set(cfg.name, {
      tableName: cfg.name,
      table: v,
      columns,
      byDb: new Map(columns.map((c) => [c.dbName, c])),
      byJs: new Map(columns.map((c) => [c.jsKey, c]))
    });
  }
  return map;
}
var TABLE_META = buildTableMeta();
function buildFkMeta() {
  const map = /* @__PURE__ */ new Map();
  for (const v of Object.values(schema_exports)) {
    if (!(0, import_drizzle_orm5.isTable)(v)) continue;
    const cfg = (0, import_sqlite_core3.getTableConfig)(v);
    const fks = (cfg.foreignKeys ?? []).map((fk) => {
      const r = fk.reference();
      return {
        columns: r.columns.map((c) => c.name),
        foreignTable: (0, import_drizzle_orm5.getTableName)(r.foreignTable),
        foreignColumns: r.foreignColumns.map((c) => c.name)
      };
    });
    map.set(cfg.name, fks);
  }
  return map;
}
var FK_META = buildFkMeta();
var MONEY_COLUMNS = {
  inventory_items: ["price"],
  prescription_items: ["unit_price", "line_total"],
  archived_prescription_items: ["unit_price", "line_total"],
  bill_items: ["unit_price", "discount_amount", "line_total"],
  archived_bill_items: ["unit_price", "discount_amount", "line_total"],
  bills: ["subtotal", "discount", "tax", "total", "paid_amount", "balance_amount", "insurance_claim_amount"],
  archived_bills: ["subtotal", "discount", "tax", "total", "paid_amount", "balance_amount", "insurance_claim_amount"],
  walkin_invoices: ["subtotal", "discount", "tax", "total", "paid_amount", "balance_amount", "insurance_claim_amount"],
  walkin_invoice_items: ["unit_price", "discount_amount", "line_total"],
  walkin_estimates: ["subtotal", "discount", "tax", "total"],
  walkin_estimate_items: ["unit_price", "discount_amount", "line_total"],
  vaccinations: ["cost", "admin_fee", "total"],
  archived_vaccinations: ["cost", "admin_fee", "total"],
  dewormings: ["cost", "admin_fee"],
  archived_dewormings: ["cost", "admin_fee"],
  estimates: ["total"],
  archived_estimates: ["total"],
  pet_insurance: ["deductible_amount", "annual_limit"],
  insurance_claims: ["claim_amount"]
};
var PERCENT_COLUMNS = {
  bill_items: ["discount_percent"],
  archived_bill_items: ["discount_percent"],
  bills: ["discount_percent", "tax_percent", "insurance_coverage_percent"],
  archived_bills: ["discount_percent", "tax_percent", "insurance_coverage_percent"],
  walkin_invoices: ["discount_percent", "tax_percent", "insurance_coverage_percent"],
  walkin_invoice_items: ["discount_percent"],
  walkin_estimates: ["discount_percent", "tax_percent"],
  walkin_estimate_items: ["discount_percent"],
  pet_insurance: ["co_pay_percentage"]
};
var MONEY_SET = new Map(
  Object.entries(MONEY_COLUMNS).map(([t, cols]) => [t, new Set(cols)])
);
var PERCENT_SET = new Map(
  Object.entries(PERCENT_COLUMNS).map(([t, cols]) => [t, new Set(cols)])
);
function isMoneyColumn(table, dbName) {
  return MONEY_SET.get(table)?.has(dbName) ?? false;
}
function isPercentColumn(table, dbName) {
  return PERCENT_SET.get(table)?.has(dbName) ?? false;
}
var EXPORT_TABLES = [
  "clinics",
  "staff",
  "inventory_items",
  "patients",
  "appointments",
  "prescriptions",
  "prescription_items",
  "bills",
  "bill_items",
  "vaccinations",
  "dewormings",
  "diagnoses",
  "procedures",
  "reminders",
  "broadcasts",
  "home_announcements",
  "app_config",
  "estimates",
  "walkin_invoices",
  "walkin_invoice_items",
  "walkin_estimates",
  "walkin_estimate_items",
  "pet_insurance",
  "insurance_documents",
  "insurance_claims"
];
var ARCHIVED_TABLES = [
  "archived_patients",
  "archived_prescriptions",
  "archived_prescription_items",
  "archived_appointments",
  "archived_bills",
  "archived_bill_items",
  "archived_vaccinations",
  "archived_dewormings",
  "archived_diagnoses",
  "archived_procedures",
  "archived_reminders",
  "archived_estimates"
];
var NEVER_TABLES = [
  "local_sessions",
  "users",
  "google_calendar_tokens",
  "google_calendar_events",
  "super_admin_accounts",
  "activity_logs",
  "daily_reports",
  "admin_sessions"
];
var CHILD_PARENT = {
  bill_items: { parentTable: "bills", parentKeyDb: "bill_id", parentKeyJs: "billId" },
  archived_bill_items: { parentTable: "archived_bills", parentKeyDb: "bill_id", parentKeyJs: "billId" },
  prescription_items: { parentTable: "prescriptions", parentKeyDb: "prescription_id", parentKeyJs: "prescriptionId" },
  archived_prescription_items: { parentTable: "archived_prescriptions", parentKeyDb: "prescription_id", parentKeyJs: "prescriptionId" },
  walkin_invoice_items: { parentTable: "walkin_invoices", parentKeyDb: "invoice_id", parentKeyJs: "invoiceId" },
  walkin_estimate_items: { parentTable: "walkin_estimates", parentKeyDb: "estimate_id", parentKeyJs: "estimateId" }
};
var ImportValidationError = class extends Error {
  failures;
  constructor(failures) {
    super(`Import validation failed: ${failures.length} row(s) rejected`);
    this.name = "ImportValidationError";
    this.failures = failures;
  }
};
function writeAudit(clinicId, actionType, userId, entityType, entityId, description) {
  try {
    const now = (/* @__PURE__ */ new Date()).toISOString();
    getSqlite().prepare(
      `INSERT INTO activity_logs (id, clinic_id, action_type, action_user, entity_type, entity_id, description, timestamp, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run((0, import_node_crypto3.randomUUID)(), clinicId, actionType, userId ?? null, entityType ?? null, entityId ?? null, description, now, now);
  } catch (err) {
    console.error("[exportImport] audit write failed:", err);
  }
}
function isMissing(v) {
  return v === void 0 || v === null || typeof v === "string" && v.trim() === "";
}
function coerceBool(value) {
  if (value === true || value === 1 || value === "1") return 1;
  if (value === false || value === 0 || value === "0") return 0;
  if (typeof value === "string") {
    const t = value.trim().toLowerCase();
    if (t === "true" || t === "yes" || t === "y") return 1;
    if (t === "false" || t === "no" || t === "n") return 0;
  }
  return null;
}
var DATE_RE = /^\d{4}-\d{2}-\d{2}([ T]\d{2}:\d{2}(:\d{2})?(\.\d+)?(Z|[+-]\d{2}:?\d{2})?)?$/;
function normalizeDate(value) {
  if (typeof value !== "string") return null;
  const text2 = value.trim();
  if (!DATE_RE.test(text2)) return null;
  const d = new Date(text2.replace(" ", "T"));
  if (Number.isNaN(d.getTime())) return null;
  const datePart = text2.slice(0, 10);
  const y = Number(datePart.slice(0, 4));
  const m = Number(datePart.slice(5, 7));
  const day = Number(datePart.slice(8, 10));
  const check2 = new Date(Date.UTC(y, m - 1, day));
  if (check2.getUTCFullYear() !== y || check2.getUTCMonth() !== m - 1 || check2.getUTCDate() !== day) {
    return null;
  }
  if (text2.length === 10) return datePart;
  const timeMatch = /[ T](\d{2}):(\d{2})(?::(\d{2}))?/.exec(text2);
  if (!timeMatch) return datePart;
  const hh = Number(timeMatch[1]);
  const mm = Number(timeMatch[2]);
  const ss = Number(timeMatch[3] ?? "0");
  if (hh > 23 || mm > 59 || ss > 59) return null;
  return `${datePart} ${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}:${String(ss).padStart(2, "0")}`;
}
function normalizeRowForDb(tableName, record, clinicId, failures, rowNum, tableLabel) {
  const meta = TABLE_META.get(tableName);
  if (!meta) {
    failures.push({ row: rowNum, table: tableLabel ?? tableName, reason: `Unknown table '${tableName}'` });
    return null;
  }
  const fail = (column, reason) => {
    failures.push({ row: rowNum, table: tableLabel ?? tableName, column, reason });
  };
  for (const key of Object.keys(record)) {
    if (!meta.byDb.has(key)) {
      fail(key, `Unknown column '${key}' for table '${tableName}'`);
    }
  }
  const out = {};
  const idRaw = record["id"];
  out["id"] = typeof idRaw === "string" && idRaw.trim() !== "" ? idRaw.trim() : (0, import_node_crypto3.randomUUID)();
  if (meta.byDb.has("clinic_id")) out["clinic_id"] = clinicId;
  for (const col of meta.columns) {
    const dbName = col.dbName;
    if (dbName === "id" || dbName === "clinic_id") continue;
    const raw = record[dbName];
    if (isMissing(raw)) {
      if (col.notNull && !col.hasDefault) {
        fail(dbName, `Missing required value for '${dbName}'`);
      }
      continue;
    }
    if (isMoneyColumn(tableName, dbName) || isPercentColumn(tableName, dbName)) {
      const cents = toCentsExact(raw);
      if (cents === null) {
        fail(dbName, `Invalid money value '${String(raw)}' \u2014 use a decimal like 1250.00`);
      } else {
        out[dbName] = cents;
      }
      continue;
    }
    if (col.dataType === "boolean") {
      const b = coerceBool(raw);
      if (b === null) fail(dbName, `Invalid yes/no value '${String(raw)}'`);
      else out[dbName] = b;
      continue;
    }
    if (col.dataType === "json") {
      if (raw === null) {
        out[dbName] = null;
      } else if (typeof raw === "object") {
        out[dbName] = JSON.stringify(raw);
      } else if (typeof raw === "string") {
        try {
          JSON.parse(raw);
          out[dbName] = raw;
        } catch {
          out[dbName] = JSON.stringify(raw);
        }
      } else {
        out[dbName] = JSON.stringify(raw);
      }
      continue;
    }
    if (col.dataType === "number") {
      const n = typeof raw === "number" ? raw : /^-?\d+$/.test(String(raw).trim()) ? parseInt(String(raw).trim(), 10) : NaN;
      if (!Number.isInteger(n)) fail(dbName, `Invalid whole number '${String(raw)}'`);
      else out[dbName] = n;
      continue;
    }
    if (typeof raw === "string") {
      out[dbName] = raw;
    } else if (typeof raw === "number" || typeof raw === "boolean") {
      out[dbName] = String(raw);
    } else {
      fail(dbName, `Invalid text value for '${dbName}'`);
    }
  }
  for (const ts of ["created_at", "updated_at"]) {
    if (typeof record[ts] === "string" && record[ts].trim() !== "") {
      out[ts] = record[ts].trim();
    }
  }
  return out;
}
function encodeValue(tableName, dbName, value) {
  const meta = TABLE_META.get(tableName)?.byDb.get(dbName);
  if (value === null || value === void 0) return null;
  if (meta?.dataType === "json") {
    return typeof value === "string" ? value : JSON.stringify(value);
  }
  return value;
}
function upsertRow(tableName, row) {
  const sqlite2 = getSqlite();
  const cols = Object.keys(row);
  if (cols.length === 0) return;
  const placeholders = cols.map(() => "?").join(", ");
  const assignments = cols.filter((c) => c !== "id").map((c) => `"${c}" = excluded."${c}"`).join(", ");
  const sql6 = assignments.length > 0 ? `INSERT INTO "${tableName}" (${cols.map((c) => `"${c}"`).join(", ")}) VALUES (${placeholders}) ON CONFLICT("id") DO UPDATE SET ${assignments}` : `INSERT OR IGNORE INTO "${tableName}" (${cols.map((c) => `"${c}"`).join(", ")}) VALUES (${placeholders})`;
  sqlite2.prepare(sql6).run(...cols.map((c) => encodeValue(tableName, c, row[c])));
}
function insertRow(tableName, row) {
  const sqlite2 = getSqlite();
  const cols = Object.keys(row);
  const placeholders = cols.map(() => "?").join(", ");
  sqlite2.prepare(
    `INSERT INTO "${tableName}" (${cols.map((c) => `"${c}"`).join(", ")}) VALUES (${placeholders})`
  ).run(...cols.map((c) => encodeValue(tableName, c, row[c])));
}
function owningClinicOf(tableName, id) {
  const sqlite2 = getSqlite();
  const child = CHILD_PARENT[tableName];
  if (child) {
    const row = sqlite2.prepare(
      `SELECT p."clinic_id" AS clinic_id FROM "${tableName}" c JOIN "${child.parentTable}" p ON p."id" = c."${child.parentKeyDb}" WHERE c."id" = ?`
    ).get(id);
    return row?.clinic_id ?? null;
  }
  const meta = TABLE_META.get(tableName);
  if (meta?.byDb.has("clinic_id")) {
    const row = sqlite2.prepare(`SELECT "clinic_id" FROM "${tableName}" WHERE "id" = ?`).get(id);
    return row?.clinic_id ?? null;
  }
  return null;
}
function rowExists(tableName, id) {
  const row = getSqlite().prepare(`SELECT 1 AS one FROM "${tableName}" WHERE "id" = ?`).get(id);
  return !!row;
}
function readTableRows(tableName, clinicId) {
  const sqlite2 = getSqlite();
  const meta = TABLE_META.get(tableName);
  if (!meta) return [];
  let rawRows;
  const child = CHILD_PARENT[tableName];
  if (child) {
    rawRows = sqlite2.prepare(
      `SELECT c.* FROM "${tableName}" c JOIN "${child.parentTable}" p ON p."id" = c."${child.parentKeyDb}" WHERE p."clinic_id" = ?`
    ).all(clinicId);
  } else if (tableName === "clinics") {
    rawRows = sqlite2.prepare(`SELECT * FROM "clinics" WHERE "id" = ?`).all(clinicId);
  } else {
    rawRows = sqlite2.prepare(`SELECT * FROM "${tableName}" WHERE "clinic_id" = ?`).all(clinicId);
  }
  return rawRows.map((raw) => {
    const out = {};
    for (const [dbName, value] of Object.entries(raw)) {
      const col = meta.byDb.get(dbName);
      if (value === null || value === void 0) {
        out[dbName] = null;
        continue;
      }
      if (col?.dataType === "json" && typeof value === "string") {
        try {
          out[dbName] = JSON.parse(value);
        } catch {
          out[dbName] = value;
        }
      } else if (col?.dataType === "boolean") {
        out[dbName] = value === 1 || value === true;
      } else if (isMoneyColumn(tableName, dbName) || isPercentColumn(tableName, dbName)) {
        out[dbName] = formatCentsText(value);
      } else {
        out[dbName] = value;
      }
    }
    return out;
  });
}
function buildFullExport(clinicId, userId, appVersion2) {
  const sqlite2 = getSqlite();
  const clinic = sqlite2.prepare(`SELECT "name", "is_demo" FROM "clinics" WHERE "id" = ?`).get(clinicId);
  const tables = {};
  const archived = {};
  const counts = {};
  for (const tableName of EXPORT_TABLES) {
    const rows = readTableRows(tableName, clinicId);
    if (tableName === "clinics") {
      for (const row of rows) {
        delete row["password"];
        row["passwordHashPresent"] = true;
      }
    }
    tables[tableName] = rows;
    counts[tableName] = rows.length;
  }
  for (const tableName of ARCHIVED_TABLES) {
    const rows = readTableRows(tableName, clinicId);
    archived[tableName] = rows;
    counts[tableName] = rows.length;
  }
  return {
    formatVersion: FORMAT_VERSION,
    appVersion: appVersion2,
    clinicId,
    clinicName: clinic?.name ?? "",
    isDemo: false,
    exportedAt: (/* @__PURE__ */ new Date()).toISOString(),
    exportedByUserId: userId,
    tables,
    archived,
    counts
  };
}
function importFullBundle(bundle, clinicId, userId) {
  const failures = [];
  const skipped = [];
  const warnings = [];
  if (!bundle || typeof bundle !== "object") {
    throw new ImportValidationError([{ reason: "Import file is not a JSON object" }]);
  }
  const b = bundle;
  if (b["formatVersion"] !== FORMAT_VERSION) {
    failures.push({ reason: `Unsupported formatVersion '${String(b["formatVersion"])}' \u2014 expected ${FORMAT_VERSION}` });
  }
  if (b["isDemo"] === true) {
    failures.push({ reason: "This bundle is stamped isDemo: true (demo data) and can never be imported into a real clinic" });
  }
  if (typeof b["clinicId"] !== "string" || b["clinicId"].trim() === "") {
    failures.push({ reason: "Bundle has no clinicId in its manifest" });
  }
  const tablesRaw = b["tables"];
  if (!tablesRaw || typeof tablesRaw !== "object" || Array.isArray(tablesRaw)) {
    failures.push({ reason: "Bundle has no 'tables' object" });
  }
  const archivedRaw = b["archived"];
  if (archivedRaw !== void 0 && (typeof archivedRaw !== "object" || archivedRaw === null || Array.isArray(archivedRaw))) {
    failures.push({ reason: "Bundle 'archived' section must be an object" });
  }
  const tables = tablesRaw ?? {};
  const archived = archivedRaw ?? {};
  for (const key of Object.keys(tables)) {
    if (NEVER_TABLES.includes(key)) {
      failures.push({ table: key, reason: `Table '${key}' is never importable (sessions/credentials/secrets)` });
    } else if (!EXPORT_TABLES.includes(key)) {
      failures.push({ table: key, reason: `Unknown table '${key}' in bundle` });
    } else if (!Array.isArray(tables[key])) {
      failures.push({ table: key, reason: `Table '${key}' must be an array of rows` });
    }
  }
  for (const key of Object.keys(archived)) {
    if (NEVER_TABLES.includes(key)) {
      failures.push({ table: key, reason: `Table '${key}' is never importable (sessions/credentials/secrets)` });
    } else if (!ARCHIVED_TABLES.includes(key)) {
      failures.push({ table: key, reason: `Unknown archived table '${key}' in bundle` });
    } else if (!Array.isArray(archived[key])) {
      failures.push({ table: key, reason: `Table '${key}' must be an array of rows` });
    }
  }
  for (const t of EXPORT_TABLES) {
    if (!(t in tables)) {
      failures.push({ table: t, reason: `Missing required table '${t}' in bundle` });
    }
  }
  if (failures.length > 0) throw new ImportValidationError(failures);
  const prepared = /* @__PURE__ */ new Map();
  const bundleIds = /* @__PURE__ */ new Map();
  const sourceClinicId = b["clinicId"];
  for (const tableName of [...EXPORT_TABLES, ...ARCHIVED_TABLES]) {
    const rawRows = (tableName.startsWith("archived_") ? archived : tables)[tableName] ?? [];
    const rows = [];
    const ids = /* @__PURE__ */ new Set();
    rawRows.forEach((raw, idx) => {
      const rowNum = idx + 1;
      if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
        failures.push({ table: tableName, row: rowNum, reason: "Row is not an object" });
        return;
      }
      const record = { ...raw };
      if (tableName === "clinics") {
        delete record["passwordHashPresent"];
        delete record["password"];
      }
      const norm = normalizeRowForDb(tableName, record, clinicId, failures, rowNum, tableName);
      if (!norm) return;
      if (tableName === "clinics") {
        const dropIdx = failures.findIndex(
          (f) => f.table === tableName && f.row === rowNum && f.column === "password"
        );
        if (dropIdx >= 0) failures.splice(dropIdx, 1);
      }
      const id = String(norm["id"]);
      if (ids.has(id)) {
        failures.push({ table: tableName, row: rowNum, reason: `Duplicate id '${id}' in this file` });
        return;
      }
      ids.add(id);
      rows.push(norm);
    });
    prepared.set(tableName, rows);
    bundleIds.set(tableName, ids);
  }
  if (failures.length > 0) throw new ImportValidationError(failures);
  const idRemap = /* @__PURE__ */ new Map();
  const remappedCounts = /* @__PURE__ */ new Map();
  for (const tableName of [...EXPORT_TABLES, ...ARCHIVED_TABLES]) {
    if (tableName === "clinics") continue;
    const tableRemap = /* @__PURE__ */ new Map();
    for (const row of prepared.get(tableName) ?? []) {
      const oldId = String(row["id"]);
      const owner = owningClinicOf(tableName, oldId);
      if (owner !== null && owner !== clinicId) {
        let newId = remappedIdFor(oldId, clinicId);
        if (rowExists(tableName, newId) && owningClinicOf(tableName, newId) !== clinicId) {
          newId = (0, import_node_crypto3.randomUUID)();
          while (rowExists(tableName, newId)) newId = (0, import_node_crypto3.randomUUID)();
        }
        tableRemap.set(oldId, newId);
        row["id"] = newId;
        remappedCounts.set(tableName, (remappedCounts.get(tableName) ?? 0) + 1);
      }
    }
    if (tableRemap.size > 0) idRemap.set(tableName, tableRemap);
  }
  for (const [tableName, n] of remappedCounts) {
    warnings.push(
      `${n} id(s) in '${tableName}' already existed in another clinic on this install and were given fresh ids (values unchanged)`
    );
  }
  const sqlite2 = getSqlite();
  const resolveFinalId = (foreignTable, value) => idRemap.get(foreignTable)?.get(value) ?? value;
  const targetExists = (foreignTable, value) => {
    if (bundleIds.get(foreignTable)?.has(value)) return true;
    const meta = TABLE_META.get(foreignTable);
    if (!meta) return false;
    if (foreignTable === "clinics") return value === clinicId;
    const child = CHILD_PARENT[foreignTable];
    if (child) {
      const hit2 = sqlite2.prepare(
        `SELECT 1 AS one FROM "${foreignTable}" c JOIN "${child.parentTable}" p ON p."id" = c."${child.parentKeyDb}" WHERE c."id" = ? AND p."clinic_id" = ?`
      ).get(value, clinicId);
      return !!hit2;
    }
    if (meta.byDb.has("clinic_id")) {
      const hit2 = sqlite2.prepare(`SELECT 1 AS one FROM "${foreignTable}" WHERE "id" = ? AND "clinic_id" = ?`).get(value, clinicId);
      return !!hit2;
    }
    const hit = sqlite2.prepare(`SELECT 1 AS one FROM "${foreignTable}" WHERE "id" = ?`).get(value);
    return !!hit;
  };
  for (const tableName of [...EXPORT_TABLES, ...ARCHIVED_TABLES]) {
    if (tableName === "clinics") continue;
    const fks = FK_META.get(tableName) ?? [];
    (prepared.get(tableName) ?? []).forEach((row, idx) => {
      for (const fk of fks) {
        if (fk.foreignTable === "clinics") continue;
        for (const col of fk.columns) {
          const value = row[col];
          if (value === null || value === void 0) continue;
          const finalId = resolveFinalId(fk.foreignTable, String(value));
          if (!targetExists(fk.foreignTable, String(value)) && !targetExists(fk.foreignTable, finalId)) {
            failures.push({
              table: tableName,
              row: idx + 1,
              column: col,
              reason: `References missing ${fk.foreignTable} id '${String(value)}' (not in this file or this clinic)`
            });
          } else if (finalId !== String(value)) {
            row[col] = finalId;
          }
        }
      }
    });
  }
  if (failures.length > 0) throw new ImportValidationError(failures);
  const report = [];
  const run = sqlite2.transaction(() => {
    for (const tableName of [...EXPORT_TABLES, ...ARCHIVED_TABLES]) {
      const rows = prepared.get(tableName) ?? [];
      if (tableName === "clinics") {
        const sourceRow = rows.find((r) => String(r["id"]) === sourceClinicId) ?? rows[0];
        if (sourceRow && typeof sourceRow["name"] === "string") {
          sqlite2.prepare(`UPDATE "clinics" SET "name" = ? WHERE "id" = ?`).run(sourceRow["name"], clinicId);
          report.push({ table: tableName, inserted: 0, updated: 1, skipped: rows.length > 1 ? rows.length - 1 : 0, remapped: 0 });
          if (rows.length > 1) {
            warnings.push(`Bundle contained ${rows.length} clinics rows; only the manifest clinic's name was applied`);
          }
        } else if (rows.length > 0) {
          report.push({ table: tableName, inserted: 0, updated: 0, skipped: rows.length, remapped: 0 });
          warnings.push("Clinics row in bundle had no usable name \u2014 clinic name left unchanged");
        } else {
          report.push({ table: tableName, inserted: 0, updated: 0, skipped: 0, remapped: 0 });
        }
        continue;
      }
      let inserted = 0;
      let updated = 0;
      if (tableName === "app_config" && rows.length > 0) {
        sqlite2.prepare(`DELETE FROM "app_config" WHERE "clinic_id" = ?`).run(clinicId);
      }
      for (const row of rows) {
        const existed = rowExists(tableName, String(row["id"]));
        upsertRow(tableName, row);
        if (existed) updated += 1;
        else inserted += 1;
      }
      report.push({ table: tableName, inserted, updated, skipped: 0, remapped: remappedCounts.get(tableName) ?? 0 });
    }
    const violations = sqlite2.prepare("PRAGMA foreign_key_check").all();
    if (violations.length > 0) {
      throw new Error(`Import violates foreign keys: ${JSON.stringify(violations.slice(0, 5))}`);
    }
  });
  try {
    run();
  } catch (err) {
    if (err instanceof ImportValidationError) throw err;
    throw new ImportValidationError([
      { reason: `Import failed during write (nothing was saved): ${err.message}` }
    ]);
  }
  const total = report.reduce((n, r) => n + r.inserted + r.updated, 0);
  writeAudit(
    clinicId,
    "import",
    userId,
    "full_bundle",
    null,
    `Full data import: ${total} rows across ${report.filter((r) => r.inserted + r.updated > 0).length} tables` + (warnings.length ? `; warnings: ${warnings.join("; ")}` : "")
  );
  return { clinicId, tables: report, skipped, warnings };
}
var SAMPLE_PATIENT = "Bella|03001234567";
var SAMPLE_STAFF = "Ayesha Khan";
var SAMPLE_BARCODE = "8901234567890";
var ID_COL = { key: "id", type: "text", sample: "" };
var CSV_ENTITIES = {
  staff: {
    entity: "staff",
    label: "Staff",
    table: "staff",
    columns: [
      ID_COL,
      { key: "name", required: true, type: "text", sample: "Ayesha Khan" },
      { key: "role", required: true, type: "text", sample: "doctor" },
      { key: "email", type: "text", sample: "ayesha@clinic.pk" },
      { key: "phone", type: "text", sample: "03001234567" },
      { key: "isActive", type: "bool", sample: "true" }
    ]
  },
  inventory: {
    entity: "inventory",
    label: "Products / Inventory",
    table: "inventory_items",
    columns: [
      ID_COL,
      { key: "type", required: true, type: "text", sample: "medicine" },
      { key: "name", required: true, type: "text", sample: "Amoxicillin 250mg" },
      { key: "price", required: true, type: "money", sample: "450.00" },
      { key: "category", type: "text", sample: "Antibiotics" },
      { key: "barcode", type: "text", sample: SAMPLE_BARCODE },
      { key: "stockQty", type: "int", sample: "100", min: 0 },
      { key: "minStock", type: "int", sample: "10", min: 0 },
      { key: "isActive", type: "bool", sample: "true" }
    ]
  },
  patients: {
    entity: "patients",
    label: "Patients (pets)",
    table: "patients",
    columns: [
      ID_COL,
      { key: "petName", required: true, type: "text", sample: "Bella" },
      { key: "species", required: true, type: "text", sample: "Dog" },
      { key: "breed", type: "text", sample: "Labrador" },
      { key: "dob", type: "date", sample: "2023-05-01" },
      { key: "gender", type: "text", sample: "Female" },
      { key: "weight", type: "text", sample: "24" },
      { key: "weightUnit", type: "text", sample: "kg" },
      { key: "color", type: "text", sample: "Golden" },
      { key: "microchipId", type: "text", sample: "900123456789012" },
      { key: "neutered", type: "bool", sample: "true" },
      { key: "ownerName", required: true, type: "text", sample: "Ahmed Raza" },
      { key: "ownerPhone", type: "text", sample: "03001234567" },
      { key: "ownerEmail", type: "text", sample: "ahmed@example.com" },
      { key: "ownerAddress", type: "text", sample: "12 Main Street, Islamabad" },
      { key: "ownerAddressStructured", type: "json", sample: '{"street":"12 Main Street","city":"Islamabad"}' },
      { key: "emergencyContact", type: "json", sample: '{"name":"Sara Raza","phone":"03009876543"}' },
      { key: "assignedStaffId", required: true, type: "fkStaff", sample: SAMPLE_STAFF },
      { key: "registrationDate", type: "date", sample: "2026-02-01" },
      { key: "status", type: "text", sample: "active" },
      { key: "medicalAlerts", type: "json", sample: '["allergy: penicillin"]' },
      { key: "allergies", type: "json", sample: '["penicillin"]' },
      { key: "chronicConditions", type: "json", sample: "[]" },
      { key: "behavioralWarnings", type: "json", sample: "[]" },
      { key: "vaccinated", type: "bool", sample: "true" },
      { key: "insurance", type: "json", sample: '{"provider":"PetCare","policy":"PC-1001"}' }
    ]
  },
  home_announcements: {
    entity: "home_announcements",
    label: "Home announcements",
    table: "home_announcements",
    columns: [
      ID_COL,
      { key: "title", required: true, type: "text", sample: "Eid timings" },
      { key: "message", type: "text", sample: "The clinic closes early on Eid day." },
      { key: "priority", type: "int", sample: "1", min: 0 },
      { key: "isActive", type: "bool", sample: "true" }
    ]
  },
  broadcasts: {
    entity: "broadcasts",
    label: "Broadcasts",
    table: "broadcasts",
    columns: [
      ID_COL,
      { key: "title", required: true, type: "text", sample: "Free vaccination camp" },
      { key: "description", type: "text", sample: "Free rabies vaccinations all weekend." },
      { key: "type", type: "text", sample: "announcement" },
      { key: "startDate", required: true, type: "date", sample: "2026-03-01" },
      { key: "endDate", type: "date", sample: "2026-03-31" },
      { key: "active", type: "bool", sample: "true" }
    ]
  },
  appointments: {
    entity: "appointments",
    label: "Appointments",
    table: "appointments",
    columns: [
      ID_COL,
      { key: "patientId", required: true, type: "fkPatient", sample: SAMPLE_PATIENT },
      { key: "scheduledAt", type: "date", sample: "2026-03-01 10:00:00" },
      { key: "type", type: "text", sample: "checkup" },
      { key: "assignedStaff", type: "text", sample: SAMPLE_STAFF },
      { key: "notes", type: "text", sample: "Annual checkup" },
      { key: "status", type: "text", sample: "scheduled" }
    ]
  },
  prescriptions: {
    entity: "prescriptions",
    label: "Prescriptions",
    table: "prescriptions",
    columns: [
      ID_COL,
      { key: "patientId", required: true, type: "fkPatient", sample: SAMPLE_PATIENT },
      { key: "medicineName", required: true, type: "text", sample: "Amoxicillin" },
      { key: "staffId", required: true, type: "fkStaff", sample: SAMPLE_STAFF },
      { key: "dosage", type: "text", sample: "250mg" },
      { key: "frequency", type: "text", sample: "Twice daily" },
      { key: "duration", type: "text", sample: "7 days" },
      { key: "date", type: "date", sample: "2026-03-01" },
      { key: "status", type: "text", sample: "active" },
      { key: "medications", type: "json", sample: '[{"name":"Amoxicillin","dosage":"250mg"}]' },
      { key: "diagnosis", type: "text", sample: "Skin infection" },
      { key: "notes", type: "text", sample: "Give with food" }
    ]
  },
  vaccinations: {
    entity: "vaccinations",
    label: "Vaccinations",
    table: "vaccinations",
    columns: [
      ID_COL,
      { key: "patientId", required: true, type: "fkPatient", sample: SAMPLE_PATIENT },
      { key: "staffId", required: true, type: "fkStaff", sample: SAMPLE_STAFF },
      { key: "vaccineName", required: true, type: "text", sample: "Rabies" },
      { key: "vaccineId", type: "fkInventory", sample: "" },
      { key: "cost", type: "money", sample: "1500.00" },
      { key: "adminFee", type: "money", sample: "200.00" },
      { key: "total", type: "money", sample: "1700.00" },
      { key: "adminDate", type: "date", sample: "2026-03-01" },
      { key: "batch", type: "text", sample: "RB-2026-011" },
      { key: "nextDueDate", type: "date", sample: "2027-03-01" },
      { key: "category", type: "text", sample: "core" },
      { key: "status", type: "text", sample: "completed" },
      { key: "items", type: "json", sample: "[]" },
      { key: "quantity", type: "int", sample: "1", min: 0 },
      { key: "billable", type: "bool", sample: "true" }
    ]
  },
  dewormings: {
    entity: "dewormings",
    label: "Dewormings",
    table: "dewormings",
    columns: [
      ID_COL,
      { key: "patientId", required: true, type: "fkPatient", sample: SAMPLE_PATIENT },
      { key: "staffId", required: true, type: "fkStaff", sample: SAMPLE_STAFF },
      { key: "productName", required: true, type: "text", sample: "Drontal" },
      { key: "dewormingName", required: true, type: "text", sample: "Deworming" },
      { key: "dewormingId", type: "fkInventory", sample: "" },
      { key: "cost", type: "money", sample: "800.00" },
      { key: "adminFee", type: "money", sample: "100.00" },
      { key: "adminDate", type: "date", sample: "2026-03-01" },
      { key: "nextDueDate", type: "date", sample: "2026-06-01" },
      { key: "type", type: "text", sample: "tablet" },
      { key: "batch", type: "text", sample: "DW-2026-004" },
      { key: "items", type: "json", sample: "[]" },
      { key: "billable", type: "bool", sample: "true" }
    ]
  },
  diagnoses: {
    entity: "diagnoses",
    label: "Diagnoses",
    table: "diagnoses",
    columns: [
      ID_COL,
      { key: "patientId", required: true, type: "fkPatient", sample: SAMPLE_PATIENT },
      { key: "diagnosisName", required: true, type: "text", sample: "Gastritis" },
      { key: "diagnosis", type: "text", sample: "Mild gastritis" },
      { key: "date", type: "date", sample: "2026-03-01" },
      { key: "diagnosedBy", type: "text", sample: SAMPLE_STAFF },
      { key: "subjective", type: "json", sample: '{"notes":"Eating well"}' },
      { key: "objective", type: "json", sample: '{"temperature":"38.5"}' },
      { key: "differentials", type: "json", sample: '["gastritis"]' },
      { key: "attachments", type: "json", sample: "[]" },
      { key: "notes", type: "text", sample: "Recheck in one week" }
    ]
  },
  procedures: {
    entity: "procedures",
    label: "Procedures",
    table: "procedures",
    columns: [
      ID_COL,
      { key: "patientId", required: true, type: "fkPatient", sample: SAMPLE_PATIENT },
      { key: "procedureName", required: true, type: "text", sample: "Dental cleaning" },
      { key: "performedBy", type: "text", sample: SAMPLE_STAFF },
      { key: "category", type: "text", sample: "dental" },
      { key: "procedureItems", type: "json", sample: '[{"name":"Dental cleaning","price":5000}]' },
      { key: "usedInventoryIds", type: "json", sample: "[]" },
      { key: "durationMinutes", type: "int", sample: "45", min: 0 },
      { key: "outcome", type: "text", sample: "Successful" },
      { key: "scheduledAt", type: "date", sample: "2026-03-01 10:00:00" },
      { key: "status", type: "text", sample: "completed" },
      { key: "notes", type: "text", sample: "" }
    ]
  },
  reminders: {
    entity: "reminders",
    label: "Reminders",
    table: "reminders",
    columns: [
      ID_COL,
      { key: "patientId", required: true, type: "fkPatient", sample: SAMPLE_PATIENT },
      { key: "reminderType", required: true, type: "text", sample: "vaccination" },
      { key: "reminderDate", required: true, type: "date", sample: "2026-03-05" },
      { key: "message", type: "text", sample: "Rabies booster due" },
      { key: "status", type: "text", sample: "pending" },
      { key: "tomorrow", type: "bool", sample: "false" }
    ]
  },
  bills: {
    entity: "bills",
    label: "Bills (+ lines)",
    table: "bills",
    columns: [],
    headerLines: {
      headerKind: "bill",
      headerColumns: [
        ID_COL,
        { key: "patientId", required: true, type: "fkPatient", sample: SAMPLE_PATIENT },
        { key: "staffId", required: true, type: "fkStaff", sample: SAMPLE_STAFF },
        { key: "subtotal", required: true, type: "money", sample: "4500.00" },
        { key: "discount", type: "money", sample: "0.00" },
        { key: "discountPercent", type: "percent", sample: "0" },
        { key: "tax", type: "money", sample: "0.00" },
        { key: "taxPercent", type: "percent", sample: "0" },
        { key: "total", required: true, type: "money", sample: "4500.00" },
        { key: "paidAmount", type: "money", sample: "4500.00" },
        { key: "balanceAmount", type: "money", sample: "0.00" },
        { key: "status", type: "text", sample: "paid" },
        { key: "date", type: "date", sample: "2026-03-01" },
        { key: "time", type: "text", sample: "10:00" },
        { key: "paymentMode", type: "text", sample: "cash" },
        { key: "notes", type: "text", sample: "" }
      ],
      lineTable: "bill_items",
      lineParentKey: "billId",
      lineParentDb: "bill_id",
      lineColumns: [
        { key: "lineId", type: "text", sample: "" },
        { key: "billId", required: true, type: "text", sample: "bill-001" },
        { key: "inventoryItemId", required: true, type: "fkInventory", sample: SAMPLE_BARCODE },
        { key: "description", type: "text", sample: "Amoxicillin 250mg" },
        { key: "category", type: "text", sample: "medicine" },
        { key: "qty", type: "int", sample: "2", min: 0 },
        { key: "unitPrice", required: true, type: "money", sample: "1500.00" },
        { key: "discountPercent", type: "percent", sample: "0" },
        { key: "discountAmount", type: "money", sample: "0.00" },
        { key: "lineTotal", required: true, type: "money", sample: "3000.00" }
      ]
    }
  },
  walkin_invoices: {
    entity: "walkin_invoices",
    label: "Walk-in invoices (+ lines)",
    table: "walkin_invoices",
    columns: [],
    headerLines: {
      headerKind: "invoice",
      headerColumns: [
        ID_COL,
        { key: "clientName", required: true, type: "text", sample: "Walk-in Customer" },
        { key: "staffId", required: true, type: "fkStaff", sample: SAMPLE_STAFF },
        { key: "subtotal", required: true, type: "money", sample: "3000.00" },
        { key: "discount", type: "money", sample: "0.00" },
        { key: "discountPercent", type: "percent", sample: "0" },
        { key: "tax", type: "money", sample: "0.00" },
        { key: "taxPercent", type: "percent", sample: "0" },
        { key: "total", required: true, type: "money", sample: "3000.00" },
        { key: "paidAmount", type: "money", sample: "3000.00" },
        { key: "balanceAmount", type: "money", sample: "0.00" },
        { key: "status", type: "text", sample: "paid" },
        { key: "date", type: "date", sample: "2026-03-01" },
        { key: "time", type: "text", sample: "10:00" },
        { key: "paymentMode", type: "text", sample: "cash" },
        { key: "notes", type: "text", sample: "" },
        { key: "registeredPatientId", type: "fkPatient", sample: "" }
      ],
      lineTable: "walkin_invoice_items",
      lineParentKey: "invoiceId",
      lineParentDb: "invoice_id",
      lineColumns: [
        { key: "lineId", type: "text", sample: "" },
        { key: "invoiceId", required: true, type: "text", sample: "inv-001" },
        { key: "inventoryItemId", required: true, type: "fkInventory", sample: SAMPLE_BARCODE },
        { key: "description", type: "text", sample: "Amoxicillin 250mg" },
        { key: "category", type: "text", sample: "medicine" },
        { key: "quantity", type: "int", sample: "2", min: 0 },
        { key: "unitPrice", required: true, type: "money", sample: "1500.00" },
        { key: "discountPercent", type: "percent", sample: "0" },
        { key: "discountAmount", type: "money", sample: "0.00" },
        { key: "lineTotal", required: true, type: "money", sample: "3000.00" }
      ]
    }
  },
  walkin_estimates: {
    entity: "walkin_estimates",
    label: "Walk-in estimates (+ lines)",
    table: "walkin_estimates",
    columns: [],
    headerLines: {
      headerKind: "estimate",
      headerColumns: [
        ID_COL,
        { key: "clientName", required: true, type: "text", sample: "Walk-in Customer" },
        { key: "staffId", required: true, type: "fkStaff", sample: SAMPLE_STAFF },
        { key: "subtotal", required: true, type: "money", sample: "3000.00" },
        { key: "discount", type: "money", sample: "0.00" },
        { key: "discountPercent", type: "percent", sample: "0" },
        { key: "tax", type: "money", sample: "0.00" },
        { key: "taxPercent", type: "percent", sample: "0" },
        { key: "total", required: true, type: "money", sample: "3000.00" },
        { key: "status", type: "text", sample: "draft" },
        { key: "date", type: "date", sample: "2026-03-01" },
        { key: "time", type: "text", sample: "10:00" },
        { key: "notes", type: "text", sample: "" },
        { key: "registeredPatientId", type: "fkPatient", sample: "" }
      ],
      lineTable: "walkin_estimate_items",
      lineParentKey: "estimateId",
      lineParentDb: "estimate_id",
      lineColumns: [
        { key: "lineId", type: "text", sample: "" },
        { key: "estimateId", required: true, type: "text", sample: "est-001" },
        { key: "inventoryItemId", required: true, type: "fkInventory", sample: SAMPLE_BARCODE },
        { key: "description", type: "text", sample: "Amoxicillin 250mg" },
        { key: "category", type: "text", sample: "medicine" },
        { key: "quantity", type: "int", sample: "2", min: 0 },
        { key: "unitPrice", required: true, type: "money", sample: "1500.00" },
        { key: "discountPercent", type: "percent", sample: "0" },
        { key: "discountAmount", type: "money", sample: "0.00" },
        { key: "lineTotal", required: true, type: "money", sample: "3000.00" }
      ]
    }
  },
  estimates: {
    entity: "estimates",
    label: "Patient estimates",
    table: "estimates",
    // No lines: there is no estimate_items table for patient estimates
    // (walkin_estimate_items belongs to walkin_estimates only).
    columns: [
      ID_COL,
      { key: "patientId", required: true, type: "fkPatient", sample: SAMPLE_PATIENT },
      { key: "total", required: true, type: "money", sample: "4500.00" },
      { key: "status", type: "text", sample: "draft" }
    ]
  },
  pet_insurance: {
    entity: "pet_insurance",
    label: "Pet insurance",
    table: "pet_insurance",
    columns: [
      ID_COL,
      { key: "petId", required: true, type: "fkPatient", sample: SAMPLE_PATIENT },
      { key: "providerName", required: true, type: "text", sample: "PetCare" },
      { key: "policyNumber", required: true, type: "text", sample: "PC-1001" },
      { key: "coverageType", type: "text", sample: "accident" },
      { key: "startDate", type: "date", sample: "2026-01-01" },
      { key: "endDate", type: "date", sample: "2027-01-01" },
      { key: "deductibleAmount", type: "money", sample: "5000.00" },
      { key: "annualLimit", type: "money", sample: "200000.00" },
      { key: "coPayPercentage", type: "percent", sample: "10" },
      { key: "notes", type: "text", sample: "" },
      { key: "activeStatus", type: "bool", sample: "true" }
    ]
  }
};
function templateColumns(spec) {
  if (!spec.headerLines) return spec.columns;
  const seen = /* @__PURE__ */ new Set();
  const cols = [
    { key: "rowType", required: true, type: "text", sample: spec.headerLines.headerKind }
  ];
  for (const c of [...spec.headerLines.headerColumns, ...spec.headerLines.lineColumns]) {
    if (seen.has(c.key)) continue;
    seen.add(c.key);
    cols.push(c);
  }
  return cols;
}
function csvTemplate(entity) {
  const spec = CSV_ENTITIES[entity];
  if (!spec) throw new Error(`Unknown import entity '${entity}'`);
  const cols = templateColumns(spec);
  const header = cols.map((c) => c.key);
  const rows = [header];
  if (!spec.headerLines) {
    rows.push(cols.map((c) => c.sample));
  } else {
    const hl = spec.headerLines;
    const parentSample = hl.lineColumns.find((x) => x.key === hl.lineParentKey)?.sample || "";
    const headerId = parentSample || `${spec.entity}-001`;
    const headerSample = cols.map((c) => {
      if (c.key === "rowType") return hl.headerKind;
      const hc = hl.headerColumns.find((x) => x.key === c.key);
      if (hc) {
        if (c.key === "id" && !hc.sample) return headerId;
        return hc.sample;
      }
      return "";
    });
    const lineSample = cols.map((c) => {
      if (c.key === "rowType") return "line";
      const lc = hl.lineColumns.find((x) => x.key === c.key);
      if (!lc) return "";
      if (c.key === hl.lineParentKey) return headerId;
      return lc.sample;
    });
    rows.push(headerSample, lineSample);
  }
  return toCsv(rows);
}
function resolvePatient(ref, clinicId) {
  const sqlite2 = getSqlite();
  const byId = sqlite2.prepare(`SELECT "id" FROM "patients" WHERE "id" = ? AND "clinic_id" = ?`).get(ref, clinicId);
  if (byId) return { ok: true, id: byId.id };
  const pipe = ref.split("|");
  if (pipe.length === 2) {
    const [petName, phone] = pipe.map((s) => s.trim());
    const hit = sqlite2.prepare(
      `SELECT "id" FROM "patients" WHERE lower("pet_name") = lower(?) AND "owner_phone" = ? AND "clinic_id" = ?`
    ).get(petName, phone, clinicId);
    if (hit) return { ok: true, id: hit.id };
    return { ok: false, reason: `No patient named '${petName}' with owner phone '${phone}' in this clinic` };
  }
  const hits = sqlite2.prepare(`SELECT "id" FROM "patients" WHERE lower("pet_name") = lower(?) AND "clinic_id" = ?`).all(ref, clinicId);
  if (hits.length === 1) return { ok: true, id: hits[0].id };
  if (hits.length > 1) {
    return { ok: false, reason: `Patient name '${ref}' matches ${hits.length} patients \u2014 use "petName|ownerPhone" or the patient id` };
  }
  return { ok: false, reason: `Unknown patient '${ref}' (use the patient id, or "petName|ownerPhone")` };
}
function resolveStaff(ref, clinicId) {
  const sqlite2 = getSqlite();
  const byId = sqlite2.prepare(`SELECT "id" FROM "staff" WHERE "id" = ? AND "clinic_id" = ?`).get(ref, clinicId);
  if (byId) return { ok: true, id: byId.id };
  const hits = sqlite2.prepare(`SELECT "id" FROM "staff" WHERE lower("name") = lower(?) AND "clinic_id" = ?`).all(ref, clinicId);
  if (hits.length === 1) return { ok: true, id: hits[0].id };
  if (hits.length > 1) {
    return { ok: false, reason: `Staff name '${ref}' matches ${hits.length} staff members \u2014 use the staff id` };
  }
  return { ok: false, reason: `Unknown staff member '${ref}' (use the staff id, or the exact staff name)` };
}
function resolveInventory(ref, clinicId) {
  const sqlite2 = getSqlite();
  const byId = sqlite2.prepare(`SELECT "id" FROM "inventory_items" WHERE "id" = ? AND "clinic_id" = ?`).get(ref, clinicId);
  if (byId) return { ok: true, id: byId.id };
  if (ref.trim() !== "") {
    const byBarcode = sqlite2.prepare(`SELECT "id" FROM "inventory_items" WHERE "barcode" = ? AND "clinic_id" = ?`).all(ref, clinicId);
    if (byBarcode.length === 1) return { ok: true, id: byBarcode[0].id };
    if (byBarcode.length > 1) {
      return { ok: false, reason: `Barcode '${ref}' matches ${byBarcode.length} inventory items \u2014 use the item id` };
    }
    const byName = sqlite2.prepare(`SELECT "id" FROM "inventory_items" WHERE lower("name") = lower(?) AND "clinic_id" = ?`).all(ref, clinicId);
    if (byName.length === 1) return { ok: true, id: byName[0].id };
    if (byName.length > 1) {
      return { ok: false, reason: `Inventory name '${ref}' matches ${byName.length} items \u2014 use the item id or barcode` };
    }
  }
  return { ok: false, reason: `Unknown inventory item '${ref}' (use the item id, barcode, or exact name)` };
}
function resolveFk(type, ref, clinicId) {
  if (type === "fkPatient") return resolvePatient(ref, clinicId);
  if (type === "fkStaff") return resolveStaff(ref, clinicId);
  return resolveInventory(ref, clinicId);
}
function displayCell(value, col) {
  if (value === null || value === void 0) return "";
  if (col.type === "bool") return value === true || value === 1 || value === "1" ? "true" : "false";
  if (col.type === "json") return typeof value === "string" ? value : JSON.stringify(value);
  return String(value);
}
function exportEntityCsv(entity, clinicId) {
  const spec = CSV_ENTITIES[entity];
  if (!spec) throw new Error(`Unknown export entity '${entity}'`);
  const cols = templateColumns(spec);
  const dbNameOf = (table, jsKey) => {
    if (jsKey === "rowType") return null;
    if (jsKey === "lineId") return "id";
    return TABLE_META.get(table)?.byJs.get(jsKey)?.dbName ?? null;
  };
  const rowCells = (table, row, rowType) => cols.map((c) => {
    if (c.key === "rowType") return rowType;
    const dbName = dbNameOf(table, c.key);
    if (!dbName) return "";
    return displayCell(row[dbName], c);
  });
  const rows = [cols.map((c) => c.key)];
  if (!spec.headerLines) {
    const data = readTableRows(spec.table, clinicId);
    for (const row of data) rows.push(rowCells(spec.table, row, ""));
  } else {
    const hl = spec.headerLines;
    const headers = readTableRows(spec.table, clinicId);
    const lines = readTableRows(hl.lineTable, clinicId);
    for (const header of headers) {
      rows.push(rowCells(spec.table, header, hl.headerKind));
      for (const line of lines) {
        if (String(line[hl.lineParentDb]) !== String(header["id"])) continue;
        const lineRow = { ...line, [hl.lineParentDb]: line[hl.lineParentDb] };
        rows.push(
          cols.map((c) => {
            if (c.key === "rowType") return "line";
            if (c.key === hl.lineParentKey) return String(line[hl.lineParentDb] ?? "");
            if (c.key === "lineId") return String(line["id"] ?? "");
            const dbName = TABLE_META.get(hl.lineTable)?.byJs.get(c.key)?.dbName;
            if (!dbName) return "";
            return displayCell(lineRow[dbName], c);
          })
        );
      }
    }
  }
  return toCsv(rows);
}
function cellOf(cells, headerIndex, key) {
  const idx = headerIndex.get(key);
  if (idx === void 0 || idx >= cells.length) return "";
  return cells[idx];
}
function convertCsvRow(table, columns, cells, headerIndex, lineNo, clinicId, failures, entityLabel, opts) {
  const meta = TABLE_META.get(table);
  if (!meta) {
    failures.push({ row: lineNo, table: entityLabel, reason: `Unknown table '${table}'` });
    return null;
  }
  const before = failures.length;
  const record = {};
  let suppliedId = null;
  for (const col of columns) {
    const raw = cellOf(cells, headerIndex, col.key).trim();
    if (raw === "") {
      if (col.required) {
        failures.push({ row: lineNo, table: entityLabel, column: col.key, reason: `Missing required value for '${col.key}'` });
      }
      continue;
    }
    const dbName = col.key === "lineId" ? "id" : col.key === opts?.lineParentKey ? opts?.lineParentDb : meta.byJs.get(col.key)?.dbName ?? col.key;
    if (col.key === "id" || col.key === "lineId") suppliedId = raw;
    switch (col.type) {
      case "text":
        record[dbName] = raw;
        break;
      case "date": {
        const d = normalizeDate(raw);
        if (d === null) {
          failures.push({ row: lineNo, table: entityLabel, column: col.key, reason: `Invalid date '${raw}' \u2014 use YYYY-MM-DD or YYYY-MM-DD HH:MM:SS` });
        } else record[dbName] = d;
        break;
      }
      case "json": {
        try {
          record[dbName] = JSON.parse(raw);
        } catch {
          failures.push({ row: lineNo, table: entityLabel, column: col.key, reason: `Invalid JSON in '${col.key}'` });
        }
        break;
      }
      case "int": {
        if (!/^-?\d+$/.test(raw)) {
          failures.push({ row: lineNo, table: entityLabel, column: col.key, reason: `Invalid whole number '${raw}'` });
        } else {
          const n = parseInt(raw, 10);
          if (col.min !== void 0 && n < col.min) {
            failures.push({ row: lineNo, table: entityLabel, column: col.key, reason: `'${col.key}' must be at least ${col.min}` });
          } else record[dbName] = n;
        }
        break;
      }
      case "bool":
      case "money":
      case "percent":
        record[dbName] = raw;
        break;
      case "fkPatient":
      case "fkStaff":
      case "fkInventory": {
        const resolved = resolveFk(col.type, raw, clinicId);
        if (!resolved.ok) {
          failures.push({ row: lineNo, table: entityLabel, column: col.key, reason: resolved.reason });
        } else record[dbName] = resolved.id;
        break;
      }
    }
  }
  if (failures.length > before) return null;
  return { lineNo, record, id: suppliedId };
}
function normaliseConverted(table, converted, clinicId, failures, entityLabel) {
  const before = failures.length;
  const norm = normalizeRowForDb(table, converted.record, clinicId, failures, converted.lineNo, entityLabel);
  if (!norm || failures.length > before) return null;
  return norm;
}
function idCollision(table, id, clinicId, lineNo, entityLabel, failures, skipped) {
  const owner = owningClinicOf(table, id);
  if (owner !== null && owner !== clinicId) {
    failures.push({ row: lineNo, table: entityLabel, reason: `id '${id}' already exists in another clinic` });
    return "failed";
  }
  if (owner === clinicId) {
    skipped.push({ row: lineNo, table: entityLabel, reason: `id '${id}' already exists in this clinic \u2014 skipped (add-only import)` });
    return "skipped";
  }
  return "ok";
}
function importCsvEntity(entity, csvText, clinicId, userId) {
  const spec = CSV_ENTITIES[entity];
  if (!spec) throw new Error(`Unknown import entity '${entity}'`);
  const label = spec.label;
  let parsed;
  try {
    parsed = parseCsv(csvText);
  } catch (err) {
    throw new ImportValidationError([{ reason: err.message }]);
  }
  if (parsed.length === 0) {
    throw new ImportValidationError([{ reason: "File is empty" }]);
  }
  const header = parsed[0].map((h) => h.trim());
  const headerIndex = /* @__PURE__ */ new Map();
  header.forEach((h, i) => {
    if (!headerIndex.has(h)) headerIndex.set(h, i);
  });
  const failures = [];
  const skipped = [];
  const cols = templateColumns(spec);
  const colByKey = new Map(cols.map((c) => [c.key, c]));
  if (new Set(header).size !== header.length) {
    failures.push({ row: 1, reason: "Duplicate column in header row" });
  }
  for (const h of header) {
    if (h !== "" && !colByKey.has(h)) {
      failures.push({ row: 1, column: h, reason: `Unknown column '${h}' \u2014 download the template for the exact headers` });
    }
  }
  for (const c of cols) {
    if (c.required && !headerIndex.has(c.key)) {
      failures.push({ row: 1, column: c.key, reason: `Missing required column '${c.key}'` });
    }
  }
  if (failures.length > 0) throw new ImportValidationError(failures);
  const dataRows = parsed.slice(1).map((cells, i) => ({ cells, lineNo: i + 2 })).filter((r) => r.cells.some((c) => c.trim() !== ""));
  for (const { cells, lineNo } of dataRows) {
    if (cells.length > header.length) {
      failures.push({
        row: lineNo,
        table: label,
        reason: `Row has ${cells.length} cells but the header has ${header.length} \u2014 check quoting (a stray comma or an unclosed quote shifts every column after it)`
      });
    }
  }
  if (failures.length > 0) throw new ImportValidationError(failures);
  if (dataRows.length === 0) {
    return { entity, imported: 0, skipped, failed: [] };
  }
  const toInsert = [];
  let imported = 0;
  const checkDuplicateInFile = (seen, id, lineNo) => {
    if (seen.has(id)) {
      failures.push({ row: lineNo, table: label, reason: `Duplicate id '${id}' in this file` });
      return false;
    }
    seen.add(id);
    return true;
  };
  if (!spec.headerLines) {
    const seenIds = /* @__PURE__ */ new Set();
    for (const { cells, lineNo } of dataRows) {
      const converted = convertCsvRow(spec.table, spec.columns, cells, headerIndex, lineNo, clinicId, failures, label);
      if (!converted) continue;
      const norm = normaliseConverted(spec.table, converted, clinicId, failures, label);
      if (!norm) continue;
      const id = String(norm["id"]);
      if (!checkDuplicateInFile(seenIds, id, lineNo)) continue;
      const outcome = idCollision(spec.table, id, clinicId, lineNo, label, failures, skipped);
      if (outcome !== "ok") continue;
      toInsert.push({ table: spec.table, record: norm });
    }
  } else {
    const hl = spec.headerLines;
    const fileHeaders = /* @__PURE__ */ new Map();
    const seenHeaderIds = /* @__PURE__ */ new Set();
    const headerRows = dataRows.filter((r) => {
      const rt = cellOf(r.cells, headerIndex, "rowType").trim().toLowerCase();
      if (rt === "line") return false;
      if (rt !== hl.headerKind) {
        failures.push({ row: r.lineNo, table: label, column: "rowType", reason: `rowType must be '${hl.headerKind}' or 'line', got '${rt || "(blank)"}'` });
        return false;
      }
      return true;
    });
    const lineRows = dataRows.filter((r) => cellOf(r.cells, headerIndex, "rowType").trim().toLowerCase() === "line");
    const headerKeys = new Set(hl.headerColumns.map((c) => c.key));
    const lineKeys = new Set(hl.lineColumns.map((c) => c.key));
    const strayCheck = (cells, forbidden, kindLabel, lineNo) => {
      for (const key of forbidden) {
        if (cellOf(cells, headerIndex, key).trim() !== "") {
          failures.push({
            row: lineNo,
            table: label,
            column: key,
            reason: `Column '${key}' belongs on ${kindLabel} rows, not on this row \u2014 move the value to the matching row`
          });
        }
      }
    };
    for (const { cells, lineNo } of headerRows) {
      const lineOnly = new Set([...lineKeys].filter((k) => !headerKeys.has(k)));
      strayCheck(cells, lineOnly, "line", lineNo);
      const converted = convertCsvRow(spec.table, hl.headerColumns, cells, headerIndex, lineNo, clinicId, failures, label);
      if (!converted) continue;
      const norm = normaliseConverted(spec.table, converted, clinicId, failures, label);
      if (!norm) continue;
      const id = String(norm["id"]);
      if (!checkDuplicateInFile(seenHeaderIds, id, lineNo)) continue;
      const outcome = idCollision(spec.table, id, clinicId, lineNo, label, failures, skipped);
      fileHeaders.set(id, { skipped: outcome === "skipped", lineNo });
      if (outcome !== "ok") continue;
      toInsert.push({ table: spec.table, record: norm });
    }
    const seenLineIds = /* @__PURE__ */ new Set();
    for (const { cells, lineNo } of lineRows) {
      const headerOnly = new Set([...headerKeys].filter((k) => !lineKeys.has(k) && k !== "id"));
      strayCheck(cells, /* @__PURE__ */ new Set([...headerOnly, "id"]), "header", lineNo);
      const parentRef = cellOf(cells, headerIndex, hl.lineParentKey).trim();
      let parentSkipped = false;
      if (parentRef === "") {
        failures.push({ row: lineNo, table: label, column: hl.lineParentKey, reason: `Missing required value for '${hl.lineParentKey}'` });
        continue;
      }
      const parentTable = spec.table;
      const fileHeader = fileHeaders.get(parentRef);
      if (fileHeader) {
        parentSkipped = fileHeader.skipped;
      } else if (rowExists(parentTable, parentRef)) {
        if (owningClinicOf(parentTable, parentRef) !== clinicId) {
          failures.push({ row: lineNo, table: label, column: hl.lineParentKey, reason: `Parent ${hl.lineParentKey} '${parentRef}' belongs to another clinic` });
          continue;
        }
      } else {
        failures.push({ row: lineNo, table: label, column: hl.lineParentKey, reason: `Unknown ${hl.headerKind} '${parentRef}' \u2014 no matching header row in this file and no such ${hl.headerKind} in this clinic` });
        continue;
      }
      const converted = convertCsvRow(
        hl.lineTable,
        hl.lineColumns,
        cells,
        headerIndex,
        lineNo,
        clinicId,
        failures,
        label,
        { lineParentKey: hl.lineParentKey, lineParentDb: hl.lineParentDb }
      );
      if (!converted) continue;
      const norm = normaliseConverted(hl.lineTable, converted, clinicId, failures, label);
      if (!norm) continue;
      const id = String(norm["id"]);
      if (!checkDuplicateInFile(seenLineIds, id, lineNo)) continue;
      if (parentSkipped) {
        skipped.push({ row: lineNo, table: label, reason: `Parent ${hl.headerKind} '${parentRef}' was skipped, so this line was skipped too` });
        continue;
      }
      const outcome = idCollision(hl.lineTable, id, clinicId, lineNo, label, failures, skipped);
      if (outcome !== "ok") continue;
      toInsert.push({ table: hl.lineTable, record: norm });
    }
  }
  if (failures.length > 0) throw new ImportValidationError(failures);
  const sqlite2 = getSqlite();
  const run = sqlite2.transaction(() => {
    for (const item of toInsert) {
      insertRow(item.table, item.record);
      imported += 1;
    }
    const violations = sqlite2.prepare("PRAGMA foreign_key_check").all();
    if (violations.length > 0) {
      throw new Error(`Import violates foreign keys: ${JSON.stringify(violations.slice(0, 5))}`);
    }
  });
  try {
    run();
  } catch (err) {
    if (err instanceof ImportValidationError) throw err;
    throw new ImportValidationError([
      { reason: `Import failed during write (nothing was saved): ${err.message}` }
    ]);
  }
  writeAudit(
    clinicId,
    "import",
    userId,
    entity,
    null,
    `CSV import (${label}): ${imported} row(s) imported` + (skipped.length ? `, ${skipped.length} skipped` : "")
  );
  return { entity, imported, skipped, failed: [] };
}

// server/exportImport.routes.ts
var router3 = (0, import_express4.Router)();
var ADMIN = [requireLocalAuth, requireRole("admin")];
function sessionOf(req) {
  return {
    clinicId: req.sessionClinicId,
    userId: req.sessionUserId ?? null
  };
}
function appVersion() {
  return process.env.PETOPS_APP_VERSION || "1.0.0";
}
function dateStamp() {
  return (/* @__PURE__ */ new Date()).toISOString().replace(/[-:]/g, "").replace(/\..+$/, "").replace("T", "-");
}
function handleImportError(res, err) {
  if (err instanceof ImportValidationError) {
    res.status(400).json({ error: err.message, imported: 0, failed: err.failures });
    return;
  }
  console.error("[exportImport] import error:", err);
  res.status(500).json({ error: err.message || "Import failed" });
}
router3.get("/backup/download", ...ADMIN, async (req, res) => {
  try {
    const { clinicId, userId } = sessionOf(req);
    const tmpPath = path3.join(os.tmpdir(), `petops-backup-${dateStamp()}-${process.pid}.db`);
    try {
      const info = await backupDatabase(tmpPath);
      writeAudit(clinicId, "export", userId, "backup", null, `Full backup downloaded (${info.bytes} bytes, integrity ${info.integrity})`);
      res.setHeader("Content-Type", "application/octet-stream");
      res.setHeader(
        "Content-Disposition",
        `attachment; filename="petops-backup-${dateStamp()}.petopsbackup"`
      );
      res.sendFile(tmpPath, (err) => {
        fs3.unlink(tmpPath, () => void 0);
        if (err) console.error("[exportImport] backup send failed:", err);
      });
    } catch (err) {
      fs3.unlink(tmpPath, () => void 0);
      throw err;
    }
  } catch (err) {
    console.error("[exportImport] backup failed:", err);
    if (!res.headersSent) {
      res.status(500).json({ error: err.message || "Backup failed" });
    }
  }
});
router3.post("/restore", ...ADMIN, async (req, res) => {
  const { clinicId } = sessionOf(req);
  const fileData = req.body?.fileData;
  if (typeof fileData !== "string" || fileData.length === 0) {
    return res.status(400).json({ error: "fileData (base64 backup file) is required" });
  }
  let buffer;
  try {
    buffer = Buffer.from(fileData, "base64");
  } catch {
    return res.status(400).json({ error: "fileData is not valid base64" });
  }
  if (buffer.length < 100 || buffer.toString("latin1", 0, 16) !== "SQLite format 3\0") {
    return res.status(400).json({ error: "Uploaded file is not a SQLite database" });
  }
  const tmpPath = path3.join(os.tmpdir(), `petops-restore-${dateStamp()}-${process.pid}.db`);
  try {
    fs3.writeFileSync(tmpPath, buffer);
    const info = restoreDatabase(tmpPath);
    let demoSeeded = false;
    try {
      const sqlite2 = getSqlite();
      if (!isDemoSeeded(sqlite2)) {
        seedDemoClinic(sqlite2);
        demoSeeded = true;
      }
    } catch (err) {
      console.error("[exportImport] demo re-seed after restore failed:", err);
    }
    console.log(`[exportImport] restore by clinic ${clinicId}: ${info.bytes} bytes, previous kept at ${info.previousBackupPath}, demoSeeded=${demoSeeded}`);
    res.json({
      restored: true,
      bytes: info.bytes,
      previousBackupPath: info.previousBackupPath,
      demoSeeded,
      message: "Backup restored. Please sign in again."
    });
  } catch (err) {
    console.error("[exportImport] restore failed:", err);
    res.status(400).json({ error: err.message || "Restore failed" });
  } finally {
    fs3.unlink(tmpPath, () => void 0);
  }
});
function sendFullExport(req, res) {
  const { clinicId, userId } = sessionOf(req);
  const bundle = buildFullExport(clinicId, userId, appVersion());
  const totalRows = Object.values(bundle.counts).reduce((n, c) => n + c, 0);
  writeAudit(
    clinicId,
    "export",
    userId,
    "full_bundle",
    null,
    `Full data export: ${totalRows} rows across ${Object.keys(bundle.counts).length} tables`
  );
  res.setHeader("Content-Type", "application/json");
  res.setHeader(
    "Content-Disposition",
    `attachment; filename="petops-export-${bundle.clinicId}-${dateStamp()}.petops.json"`
  );
  res.send(JSON.stringify(bundle, null, 2));
}
router3.get("/export", ...ADMIN, (req, res) => {
  try {
    sendFullExport(req, res);
  } catch (err) {
    console.error("[exportImport] export failed:", err);
    if (!res.headersSent) res.status(500).json({ error: err.message || "Export failed" });
  }
});
router3.post("/export", ...ADMIN, (req, res) => {
  try {
    sendFullExport(req, res);
  } catch (err) {
    console.error("[exportImport] export failed:", err);
    if (!res.headersSent) res.status(500).json({ error: err.message || "Export failed" });
  }
});
router3.post("/import", ...ADMIN, async (req, res) => {
  try {
    const { clinicId, userId } = sessionOf(req);
    const body = req.body ?? {};
    let bundle = body.bundle;
    if (bundle === void 0 && typeof body.fileData === "string") {
      try {
        bundle = JSON.parse(Buffer.from(body.fileData, "base64").toString("utf-8"));
      } catch {
        return res.status(400).json({ error: "fileData is not valid base64 JSON" });
      }
    }
    if (bundle === void 0) {
      return res.status(400).json({ error: "Provide the bundle object or base64 fileData" });
    }
    const report = importFullBundle(bundle, clinicId, userId);
    res.json({ ...report, message: "Import complete" });
  } catch (err) {
    handleImportError(res, err);
  }
});
router3.get("/export/:entity", ...ADMIN, (req, res) => {
  try {
    const { clinicId } = sessionOf(req);
    const entity = String(req.params.entity);
    if (!CSV_ENTITIES[entity]) {
      return res.status(404).json({ error: `Unknown export entity '${entity}'` });
    }
    const csv = exportEntityCsv(entity, clinicId);
    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader("Content-Disposition", `attachment; filename="${entity}.csv"`);
    res.send(csv);
  } catch (err) {
    console.error("[exportImport] CSV export failed:", err);
    if (!res.headersSent) res.status(500).json({ error: err.message || "Export failed" });
  }
});
router3.get("/import/templates/:entity", ...ADMIN, (req, res) => {
  try {
    const entity = String(req.params.entity);
    if (!CSV_ENTITIES[entity]) {
      return res.status(404).json({ error: `Unknown import entity '${entity}'` });
    }
    const csv = csvTemplate(entity);
    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader("Content-Disposition", `attachment; filename="${entity}-template.csv"`);
    res.send(csv);
  } catch (err) {
    console.error("[exportImport] template failed:", err);
    if (!res.headersSent) res.status(500).json({ error: err.message || "Template failed" });
  }
});
router3.post("/import/:entity", ...ADMIN, async (req, res) => {
  try {
    const { clinicId, userId } = sessionOf(req);
    const entity = String(req.params.entity);
    if (!CSV_ENTITIES[entity]) {
      return res.status(404).json({ error: `Unknown import entity '${entity}'` });
    }
    const body = req.body ?? {};
    let csvText = body.csvText;
    if (csvText === void 0 && typeof body.fileData === "string") {
      csvText = Buffer.from(body.fileData, "base64").toString("utf-8");
    }
    if (typeof csvText !== "string") {
      return res.status(400).json({ error: "Provide csvText or base64 fileData" });
    }
    const report = importCsvEntity(entity, csvText, clinicId, userId);
    if (report.failed.length > 0) {
      return res.status(400).json({ ...report, error: `Import rejected: ${report.failed.length} row(s) failed validation \u2014 nothing was imported` });
    }
    res.json({ ...report, message: `Imported ${report.imported} row(s)` });
  } catch (err) {
    handleImportError(res, err);
  }
});
var exportImport_routes_default = router3;

// server/tenantDb.ts
init_db();
var BACKFILL_COLUMNS = [
  { table: "patients", column: "is_walk_in", ddl: "INTEGER DEFAULT 0" },
  { table: "archived_patients", column: "is_walk_in", ddl: "INTEGER DEFAULT 0" },
  { table: "bills", column: "billable", ddl: "INTEGER DEFAULT 1" },
  { table: "bills", column: "status", ddl: "TEXT" },
  { table: "bills", column: "paid_amount", ddl: "INTEGER" },
  { table: "bills", column: "balance_amount", ddl: "INTEGER" },
  { table: "bills", column: "ref", ddl: "TEXT" },
  { table: "bills", column: "date", ddl: "TEXT" },
  { table: "bills", column: "time", ddl: "TEXT" },
  { table: "bills", column: "notes", ddl: "TEXT" },
  { table: "bills", column: "payment_mode", ddl: "TEXT" },
  { table: "bills", column: "discount_percent", ddl: "INTEGER DEFAULT 0" },
  { table: "bills", column: "tax_percent", ddl: "INTEGER DEFAULT 0" },
  { table: "bills", column: "is_insurance_claim", ddl: "INTEGER DEFAULT 0" },
  { table: "bills", column: "insurance_policy_id", ddl: "TEXT" },
  { table: "bills", column: "insurance_provider_name", ddl: "TEXT" },
  { table: "bills", column: "insurance_coverage_percent", ddl: "INTEGER" },
  { table: "bills", column: "insurance_claim_amount", ddl: "INTEGER" },
  { table: "bills", column: "pdf_url", ddl: "TEXT" },
  { table: "bills", column: "created_at", ddl: "TEXT DEFAULT CURRENT_TIMESTAMP" },
  { table: "archived_bills", column: "billable", ddl: "INTEGER DEFAULT 1" },
  { table: "archived_bills", column: "status", ddl: "TEXT" },
  { table: "archived_bills", column: "paid_amount", ddl: "INTEGER" },
  { table: "archived_bills", column: "balance_amount", ddl: "INTEGER" },
  { table: "archived_bills", column: "ref", ddl: "TEXT" },
  { table: "archived_bills", column: "date", ddl: "TEXT" },
  { table: "archived_bills", column: "time", ddl: "TEXT" },
  { table: "archived_bills", column: "notes", ddl: "TEXT" },
  { table: "archived_bills", column: "payment_mode", ddl: "TEXT" },
  { table: "archived_bills", column: "discount_percent", ddl: "INTEGER DEFAULT 0" },
  { table: "archived_bills", column: "tax_percent", ddl: "INTEGER DEFAULT 0" },
  { table: "archived_bills", column: "is_insurance_claim", ddl: "INTEGER DEFAULT 0" },
  { table: "archived_bills", column: "insurance_policy_id", ddl: "TEXT" },
  { table: "archived_bills", column: "insurance_provider_name", ddl: "TEXT" },
  { table: "archived_bills", column: "insurance_coverage_percent", ddl: "INTEGER" },
  { table: "archived_bills", column: "insurance_claim_amount", ddl: "INTEGER" },
  { table: "archived_bills", column: "pdf_url", ddl: "TEXT" },
  { table: "archived_bills", column: "created_at", ddl: "TEXT DEFAULT CURRENT_TIMESTAMP" },
  { table: "archived_bills", column: "archived_at", ddl: "TEXT DEFAULT CURRENT_TIMESTAMP" },
  { table: "bill_items", column: "description", ddl: "TEXT" },
  { table: "bill_items", column: "category", ddl: "TEXT" },
  { table: "bill_items", column: "qty", ddl: "INTEGER DEFAULT 1" },
  { table: "bill_items", column: "discount_percent", ddl: "INTEGER DEFAULT 0" },
  { table: "bill_items", column: "discount_amount", ddl: "INTEGER DEFAULT 0" },
  { table: "bill_items", column: "line_total", ddl: "INTEGER" },
  { table: "archived_bill_items", column: "description", ddl: "TEXT" },
  { table: "archived_bill_items", column: "category", ddl: "TEXT" },
  { table: "archived_bill_items", column: "qty", ddl: "INTEGER DEFAULT 1" },
  { table: "archived_bill_items", column: "discount_percent", ddl: "INTEGER DEFAULT 0" },
  { table: "archived_bill_items", column: "discount_amount", ddl: "INTEGER DEFAULT 0" },
  { table: "archived_bill_items", column: "line_total", ddl: "INTEGER" },
  { table: "archived_bill_items", column: "archived_at", ddl: "TEXT DEFAULT CURRENT_TIMESTAMP" },
  { table: "walkin_invoices", column: "discount", ddl: "INTEGER DEFAULT 0" },
  { table: "walkin_invoices", column: "discount_percent", ddl: "INTEGER DEFAULT 0" },
  { table: "walkin_invoices", column: "tax", ddl: "INTEGER DEFAULT 0" },
  { table: "walkin_invoices", column: "tax_percent", ddl: "INTEGER DEFAULT 0" },
  { table: "walkin_invoices", column: "status", ddl: "TEXT DEFAULT 'issued'" },
  { table: "walkin_invoices", column: "paid_amount", ddl: "INTEGER DEFAULT 0" },
  { table: "walkin_invoices", column: "balance_amount", ddl: "INTEGER DEFAULT 0" },
  { table: "walkin_invoices", column: "ref", ddl: "TEXT" },
  { table: "walkin_invoices", column: "date", ddl: "TEXT" },
  { table: "walkin_invoices", column: "time", ddl: "TEXT" },
  { table: "walkin_invoices", column: "notes", ddl: "TEXT" },
  { table: "walkin_invoices", column: "payment_mode", ddl: "TEXT" },
  { table: "walkin_invoices", column: "is_insurance_claim", ddl: "INTEGER DEFAULT 0" },
  { table: "walkin_invoices", column: "insurance_policy_id", ddl: "TEXT" },
  { table: "walkin_invoices", column: "insurance_provider_name", ddl: "TEXT" },
  { table: "walkin_invoices", column: "insurance_coverage_percent", ddl: "INTEGER" },
  { table: "walkin_invoices", column: "insurance_claim_amount", ddl: "INTEGER" },
  { table: "walkin_invoices", column: "registered_patient_id", ddl: "TEXT" },
  { table: "walkin_invoices", column: "pdf_url", ddl: "TEXT" },
  { table: "walkin_invoices", column: "created_at", ddl: "TEXT DEFAULT CURRENT_TIMESTAMP" },
  { table: "walkin_invoice_items", column: "description", ddl: "TEXT" },
  { table: "walkin_invoice_items", column: "category", ddl: "TEXT" },
  { table: "walkin_invoice_items", column: "quantity", ddl: "INTEGER DEFAULT 1" },
  { table: "walkin_invoice_items", column: "discount_percent", ddl: "INTEGER DEFAULT 0" },
  { table: "walkin_invoice_items", column: "discount_amount", ddl: "INTEGER DEFAULT 0" },
  { table: "walkin_invoice_items", column: "line_total", ddl: "INTEGER" }
];
async function ensureTenantCoreSchema() {
  const sqlite2 = getSqlite();
  for (const { table, column, ddl } of BACKFILL_COLUMNS) {
    const cols = sqlite2.prepare(`PRAGMA table_info("${table}")`).all();
    if (!cols.some((c) => c.name === column)) {
      sqlite2.exec(`ALTER TABLE "${table}" ADD COLUMN "${column}" ${ddl}`);
    }
  }
}
var schemaEnsured = false;
async function getTenantDb(_clinicId) {
  if (!schemaEnsured) {
    await ensureTenantCoreSchema();
    schemaEnsured = true;
  }
  return getDb();
}
function releaseTenantDb(_clinicId) {
  return;
}
async function closeAllPools() {
  return;
}

// server/googleCalendar.ts
var import_googleapis = require("googleapis");
var import_drizzle_orm6 = require("drizzle-orm");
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
  const existing = await database.select().from(googleCalendarTokens).where((0, import_drizzle_orm6.eq)(googleCalendarTokens.clinicId, clinicId));
  const existingToken = Array.isArray(existing) ? existing[0] : void 0;
  const refreshToken = tokens.refresh_token || existingToken?.refreshToken || null;
  if (existingToken) {
    await database.update(googleCalendarTokens).set({
      accessToken: tokens.access_token || existingToken.accessToken,
      refreshToken,
      scope: tokens.scope || existingToken.scope,
      tokenType: tokens.token_type || existingToken.tokenType,
      expiryDate: tokens.expiry_date ? new Date(tokens.expiry_date).toISOString() : existingToken.expiryDate,
      calendarId: existingToken.calendarId || "primary",
      updatedAt: (/* @__PURE__ */ new Date()).toISOString()
    }).where((0, import_drizzle_orm6.eq)(googleCalendarTokens.clinicId, clinicId));
  } else {
    await database.insert(googleCalendarTokens).values({
      clinicId,
      accessToken: tokens.access_token || null,
      refreshToken,
      scope: tokens.scope || null,
      tokenType: tokens.token_type || null,
      expiryDate: tokens.expiry_date ? new Date(tokens.expiry_date).toISOString() : null,
      calendarId: "primary"
    });
  }
  return { success: true, clinicId };
};
var getCalendarClient = async (database, clinicId) => {
  const tokens = await database.select().from(googleCalendarTokens).where((0, import_drizzle_orm6.eq)(googleCalendarTokens.clinicId, clinicId));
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
      expiryDate: newTokens.expiry_date ? new Date(newTokens.expiry_date).toISOString() : token.expiryDate,
      updatedAt: (/* @__PURE__ */ new Date()).toISOString()
    }).where((0, import_drizzle_orm6.eq)(googleCalendarTokens.clinicId, clinicId));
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
    (0, import_drizzle_orm6.and)(
      (0, import_drizzle_orm6.eq)(googleCalendarEvents.clinicId, clinicId),
      (0, import_drizzle_orm6.eq)(googleCalendarEvents.sourceType, sourceType),
      (0, import_drizzle_orm6.eq)(googleCalendarEvents.sourceId, sourceId)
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
    await database.update(googleCalendarEvents).set({ updatedAt: (/* @__PURE__ */ new Date()).toISOString() }).where((0, import_drizzle_orm6.eq)(googleCalendarEvents.id, record.id));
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
    (0, import_drizzle_orm6.and)(
      (0, import_drizzle_orm6.eq)(googleCalendarEvents.clinicId, clinicId),
      (0, import_drizzle_orm6.eq)(googleCalendarEvents.sourceType, sourceType),
      (0, import_drizzle_orm6.eq)(googleCalendarEvents.sourceId, sourceId)
    )
  );
  const record = Array.isArray(existing) ? existing[0] : void 0;
  if (!record?.eventId) return;
  await calendar.events.delete({
    calendarId,
    eventId: record.eventId
  });
  await database.delete(googleCalendarEvents).where((0, import_drizzle_orm6.eq)(googleCalendarEvents.id, record.id));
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
    const patientRecords = await database.select().from(patients).where((0, import_drizzle_orm6.and)((0, import_drizzle_orm6.eq)(patients.id, appointmentPatientId), (0, import_drizzle_orm6.eq)(patients.clinicId, clinicId)));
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
    const byId = await database.select().from(staff).where((0, import_drizzle_orm6.and)((0, import_drizzle_orm6.eq)(staff.id, String(assignedStaffValue)), (0, import_drizzle_orm6.eq)(staff.clinicId, clinicId)));
    matchedStaff = byId?.[0];
    if (!matchedStaff) {
      const byName = await database.select().from(staff).where((0, import_drizzle_orm6.and)((0, import_drizzle_orm6.eq)(staff.name, String(assignedStaffValue)), (0, import_drizzle_orm6.eq)(staff.clinicId, clinicId)));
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
    const patientRecords = await database.select().from(patients).where((0, import_drizzle_orm6.and)((0, import_drizzle_orm6.eq)(patients.id, vaccinationPatientId), (0, import_drizzle_orm6.eq)(patients.clinicId, clinicId)));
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
    const patientRecords = await database.select().from(patients).where((0, import_drizzle_orm6.and)((0, import_drizzle_orm6.eq)(patients.id, dewormingPatientId), (0, import_drizzle_orm6.eq)(patients.clinicId, clinicId)));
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
    database.select().from(appointments).where((0, import_drizzle_orm6.eq)(appointments.clinicId, clinicId)),
    database.select().from(vaccinations).where((0, import_drizzle_orm6.eq)(vaccinations.clinicId, clinicId)),
    database.select().from(dewormings).where((0, import_drizzle_orm6.eq)(dewormings.clinicId, clinicId)),
    database.select().from(reminders).where((0, import_drizzle_orm6.eq)(reminders.clinicId, clinicId)),
    database.select().from(bills).where((0, import_drizzle_orm6.eq)(bills.clinicId, clinicId)),
    database.select().from(inventoryItems).where((0, import_drizzle_orm6.eq)(inventoryItems.clinicId, clinicId))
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
  const logAdminActivity = async (..._args) => {
  };
  const toNullable = (value) => value === void 0 ? null : value;
  const toJson = (value) => {
    if (value === void 0) return null;
    if (typeof value === "string") return value;
    try {
      return JSON.stringify(value ?? []);
    } catch {
      return JSON.stringify([]);
    }
  };
  const toCents = (value, fallback = 0) => {
    const num = Number(value);
    return Number.isFinite(num) ? Math.round(num * 100) : fallback;
  };
  const toPctHundredths = (value, fallback = 0) => {
    const num = Number(value);
    return Number.isFinite(num) ? Math.round(num * 100) : fallback;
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
  const ensureMiscInventoryItemId = async (database, clinicId) => {
    const [existing] = await database.select({ id: inventoryItems.id }).from(inventoryItems).where((0, import_drizzle_orm7.and)((0, import_drizzle_orm7.eq)(inventoryItems.clinicId, clinicId), (0, import_drizzle_orm7.eq)(inventoryItems.name, "Miscellaneous"))).limit(1);
    if (existing) return existing.id;
    const [created] = await database.insert(inventoryItems).values({ clinicId, type: "store", name: "Miscellaneous", price: 0, stockQty: 0 }).returning();
    return created.id;
  };
  const resolveInventoryItemIds = async (database, clinicId, rows) => {
    if (!rows.length) return rows;
    const ids = [...new Set(rows.map((r) => r.inventoryItemId).filter(Boolean))];
    if (!ids.length) return rows;
    const found = await database.select({ id: inventoryItems.id }).from(inventoryItems).where((0, import_drizzle_orm7.inArray)(inventoryItems.id, ids));
    const foundIds = new Set(found.map((r) => r.id));
    if (foundIds.size === ids.length) return rows;
    const miscId = await ensureMiscInventoryItemId(database, clinicId);
    return rows.map(
      (r) => r.inventoryItemId && foundIds.has(r.inventoryItemId) ? r : { ...r, inventoryItemId: miscId }
    );
  };
  const resolveTenantKeyForClinic = async (clinicId) => {
    return clinicId;
  };
  const getTenantDbForClinic = async (clinicId) => {
    const tenantKey = await resolveTenantKeyForClinic(clinicId);
    const tenantDb = await getTenantDb(tenantKey);
    return { tenantDb, tenantKey };
  };
  const ensureInsuranceTables = async (_database) => {
    const sqlite2 = getSqlite();
    sqlite2.exec(`
      CREATE TABLE IF NOT EXISTS pet_insurance (
        id TEXT PRIMARY KEY,
        clinic_id TEXT NOT NULL,
        pet_id TEXT NOT NULL,
        provider_name TEXT NOT NULL,
        policy_number TEXT NOT NULL,
        coverage_type TEXT,
        start_date TEXT,
        end_date TEXT,
        claim_contact_email TEXT,
        policy_document_url TEXT,
        notes TEXT,
        deductible_amount INTEGER,
        annual_limit INTEGER,
        co_pay_percentage INTEGER,
        active_status INTEGER DEFAULT 1,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP,
        updated_at TEXT DEFAULT CURRENT_TIMESTAMP
      )
    `);
    const hasColumn = (table, column) => sqlite2.prepare(`PRAGMA table_info("${table}")`).all().some((c) => c.name === column);
    if (!hasColumn("pet_insurance", "attachments")) {
      sqlite2.exec(`ALTER TABLE "pet_insurance" ADD COLUMN "attachments" TEXT`);
    }
    sqlite2.exec(`
      CREATE TABLE IF NOT EXISTS insurance_documents (
        id TEXT PRIMARY KEY,
        clinic_id TEXT NOT NULL,
        insurance_id TEXT NOT NULL,
        file_name TEXT NOT NULL,
        mime_type TEXT,
        document_url TEXT NOT NULL,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP
      )
    `);
    sqlite2.exec(`
      CREATE TABLE IF NOT EXISTS insurance_claims (
        id TEXT PRIMARY KEY,
        clinic_id TEXT NOT NULL,
        pet_id TEXT NOT NULL,
        visit_id TEXT,
        insurance_id TEXT,
        bill_id TEXT,
        claim_date TEXT DEFAULT CURRENT_TIMESTAMP,
        claim_amount INTEGER DEFAULT 0,
        claim_status TEXT DEFAULT 'Draft',
        claim_document_url TEXT,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP
      )
    `);
  };
  const ensureWalkinEstimateColumns = async (_database) => {
    const sqlite2 = getSqlite();
    const cols = sqlite2.prepare(`PRAGMA table_info("walkin_estimates")`).all();
    if (!cols.some((c) => c.name === "pdf_url")) {
      sqlite2.exec(`ALTER TABLE "walkin_estimates" ADD COLUMN "pdf_url" TEXT`);
    }
  };
  const ensureBillingInsuranceColumns = async (_database) => {
    const sqlite2 = getSqlite();
    const colsFor = (table) => sqlite2.prepare(`PRAGMA table_info("${table}")`).all().map((c) => c.name);
    const addIfMissing = (table, column, ddl) => {
      if (!colsFor(table).includes(column)) {
        sqlite2.exec(`ALTER TABLE "${table}" ADD COLUMN "${column}" ${ddl}`);
      }
    };
    for (const table of ["bills", "archived_bills", "walkin_invoices"]) {
      addIfMissing(table, "is_insurance_claim", "INTEGER DEFAULT 0");
      addIfMissing(table, "insurance_policy_id", "TEXT");
      addIfMissing(table, "insurance_provider_name", "TEXT");
      addIfMissing(table, "insurance_coverage_percent", "INTEGER");
      addIfMissing(table, "insurance_claim_amount", "INTEGER");
    }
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
    return normalized.map((item, index2) => {
      const quantity = getInventoryQty(item) || 1;
      const unitPrice = toCents(item?.unitPrice ?? item?.unit_price ?? item?.price ?? item?.rate, 0);
      const baseTotal = quantity * unitPrice;
      const discountPercent = toPctHundredths(item?.discountPercent, 0);
      const discountAmount = toCents(item?.discountAmount, 0);
      const percentDiscount = discountPercent > 0 ? Math.round(baseTotal * discountPercent / 1e4) : 0;
      const appliedDiscount = discountAmount > 0 ? discountAmount : percentDiscount;
      const lineTotal = toCents(item?.lineTotal ?? item?.line_total, Math.max(0, baseTotal - appliedDiscount));
      const inventoryItemId = getInventoryItemId(item) || item?.id || `misc-${billId}-${index2}`;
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
        stockQty: import_drizzle_orm7.sql`max(${inventoryItems.stockQty} - ${quantity}, 0)`,
        updatedAt: (/* @__PURE__ */ new Date()).toISOString()
      }).where((0, import_drizzle_orm7.and)((0, import_drizzle_orm7.eq)(inventoryItems.id, inventoryItemId), (0, import_drizzle_orm7.eq)(inventoryItems.clinicId, clinicId)));
    }
  };
  app2.use(async (req, res, next) => {
    if (!req.path.startsWith("/api")) return next();
    const skipRoutes = ["/auth/login", "/auth/demo", "/auth/logout", "/auth/setup", "/health", "/version", "/google-calendar/callback"];
    if (skipRoutes.some((route) => req.path === `/api${route}` || req.path.startsWith(`/api${route}/`))) {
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
    req.sessionUserId = session.userId ?? null;
    req.sessionRole = session.role ?? null;
    req.clinicId = clinicId;
    if (!enforceRouteRole(req, res)) {
      return;
    }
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
  app2.use("/api/users", users_routes_default);
  app2.use("/api", exportImport_routes_default);
  app2.get("/api/doctors/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const clinicId = req.sessionClinicId;
      const userId = req.sessionUserId;
      if (!clinicId) {
        return res.status(404).json({ error: "Doctor not found" });
      }
      if (req.sessionIsDemo) {
        if (id !== clinicId) {
          return res.status(404).json({ error: "Doctor not found" });
        }
        const [clinic2] = await db.select().from(clinics).where((0, import_drizzle_orm7.eq)(clinics.id, clinicId)).limit(1);
        if (!clinic2) return res.status(404).json({ error: "Doctor not found" });
        const { password: _password, ...rest2 } = clinic2;
        return res.json({ ...rest2, clinicId: clinic2.id });
      }
      if (!userId || id !== userId && id !== clinicId) {
        return res.status(404).json({ error: "Doctor not found" });
      }
      const [user] = await db.select().from(users).where((0, import_drizzle_orm7.and)((0, import_drizzle_orm7.eq)(users.id, userId), (0, import_drizzle_orm7.eq)(users.clinicId, clinicId))).limit(1);
      if (!user) return res.status(404).json({ error: "Doctor not found" });
      const [clinic] = await db.select().from(clinics).where((0, import_drizzle_orm7.eq)(clinics.id, clinicId)).limit(1);
      const { passwordHash: _hash, ...rest } = user;
      res.json({
        ...rest,
        name: user.displayName,
        displayName: user.displayName,
        clinicId,
        clinicName: clinic?.name ?? "",
        isDemo: false,
        mustChangePassword: user.mustChangePassword === true
      });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    }
  });
  const DEMO_CLINIC_ID2 = "clinic-demo";
  const deleteDemoRows = (sqlite2) => {
    const childDeletes = [
      ["bill_items", "bill_id", "bills"],
      ["prescription_items", "prescription_id", "prescriptions"],
      ["archived_bill_items", "bill_id", "archived_bills"],
      ["archived_prescription_items", "prescription_id", "archived_prescriptions"],
      ["walkin_invoice_items", "invoice_id", "walkin_invoices"],
      ["walkin_estimate_items", "estimate_id", "walkin_estimates"]
    ];
    for (const [child, fk, parent] of childDeletes) {
      sqlite2.prepare(
        `DELETE FROM "${child}" WHERE "${fk}" IN (SELECT id FROM "${parent}" WHERE clinic_id = ?)`
      ).run(DEMO_CLINIC_ID2);
    }
    const tables = sqlite2.prepare(`SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'`).all();
    for (const { name } of tables) {
      const cols = sqlite2.prepare(`PRAGMA table_info("${name}")`).all();
      if (cols.some((c) => c.name === "clinic_id")) {
        sqlite2.prepare(`DELETE FROM "${name}" WHERE clinic_id = ?`).run(DEMO_CLINIC_ID2);
      }
    }
    sqlite2.prepare(`DELETE FROM local_sessions WHERE clinic_id = ?`).run(DEMO_CLINIC_ID2);
    sqlite2.prepare(`DELETE FROM clinics WHERE id = ?`).run(DEMO_CLINIC_ID2);
  };
  const runDemoDelete = () => {
    const sqlite2 = getSqlite();
    sqlite2.pragma("foreign_keys = OFF");
    try {
      const run = sqlite2.transaction(() => {
        deleteDemoRows(sqlite2);
      });
      run();
    } finally {
      sqlite2.pragma("foreign_keys = ON");
    }
    const violations = sqlite2.prepare("PRAGMA foreign_key_check").all();
    if (violations.length > 0) {
      throw new Error(`Demo delete left FK violations: ${JSON.stringify(violations.slice(0, 5))}`);
    }
  };
  app2.post("/api/demo/reset", requireLocalAuth, async (req, res) => {
    try {
      if (req.sessionIsDemo) {
        return res.status(403).json({ error: "Demo sessions cannot reset the demo data" });
      }
      runDemoDelete();
      seedDemoClinic(getSqlite());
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
      runDemoDelete();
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
      const tokens = await database.select().from(googleCalendarTokens).where((0, import_drizzle_orm7.eq)(googleCalendarTokens.clinicId, clinicId));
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
        await db.update(clinics).set({ name }).where((0, import_drizzle_orm7.eq)(clinics.id, clinicId));
      }
      if (email || phone || specialization) {
        const [staffMember] = await db.select().from(staff).where((0, import_drizzle_orm7.eq)(staff.clinicId, clinicId)).limit(1);
        if (staffMember) {
          const updates = {};
          if (email) updates.email = email;
          if (phone) updates.phone = phone;
          if (specialization) updates.role = specialization;
          await db.update(staff).set(updates).where((0, import_drizzle_orm7.eq)(staff.id, staffMember.id));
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
      const [config] = await db.select().from(appConfig).where((0, import_drizzle_orm7.eq)(appConfig.clinicId, clinicId)).limit(1);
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
      await db.update(appConfig).set({ ...updates, updatedAt: (/* @__PURE__ */ new Date()).toISOString() }).where((0, import_drizzle_orm7.eq)(appConfig.clinicId, clinicId));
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
        (0, import_drizzle_orm7.and)(
          (0, import_drizzle_orm7.eq)(homeAnnouncements.clinicId, clinicId),
          (0, import_drizzle_orm7.eq)(homeAnnouncements.isActive, true)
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
      await db.update(homeAnnouncements).set(req.body).where((0, import_drizzle_orm7.eq)(homeAnnouncements.id, id));
      res.json({ success: true });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    }
  });
  app2.delete("/api/announcements/:id", async (req, res) => {
    try {
      const { id } = req.params;
      await db.delete(homeAnnouncements).where((0, import_drizzle_orm7.eq)(homeAnnouncements.id, id));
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
      const [pet] = await database.select().from(patients).where((0, import_drizzle_orm7.eq)(patients.id, id));
      if (!pet) return res.status(404).json({ error: "Patient not found" });
      res.json(redactPatientRow(req.sessionRole, pet));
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
      const petsList = await database.select().from(patients).where((0, import_drizzle_orm7.eq)(patients.clinicId, clinicId));
      res.json(redactPatientRows(req.sessionRole, petsList));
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
        updatedAt: (/* @__PURE__ */ new Date()).toISOString()
      };
      console.log("[PUT /api/pets/:id] Final updateData:", JSON.stringify(updateData, null, 2));
      console.log("[PUT /api/pets/:id] updateData.isWalkIn:", updateData.isWalkIn);
      const result = await database.update(patients).set(updateData).where((0, import_drizzle_orm7.eq)(patients.id, id)).execute();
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
      const [patient] = await database.select().from(patients).where((0, import_drizzle_orm7.eq)(patients.id, id));
      if (!patient) return res.status(404).json({ error: "Patient not found" });
      const now = (/* @__PURE__ */ new Date()).toISOString();
      const reminderIds = [];
      const appointmentIds = [];
      const vaccinationIds = [];
      const dewormingIds = [];
      const billIdsForCalendar = [];
      database.transaction((tx) => {
        tx.insert(archivedPatients).values({ ...patient, status: "archived" }).run();
        const byPatient = (table) => (0, import_drizzle_orm7.and)((0, import_drizzle_orm7.eq)(table.patientId, id), (0, import_drizzle_orm7.eq)(table.clinicId, clinicId));
        const prescriptionsRows = tx.select().from(prescriptions).where(byPatient(prescriptions)).all();
        const prescriptionIds = prescriptionsRows.map((row) => row.id);
        if (prescriptionsRows.length) {
          tx.insert(archivedPrescriptions).values(prescriptionsRows.map((row) => ({ ...row, archivedAt: now }))).run();
        }
        if (prescriptionIds.length) {
          const items = tx.select().from(prescriptionItems).where((0, import_drizzle_orm7.inArray)(prescriptionItems.prescriptionId, prescriptionIds)).all();
          if (items.length) {
            tx.insert(archivedPrescriptionItems).values(items.map((row) => ({ ...row, archivedAt: now }))).run();
            tx.delete(prescriptionItems).where((0, import_drizzle_orm7.inArray)(prescriptionItems.prescriptionId, prescriptionIds)).run();
          }
        }
        if (prescriptionsRows.length) {
          tx.delete(prescriptions).where(byPatient(prescriptions)).run();
        }
        const appointmentsRows = tx.select().from(appointments).where(byPatient(appointments)).all();
        if (appointmentsRows.length) {
          appointmentIds.push(...appointmentsRows.map((row) => row.id));
          tx.insert(archivedAppointments).values(appointmentsRows.map((row) => ({ ...row, archivedAt: now }))).run();
          tx.delete(appointments).where(byPatient(appointments)).run();
        }
        const diagnosesRows = tx.select().from(diagnoses).where(byPatient(diagnoses)).all();
        if (diagnosesRows.length) {
          tx.insert(archivedDiagnoses).values(diagnosesRows.map((row) => ({ ...row, archivedAt: now }))).run();
          tx.delete(diagnoses).where(byPatient(diagnoses)).run();
        }
        const proceduresRows = tx.select().from(procedures).where(byPatient(procedures)).all();
        if (proceduresRows.length) {
          tx.insert(archivedProcedures).values(proceduresRows.map((row) => ({ ...row, archivedAt: now }))).run();
          tx.delete(procedures).where(byPatient(procedures)).run();
        }
        const vaccinationsRows = tx.select().from(vaccinations).where(byPatient(vaccinations)).all();
        if (vaccinationsRows.length) {
          vaccinationIds.push(...vaccinationsRows.map((row) => row.id));
          tx.insert(archivedVaccinations).values(vaccinationsRows.map((row) => ({ ...row, archivedAt: now }))).run();
          tx.delete(vaccinations).where(byPatient(vaccinations)).run();
        }
        const dewormingsRows = tx.select().from(dewormings).where(byPatient(dewormings)).all();
        if (dewormingsRows.length) {
          dewormingIds.push(...dewormingsRows.map((row) => row.id));
          tx.insert(archivedDewormings).values(dewormingsRows.map((row) => ({ ...row, archivedAt: now }))).run();
          tx.delete(dewormings).where(byPatient(dewormings)).run();
        }
        const billsRows = tx.select().from(bills).where(byPatient(bills)).all();
        const billIds = billsRows.map((row) => row.id);
        if (billsRows.length) {
          billIdsForCalendar.push(...billsRows.map((row) => row.id));
          tx.insert(archivedBills).values(billsRows.map((row) => ({ ...row, archivedAt: now }))).run();
        }
        if (billIds.length) {
          const items = tx.select().from(billItems).where((0, import_drizzle_orm7.inArray)(billItems.billId, billIds)).all();
          if (items.length) {
            tx.insert(archivedBillItems).values(items.map((row) => ({ ...row, archivedAt: now }))).run();
            tx.delete(billItems).where((0, import_drizzle_orm7.inArray)(billItems.billId, billIds)).run();
          }
        }
        if (billsRows.length) {
          tx.delete(bills).where(byPatient(bills)).run();
        }
        const estimatesRows = tx.select().from(estimates).where(byPatient(estimates)).all();
        if (estimatesRows.length) {
          tx.insert(archivedEstimates).values(estimatesRows.map((row) => ({ ...row, archivedAt: now }))).run();
          tx.delete(estimates).where(byPatient(estimates)).run();
        }
        const remindersRows = tx.select().from(reminders).where(byPatient(reminders)).all();
        if (remindersRows.length) {
          reminderIds.push(...remindersRows.map((row) => row.id));
          tx.delete(reminders).where(byPatient(reminders)).run();
        }
        tx.delete(archivedReminders).where(byPatient(archivedReminders)).run();
        tx.delete(patients).where((0, import_drizzle_orm7.eq)(patients.id, id)).run();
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
      const list = await database.select().from(archivedPatients).where((0, import_drizzle_orm7.eq)(archivedPatients.clinicId, clinicId));
      res.json(redactPatientRows(req.sessionRole, list));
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
      const [archived] = await database.select().from(archivedPatients).where((0, import_drizzle_orm7.eq)(archivedPatients.id, id));
      if (!archived) return res.status(404).json({ error: "Archived patient not found" });
      const restoredAppointments = [];
      const restoredVaccinations = [];
      const restoredDewormings = [];
      const restoredBills = [];
      const restoredReminders = [];
      database.transaction((tx) => {
        tx.insert(patients).values({ ...archived, status: "active" }).run();
        const byPatient = (table) => (0, import_drizzle_orm7.and)((0, import_drizzle_orm7.eq)(table.patientId, id), (0, import_drizzle_orm7.eq)(table.clinicId, clinicId));
        const archivedPrescriptionsRows = tx.select().from(archivedPrescriptions).where(byPatient(archivedPrescriptions)).all();
        const prescriptionIds = archivedPrescriptionsRows.map((row) => row.id);
        if (archivedPrescriptionsRows.length) {
          tx.insert(prescriptions).values(archivedPrescriptionsRows.map(({ archivedAt, ...row }) => row)).run();
        }
        if (prescriptionIds.length) {
          const items = tx.select().from(archivedPrescriptionItems).where((0, import_drizzle_orm7.inArray)(archivedPrescriptionItems.prescriptionId, prescriptionIds)).all();
          if (items.length) {
            tx.insert(prescriptionItems).values(items.map(({ archivedAt, ...row }) => row)).run();
            tx.delete(archivedPrescriptionItems).where((0, import_drizzle_orm7.inArray)(archivedPrescriptionItems.prescriptionId, prescriptionIds)).run();
          }
        }
        if (archivedPrescriptionsRows.length) {
          tx.delete(archivedPrescriptions).where(byPatient(archivedPrescriptions)).run();
        }
        const archivedAppointmentsRows = tx.select().from(archivedAppointments).where(byPatient(archivedAppointments)).all();
        if (archivedAppointmentsRows.length) {
          const rows = archivedAppointmentsRows.map(({ archivedAt, ...row }) => row);
          restoredAppointments.push(...rows);
          tx.insert(appointments).values(rows).run();
          tx.delete(archivedAppointments).where(byPatient(archivedAppointments)).run();
        }
        const archivedDiagnosesRows = tx.select().from(archivedDiagnoses).where(byPatient(archivedDiagnoses)).all();
        if (archivedDiagnosesRows.length) {
          tx.insert(diagnoses).values(archivedDiagnosesRows.map(({ archivedAt, ...row }) => row)).run();
          tx.delete(archivedDiagnoses).where(byPatient(archivedDiagnoses)).run();
        }
        const archivedProceduresRows = tx.select().from(archivedProcedures).where(byPatient(archivedProcedures)).all();
        if (archivedProceduresRows.length) {
          tx.insert(procedures).values(archivedProceduresRows.map(({ archivedAt, ...row }) => row)).run();
          tx.delete(archivedProcedures).where(byPatient(archivedProcedures)).run();
        }
        const archivedVaccinationsRows = tx.select().from(archivedVaccinations).where(byPatient(archivedVaccinations)).all();
        if (archivedVaccinationsRows.length) {
          const rows = archivedVaccinationsRows.map(({ archivedAt, ...row }) => row);
          restoredVaccinations.push(...rows);
          tx.insert(vaccinations).values(rows).run();
          tx.delete(archivedVaccinations).where(byPatient(archivedVaccinations)).run();
        }
        const archivedDewormingsRows = tx.select().from(archivedDewormings).where(byPatient(archivedDewormings)).all();
        if (archivedDewormingsRows.length) {
          const rows = archivedDewormingsRows.map(({ archivedAt, ...row }) => row);
          restoredDewormings.push(...rows);
          tx.insert(dewormings).values(rows).run();
          tx.delete(archivedDewormings).where(byPatient(archivedDewormings)).run();
        }
        const archivedBillsRows = tx.select().from(archivedBills).where(byPatient(archivedBills)).all();
        const billIds = archivedBillsRows.map((row) => row.id);
        if (archivedBillsRows.length) {
          const rows = archivedBillsRows.map(({ archivedAt, ...row }) => row);
          restoredBills.push(...rows);
          tx.insert(bills).values(rows).run();
        }
        if (billIds.length) {
          const items = tx.select().from(archivedBillItems).where((0, import_drizzle_orm7.inArray)(archivedBillItems.billId, billIds)).all();
          if (items.length) {
            tx.insert(billItems).values(items.map(({ archivedAt, ...row }) => row)).run();
            tx.delete(archivedBillItems).where((0, import_drizzle_orm7.inArray)(archivedBillItems.billId, billIds)).run();
          }
        }
        if (archivedBillsRows.length) {
          tx.delete(archivedBills).where(byPatient(archivedBills)).run();
        }
        const archivedEstimatesRows = tx.select().from(archivedEstimates).where(byPatient(archivedEstimates)).all();
        if (archivedEstimatesRows.length) {
          tx.insert(estimates).values(archivedEstimatesRows.map(({ archivedAt, ...row }) => row)).run();
          tx.delete(archivedEstimates).where(byPatient(archivedEstimates)).run();
        }
        const archivedRemindersRows = tx.select().from(archivedReminders).where(byPatient(archivedReminders)).all();
        if (archivedRemindersRows.length) {
          const rows = archivedRemindersRows.map(({ archivedAt, ...row }) => row);
          restoredReminders.push(...rows);
          tx.insert(reminders).values(rows).run();
          tx.delete(archivedReminders).where(byPatient(archivedReminders)).run();
        }
        tx.delete(archivedPatients).where((0, import_drizzle_orm7.eq)(archivedPatients.id, id)).run();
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
      const appointmentsList = await database.select().from(appointments).where((0, import_drizzle_orm7.eq)(appointments.clinicId, clinicId));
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
        scheduledAt = parsed && !isNaN(parsed.getTime()) ? parsed.toISOString() : null;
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
        `Created appointment for patient ${patientId} on ${scheduledAt || "TBD"}`,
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
        await database.delete(appointments).where((0, import_drizzle_orm7.and)((0, import_drizzle_orm7.eq)(appointments.id, id), (0, import_drizzle_orm7.eq)(appointments.clinicId, clinicId)));
      } else {
        await database.delete(appointments).where((0, import_drizzle_orm7.eq)(appointments.id, id));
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
        updates.scheduledAt = parsed && !isNaN(parsed.getTime()) ? parsed.toISOString() : null;
      }
      if (clinicId) {
        await database.update(appointments).set(updates).where((0, import_drizzle_orm7.and)((0, import_drizzle_orm7.eq)(appointments.id, id), (0, import_drizzle_orm7.eq)(appointments.clinicId, clinicId)));
      } else {
        await database.update(appointments).set(updates).where((0, import_drizzle_orm7.eq)(appointments.id, id));
      }
      if (clinicId) {
        const updated = await database.select().from(appointments).where((0, import_drizzle_orm7.and)((0, import_drizzle_orm7.eq)(appointments.id, id), (0, import_drizzle_orm7.eq)(appointments.clinicId, clinicId)));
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
      const staffList = await database.select().from(staff).where((0, import_drizzle_orm7.eq)(staff.clinicId, clinicId));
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
      const whereClause = clinicId ? (0, import_drizzle_orm7.and)((0, import_drizzle_orm7.eq)(staff.id, id), (0, import_drizzle_orm7.eq)(staff.clinicId, clinicId)) : (0, import_drizzle_orm7.eq)(staff.id, id);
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
      const whereClause = clinicId ? (0, import_drizzle_orm7.and)((0, import_drizzle_orm7.eq)(staff.id, id), (0, import_drizzle_orm7.eq)(staff.clinicId, clinicId)) : (0, import_drizzle_orm7.eq)(staff.id, id);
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
      const items = await database.select().from(inventoryItems).where((0, import_drizzle_orm7.eq)(inventoryItems.clinicId, clinicId));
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
        (0, import_drizzle_orm7.and)(
          (0, import_drizzle_orm7.eq)(inventoryItems.clinicId, clinicId),
          import_drizzle_orm7.sql`lower(${inventoryItems.name}) = lower(${rawName})`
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
          price: payload.price !== void 0 ? toCents(payload.price, existingItem.price) : existingItem.price,
          stockQty: nextQty,
          minStock: payload.minStock ?? existingItem.minStock,
          type: payload.type ?? existingItem.type,
          isActive: payload.isActive ?? existingItem.isActive,
          updatedAt: (/* @__PURE__ */ new Date()).toISOString()
        }).where((0, import_drizzle_orm7.and)((0, import_drizzle_orm7.eq)(inventoryItems.id, existingItem.id), (0, import_drizzle_orm7.eq)(inventoryItems.clinicId, clinicId))).returning();
        item = Array.isArray(updated) ? updated[0] : updated[0];
      } else {
        const inserted = await database.insert(inventoryItems).values({ ...payload, name: rawName, price: payload.price !== void 0 ? toCents(payload.price, 0) : 0 }).returning();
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
      const updated = await database.update(inventoryItems).set({
        ...req.body,
        ...req.body.price !== void 0 ? { price: toCents(req.body.price, 0) } : {},
        updatedAt: (/* @__PURE__ */ new Date()).toISOString()
      }).where((0, import_drizzle_orm7.eq)(inventoryItems.id, id)).returning();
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
      const refs = await database.all(import_drizzle_orm7.sql`
        SELECT 'bill_items' AS src FROM bill_items WHERE inventory_item_id = ${id}
        UNION ALL SELECT 'prescription_items' FROM prescription_items WHERE inventory_item_id = ${id}
        UNION ALL SELECT 'archived_bill_items' FROM archived_bill_items WHERE inventory_item_id = ${id}
        UNION ALL SELECT 'archived_prescription_items' FROM archived_prescription_items WHERE inventory_item_id = ${id}
        UNION ALL SELECT 'walkin_invoice_items' FROM walkin_invoice_items WHERE inventory_item_id = ${id}
        UNION ALL SELECT 'walkin_estimate_items' FROM walkin_estimate_items WHERE inventory_item_id = ${id}
        UNION ALL SELECT 'vaccinations' FROM vaccinations WHERE vaccine_id = ${id}
        UNION ALL SELECT 'dewormings' FROM dewormings WHERE deworming_id = ${id}
        LIMIT 1
      `);
      if (refs.length) {
        return res.status(409).json({ error: `Inventory item is used by ${refs[0].src} and cannot be deleted` });
      }
      const deleted = await database.delete(inventoryItems).where((0, import_drizzle_orm7.eq)(inventoryItems.id, id)).returning();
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
        stockQty: import_drizzle_orm7.sql`max(${inventoryItems.stockQty} - ${quantity}, 0)`,
        updatedAt: (/* @__PURE__ */ new Date()).toISOString()
      }).where((0, import_drizzle_orm7.and)((0, import_drizzle_orm7.eq)(inventoryItems.id, id), (0, import_drizzle_orm7.eq)(inventoryItems.clinicId, clinicId))).returning();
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
      const list = await database.select().from(prescriptions).where((0, import_drizzle_orm7.eq)(prescriptions.clinicId, clinicId));
      res.json(redactClinicalRows(req.sessionRole, "prescriptions", list));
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
      const updated = await database.update(prescriptions).set(updates).where((0, import_drizzle_orm7.eq)(prescriptions.id, id)).returning();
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
      await database.delete(prescriptionItems).where((0, import_drizzle_orm7.eq)(prescriptionItems.prescriptionId, id));
      await database.delete(prescriptions).where((0, import_drizzle_orm7.eq)(prescriptions.id, id));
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
      const list = await database.select().from(bills).where((0, import_drizzle_orm7.eq)(bills.clinicId, clinicId));
      if (!list.length) {
        res.json(list);
        return;
      }
      const billIds = list.map((row) => row.id);
      const itemsRows = await database.select().from(billItems).where((0, import_drizzle_orm7.inArray)(billItems.billId, billIds));
      const itemsByBillId = /* @__PURE__ */ new Map();
      for (const row of itemsRows) {
        const mapped = mapBillItemsRows([row])[0];
        if (!itemsByBillId.has(row.billId)) itemsByBillId.set(row.billId, []);
        itemsByBillId.get(row.billId).push(mapped);
      }
      res.json(
        redactMoneyRows(
          req.sessionRole,
          list.map((bill) => ({
            ...bill,
            items: itemsByBillId.get(bill.id) || []
          }))
        )
      );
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
      const subtotal = toCents(body.subtotal, toCents(body.total, 0));
      const discount = toCents(body.discount, toCents(body.discountAmount, 0));
      const discountPercent = toPctHundredths(body.discountPercent, 0);
      const taxPercent = toPctHundredths(body.taxPercent, 0);
      const tax = toCents(body.tax, Math.max(0, Math.round((subtotal - discount) * taxPercent / 1e4)));
      const total = toCents(body.total, Math.max(0, subtotal - discount + tax));
      const incomingStatus = body.status || body.paymentStatus;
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
        status: body.status || body.paymentStatus || (toCents(body.paidAmount, 0) > 0 ? "paid" : void 0),
        paidAmount: body.paidAmount !== void 0 ? toCents(body.paidAmount, 0) : void 0,
        balanceAmount: body.balanceAmount !== void 0 ? toCents(body.balanceAmount, 0) : void 0,
        ref: body.ref,
        date: body.date,
        time: body.time,
        notes: body.notes,
        paymentMode: body.paymentMode,
        isInsuranceClaim: Boolean(body.isInsuranceClaim),
        insurancePolicyId: body.insurancePolicyId,
        insuranceProviderName: body.insuranceProviderName,
        insuranceCoveragePercent: body.insuranceCoveragePercent !== void 0 ? toPctHundredths(body.insuranceCoveragePercent, 0) : void 0,
        insuranceClaimAmount: body.insuranceClaimAmount !== void 0 ? toCents(body.insuranceClaimAmount, 0) : void 0
      };
      const inserted = await database.insert(bills).values(normalizedBill).returning();
      const bill = Array.isArray(inserted) ? inserted[0] : inserted[0];
      const items = normalizeItems(body.items);
      const billItemRows = bill?.id ? buildBillItemRows(bill.id, items) : [];
      const resolvedBillItemRows = bill?.id ? await resolveInventoryItemIds(database, resolvedClinicId, billItemRows) : [];
      if (bill?.id && resolvedBillItemRows.length) {
        await database.insert(billItems).values(resolvedBillItemRows);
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
      res.json(redactMoneyRow(req.sessionRole, bill));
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
      const subtotal = toCents(body.subtotal, void 0);
      const discount = toCents(body.discount, toCents(body.discountAmount, void 0));
      const discountPercent = toPctHundredths(body.discountPercent, void 0);
      const taxPercent = toPctHundredths(body.taxPercent, 0);
      const tax = body.tax !== void 0 ? toCents(body.tax, 0) : subtotal !== void 0 && discount !== void 0 ? Math.max(0, Math.round((subtotal - discount) * taxPercent / 1e4)) : void 0;
      const total = toCents(body.total, void 0);
      const incomingStatus = body.status || body.paymentStatus;
      let priorStatus = void 0;
      if (isStockDecrementStatus(incomingStatus)) {
        try {
          const priorRows = await database.select({ status: bills.status }).from(bills).where((0, import_drizzle_orm7.eq)(bills.id, id));
          priorStatus = Array.isArray(priorRows) ? priorRows[0]?.status : priorRows?.status;
        } catch (error) {
          console.error("Failed to load existing bill status:", error);
        }
      }
      const shouldDecrement = isStockDecrementStatus(incomingStatus) && !isStockDecrementStatus(priorStatus);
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
        paidAmount: body.paidAmount !== void 0 ? toCents(body.paidAmount, 0) : void 0,
        balanceAmount: body.balanceAmount !== void 0 ? toCents(body.balanceAmount, 0) : void 0,
        ref: body.ref,
        date: body.date,
        time: body.time,
        notes: body.notes,
        paymentMode: body.paymentMode,
        isInsuranceClaim: body.isInsuranceClaim,
        insurancePolicyId: body.insurancePolicyId,
        insuranceProviderName: body.insuranceProviderName,
        insuranceCoveragePercent: body.insuranceCoveragePercent !== void 0 ? toPctHundredths(body.insuranceCoveragePercent, 0) : void 0,
        insuranceClaimAmount: body.insuranceClaimAmount !== void 0 ? toCents(body.insuranceClaimAmount, 0) : void 0
      };
      Object.keys(updates).forEach((key) => updates[key] === void 0 && delete updates[key]);
      const updated = await database.update(bills).set(updates).where((0, import_drizzle_orm7.eq)(bills.id, id)).returning();
      const bill = Array.isArray(updated) ? updated[0] : updated[0];
      if (!bill) {
        return res.status(404).json({ error: "Bill not found" });
      }
      let itemsForResponse;
      if (body.items !== void 0 && bill?.id) {
        const normalizedItems = normalizeItems(body.items);
        await database.delete(billItems).where((0, import_drizzle_orm7.eq)(billItems.billId, bill.id));
        const billItemRows = buildBillItemRows(bill.id, normalizedItems);
        const resolvedBillItemRows = await resolveInventoryItemIds(database, resolvedClinicId, billItemRows);
        if (resolvedBillItemRows.length) {
          await database.insert(billItems).values(resolvedBillItemRows);
        }
        itemsForResponse = normalizedItems;
      } else if (bill?.id) {
        const rows = await database.select().from(billItems).where((0, import_drizzle_orm7.eq)(billItems.billId, bill.id));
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
      res.json(redactMoneyRow(req.sessionRole, bill));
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
      const [bill] = await database.select().from(bills).where((0, import_drizzle_orm7.eq)(bills.id, id));
      if (!bill) return res.status(404).json({ error: "Bill not found" });
      database.transaction((tx) => {
        tx.insert(archivedBills).values({ ...bill, archivedAt: (/* @__PURE__ */ new Date()).toISOString() }).run();
        const items = tx.select().from(billItems).where((0, import_drizzle_orm7.eq)(billItems.billId, id)).all();
        if (items.length) {
          tx.insert(archivedBillItems).values(items.map((row) => ({ ...row, archivedAt: (/* @__PURE__ */ new Date()).toISOString() }))).run();
          tx.delete(billItems).where((0, import_drizzle_orm7.eq)(billItems.billId, id)).run();
        }
        tx.delete(bills).where((0, import_drizzle_orm7.eq)(bills.id, id)).run();
      });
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
      const [bill] = await database.select().from(bills).where((0, import_drizzle_orm7.eq)(bills.id, id));
      if (!bill) return res.status(404).json({ error: "Bill not found" });
      database.transaction((tx) => {
        tx.insert(archivedBills).values({ ...bill, archivedAt: (/* @__PURE__ */ new Date()).toISOString() }).run();
        const items = tx.select().from(billItems).where((0, import_drizzle_orm7.eq)(billItems.billId, id)).all();
        if (items.length) {
          tx.insert(archivedBillItems).values(items.map((row) => ({ ...row, archivedAt: (/* @__PURE__ */ new Date()).toISOString() }))).run();
          tx.delete(billItems).where((0, import_drizzle_orm7.eq)(billItems.billId, id)).run();
        }
        tx.delete(bills).where((0, import_drizzle_orm7.eq)(bills.id, id)).run();
      });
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
      const list = await database.select().from(archivedBills).where((0, import_drizzle_orm7.eq)(archivedBills.clinicId, clinicId));
      res.json(redactMoneyRows(req.sessionRole, list));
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
      const [archived] = await database.select().from(archivedBills).where((0, import_drizzle_orm7.eq)(archivedBills.id, id));
      if (!archived) return res.status(404).json({ error: "Archived bill not found" });
      const { archivedAt: _archivedAt, ...liveBill } = archived;
      database.transaction((tx) => {
        tx.insert(bills).values(liveBill).run();
        const items = tx.select().from(archivedBillItems).where((0, import_drizzle_orm7.eq)(archivedBillItems.billId, id)).all();
        if (items.length) {
          tx.insert(billItems).values(items.map(({ archivedAt: _a, ...row }) => row)).run();
          tx.delete(archivedBillItems).where((0, import_drizzle_orm7.eq)(archivedBillItems.billId, id)).run();
        }
        tx.delete(archivedBills).where((0, import_drizzle_orm7.eq)(archivedBills.id, id)).run();
      });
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
      const list = await database.select().from(vaccinations).where((0, import_drizzle_orm7.eq)(vaccinations.clinicId, clinicId));
      res.json(redactClinicalRows(req.sessionRole, "vaccinations", list));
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
        cost: toCents(body.cost, toCents(firstItem?.cost, 0)),
        adminFee: toCents(body.adminFee, 0),
        total: toCents(body.total, 0),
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
        cost: body.cost !== void 0 ? toCents(body.cost, 0) : void 0,
        adminFee: body.adminFee !== void 0 ? toCents(body.adminFee, 0) : void 0,
        total: body.total !== void 0 ? toCents(body.total, 0) : void 0,
        quantity: body.quantity !== void 0 ? toNumber(body.quantity, 0) : void 0,
        billRef: body.billRef || body.bill_ref,
        status: body.status,
        items: Array.isArray(body.items) ? body.items : void 0
      };
      Object.keys(updates).forEach((key) => updates[key] === void 0 && delete updates[key]);
      const updated = await database.update(vaccinations).set(updates).where((0, import_drizzle_orm7.eq)(vaccinations.id, id)).returning();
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
      await database.delete(vaccinations).where((0, import_drizzle_orm7.eq)(vaccinations.id, id));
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
      const list = await database.select().from(dewormings).where((0, import_drizzle_orm7.eq)(dewormings.clinicId, clinicId));
      res.json(redactClinicalRows(req.sessionRole, "dewormings", list));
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
        return sum + toCents(item?.cost, 0) * qty;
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
        cost: toCents(body.cost, totalCost !== void 0 ? totalCost : toCents(firstItem?.cost, 0)),
        adminFee: toCents(body.adminFee, 0),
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
        return sum + toCents(item?.cost, 0) * qty;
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
        cost: body.cost !== void 0 ? toCents(body.cost, 0) : totalCost !== void 0 ? totalCost : void 0,
        adminFee: body.adminFee !== void 0 ? toCents(body.adminFee, 0) : void 0,
        items: Array.isArray(body.items) ? body.items : void 0
      };
      Object.keys(updates).forEach((key) => updates[key] === void 0 && delete updates[key]);
      const updated = await database.update(dewormings).set(updates).where((0, import_drizzle_orm7.eq)(dewormings.id, id)).returning();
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
      await database.delete(dewormings).where((0, import_drizzle_orm7.eq)(dewormings.id, id));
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
      const list = await database.select().from(diagnoses).where((0, import_drizzle_orm7.eq)(diagnoses.clinicId, clinicId));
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
      res.json(redactClinicalRows(req.sessionRole, "diagnoses", normalized));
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
        diagnosedAt: diagnosedAt && !isNaN(diagnosedAt.getTime()) ? diagnosedAt.toISOString() : void 0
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
        diagnosedAt: diagnosedAt && !isNaN(diagnosedAt.getTime()) ? diagnosedAt.toISOString() : void 0
      };
      Object.keys(updates).forEach((key) => updates[key] === void 0 && delete updates[key]);
      const updated = await database.update(diagnoses).set(updates).where((0, import_drizzle_orm7.eq)(diagnoses.id, id)).returning();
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
      await database.delete(diagnoses).where((0, import_drizzle_orm7.eq)(diagnoses.id, id));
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
      const list = await database.select().from(procedures).where((0, import_drizzle_orm7.eq)(procedures.clinicId, clinicId));
      res.json(redactClinicalRows(req.sessionRole, "procedures", list));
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
        scheduledAt: scheduledAt ? new Date(scheduledAt).toISOString() : null,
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
        scheduledAt: scheduledAt ? new Date(scheduledAt).toISOString() : null,
        status: body.status ?? null
      };
      if (body.patientId || body.petId) {
        updates.patientId = body.patientId || body.petId;
      }
      const updated = await database.update(procedures).set(updates).where((0, import_drizzle_orm7.and)((0, import_drizzle_orm7.eq)(procedures.id, id), (0, import_drizzle_orm7.eq)(procedures.clinicId, clinicId))).returning();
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
      await database.delete(procedures).where((0, import_drizzle_orm7.and)((0, import_drizzle_orm7.eq)(procedures.id, id), (0, import_drizzle_orm7.eq)(procedures.clinicId, clinicId)));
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
      const rows = await database.all(import_drizzle_orm7.sql`
        SELECT *
        FROM pet_insurance
        WHERE clinic_id = ${clinicId}
          AND pet_id = ${petId}
        ORDER BY created_at DESC
      `);
      res.json(rows);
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
      const rows = await database.all(import_drizzle_orm7.sql`
        SELECT *
        FROM pet_insurance
        WHERE clinic_id = ${clinicId}
          AND pet_id = ${petId}
          AND COALESCE(active_status, 0) = 1
        ORDER BY updated_at DESC, created_at DESC
        LIMIT 1
      `);
      const active = rows[0] || null;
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
        await database.run(import_drizzle_orm7.sql`
          UPDATE pet_insurance
          SET active_status = 0,
              updated_at = CURRENT_TIMESTAMP
          WHERE clinic_id = ${clinicId}
            AND pet_id = ${body.petId}
        `);
      }
      const rows = await database.all(import_drizzle_orm7.sql`
        INSERT INTO pet_insurance (
          id, clinic_id, pet_id, provider_name, policy_number, coverage_type,
          start_date, end_date, claim_contact_email, policy_document_url, attachments,
          notes, deductible_amount, annual_limit, co_pay_percentage, active_status,
          created_at, updated_at
        ) VALUES (
          ${import_node_crypto4.default.randomUUID()}, ${clinicId}, ${body.petId}, ${body.providerName}, ${body.policyNumber}, ${toNullable(body.coverageType)},
          ${toNullable(body.startDate)}, ${toNullable(body.endDate)}, ${toNullable(body.claimContactEmail)}, ${toNullable(body.policyDocumentUrl)}, ${toJson(body.attachments)},
          ${toNullable(body.notes)}, ${body.deductibleAmount !== void 0 ? toCents(body.deductibleAmount, 0) : null}, ${body.annualLimit !== void 0 ? toCents(body.annualLimit, 0) : null}, ${body.coPayPercentage !== void 0 ? toPctHundredths(body.coPayPercentage, 0) : null}, ${body.activeStatus !== false ? 1 : 0},
          CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
        )
        RETURNING *
      `);
      res.json(rows[0] || null);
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
        await database.run(import_drizzle_orm7.sql`
          UPDATE pet_insurance
          SET active_status = 0,
              updated_at = CURRENT_TIMESTAMP
          WHERE clinic_id = ${clinicId}
            AND pet_id = ${body.petId}
            AND id <> ${id}
        `);
      }
      const rows = await database.all(import_drizzle_orm7.sql`
        UPDATE pet_insurance
        SET provider_name = ${body.providerName},
            policy_number = ${body.policyNumber},
            coverage_type = ${toNullable(body.coverageType)},
            start_date = ${toNullable(body.startDate)},
            end_date = ${toNullable(body.endDate)},
            claim_contact_email = ${toNullable(body.claimContactEmail)},
            policy_document_url = ${toNullable(body.policyDocumentUrl)},
          attachments = ${toJson(body.attachments)},
            notes = ${toNullable(body.notes)},
            deductible_amount = ${body.deductibleAmount !== void 0 ? toCents(body.deductibleAmount, 0) : null},
            annual_limit = ${body.annualLimit !== void 0 ? toCents(body.annualLimit, 0) : null},
            co_pay_percentage = ${body.coPayPercentage !== void 0 ? toPctHundredths(body.coPayPercentage, 0) : null},
            active_status = ${body.activeStatus !== false ? 1 : 0},
            updated_at = CURRENT_TIMESTAMP
        WHERE id = ${id}
          AND clinic_id = ${clinicId}
        RETURNING *
      `);
      res.json(rows[0] || null);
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
      const uploadDir = process.env.PETOPS_DATA_DIR ? path4.resolve(process.env.PETOPS_DATA_DIR, "uploads", "insurance") : path4.resolve(process.cwd(), "public", "uploads", "insurance");
      await import_node_fs.promises.mkdir(uploadDir, { recursive: true });
      const safeBase = `${insuranceId}-${Date.now()}`;
      const serverFileName = `${safeBase}.${extension}`;
      const serverPath = path4.join(uploadDir, serverFileName);
      const base64Body = fileData.includes(",") ? fileData.split(",")[1] : fileData;
      const buffer = Buffer.from(base64Body, "base64");
      await import_node_fs.promises.writeFile(serverPath, buffer);
      const documentUrl = `/uploads/insurance/${serverFileName}`;
      const insertedRows = await database.all(import_drizzle_orm7.sql`
        INSERT INTO insurance_documents (
          id,
          clinic_id,
          insurance_id,
          file_name,
          mime_type,
          document_url,
          created_at
        ) VALUES (
          ${import_node_crypto4.default.randomUUID()},
          ${clinicId},
          ${insuranceId},
          ${fileName},
          ${toNullable(mimeType)},
          ${documentUrl},
          CURRENT_TIMESTAMP
        )
        RETURNING *
      `);
      await database.run(import_drizzle_orm7.sql`
        UPDATE pet_insurance
        SET policy_document_url = ${documentUrl},
            updated_at = CURRENT_TIMESTAMP
        WHERE id = ${insuranceId}
          AND clinic_id = ${clinicId}
      `);
      res.json({
        id: insertedRows[0]?.id,
        documentUrl,
        mimeType,
        fileName,
        createdAt: insertedRows[0]?.created_at || (/* @__PURE__ */ new Date()).toISOString()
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
      const rows = await database.all(import_drizzle_orm7.sql`
        SELECT *
        FROM insurance_documents
        WHERE clinic_id = ${String(clinicId)}
          AND insurance_id = ${insuranceId}
        ORDER BY created_at DESC
      `);
      res.json(rows);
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
      const existingRows = await database.all(import_drizzle_orm7.sql`
        SELECT *
        FROM insurance_documents
        WHERE id = ${documentId}
          AND insurance_id = ${insuranceId}
          AND clinic_id = ${String(clinicId)}
        LIMIT 1
      `);
      const row = existingRows[0];
      if (!row) {
        return res.status(404).json({ error: "Document not found" });
      }
      await database.run(import_drizzle_orm7.sql`
        DELETE FROM insurance_documents
        WHERE id = ${documentId}
          AND insurance_id = ${insuranceId}
          AND clinic_id = ${String(clinicId)}
      `);
      const nextLatestRows = await database.all(import_drizzle_orm7.sql`
        SELECT document_url
        FROM insurance_documents
        WHERE insurance_id = ${insuranceId}
          AND clinic_id = ${String(clinicId)}
        ORDER BY created_at DESC
        LIMIT 1
      `);
      const latestUrl = nextLatestRows[0]?.document_url || null;
      await database.run(import_drizzle_orm7.sql`
        UPDATE pet_insurance
        SET policy_document_url = ${toNullable(latestUrl)},
            updated_at = CURRENT_TIMESTAMP
        WHERE id = ${insuranceId}
          AND clinic_id = ${String(clinicId)}
      `);
      const rawUrl = String(row.document_url || "");
      if (rawUrl.startsWith("/uploads/insurance/")) {
        const serverPath = path4.resolve(process.cwd(), "public", rawUrl.replace(/^\//, ""));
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
      const rows = await database.all(import_drizzle_orm7.sql`
        SELECT *
        FROM insurance_claims
        WHERE clinic_id = ${clinicId}
          AND pet_id = ${petId}
        ORDER BY created_at DESC
      `);
      res.json(rows);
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
      const insuranceRows = await database.all(import_drizzle_orm7.sql`
        SELECT *
        FROM pet_insurance
        WHERE clinic_id = ${clinicId}
          AND pet_id = ${petId}
          AND COALESCE(active_status, 0) = 1
        ORDER BY updated_at DESC, created_at DESC
        LIMIT 1
      `);
      const insurance = insuranceRows[0];
      if (!insurance) {
        return res.status(400).json({ error: "No active insurance policy for this pet" });
      }
      const petRows = await database.all(import_drizzle_orm7.sql`
        SELECT *
        FROM patients
        WHERE clinic_id = ${clinicId}
          AND id = ${petId}
        LIMIT 1
      `);
      const pet = petRows[0];
      if (!pet) {
        return res.status(404).json({ error: "Pet not found" });
      }
      const clinicRows = await database.all(import_drizzle_orm7.sql`
        SELECT *
        FROM clinics
        WHERE id = ${clinicId}
        LIMIT 1
      `);
      const clinic = clinicRows[0];
      const billRows = await database.all(import_drizzle_orm7.sql`
        SELECT *
        FROM bills
        WHERE clinic_id = ${clinicId}
          AND id = ${billId}
          AND patient_id = ${petId}
        LIMIT 1
      `);
      const bill = billRows[0];
      if (!bill) {
        return res.status(404).json({ error: "Bill not found for this pet" });
      }
      const items = await database.all(import_drizzle_orm7.sql`
        SELECT *
        FROM bill_items
        WHERE bill_id = ${billId}
      `);
      const diagnosisRows = await database.all(import_drizzle_orm7.sql`
        SELECT *
        FROM diagnoses
        WHERE clinic_id = ${clinicId}
          AND patient_id = ${petId}
        ORDER BY diagnosed_at DESC, created_at DESC
        LIMIT 1
      `);
      const latestDiagnosis = diagnosisRows[0];
      const latestProcedures = await database.all(import_drizzle_orm7.sql`
        SELECT *
        FROM procedures
        WHERE clinic_id = ${clinicId}
          AND patient_id = ${petId}
          AND (CAST(scheduled_at AS TEXT) LIKE ${`${bill.date || ""}%`} OR status = 'completed')
        ORDER BY created_at DESC
        LIMIT 5
      `);
      const latestPrescriptions = await database.all(import_drizzle_orm7.sql`
        SELECT *
        FROM prescriptions
        WHERE clinic_id = ${clinicId}
          AND patient_id = ${petId}
        ORDER BY created_at DESC
        LIMIT 5
      `);
      const amount = Number(bill.total || 0);
      const claimRows = await database.all(import_drizzle_orm7.sql`
        INSERT INTO insurance_claims (
          id, clinic_id, pet_id, visit_id, insurance_id, bill_id,
          claim_date, claim_amount, claim_status, claim_document_url, created_at
        ) VALUES (
          ${import_node_crypto4.default.randomUUID()}, ${clinicId}, ${petId}, ${toNullable(latestDiagnosis?.id || null)}, ${insurance.id}, ${billId},
          CURRENT_TIMESTAMP, ${amount}, 'Draft', NULL, CURRENT_TIMESTAMP
        )
        RETURNING *
      `);
      const claim = claimRows[0] || null;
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
      const list = await database.select().from(broadcasts).where((0, import_drizzle_orm7.eq)(broadcasts.clinicId, clinicId));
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
        startDate: body.startDate ? new Date(body.startDate).toISOString() : (/* @__PURE__ */ new Date()).toISOString(),
        endDate: body.endDate ? new Date(body.endDate).toISOString() : null,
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
      const list = await database.select().from(reminders).where((0, import_drizzle_orm7.eq)(reminders.clinicId, clinicId));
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
        reminderDate: body.reminderDate ? new Date(body.reminderDate).toISOString() : body.reminderDate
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
        reminderDate: body.reminderDate ? new Date(body.reminderDate).toISOString() : body.reminderDate
      };
      const updated = await database.update(reminders).set(normalized).where((0, import_drizzle_orm7.eq)(reminders.id, id)).returning();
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
      const [reminder] = await database.select().from(reminders).where((0, import_drizzle_orm7.eq)(reminders.id, id));
      if (!reminder) return res.status(404).json({ error: "Reminder not found" });
      await database.insert(archivedReminders).values({ ...reminder, archivedAt: (/* @__PURE__ */ new Date()).toISOString() });
      await database.delete(reminders).where((0, import_drizzle_orm7.eq)(reminders.id, id));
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
      const list = await database.select().from(archivedReminders).where((0, import_drizzle_orm7.eq)(archivedReminders.clinicId, clinicId));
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
      const [archived] = await database.select().from(archivedReminders).where((0, import_drizzle_orm7.eq)(archivedReminders.id, id));
      if (!archived) return res.status(404).json({ error: "Archived reminder not found" });
      const { archivedAt: _archivedAt, ...liveReminder } = archived;
      await database.insert(reminders).values(liveReminder);
      await database.delete(archivedReminders).where((0, import_drizzle_orm7.eq)(archivedReminders.id, id));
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
      const list = await database.select().from(estimates).where((0, import_drizzle_orm7.eq)(estimates.clinicId, clinicId));
      res.json(redactMoneyRows(req.sessionRole, list));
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
      const inserted = await database.insert(estimates).values({ ...req.body, total: toCents(req.body.total, 0) }).returning();
      const estimate = Array.isArray(inserted) ? inserted[0] : inserted[0];
      res.json(redactMoneyRow(req.sessionRole, estimate));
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
      const updated = await database.update(estimates).set({ ...req.body, ...req.body.total !== void 0 ? { total: toCents(req.body.total, 0) } : {} }).where((0, import_drizzle_orm7.eq)(estimates.id, id)).returning();
      const estimate = Array.isArray(updated) ? updated[0] : updated[0];
      res.json(redactMoneyRow(req.sessionRole, estimate));
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    }
  });
  app2.delete("/api/estimates/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const database = req.tenantDb ? req.tenantDb : db;
      await database.delete(estimates).where((0, import_drizzle_orm7.eq)(estimates.id, id));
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
        query = query.where((0, import_drizzle_orm7.eq)(walkinInvoices.clinicId, clinicId));
      }
      const invoices = await query;
      if (invoices.length > 0) {
        const invoiceIds = invoices.map((inv) => inv.id);
        const items = await database.select().from(walkinInvoiceItems).where((0, import_drizzle_orm7.inArray)(walkinInvoiceItems.invoiceId, invoiceIds));
        const invoicesWithItems = invoices.map((inv) => ({
          ...inv,
          items: items.filter((item) => item.invoiceId === inv.id)
        }));
        res.json(redactMoneyRows(req.sessionRole, invoicesWithItems));
      } else {
        res.json(redactMoneyRows(req.sessionRole, invoices));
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
      const invoice = await database.select().from(walkinInvoices).where((0, import_drizzle_orm7.eq)(walkinInvoices.id, id)).limit(1);
      if (Array.isArray(invoice) && invoice.length > 0) {
        const inv = invoice[0];
        const items = await database.select().from(walkinInvoiceItems).where((0, import_drizzle_orm7.eq)(walkinInvoiceItems.invoiceId, id));
        res.json(redactMoneyRow(req.sessionRole, { ...inv, items }));
      } else {
        res.json(redactMoneyRow(req.sessionRole, Array.isArray(invoice) ? invoice[0] : invoice));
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
      const subtotal = toCents(body.subtotal, 0);
      const discountAmount = toCents(body.discountAmount ?? body.discount, 0);
      const discountPercent = toPctHundredths(body.discountPercent, 0);
      const taxPercent = toPctHundredths(body.taxPercent, 0);
      const preTax = Math.max(0, subtotal - discountAmount);
      const computedTax = Math.max(0, Math.round(preTax * taxPercent / 1e4));
      const taxAmount = toCents(body.tax ?? body.taxAmount, computedTax);
      const totalAmount = toCents(body.total, Math.max(0, preTax + taxAmount));
      const paymentStatus = body.paymentStatus || body.status || "issued";
      const paymentMode = body.paymentMode || null;
      const paidAmount = toCents(body.paidAmount, 0);
      const balanceAmount = toCents(body.balanceAmount, Math.max(0, totalAmount - paidAmount));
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
        insuranceCoveragePercent: body.insuranceCoveragePercent !== void 0 && body.insuranceCoveragePercent !== null ? toPctHundredths(body.insuranceCoveragePercent, 0) : null,
        insuranceClaimAmount: body.insuranceClaimAmount !== void 0 && body.insuranceClaimAmount !== null ? toCents(body.insuranceClaimAmount, 0) : null,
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
        const itemRows = body.items.map((item, index2) => {
          const quantity = getInventoryQty(item) || 1;
          const unitPrice = toCents(item?.unitPrice ?? item?.unit_price ?? item?.price ?? item?.rate, 0);
          const baseTotal = quantity * unitPrice;
          const itemDiscountPercent = toPctHundredths(item?.discountPercent, 0);
          const itemDiscountAmount = toCents(item?.discountAmount, 0);
          const percentDiscount = itemDiscountPercent > 0 ? Math.round(baseTotal * itemDiscountPercent / 1e4) : 0;
          const appliedDiscount = itemDiscountAmount > 0 ? itemDiscountAmount : percentDiscount;
          const lineTotal = toCents(item?.lineTotal ?? item?.line_total, Math.max(0, baseTotal - appliedDiscount));
          const inventoryItemId = getInventoryItemId(item) || item?.id || `misc-${invoice.id}-${index2}`;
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
        const resolvedItemRows = await resolveInventoryItemIds(database, body.clinicId || req.clinicId, itemRows);
        await database.insert(walkinInvoiceItems).values(resolvedItemRows);
      }
      res.json(redactMoneyRow(req.sessionRole, invoice));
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
      const subtotal = toCents(body.subtotal, void 0);
      const discountAmount = toCents(body.discountAmount ?? body.discount, void 0);
      const taxPercent = toPctHundredths(body.taxPercent, void 0);
      const preTax = typeof subtotal === "number" && typeof discountAmount === "number" ? Math.max(0, subtotal - discountAmount) : void 0;
      const computedTax = typeof preTax === "number" && typeof taxPercent === "number" ? Math.max(0, Math.round(preTax * taxPercent / 1e4)) : void 0;
      const taxAmount = toCents(body.tax ?? body.taxAmount, computedTax);
      const totalAmount = toCents(body.total, void 0);
      const paymentStatus = body.paymentStatus || body.status;
      const updates = {};
      if ("clientName" in body) updates.clientName = body.clientName;
      if ("staffId" in body) updates.staffId = body.staffId;
      if ("clinicId" in body) updates.clinicId = body.clinicId;
      if ("subtotal" in body) updates.subtotal = subtotal;
      if ("discount" in body || "discountAmount" in body) updates.discount = discountAmount;
      if ("discountPercent" in body) updates.discountPercent = toPctHundredths(body.discountPercent, void 0);
      if ("tax" in body || "taxAmount" in body || "taxPercent" in body) updates.tax = taxAmount;
      if ("taxPercent" in body) updates.taxPercent = toPctHundredths(body.taxPercent, void 0);
      if ("total" in body) updates.total = totalAmount;
      if ("ref" in body) updates.ref = body.ref;
      if ("date" in body) updates.date = body.date;
      if ("time" in body) updates.time = body.time;
      if ("notes" in body) updates.notes = body.notes;
      if ("paymentMode" in body) updates.paymentMode = body.paymentMode;
      if ("isInsuranceClaim" in body) updates.isInsuranceClaim = body.isInsuranceClaim;
      if ("insurancePolicyId" in body) updates.insurancePolicyId = body.insurancePolicyId;
      if ("insuranceProviderName" in body) updates.insuranceProviderName = body.insuranceProviderName;
      if ("insuranceCoveragePercent" in body) updates.insuranceCoveragePercent = toPctHundredths(body.insuranceCoveragePercent, void 0);
      if ("insuranceClaimAmount" in body) updates.insuranceClaimAmount = toCents(body.insuranceClaimAmount, void 0);
      if ("registeredPatientId" in body) updates.registeredPatientId = body.registeredPatientId;
      if ("paidAmount" in body) updates.paidAmount = toCents(body.paidAmount, 0);
      if ("balanceAmount" in body) updates.balanceAmount = toCents(body.balanceAmount, 0);
      if ("paymentStatus" in body || "status" in body) updates.status = paymentStatus;
      const updated = await database.update(walkinInvoices).set(updates).where((0, import_drizzle_orm7.eq)(walkinInvoices.id, id)).returning();
      const invoice = Array.isArray(updated) ? updated[0] : updated[0];
      if (!invoice) {
        return res.status(404).json({ error: "Invoice not found" });
      }
      let itemsForResponse;
      if (Array.isArray(body.items)) {
        await database.delete(walkinInvoiceItems).where((0, import_drizzle_orm7.eq)(walkinInvoiceItems.invoiceId, invoice.id));
        if (body.items.length > 0) {
          const itemRows = body.items.map((item, index2) => {
            const quantity = getInventoryQty(item) || 1;
            const unitPrice = toCents(item?.unitPrice ?? item?.unit_price ?? item?.price ?? item?.rate, 0);
            const baseTotal = quantity * unitPrice;
            const itemDiscountPercent = toPctHundredths(item?.discountPercent, 0);
            const itemDiscountAmount = toCents(item?.discountAmount, 0);
            const percentDiscount = itemDiscountPercent > 0 ? Math.round(baseTotal * itemDiscountPercent / 1e4) : 0;
            const appliedDiscount = itemDiscountAmount > 0 ? itemDiscountAmount : percentDiscount;
            const lineTotal = toCents(item?.lineTotal ?? item?.line_total, Math.max(0, baseTotal - appliedDiscount));
            const inventoryItemId = getInventoryItemId(item) || item?.id || `misc-${invoice.id}-${index2}`;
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
          const resolvedItemRows = await resolveInventoryItemIds(database, body.clinicId || req.clinicId, itemRows);
          await database.insert(walkinInvoiceItems).values(resolvedItemRows);
          itemsForResponse = itemRows;
        } else {
          itemsForResponse = [];
        }
      } else {
        const rows = await database.select().from(walkinInvoiceItems).where((0, import_drizzle_orm7.eq)(walkinInvoiceItems.invoiceId, invoice.id));
        itemsForResponse = rows;
      }
      if (itemsForResponse) {
        invoice.items = itemsForResponse;
      }
      res.json(redactMoneyRow(req.sessionRole, invoice));
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    }
  });
  app2.delete("/api/walkin-invoices/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const database = req.tenantDb ? req.tenantDb : db;
      await database.delete(walkinInvoiceItems).where((0, import_drizzle_orm7.eq)(walkinInvoiceItems.invoiceId, id));
      await database.delete(walkinInvoices).where((0, import_drizzle_orm7.eq)(walkinInvoices.id, id));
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
        query = query.where((0, import_drizzle_orm7.eq)(walkinEstimates.clinicId, clinicId));
      }
      const estimates2 = await query;
      if (estimates2.length > 0) {
        const estimateIds = estimates2.map((est) => est.id);
        const items = await database.select().from(walkinEstimateItems).where((0, import_drizzle_orm7.inArray)(walkinEstimateItems.estimateId, estimateIds));
        const estimatesWithItems = estimates2.map((est) => ({
          ...est,
          items: items.filter((item) => item.estimateId === est.id)
        }));
        res.json(redactMoneyRows(req.sessionRole, estimatesWithItems));
      } else {
        res.json(redactMoneyRows(req.sessionRole, estimates2));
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
      const estimate = await database.select().from(walkinEstimates).where((0, import_drizzle_orm7.eq)(walkinEstimates.id, id)).limit(1);
      if (Array.isArray(estimate) && estimate.length > 0) {
        const est = estimate[0];
        const items = await database.select().from(walkinEstimateItems).where((0, import_drizzle_orm7.eq)(walkinEstimateItems.estimateId, id));
        res.json(redactMoneyRow(req.sessionRole, { ...est, items }));
      } else {
        res.json(redactMoneyRow(req.sessionRole, Array.isArray(estimate) ? estimate[0] : estimate));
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
      const subtotal = toCents(body.subtotal, 0);
      const discountAmount = toCents(body.discountAmount ?? body.discount, 0);
      const discountPercent = toPctHundredths(body.discountPercent, 0);
      const taxPercent = toPctHundredths(body.taxPercent, 0);
      const preTax = Math.max(0, subtotal - discountAmount);
      const computedTax = Math.max(0, Math.round(preTax * taxPercent / 1e4));
      const taxAmount = toCents(body.tax ?? body.taxAmount, computedTax);
      const totalAmount = toCents(body.total, Math.max(0, preTax + taxAmount));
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
        const itemRows = body.items.map((item, index2) => {
          const quantity = getInventoryQty(item) || 1;
          const unitPrice = toCents(item?.unitPrice ?? item?.unit_price ?? item?.price ?? item?.rate, 0);
          const baseTotal = quantity * unitPrice;
          const itemDiscountPercent = toPctHundredths(item?.discountPercent, 0);
          const itemDiscountAmount = toCents(item?.discountAmount, 0);
          const percentDiscount = itemDiscountPercent > 0 ? Math.round(baseTotal * itemDiscountPercent / 1e4) : 0;
          const appliedDiscount = itemDiscountAmount > 0 ? itemDiscountAmount : percentDiscount;
          const lineTotal = toCents(item?.lineTotal ?? item?.line_total, Math.max(0, baseTotal - appliedDiscount));
          const inventoryItemId = getInventoryItemId(item) || item?.id || `misc-${estimate.id}-${index2}`;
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
        const resolvedItemRows = await resolveInventoryItemIds(database, body.clinicId || req.clinicId, itemRows);
        await database.insert(walkinEstimateItems).values(resolvedItemRows);
      }
      res.json(redactMoneyRow(req.sessionRole, estimate));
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
      const subtotal = toCents(body.subtotal, void 0);
      const discountAmount = toCents(body.discountAmount ?? body.discount, void 0);
      const taxPercent = toPctHundredths(body.taxPercent, void 0);
      const preTax = typeof subtotal === "number" && typeof discountAmount === "number" ? Math.max(0, subtotal - discountAmount) : void 0;
      const computedTax = typeof preTax === "number" && typeof taxPercent === "number" ? Math.max(0, Math.round(preTax * taxPercent / 1e4)) : void 0;
      const taxAmount = toCents(body.tax ?? body.taxAmount, computedTax);
      const totalAmount = toCents(body.total, void 0);
      const updates = {};
      if ("clientName" in body) updates.clientName = body.clientName;
      if ("staffId" in body) updates.staffId = body.staffId;
      if ("clinicId" in body) updates.clinicId = body.clinicId;
      if ("subtotal" in body) updates.subtotal = subtotal;
      if ("discount" in body || "discountAmount" in body) updates.discount = discountAmount;
      if ("discountPercent" in body) updates.discountPercent = toPctHundredths(body.discountPercent, void 0);
      if ("tax" in body || "taxAmount" in body || "taxPercent" in body) updates.tax = taxAmount;
      if ("taxPercent" in body) updates.taxPercent = toPctHundredths(body.taxPercent, void 0);
      if ("total" in body) updates.total = totalAmount;
      if ("ref" in body) updates.ref = body.ref;
      if ("date" in body) updates.date = body.date;
      if ("time" in body) updates.time = body.time;
      if ("notes" in body) updates.notes = body.notes;
      if ("registeredPatientId" in body) updates.registeredPatientId = body.registeredPatientId;
      if ("status" in body) updates.status = body.status || "draft";
      const updated = await database.update(walkinEstimates).set(updates).where((0, import_drizzle_orm7.eq)(walkinEstimates.id, id)).returning();
      const estimate = Array.isArray(updated) ? updated[0] : updated[0];
      if (!estimate) {
        return res.status(404).json({ error: "Estimate not found" });
      }
      let itemsForResponse;
      if (Array.isArray(body.items)) {
        await database.delete(walkinEstimateItems).where((0, import_drizzle_orm7.eq)(walkinEstimateItems.estimateId, estimate.id));
        if (body.items.length > 0) {
          const itemRows = body.items.map((item, index2) => {
            const quantity = getInventoryQty(item) || 1;
            const unitPrice = toCents(item?.unitPrice ?? item?.unit_price ?? item?.price ?? item?.rate, 0);
            const baseTotal = quantity * unitPrice;
            const itemDiscountPercent = toPctHundredths(item?.discountPercent, 0);
            const itemDiscountAmount = toCents(item?.discountAmount, 0);
            const percentDiscount = itemDiscountPercent > 0 ? Math.round(baseTotal * itemDiscountPercent / 1e4) : 0;
            const appliedDiscount = itemDiscountAmount > 0 ? itemDiscountAmount : percentDiscount;
            const lineTotal = toCents(item?.lineTotal ?? item?.line_total, Math.max(0, baseTotal - appliedDiscount));
            const inventoryItemId = getInventoryItemId(item) || item?.id || `misc-${estimate.id}-${index2}`;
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
          const resolvedItemRows = await resolveInventoryItemIds(database, body.clinicId || req.clinicId, itemRows);
          await database.insert(walkinEstimateItems).values(resolvedItemRows);
          itemsForResponse = itemRows;
        } else {
          itemsForResponse = [];
        }
      } else {
        const rows = await database.select().from(walkinEstimateItems).where((0, import_drizzle_orm7.eq)(walkinEstimateItems.estimateId, estimate.id));
        itemsForResponse = rows;
      }
      if (itemsForResponse) {
        estimate.items = itemsForResponse;
      }
      res.json(redactMoneyRow(req.sessionRole, estimate));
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
      await database.delete(walkinEstimateItems).where((0, import_drizzle_orm7.eq)(walkinEstimateItems.estimateId, id));
      await database.delete(walkinEstimates).where((0, import_drizzle_orm7.eq)(walkinEstimates.id, id));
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
var fs5 = __toESM(require("fs"));
var path5 = __toESM(require("path"));
import_dotenv.default.config();
var app = (0, import_express5.default)();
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
      await db2.execute(import_drizzle_orm8.sql`SELECT 1`);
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
    import_express5.default.json({
      limit: "10mb",
      verify: (req, _res, buf) => {
        req.rawBody = buf;
      }
    })
  );
  app2.use(import_express5.default.urlencoded({ extended: false, limit: "10mb" }));
}
function setupRequestLogging(app2) {
  app2.use((req, res, next) => {
    if (!req.path.startsWith("/api")) {
      return next();
    }
    const start = Date.now();
    const path6 = req.path;
    let capturedJsonResponse = void 0;
    const originalResJson = res.json;
    res.json = function(bodyJson, ...args) {
      capturedJsonResponse = bodyJson;
      return originalResJson.apply(res, [bodyJson, ...args]);
    };
    res.on("finish", () => {
      if (!path6.startsWith("/api")) return;
      const duration = Date.now() - start;
      let logLine = `${req.method} ${path6} ${res.statusCode} in ${duration}ms`;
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
    path5.join(__dirname, "../server/public"),
    path5.join(__dirname, "../public"),
    path5.join(process.cwd(), "server/public"),
    path5.join(process.cwd(), "public")
  ];
  const publicPath = candidatePublicPaths.find((p) => fs5.existsSync(p));
  const faviconCandidates = [
    publicPath ? path5.join(publicPath, "favicon.ico") : null,
    path5.join(__dirname, "../assets/images/favicon.png"),
    path5.join(process.cwd(), "assets/images/favicon.png")
  ].filter(Boolean);
  app2.get("/favicon.ico", (req, res) => {
    const faviconPath = faviconCandidates.find((p) => fs5.existsSync(p));
    if (faviconPath) {
      const isPng = faviconPath.endsWith(".png");
      return res.sendFile(faviconPath, { headers: { "Content-Type": isPng ? "image/png" : "image/x-icon" } });
    }
    return res.status(404).end();
  });
  if (publicPath) {
    app2.use(import_express5.default.static(publicPath));
  }
  app2.get(/.*/, (req, res) => {
    if (!req.path.startsWith("/api") && publicPath) {
      const indexPath = path5.join(publicPath, "index.html");
      if (fs5.existsSync(indexPath)) {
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
      host: process.platform === "win32" ? "127.0.0.1" : "0.0.0.0"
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
