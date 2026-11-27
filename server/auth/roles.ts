/**
 * Roles + least-privilege enforcement (PetOps Desktop, Phase B §5).
 *
 * Roles are per-clinic login users: 'admin' | 'doctor' | 'cashier'.
 * The demo session is a passwordless pseudo-role (isDemo flag, role NULL)
 * — it is NOT a users.role value.
 *
 * Server-side enforcement is the gate; client hiding is cosmetic only.
 * Role checks are a second layer after requireLocalAuth, never a
 * replacement: the session still decides the clinic.
 */
import { Request, Response, NextFunction } from "express";

export type UserRole = "admin" | "doctor" | "cashier";

/** Roles allowed to call a route. Demo sessions never match a role list
 *  (their role is NULL) — they are handled by the demo bar list below. */
type RoleRule = {
  method: string; // e.g. "POST" — "*" matches every method
  pattern: RegExp;
  roles: UserRole[];
};

/**
 * Route-table role map (plan §5.2 capability map). Applied per-route-group,
 * not by editing ~108 handlers. Reads (GET) are open to every logged-in
 * role unless listed (users list is admin-only); the listed writes are
 * restricted. Anything not listed here is allowed for any authenticated
 * session (including demo, within its own clinic).
 */
const ROLE_RULES: RoleRule[] = [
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
  { method: "DELETE", pattern: /^\/api\/estimates\/[^/]+$/, roles: ["admin", "cashier"] },
];

/**
 * Demo bars (plan §5.2 + §6.7): the demo session keeps full in-clinic
 * access to demo rows (it is a sandbox), but it can never manage users,
 * write settings, or touch demo management / export / import. These are
 * checked before the role rules — demo has no role, so it matches no
 * role list, and without this carve-out the rules below would lock it
 * out of its own sandbox writes (patients, bills, clinical, ...).
 * Each entry: method ("*" = any) + path pattern.
 */
const DEMO_BARRED: Array<{ method: string; pattern: RegExp }> = [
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
  { method: "*", pattern: /^\/api\/restore(\/|$)/ },
];

/**
 * Route role gate. Call after requireLocalAuth / session binding, before
 * the handler. Returns true when the request may proceed; sends 403 and
 * returns false otherwise.
 */
export function enforceRouteRole(req: Request, res: Response): boolean {
  const path = req.path;
  const method = req.method.toUpperCase();
  const isDemo = (req as any).sessionIsDemo === true;
  if (isDemo) {
    const barred = DEMO_BARRED.some(
      (rule) => (rule.method === "*" || rule.method === method) && rule.pattern.test(path),
    );
    if (barred) {
      res.status(403).json({ error: "Demo sessions cannot perform this action" });
      return false;
    }
    return true; // demo sandbox: full in-clinic access otherwise
  }
  const role = (req as any).sessionRole as UserRole | null | undefined;
  for (const rule of ROLE_RULES) {
    if ((rule.method === "*" || rule.method === method) && rule.pattern.test(path)) {
      if (!role || !rule.roles.includes(role)) {
        res.status(403).json({ error: "Your role does not allow this action" });
        return false;
      }
      return true;
    }
  }
  return true;
}

/** Express middleware: require one of the given roles (after
 *  requireLocalAuth). Demo sessions (role NULL) always 403. */
export function requireRole(...roles: UserRole[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    const role = (req as any).sessionRole as UserRole | null | undefined;
    if (!role || !roles.includes(role)) {
      return res.status(403).json({ error: "Your role does not allow this action" });
    }
    next();
  };
}

// ---------------------------------------------------------------------------
// Least-privilege redaction (plan §5.2 + Umar 2026-11-28: doctors do NOT
// see revenue totals, cashiers do NOT see clinical detail).
//
// There are no server report endpoints — ReportsScreen aggregates the
// list endpoints client-side — so the leak is closed where the data is
// served: money fields are stripped from bill/invoice/estimate rows for
// doctors, clinical-detail fields from clinical rows for cashiers, and
// medical-history JSON from patient rows for cashiers. The client can
// still count rows and show non-money / non-clinical columns.
// ---------------------------------------------------------------------------

const MONEY_FIELDS = [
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
  "adminFee",
];

const CLINICAL_FIELDS: Record<string, string[]> = {
  diagnoses: [
    "diagnosisName",
    "diagnosis",
    "subjective",
    "objective",
    "differentials",
    "attachments",
    "notes",
  ],
  procedures: ["procedureName", "procedureItems", "usedInventoryIds", "notes"],
  prescriptions: ["medicineName", "medications", "notes"],
  vaccinations: ["vaccineName", "vaccineId", "items", "notes", "cost", "adminFee", "total"],
  dewormings: ["productName", "dewormingName", "items", "notes", "cost", "adminFee"],
};

const PATIENT_MEDICAL_FIELDS = [
  "medicalAlerts",
  "allergies",
  "chronicConditions",
  "behavioralWarnings",
];

function stripFields<T extends Record<string, any>>(row: T, fields: string[]): T {
  if (!row || typeof row !== "object") return row;
  const copy: Record<string, any> = { ...row };
  for (const field of fields) delete copy[field];
  return copy as T;
}

/** Strip money fields from bill/invoice/estimate rows (incl. nested
 *  `items` line arrays) when the caller is a doctor. Every other role
 *  gets the rows unchanged. */
export function redactMoneyRows<T extends Record<string, any>>(
  role: string | null | undefined,
  rows: T[],
): T[] {
  if (role !== "doctor") return rows;
  return rows.map((row) => {
    const copy: Record<string, any> = stripFields(row, MONEY_FIELDS);
    if (Array.isArray((row as any).items)) {
      copy.items = (row as any).items.map((item: any) => stripFields(item, MONEY_FIELDS));
    }
    return copy;
  }) as T[];
}

export function redactMoneyRow<T extends Record<string, any>>(
  role: string | null | undefined,
  row: T | null | undefined,
): T | null | undefined {
  if (!row) return row;
  return redactMoneyRows(role, [row])[0];
}

/** Strip clinical-detail fields from a clinical list when the caller is
 *  a cashier. `kind` is one of: diagnoses | procedures | prescriptions |
 *  vaccinations | dewormings. */
export function redactClinicalRows<T extends Record<string, any>>(
  role: string | null | undefined,
  kind: keyof typeof CLINICAL_FIELDS,
  rows: T[],
): T[] {
  if (role !== "cashier") return rows;
  const fields = CLINICAL_FIELDS[kind];
  return rows.map((row) => stripFields(row, fields));
}

/** Strip patient medical-history JSON when the caller is a cashier.
 *  Owner contact details stay (cashiers need them for billing). */
export function redactPatientRows<T extends Record<string, any>>(
  role: string | null | undefined,
  rows: T[],
): T[] {
  if (role !== "cashier") return rows;
  return rows.map((row) => stripFields(row, PATIENT_MEDICAL_FIELDS));
}

export function redactPatientRow<T extends Record<string, any>>(
  role: string | null | undefined,
  row: T | null | undefined,
): T | null | undefined {
  if (!row) return row;
  return redactPatientRows(role, [row])[0];
}
