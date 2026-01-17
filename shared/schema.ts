import { sql } from "drizzle-orm";
import { pgTable, text, varchar, boolean, timestamp, integer, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const doctors = pgTable("doctors", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  name: text("name").notNull(),
  email: text("email"),
  phone: text("phone"),
  specialization: text("specialization"),
  avatarUrl: text("avatar_url"),
  clinicId: varchar("clinic_id"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  lastLoginAt: timestamp("last_login_at"),
});

export const appConfig = pgTable("app_config", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  clinicId: varchar("clinic_id").notNull().unique(),
  appName: text("app_name").notNull().default("PetClinic AI"),
  appIconUrl: text("app_icon_url"),
  primaryColor: text("primary_color").default("#4F46E5"),
  apiBaseUrl: text("api_base_url"),
  webhookUrl: text("webhook_url"),
  webhookSecret: text("webhook_secret"),
  features: jsonb("features").default({}),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const homeAnnouncements = pgTable("home_announcements", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  clinicId: varchar("clinic_id").notNull(),
  title: text("title").notNull(),
  message: text("message").notNull(),
  type: text("type").notNull().default("info"),
  imageUrl: text("image_url"),
  linkUrl: text("link_url"),
  isActive: boolean("is_active").default(true),
  priority: integer("priority").default(0),
  startDate: timestamp("start_date"),
  endDate: timestamp("end_date"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const pets = pgTable("pets", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  clinicId: varchar("clinic_id"),
  name: text("name").notNull(),
  species: text("species").notNull(),
  breed: text("breed"),
  age: text("age"),
  gender: text("gender"),
  weight: text("weight"),
  owner: text("owner").notNull(),
  ownerPhone: text("owner_phone"),
  ownerEmail: text("owner_email"),
  photoUrl: text("photo_url"),
  status: text("status").default("active"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const appointments = pgTable("appointments", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  clinicId: varchar("clinic_id"),
  petId: varchar("pet_id").notNull(),
  doctorId: varchar("doctor_id"),
  date: text("date").notNull(),
  time: text("time").notNull(),
  type: text("type").notNull(),
  status: text("status").default("scheduled"),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const checkups = pgTable("checkups", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  petId: varchar("pet_id").notNull(),
  date: text("date").notNull(),
  symptoms: text("symptoms").notNull(),
  diagnosis: text("diagnosis").notNull(),
  notes: text("notes"),
  doctorId: varchar("doctor_id"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const prescriptions = pgTable("prescriptions", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  petId: varchar("pet_id").notNull(),
  checkupId: varchar("checkup_id"),
  medicine: text("medicine").notNull(),
  dosage: text("dosage").notNull(),
  duration: text("duration").notNull(),
  instructions: text("instructions"),
  attachments: jsonb("attachments").default([]),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertDoctorSchema = createInsertSchema(doctors).pick({
  username: true,
  password: true,
  name: true,
  email: true,
  phone: true,
  specialization: true,
});

export const loginSchema = z.object({
  username: z.string().min(1),
  password: z.string().min(1),
});

export const insertAppConfigSchema = createInsertSchema(appConfig).omit({
  id: true,
  updatedAt: true,
});

export const insertAnnouncementSchema = createInsertSchema(homeAnnouncements).omit({
  id: true,
  createdAt: true,
});

export const insertPetSchema = createInsertSchema(pets).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertAppointmentSchema = createInsertSchema(appointments).omit({
  id: true,
  createdAt: true,
});

export const insertCheckupSchema = createInsertSchema(checkups).omit({
  id: true,
  createdAt: true,
});

export const insertPrescriptionSchema = createInsertSchema(prescriptions).omit({
  id: true,
  createdAt: true,
});

export type Doctor = typeof doctors.$inferSelect;
export type InsertDoctor = z.infer<typeof insertDoctorSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type AppConfig = typeof appConfig.$inferSelect;
export type HomeAnnouncement = typeof homeAnnouncements.$inferSelect;
export type Pet = typeof pets.$inferSelect;
export type Appointment = typeof appointments.$inferSelect;
export type Checkup = typeof checkups.$inferSelect;
export type Prescription = typeof prescriptions.$inferSelect;
