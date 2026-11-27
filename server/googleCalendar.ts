import { google } from "googleapis";
import { and, eq } from "drizzle-orm";
import {
  appointments,
  bills,
  dewormings,
  googleCalendarEvents,
  googleCalendarTokens,
  inventoryItems,
  patients,
  reminders,
  staff,
  vaccinations,
} from "../shared/schema";

const CALENDAR_SCOPE = "https://www.googleapis.com/auth/calendar";

type CalendarEventPayload = {
  summary: string;
  description?: string;
  start: { date?: string; dateTime?: string; timeZone?: string };
  end: { date?: string; dateTime?: string; timeZone?: string };
  attendees?: Array<{ email: string; optional?: boolean }>;
};

const CALENDAR_TIMEZONE = process.env.GOOGLE_CALENDAR_TIMEZONE || "Asia/Karachi";
const CALENDAR_DEBUG = process.env.GOOGLE_CALENDAR_DEBUG === "true";

const toCalendarLocalDateTime = (date: Date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  const seconds = String(date.getSeconds()).padStart(2, "0");

  return `${year}-${month}-${day}T${hours}:${minutes}:${seconds}`;
};

const encodeState = (state: Record<string, string>) =>
  Buffer.from(JSON.stringify(state)).toString("base64url");

const decodeState = (state?: string | string[]) => {
  if (!state || Array.isArray(state)) return null;
  try {
    const json = Buffer.from(state, "base64url").toString("utf-8");
    return JSON.parse(json) as Record<string, string>;
  } catch {
    return null;
  }
};

const getOauthClient = () => {
  const clientId = process.env.GOOGLE_CALENDAR_CLIENT_ID || "";
  const clientSecret = process.env.GOOGLE_CALENDAR_CLIENT_SECRET || "";
  const redirectUri = process.env.GOOGLE_CALENDAR_REDIRECT_URI || "";
  return new google.auth.OAuth2(clientId, clientSecret, redirectUri);
};

const buildEventDate = (date: Date, durationMinutes = 30) => {
  const start = new Date(date);
  const end = new Date(date);
  end.setMinutes(end.getMinutes() + durationMinutes);
  return {
    start: { dateTime: toCalendarLocalDateTime(start), timeZone: CALENDAR_TIMEZONE },
    end: { dateTime: toCalendarLocalDateTime(end), timeZone: CALENDAR_TIMEZONE },
  };
};

const buildAllDayEventDate = (date: Date) => {
  const startDate = new Date(date);
  const endDate = new Date(date);
  endDate.setDate(endDate.getDate() + 1);
  return {
    start: { date: startDate.toISOString().split("T")[0] },
    end: { date: endDate.toISOString().split("T")[0] },
  };
};

const parseDate = (value?: string | Date | null) => {
  if (!value) return null;
  if (value instanceof Date) return value;
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
};

const extractReminderTitle = (message?: string | null) => {
  if (!message) return "Reminder";
  try {
    const parsed = JSON.parse(message);
    return parsed?.title || parsed?.message || "Reminder";
  } catch {
    return message;
  }
};

export const buildGoogleAuthUrl = (clinicId: string) => {
  const oauthClient = getOauthClient();
  const state = encodeState({ clinicId });
  return oauthClient.generateAuthUrl({
    access_type: "offline",
    prompt: "consent",
    scope: [CALENDAR_SCOPE],
    state,
  });
};

export const handleGoogleCallback = async (database: any, code: string, state: string | string[]) => {
  const parsedState = decodeState(state);
  const clinicId = parsedState?.clinicId;
  if (!clinicId) return { success: false, message: "Missing clinicId" };

  const oauthClient = getOauthClient();
  const { tokens } = await oauthClient.getToken(code);

  const existing = await database
    .select()
    .from(googleCalendarTokens)
    .where(eq(googleCalendarTokens.clinicId, clinicId));

  const existingToken = Array.isArray(existing) ? existing[0] : undefined;
  const refreshToken = tokens.refresh_token || existingToken?.refreshToken || null;

  if (existingToken) {
    await database
      .update(googleCalendarTokens)
      .set({
        accessToken: tokens.access_token || existingToken.accessToken,
        refreshToken,
        scope: tokens.scope || existingToken.scope,
        tokenType: tokens.token_type || existingToken.tokenType,
        expiryDate: tokens.expiry_date ? new Date(tokens.expiry_date).toISOString() : existingToken.expiryDate,
        calendarId: existingToken.calendarId || "primary",
        updatedAt: new Date().toISOString(),
      })
      .where(eq(googleCalendarTokens.clinicId, clinicId));
  } else {
    await database.insert(googleCalendarTokens).values({
      clinicId,
      accessToken: tokens.access_token || null,
      refreshToken,
      scope: tokens.scope || null,
      tokenType: tokens.token_type || null,
      expiryDate: tokens.expiry_date ? new Date(tokens.expiry_date).toISOString() : null,
      calendarId: "primary",
    });
  }

  return { success: true, clinicId };
};

const getCalendarClient = async (database: any, clinicId: string) => {
  const tokens = await database
    .select()
    .from(googleCalendarTokens)
    .where(eq(googleCalendarTokens.clinicId, clinicId));
  const token = Array.isArray(tokens) ? tokens[0] : undefined;
  if (!token?.refreshToken && !token?.accessToken) return null;

  const oauthClient = getOauthClient();
  oauthClient.setCredentials({
    access_token: token.accessToken || undefined,
    refresh_token: token.refreshToken || undefined,
    scope: token.scope || undefined,
    token_type: token.tokenType || undefined,
    expiry_date: token.expiryDate ? new Date(token.expiryDate).getTime() : undefined,
  });

  oauthClient.on("tokens", async (newTokens: any) => {
    await database
      .update(googleCalendarTokens)
      .set({
        accessToken: newTokens.access_token || token.accessToken,
        refreshToken: newTokens.refresh_token || token.refreshToken,
        scope: newTokens.scope || token.scope,
        tokenType: newTokens.token_type || token.tokenType,
        expiryDate: newTokens.expiry_date ? new Date(newTokens.expiry_date).toISOString() : token.expiryDate,
        updatedAt: new Date().toISOString(),
      })
      .where(eq(googleCalendarTokens.clinicId, clinicId));
  });

  return {
    calendar: google.calendar({ version: "v3", auth: oauthClient }),
    calendarId: token.calendarId || "primary",
  };
};

const upsertCalendarEvent = async (
  database: any,
  clinicId: string,
  sourceType: string,
  sourceId: string,
  payload: CalendarEventPayload
) => {
  const client = await getCalendarClient(database, clinicId);
  if (!client) return;

  const { calendar, calendarId } = client;
  const existing = await database
    .select()
    .from(googleCalendarEvents)
    .where(
      and(
        eq(googleCalendarEvents.clinicId, clinicId),
        eq(googleCalendarEvents.sourceType, sourceType),
        eq(googleCalendarEvents.sourceId, sourceId)
      )
    );
  const record = Array.isArray(existing) ? existing[0] : undefined;

  if (record?.eventId) {
    if (CALENDAR_DEBUG) {
      console.log("[GoogleCalendar] PATCH", {
        clinicId,
        sourceType,
        sourceId,
        eventId: record.eventId,
        start: payload.start,
        end: payload.end,
        attendees: payload.attendees,
      });
    }
    await calendar.events.patch({
      calendarId,
      eventId: record.eventId,
      sendUpdates: "all",
      requestBody: payload,
    });
    await database
      .update(googleCalendarEvents)
      .set({ updatedAt: new Date().toISOString() })
      .where(eq(googleCalendarEvents.id, record.id));
    return;
  }

  if (CALENDAR_DEBUG) {
    console.log("[GoogleCalendar] INSERT", {
      clinicId,
      sourceType,
      sourceId,
      start: payload.start,
      end: payload.end,
      attendees: payload.attendees,
    });
  }
  const created = await calendar.events.insert({
    calendarId,
    sendUpdates: "all",
    requestBody: payload,
  });

  const eventId = created.data.id;
  if (!eventId) return;

  await database.insert(googleCalendarEvents).values({
    clinicId,
    sourceType,
    sourceId,
    eventId,
    calendarId,
  });
};

const deleteCalendarEvent = async (
  database: any,
  clinicId: string,
  sourceType: string,
  sourceId: string
) => {
  const client = await getCalendarClient(database, clinicId);
  if (!client) return;
  const { calendar, calendarId } = client;
  const existing = await database
    .select()
    .from(googleCalendarEvents)
    .where(
      and(
        eq(googleCalendarEvents.clinicId, clinicId),
        eq(googleCalendarEvents.sourceType, sourceType),
        eq(googleCalendarEvents.sourceId, sourceId)
      )
    );
  const record = Array.isArray(existing) ? existing[0] : undefined;
  if (!record?.eventId) return;

  await calendar.events.delete({
    calendarId,
    eventId: record.eventId,
  });

  await database.delete(googleCalendarEvents).where(eq(googleCalendarEvents.id, record.id));
};

export const syncAppointmentToCalendar = async (database: any, clinicId: string, appointment: any) => {
  const dateValue = parseDate(appointment?.scheduledAt || appointment?.scheduled_at);
  if (!dateValue) return;
  
  // Fetch patient to get owner email for notification
  const attendees: Array<{ email: string; optional?: boolean }> = [];
  const addAttendeeIfValid = (email?: string | null) => {
    if (!email) return;
    const normalized = String(email).trim().toLowerCase();
    if (!normalized) return;
    if (attendees.some((a) => a.email.toLowerCase() === normalized)) return;
    attendees.push({ email: normalized, optional: false });
  };

  const appointmentPatientId = appointment?.patientId || appointment?.patient_id;
  if (appointmentPatientId) {
    const patientRecords = await database
      .select()
      .from(patients)
      .where(and(eq(patients.id, appointmentPatientId), eq(patients.clinicId, clinicId)));
    const patient = patientRecords?.[0];
    const ownerEmail = patient?.ownerEmail || patient?.owner_email || patient?.email;
    addAttendeeIfValid(ownerEmail);
    if (CALENDAR_DEBUG) {
      console.log("[GoogleCalendar] Appointment attendee lookup", {
        clinicId,
        appointmentId: appointment?.id,
        appointmentPatientId,
        foundPatient: !!patient,
        ownerEmail,
      });
    }
  }

  const assignedStaffValue = appointment?.assignedStaff || appointment?.assigned_staff;
  if (assignedStaffValue) {
    let matchedStaff: any = null;
    const byId = await database
      .select()
      .from(staff)
      .where(and(eq(staff.id, String(assignedStaffValue)), eq(staff.clinicId, clinicId)));
    matchedStaff = byId?.[0];

    if (!matchedStaff) {
      const byName = await database
        .select()
        .from(staff)
        .where(and(eq(staff.name, String(assignedStaffValue)), eq(staff.clinicId, clinicId)));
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
        staffEmail,
      });
    }
  }
  
  const payload: CalendarEventPayload = {
    summary: `Appointment • ${appointment?.type || "General"}`,
    description: appointment?.notes || "",
    ...buildEventDate(dateValue, 30),
    ...(attendees.length > 0 && { attendees }),
  };
  if (CALENDAR_DEBUG) {
    console.log("[GoogleCalendar] Appointment payload", {
      clinicId,
      appointmentId: appointment?.id,
      scheduledAtRaw: appointment?.scheduledAt || appointment?.scheduled_at,
      parsedDateIso: dateValue.toISOString(),
      payloadStart: payload.start,
      payloadEnd: payload.end,
      attendees: payload.attendees,
    });
  }
  await upsertCalendarEvent(database, clinicId, "appointment", appointment.id, payload);
};

export const deleteAppointmentFromCalendar = async (database: any, clinicId: string, id: string) => {
  await deleteCalendarEvent(database, clinicId, "appointment", id);
};

export const syncVaccinationToCalendar = async (database: any, clinicId: string, vaccination: any) => {
  const dateValue = parseDate(vaccination?.nextDueDate || vaccination?.adminDate || vaccination?.admin_date);
  if (!dateValue) return;
  
  // Fetch patient to get owner email for notification
  const attendees: Array<{ email: string; optional?: boolean }> = [];
  const vaccinationPatientId = vaccination?.patientId || vaccination?.patient_id;
  if (vaccinationPatientId) {
    const patientRecords = await database
      .select()
      .from(patients)
      .where(and(eq(patients.id, vaccinationPatientId), eq(patients.clinicId, clinicId)));
    const patient = patientRecords?.[0];
    const ownerEmail = patient?.ownerEmail || patient?.owner_email;
    if (ownerEmail) {
      attendees.push({ email: ownerEmail, optional: false });
    }
  }
  
  const payload: CalendarEventPayload = {
    summary: `Vaccination • ${vaccination?.vaccineName || "Vaccine"}`,
    description: vaccination?.notes || "",
    ...buildAllDayEventDate(dateValue),
    ...(attendees.length > 0 && { attendees }),
  };
  await upsertCalendarEvent(database, clinicId, "vaccination", vaccination.id, payload);
};

export const deleteVaccinationFromCalendar = async (database: any, clinicId: string, id: string) => {
  await deleteCalendarEvent(database, clinicId, "vaccination", id);
};

export const syncDewormingToCalendar = async (database: any, clinicId: string, deworming: any) => {
  const dateValue = parseDate(deworming?.nextDueDate || deworming?.adminDate || deworming?.admin_date);
  if (!dateValue) return;
  
  // Fetch patient to get owner email for notification
  const attendees: Array<{ email: string; optional?: boolean }> = [];
  const dewormingPatientId = deworming?.patientId || deworming?.patient_id;
  if (dewormingPatientId) {
    const patientRecords = await database
      .select()
      .from(patients)
      .where(and(eq(patients.id, dewormingPatientId), eq(patients.clinicId, clinicId)));
    const patient = patientRecords?.[0];
    const ownerEmail = patient?.ownerEmail || patient?.owner_email;
    if (ownerEmail) {
      attendees.push({ email: ownerEmail, optional: false });
    }
  }
  
  const payload: CalendarEventPayload = {
    summary: `Deworming • ${deworming?.dewormingName || "Deworming"}`,
    description: deworming?.notes || "",
    ...buildAllDayEventDate(dateValue),
    ...(attendees.length > 0 && { attendees }),
  };
  await upsertCalendarEvent(database, clinicId, "deworming", deworming.id, payload);
};

export const deleteDewormingFromCalendar = async (database: any, clinicId: string, id: string) => {
  await deleteCalendarEvent(database, clinicId, "deworming", id);
};

export const syncReminderToCalendar = async (database: any, clinicId: string, reminder: any) => {
  const dateValue = parseDate(reminder?.reminderDate || reminder?.reminder_date);
  if (!dateValue) return;
  const payload: CalendarEventPayload = {
    summary: extractReminderTitle(reminder?.message),
    description: reminder?.message || "",
    ...buildAllDayEventDate(dateValue),
  };
  await upsertCalendarEvent(database, clinicId, "reminder", reminder.id, payload);
};

export const deleteReminderFromCalendar = async (database: any, clinicId: string, id: string) => {
  await deleteCalendarEvent(database, clinicId, "reminder", id);
};

export const syncBillToCalendar = async (database: any, clinicId: string, bill: any) => {
  const status = String(bill?.status || bill?.paymentStatus || "").toLowerCase();
  const balance = Number(bill?.balanceAmount ?? (Number(bill?.total || 0) - Number(bill?.paidAmount || 0)));
  if (status === "paid" || balance <= 0) {
    await deleteCalendarEvent(database, clinicId, "bill", bill.id);
    return;
  }
  const dateValue = parseDate(bill?.date || bill?.createdAt);
  if (!dateValue) return;
  const payload: CalendarEventPayload = {
    summary: `Invoice due • ${bill?.ref || bill?.id || "Bill"}`,
    description: bill?.notes || "",
    ...buildAllDayEventDate(dateValue),
  };
  await upsertCalendarEvent(database, clinicId, "bill", bill.id, payload);
};

export const deleteBillFromCalendar = async (database: any, clinicId: string, id: string) => {
  await deleteCalendarEvent(database, clinicId, "bill", id);
};

export const syncInventoryToCalendar = async (database: any, clinicId: string, item: any) => {
  const minStock = Number(item?.minStock ?? item?.min_stock ?? 0);
  const stockQty = Number(item?.stockQty ?? item?.stock_qty ?? item?.stock ?? 0);
  if (!minStock) return;
  if (stockQty > minStock) {
    await deleteCalendarEvent(database, clinicId, "inventory", item.id);
    return;
  }
  const payload: CalendarEventPayload = {
    summary: `Low stock • ${item?.name || "Item"} (${stockQty})`,
    description: "Inventory below minimum stock.",
    ...buildAllDayEventDate(new Date()),
  };
  await upsertCalendarEvent(database, clinicId, "inventory", item.id, payload);
};

export const deleteInventoryFromCalendar = async (database: any, clinicId: string, id: string) => {
  await deleteCalendarEvent(database, clinicId, "inventory", id);
};

export const syncClinicCalendar = async (database: any, clinicId: string) => {
  const [apt, vax, dew, rem, bill, inv] = await Promise.all([
    database.select().from(appointments).where(eq(appointments.clinicId, clinicId)),
    database.select().from(vaccinations).where(eq(vaccinations.clinicId, clinicId)),
    database.select().from(dewormings).where(eq(dewormings.clinicId, clinicId)),
    database.select().from(reminders).where(eq(reminders.clinicId, clinicId)),
    database.select().from(bills).where(eq(bills.clinicId, clinicId)),
    database.select().from(inventoryItems).where(eq(inventoryItems.clinicId, clinicId)),
  ]);

  for (const item of apt) await syncAppointmentToCalendar(database, clinicId, item);
  for (const item of vax) await syncVaccinationToCalendar(database, clinicId, item);
  for (const item of dew) await syncDewormingToCalendar(database, clinicId, item);
  for (const item of rem) await syncReminderToCalendar(database, clinicId, item);
  for (const item of bill) await syncBillToCalendar(database, clinicId, item);
  for (const item of inv) await syncInventoryToCalendar(database, clinicId, item);
};
