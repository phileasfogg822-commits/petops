/**
 * Export / import core (PetOps Desktop, Phase B Step 3, plan §6).
 *
 * Three modes (plan §6.2 — do not conflate them):
 *  A. Full backup — SQLite file copy; see server/backup.ts (routes only).
 *  B. Full data export — versioned JSON bundle (formatVersion 1):
 *     manifest fields + `tables` (live) + `archived` (archived_* tables).
 *     Money is DECIMAL TEXT in the bundle ("1250.00"), parsed back to
 *     INTEGER cents with exact integer math (never float math on money).
 *  C. Per-entity CSV — templates + RFC 4180 import, validate-first,
 *     all-or-nothing, per-row failure report. Money is decimal text in
 *     CSVs too; dates are ISO text; JSON fields are one quoted cell.
 *
 * Rules enforced here (plan §6.5 + §6.7):
 *  - Validate first, then import. Any invalid row => NOTHING is written
 *    and every failure is reported (row number, column, reason).
 *  - Imports always target the session clinic: every `clinic_id` in an
 *    incoming file is rewritten to it; a bundle stamped `isDemo: true`
 *    is rejected outright. An id that already exists in ANOTHER clinic
 *    is never overwritten — it is remapped to a fresh id, determin-
 *    istically derived from (source id, target clinic), so re-importing
 *    the same bundle updates the same rows instead of duplicating them.
 *  - Never exported / never imported: local_sessions, users (per-install
 *    credentials), google_calendar_tokens/events (secrets), and the
 *    cut tables super_admin_accounts / activity_logs / daily_reports /
 *    admin_sessions. The clinics row exports WITHOUT its password hash
 *    (passwordHashPresent: true) and import never touches username or
 *    password — only the clinic name.
 *  - All writes run in a single better-sqlite3 transaction with a
 *    PRAGMA foreign_key_check inside it, so a bad file rolls back whole.
 *
 * Everything in this module is synchronous (better-sqlite3 is sync).
 * Audit events are written to activity_logs (the per-clinic audit log
 * shape from plan §5.2) — best-effort, never fails the operation.
 */
import { randomUUID, createHash } from "node:crypto";
import { getTableConfig } from "drizzle-orm/sqlite-core";
import { getTableName, isTable } from "drizzle-orm";
import * as schema from "@shared/schema";
import { getSqlite } from "./db";

export const FORMAT_VERSION = 1;

// ---------------------------------------------------------------------------
// Money — exact integer math (server mirror of client/lib/money.ts toCents)
// ---------------------------------------------------------------------------

/** Parse a decimal amount ("24.33", 24.33, "£24.33") to integer cents,
 *  round half-up on the third fractional digit. Returns null when the
 *  value is not a parseable non-negative decimal amount. */
export function toCentsExact(
  value: string | number | null | undefined,
): number | null {
  if (value === null || value === undefined) return null;
  let text: string;
  if (typeof value === "number") {
    if (!Number.isFinite(value)) return null;
    text = String(value);
  } else {
    text = String(value).trim();
  }
  if (!text) return null;
  text = text.replace(/[£$\s]/g, "");
  if (!text) return null;
  const match = /^([+-]?)(\d*)(?:\.(\d*))?$/.exec(text);
  if (!match) {
    const num = Number(text);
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
  // Money in this app is never negative (bills, prices, costs); a
  // negative amount in an import file is a data error, not a refund.
  return result < 0 ? null : result;
}

/** Integer cents -> decimal text with exactly 2 places: 2433 -> "24.33". */
export function formatCentsText(cents: number | null | undefined): string {
  const c = typeof cents === "number" && Number.isFinite(cents) ? Math.trunc(cents) : 0;
  const sign = c < 0 ? "-" : "";
  const abs = Math.abs(c);
  return `${sign}${Math.trunc(abs / 100)}.${String(abs % 100).padStart(2, "0")}`;
}

/** Deterministic fresh id for a cross-clinic collision: SHA-256 of
 *  (target clinic, source id), formatted as a UUID (v5-style). The same
 *  bundle re-imported into the same clinic maps to the same ids, so the
 *  upsert updates in place instead of duplicating every row. */
export function remappedIdFor(sourceId: string, clinicId: string): string {
  const hex = createHash("sha256").update(`${clinicId}:${sourceId}`).digest("hex").slice(0, 32);
  return (
    `${hex.slice(0, 8)}-${hex.slice(8, 12)}-5${hex.slice(13, 16)}` +
    `-8${hex.slice(17, 20)}-${hex.slice(20, 32)}`
  );
}

// ---------------------------------------------------------------------------
// RFC 4180 CSV — hand-written parser/serializer (no new dependency).
// Quoted fields, embedded commas/newlines, "" escapes, CRLF/LF.
// ---------------------------------------------------------------------------

/** Parse CSV text into rows of cells. Throws on an unterminated quote. */
export function parseCsv(text: string): string[][] {
  const src = text.replace(/^\uFEFF/, "");
  const rows: string[][] = [];
  let row: string[] = [];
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
  // Trailing content without a newline still forms a row.
  if (field !== "" || fieldStarted || row.length > 0) pushRow();
  // Drop a single trailing empty row produced by a final newline.
  while (rows.length > 0) {
    const last = rows[rows.length - 1];
    if (last.length === 1 && last[0] === "") rows.pop();
    else break;
  }
  return rows;
}

function csvEscape(cell: string): string {
  if (/[",\n\r]/.test(cell)) return `"${cell.replace(/"/g, '""')}"`;
  return cell;
}

export function toCsv(rows: string[][]): string {
  return rows.map((r) => r.map(csvEscape).join(",")).join("\r\n") + "\r\n";
}

// ---------------------------------------------------------------------------
// Schema metadata (derived from shared/schema.ts at runtime — one source
// of truth; no hand-copied column lists for types/required-ness).
// ---------------------------------------------------------------------------

export interface ColumnMeta {
  jsKey: string;
  dbName: string;
  dataType: string; // 'string' | 'number' | 'boolean' | 'json'
  notNull: boolean;
  hasDefault: boolean;
}

export interface TableMeta {
  tableName: string;
  table: unknown;
  columns: ColumnMeta[];
  byDb: Map<string, ColumnMeta>;
  byJs: Map<string, ColumnMeta>;
}

function buildTableMeta(): Map<string, TableMeta> {
  const map = new Map<string, TableMeta>();
  for (const v of Object.values(schema)) {
    if (!isTable(v)) continue;
    const cfg = getTableConfig(v as Parameters<typeof getTableConfig>[0]);
    const columns: ColumnMeta[] = [];
    for (const [jsKey, col] of Object.entries(v as unknown as Record<string, unknown>)) {
      const c = col as {
        name?: string;
        dataType?: string;
        notNull?: boolean;
        hasDefault?: boolean;
        getSQLType?: () => string;
      };
      if (!c || typeof c !== "object" || typeof c.getSQLType !== "function") continue;
      if (typeof c.name !== "string") continue;
      columns.push({
        jsKey,
        dbName: c.name,
        dataType: c.dataType ?? "string",
        notNull: !!c.notNull,
        hasDefault: !!c.hasDefault,
      });
    }
    map.set(cfg.name, {
      tableName: cfg.name,
      table: v,
      columns,
      byDb: new Map(columns.map((c) => [c.dbName, c])),
      byJs: new Map(columns.map((c) => [c.jsKey, c])),
    });
  }
  return map;
}

export const TABLE_META = buildTableMeta();

export interface FkMeta {
  columns: string[]; // local db column names
  foreignTable: string;
  foreignColumns: string[];
}

function buildFkMeta(): Map<string, FkMeta[]> {
  const map = new Map<string, FkMeta[]>();
  for (const v of Object.values(schema)) {
    if (!isTable(v)) continue;
    const cfg = getTableConfig(v as Parameters<typeof getTableConfig>[0]);
    const fks: FkMeta[] = (cfg.foreignKeys ?? []).map((fk) => {
      const r = fk.reference() as {
        columns: Array<{ name: string }>;
        foreignColumns: Array<{ name: string }>;
        foreignTable: unknown;
      };
      return {
        columns: r.columns.map((c) => c.name),
        foreignTable: getTableName(r.foreignTable as Parameters<typeof getTableName>[0]),
        foreignColumns: r.foreignColumns.map((c) => c.name),
      };
    });
    map.set(cfg.name, fks);
  }
  return map;
}

export const FK_META = buildFkMeta();

/** Money columns (INTEGER cents in the DB) and percent columns (INTEGER
 *  hundredths of a percent), by table, db column name. Both are
 *  dataType 'number' in Drizzle, so this distinction is hand-maintained
 *  from the schema inventory (plan §1.3: 54 money + 15 percent cols). */
const MONEY_COLUMNS: Record<string, string[]> = {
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
  insurance_claims: ["claim_amount"],
};

const PERCENT_COLUMNS: Record<string, string[]> = {
  bill_items: ["discount_percent"],
  archived_bill_items: ["discount_percent"],
  bills: ["discount_percent", "tax_percent", "insurance_coverage_percent"],
  archived_bills: ["discount_percent", "tax_percent", "insurance_coverage_percent"],
  walkin_invoices: ["discount_percent", "tax_percent", "insurance_coverage_percent"],
  walkin_invoice_items: ["discount_percent"],
  walkin_estimates: ["discount_percent", "tax_percent"],
  walkin_estimate_items: ["discount_percent"],
  pet_insurance: ["co_pay_percentage"],
};

const MONEY_SET = new Map<string, Set<string>>(
  Object.entries(MONEY_COLUMNS).map(([t, cols]) => [t, new Set(cols)]),
);
const PERCENT_SET = new Map<string, Set<string>>(
  Object.entries(PERCENT_COLUMNS).map(([t, cols]) => [t, new Set(cols)]),
);

export function isMoneyColumn(table: string, dbName: string): boolean {
  return MONEY_SET.get(table)?.has(dbName) ?? false;
}
export function isPercentColumn(table: string, dbName: string): boolean {
  return PERCENT_SET.get(table)?.has(dbName) ?? false;
}

// ---------------------------------------------------------------------------
// Table sets (plan §6.3/§6.4). Import order = parents before children.
// ---------------------------------------------------------------------------

export const EXPORT_TABLES = [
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
  "insurance_claims",
] as const;

export const ARCHIVED_TABLES = [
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
  "archived_estimates",
] as const;

/** Never exported, never imported: sessions, per-install credentials,
 *  secrets, and the cut multi-tenant tables (plan §1.1). A bundle that
 *  contains any of these keys is rejected. */
export const NEVER_TABLES = [
  "local_sessions",
  "users",
  "google_calendar_tokens",
  "google_calendar_events",
  "super_admin_accounts",
  "activity_logs",
  "daily_reports",
  "admin_sessions",
] as const;

/** Child tables have no clinic_id — their clinic is their parent's. */
const CHILD_PARENT: Record<string, { parentTable: string; parentKeyDb: string; parentKeyJs: string }> = {
  bill_items: { parentTable: "bills", parentKeyDb: "bill_id", parentKeyJs: "billId" },
  archived_bill_items: { parentTable: "archived_bills", parentKeyDb: "bill_id", parentKeyJs: "billId" },
  prescription_items: { parentTable: "prescriptions", parentKeyDb: "prescription_id", parentKeyJs: "prescriptionId" },
  archived_prescription_items: { parentTable: "archived_prescriptions", parentKeyDb: "prescription_id", parentKeyJs: "prescriptionId" },
  walkin_invoice_items: { parentTable: "walkin_invoices", parentKeyDb: "invoice_id", parentKeyJs: "invoiceId" },
  walkin_estimate_items: { parentTable: "walkin_estimates", parentKeyDb: "estimate_id", parentKeyJs: "estimateId" },
};

// ---------------------------------------------------------------------------
// Failures / audit
// ---------------------------------------------------------------------------

export interface RowFailure {
  row?: number;
  table?: string;
  column?: string;
  reason: string;
}

export interface RowSkipped {
  row?: number;
  table?: string;
  reason: string;
}

export class ImportValidationError extends Error {
  failures: RowFailure[];
  constructor(failures: RowFailure[]) {
    super(`Import validation failed: ${failures.length} row(s) rejected`);
    this.name = "ImportValidationError";
    this.failures = failures;
  }
}

/** Best-effort audit row (activity_logs, plan §5.2 shape). Never throws. */
export function writeAudit(
  clinicId: string,
  actionType: string,
  userId: string | null | undefined,
  entityType: string | null | undefined,
  entityId: string | null | undefined,
  description: string,
): void {
  try {
    const now = new Date().toISOString();
    getSqlite()
      .prepare(
        `INSERT INTO activity_logs (id, clinic_id, action_type, action_user, entity_type, entity_id, description, timestamp, created_at) ` +
          `VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      )
      .run(randomUUID(), clinicId, actionType, userId ?? null, entityType ?? null, entityId ?? null, description, now, now);
  } catch (err) {
    console.error("[exportImport] audit write failed:", err);
  }
}

// ---------------------------------------------------------------------------
// Shared row normalisation (db-keyed records -> storable values)
// ---------------------------------------------------------------------------

function isMissing(v: unknown): boolean {
  return v === undefined || v === null || (typeof v === "string" && v.trim() === "");
}

/** Required columns for a table: NOT NULL with no default, excluding
 *  id (generated), clinic_id (rewritten to the session clinic) and the
 *  timestamp defaults. */
export function requiredDbColumns(tableName: string): ColumnMeta[] {
  const meta = TABLE_META.get(tableName);
  if (!meta) return [];
  return meta.columns.filter(
    (c) =>
      c.notNull &&
      !c.hasDefault &&
      c.dbName !== "id" &&
      c.dbName !== "clinic_id" &&
      c.dbName !== "created_at" &&
      c.dbName !== "updated_at",
  );
}

function coerceBool(value: unknown): number | null {
  if (value === true || value === 1 || value === "1") return 1;
  if (value === false || value === 0 || value === "0") return 0;
  if (typeof value === "string") {
    const t = value.trim().toLowerCase();
    if (t === "true" || t === "yes" || t === "y") return 1;
    if (t === "false" || t === "no" || t === "n") return 0;
  }
  return null;
}

const DATE_RE = /^\d{4}-\d{2}-\d{2}([ T]\d{2}:\d{2}(:\d{2})?(\.\d+)?(Z|[+-]\d{2}:?\d{2})?)?$/;

/** Validate an ISO date/datetime string; normalise to TEXT-ISO storage
 *  ("YYYY-MM-DD" or "YYYY-MM-DD HH:MM:SS"). Returns null when invalid. */
export function normalizeDate(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const text = value.trim();
  if (!DATE_RE.test(text)) return null;
  const d = new Date(text.replace(" ", "T"));
  if (Number.isNaN(d.getTime())) return null;
  // Reject impossible calendar dates Date() silently rolls over
  // (e.g. 2026-02-30 -> 2026-03-02): the literal date must survive.
  const datePart = text.slice(0, 10);
  const y = Number(datePart.slice(0, 4));
  const m = Number(datePart.slice(5, 7));
  const day = Number(datePart.slice(8, 10));
  const check = new Date(Date.UTC(y, m - 1, day));
  if (check.getUTCFullYear() !== y || check.getUTCMonth() !== m - 1 || check.getUTCDate() !== day) {
    return null;
  }
  if (text.length === 10) return datePart;
  const timeMatch = /[ T](\d{2}):(\d{2})(?::(\d{2}))?/.exec(text);
  if (!timeMatch) return datePart;
  const hh = Number(timeMatch[1]);
  const mm = Number(timeMatch[2]);
  const ss = Number(timeMatch[3] ?? "0");
  if (hh > 23 || mm > 59 || ss > 59) return null;
  return `${datePart} ${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}:${String(ss).padStart(2, "0")}`;
}

/**
 * Normalise one db-keyed record for storage. Returns the storable record
 * (json stringified, booleans 0/1, money/percent as integer cents /
 * hundredths) or null, appending one failure per bad column.
 * `clinicId` is stamped over any incoming clinic_id value.
 */
export function normalizeRowForDb(
  tableName: string,
  record: Record<string, unknown>,
  clinicId: string,
  failures: RowFailure[],
  rowNum?: number,
  tableLabel?: string,
): Record<string, unknown> | null {
  const meta = TABLE_META.get(tableName);
  if (!meta) {
    failures.push({ row: rowNum, table: tableLabel ?? tableName, reason: `Unknown table '${tableName}'` });
    return null;
  }
  const fail = (column: string, reason: string) => {
    failures.push({ row: rowNum, table: tableLabel ?? tableName, column, reason });
  };
  for (const key of Object.keys(record)) {
    if (!meta.byDb.has(key)) {
      fail(key, `Unknown column '${key}' for table '${tableName}'`);
    }
  }
  const out: Record<string, unknown> = {};
  const idRaw = record["id"];
  out["id"] =
    typeof idRaw === "string" && idRaw.trim() !== "" ? idRaw.trim() : randomUUID();
  if (meta.byDb.has("clinic_id")) out["clinic_id"] = clinicId;
  for (const col of meta.columns) {
    const dbName = col.dbName;
    if (dbName === "id" || dbName === "clinic_id") continue;
    const raw = record[dbName];
    if (isMissing(raw)) {
      if (col.notNull && !col.hasDefault) {
        fail(dbName, `Missing required value for '${dbName}'`);
      }
      continue; // omit -> DB default / NULL
    }
    if (isMoneyColumn(tableName, dbName) || isPercentColumn(tableName, dbName)) {
      const cents = toCentsExact(raw as string | number);
      if (cents === null) {
        fail(dbName, `Invalid money value '${String(raw)}' — use a decimal like 1250.00`);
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
        // Store a valid JSON string verbatim; anything else is stored
        // as the JSON string value, so Drizzle's json-mode read
        // (JSON.parse) never breaks on a bare unquoted string.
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
    // text (incl. timestamps — stored as TEXT ISO, validated by callers
    // that declare a date type; plain text columns accept any string)
    if (typeof raw === "string") {
      out[dbName] = raw;
    } else if (typeof raw === "number" || typeof raw === "boolean") {
      out[dbName] = String(raw);
    } else {
      fail(dbName, `Invalid text value for '${dbName}'`);
    }
  }
  // created_at / updated_at pass through when supplied as strings.
  for (const ts of ["created_at", "updated_at"]) {
    if (typeof record[ts] === "string" && (record[ts] as string).trim() !== "") {
      out[ts] = (record[ts] as string).trim();
    }
  }
  return out;
}

// ---------------------------------------------------------------------------
// Raw-SQL write helpers (sync, inside a better-sqlite3 transaction)
// ---------------------------------------------------------------------------

function encodeValue(tableName: string, dbName: string, value: unknown): unknown {
  const meta = TABLE_META.get(tableName)?.byDb.get(dbName);
  if (value === null || value === undefined) return null;
  if (meta?.dataType === "json") {
    return typeof value === "string" ? value : JSON.stringify(value);
  }
  return value;
}

/** INSERT ... ON CONFLICT(id) DO UPDATE (upsert-by-id, plan §6.3 B). */
export function upsertRow(tableName: string, row: Record<string, unknown>): void {
  const sqlite = getSqlite();
  const cols = Object.keys(row);
  if (cols.length === 0) return;
  const placeholders = cols.map(() => "?").join(", ");
  const assignments = cols
    .filter((c) => c !== "id")
    .map((c) => `"${c}" = excluded."${c}"`)
    .join(", ");
  const sql =
    assignments.length > 0
      ? `INSERT INTO "${tableName}" (${cols.map((c) => `"${c}"`).join(", ")}) VALUES (${placeholders}) ` +
        `ON CONFLICT("id") DO UPDATE SET ${assignments}`
      : `INSERT OR IGNORE INTO "${tableName}" (${cols.map((c) => `"${c}"`).join(", ")}) VALUES (${placeholders})`;
  sqlite.prepare(sql).run(...cols.map((c) => encodeValue(tableName, c, row[c])));
}

/** Plain INSERT (CSV add-only path — duplicates are pre-checked). */
export function insertRow(tableName: string, row: Record<string, unknown>): void {
  const sqlite = getSqlite();
  const cols = Object.keys(row);
  const placeholders = cols.map(() => "?").join(", ");
  sqlite
    .prepare(
      `INSERT INTO "${tableName}" (${cols.map((c) => `"${c}"`).join(", ")}) VALUES (${placeholders})`,
    )
    .run(...cols.map((c) => encodeValue(tableName, c, row[c])));
}

/** The clinic that owns a row id, or null when the id does not exist.
 *  Child tables resolve through their parent row. */
export function owningClinicOf(tableName: string, id: string): string | null {
  const sqlite = getSqlite();
  const child = CHILD_PARENT[tableName];
  if (child) {
    const row = sqlite
      .prepare(
        `SELECT p."clinic_id" AS clinic_id FROM "${tableName}" c ` +
          `JOIN "${child.parentTable}" p ON p."id" = c."${child.parentKeyDb}" WHERE c."id" = ?`,
      )
      .get(id) as { clinic_id?: string } | undefined;
    return row?.clinic_id ?? null;
  }
  const meta = TABLE_META.get(tableName);
  if (meta?.byDb.has("clinic_id")) {
    const row = sqlite
      .prepare(`SELECT "clinic_id" FROM "${tableName}" WHERE "id" = ?`)
      .get(id) as { clinic_id?: string } | undefined;
    return row?.clinic_id ?? null;
  }
  return null;
}

export function rowExists(tableName: string, id: string): boolean {
  const row = getSqlite()
    .prepare(`SELECT 1 AS one FROM "${tableName}" WHERE "id" = ?`)
    .get(id) as { one?: number } | undefined;
  return !!row;
}

/** Does a row with this id exist in the given table (any clinic)? */
export function idExistsAnywhere(tableName: string, id: string): boolean {
  return rowExists(tableName, id);
}

// ---------------------------------------------------------------------------
// Mode B — full data export / import (versioned JSON bundle)
// ---------------------------------------------------------------------------

export interface ExportManifest {
  formatVersion: number;
  appVersion: string;
  clinicId: string;
  clinicName: string;
  isDemo: false;
  exportedAt: string;
  exportedByUserId: string | null;
  counts: Record<string, number>;
}

export interface FullBundle {
  formatVersion: number;
  appVersion: string;
  clinicId: string;
  clinicName: string;
  isDemo: boolean;
  exportedAt: string;
  exportedByUserId: string | null;
  tables: Record<string, Record<string, unknown>[]>;
  archived: Record<string, Record<string, unknown>[]>;
  counts: Record<string, number>;
}

function readTableRows(tableName: string, clinicId: string): Record<string, unknown>[] {
  const sqlite = getSqlite();
  const meta = TABLE_META.get(tableName);
  if (!meta) return [];
  let rawRows: Record<string, unknown>[];
  const child = CHILD_PARENT[tableName];
  if (child) {
    rawRows = sqlite
      .prepare(
        `SELECT c.* FROM "${tableName}" c JOIN "${child.parentTable}" p ` +
          `ON p."id" = c."${child.parentKeyDb}" WHERE p."clinic_id" = ?`,
      )
      .all(clinicId) as Record<string, unknown>[];
  } else if (tableName === "clinics") {
    rawRows = sqlite
      .prepare(`SELECT * FROM "clinics" WHERE "id" = ?`)
      .all(clinicId) as Record<string, unknown>[];
  } else {
    rawRows = sqlite
      .prepare(`SELECT * FROM "${tableName}" WHERE "clinic_id" = ?`)
      .all(clinicId) as Record<string, unknown>[];
  }
  return rawRows.map((raw) => {
    const out: Record<string, unknown> = {};
    for (const [dbName, value] of Object.entries(raw)) {
      const col = meta.byDb.get(dbName);
      if (value === null || value === undefined) {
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
        out[dbName] = formatCentsText(value as number);
      } else {
        out[dbName] = value;
      }
    }
    return out;
  });
}

/** Build the versioned JSON bundle for the session clinic only. */
export function buildFullExport(
  clinicId: string,
  userId: string | null,
  appVersion: string,
): FullBundle {
  const sqlite = getSqlite();
  const clinic = sqlite
    .prepare(`SELECT "name", "is_demo" FROM "clinics" WHERE "id" = ?`)
    .get(clinicId) as { name?: string; is_demo?: number } | undefined;
  const tables: Record<string, Record<string, unknown>[]> = {};
  const archived: Record<string, Record<string, unknown>[]> = {};
  const counts: Record<string, number> = {};
  for (const tableName of EXPORT_TABLES) {
    const rows = readTableRows(tableName, clinicId);
    if (tableName === "clinics") {
      // The clinics row exports WITHOUT its password hash (plan §6.3).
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
    appVersion,
    clinicId,
    clinicName: clinic?.name ?? "",
    isDemo: false,
    exportedAt: new Date().toISOString(),
    exportedByUserId: userId,
    tables,
    archived,
    counts,
  };
}

export interface TableImportReport {
  table: string;
  inserted: number;
  updated: number;
  skipped: number;
  /** Rows whose id already existed in another clinic and was remapped. */
  remapped: number;
}

export interface FullImportReport {
  clinicId: string;
  tables: TableImportReport[];
  skipped: RowSkipped[];
  warnings: string[];
}

/**
 * Validate a full bundle and import it into the session clinic.
 * Throws ImportValidationError (nothing written) on any failure.
 * Upsert-by-id within the session clinic; every clinic_id is rewritten
 * to the session clinic; the clinics row updates the name only.
 */
export function importFullBundle(
  bundle: unknown,
  clinicId: string,
  userId: string | null,
): FullImportReport {
  const failures: RowFailure[] = [];
  const skipped: RowSkipped[] = [];
  const warnings: string[] = [];

  if (!bundle || typeof bundle !== "object") {
    throw new ImportValidationError([{ reason: "Import file is not a JSON object" }]);
  }
  const b = bundle as Record<string, unknown>;
  if (b["formatVersion"] !== FORMAT_VERSION) {
    failures.push({ reason: `Unsupported formatVersion '${String(b["formatVersion"])}' — expected ${FORMAT_VERSION}` });
  }
  if (b["isDemo"] === true) {
    failures.push({ reason: "This bundle is stamped isDemo: true (demo data) and can never be imported into a real clinic" });
  }
  if (typeof b["clinicId"] !== "string" || (b["clinicId"] as string).trim() === "") {
    failures.push({ reason: "Bundle has no clinicId in its manifest" });
  }
  const tablesRaw = b["tables"];
  if (!tablesRaw || typeof tablesRaw !== "object" || Array.isArray(tablesRaw)) {
    failures.push({ reason: "Bundle has no 'tables' object" });
  }
  const archivedRaw = b["archived"];
  if (archivedRaw !== undefined && (typeof archivedRaw !== "object" || archivedRaw === null || Array.isArray(archivedRaw))) {
    failures.push({ reason: "Bundle 'archived' section must be an object" });
  }
  const tables = (tablesRaw ?? {}) as Record<string, unknown>;
  const archived = (archivedRaw ?? {}) as Record<string, unknown>;
  for (const key of Object.keys(tables)) {
    if ((NEVER_TABLES as readonly string[]).includes(key)) {
      failures.push({ table: key, reason: `Table '${key}' is never importable (sessions/credentials/secrets)` });
    } else if (!(EXPORT_TABLES as readonly string[]).includes(key)) {
      failures.push({ table: key, reason: `Unknown table '${key}' in bundle` });
    } else if (!Array.isArray(tables[key])) {
      failures.push({ table: key, reason: `Table '${key}' must be an array of rows` });
    }
  }
  for (const key of Object.keys(archived)) {
    if ((NEVER_TABLES as readonly string[]).includes(key)) {
      failures.push({ table: key, reason: `Table '${key}' is never importable (sessions/credentials/secrets)` });
    } else if (!(ARCHIVED_TABLES as readonly string[]).includes(key)) {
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

  // ---- Normalise every row (types, money, required columns) ----
  // Bundle id sets (for FK resolution) are built from the normalised
  // ids, so a row that generates its id still resolves as a target.
  const prepared = new Map<string, Record<string, unknown>[]>();
  const bundleIds = new Map<string, Set<string>>();
  const sourceClinicId = b["clinicId"] as string;
  for (const tableName of [...EXPORT_TABLES, ...ARCHIVED_TABLES]) {
    const rawRows = ((tableName.startsWith("archived_") ? archived : tables)[tableName] ?? []) as Record<string, unknown>[];
    const rows: Record<string, unknown>[] = [];
    const ids = new Set<string>();
    rawRows.forEach((raw, idx) => {
      const rowNum = idx + 1;
      if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
        failures.push({ table: tableName, row: rowNum, reason: "Row is not an object" });
        return;
      }
      // Clinics rows export WITHOUT the password hash (plan §6.3) and
      // import only ever applies the name — so the row is normalised
      // with the hash fields stripped, not through the generic path
      // (which would demand a password value that must never be in a file).
      const record = { ...(raw as Record<string, unknown>) };
      if (tableName === "clinics") {
        delete record["passwordHashPresent"];
        delete record["password"];
      }
      const norm = normalizeRowForDb(tableName, record, clinicId, failures, rowNum, tableName);
      if (!norm) return;
      // The clinics normaliser above flags the missing password as a
      // failure; drop that one failure — the password is never imported.
      if (tableName === "clinics") {
        const dropIdx = failures.findIndex(
          (f) => f.table === tableName && f.row === rowNum && f.column === "password",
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

  // ---- Cross-clinic collision: an id that already exists under a
  // different clinic must never be overwritten. It is REMAPPED to a
  // fresh id instead (with every reference to it rewritten): ids are
  // only unique within a clinic, and the demo seed uses FIXED ids, so
  // a bundle of demo-derived data would otherwise collide with the
  // target install's own demo rows on every import. The remap is
  // deterministic per (source id, target clinic), so re-importing the
  // same bundle updates the same rows instead of duplicating them.
  // The remap is reported in warnings; values are unchanged, only ids
  // move. ----
  const idRemap = new Map<string, Map<string, string>>();
  const remappedCounts = new Map<string, number>();
  for (const tableName of [...EXPORT_TABLES, ...ARCHIVED_TABLES]) {
    if (tableName === "clinics") continue;
    const tableRemap = new Map<string, string>();
    for (const row of prepared.get(tableName) ?? []) {
      const oldId = String(row["id"]);
      const owner = owningClinicOf(tableName, oldId);
      if (owner !== null && owner !== clinicId) {
        let newId = remappedIdFor(oldId, clinicId);
        // Astronomically unlikely: the deterministic id is already
        // taken by an unrelated row in another clinic — fall back to
        // a random id. (Taken by a row in THIS clinic means a previous
        // import already remapped this source id — reuse it.)
        if (rowExists(tableName, newId) && owningClinicOf(tableName, newId) !== clinicId) {
          newId = randomUUID();
          while (rowExists(tableName, newId)) newId = randomUUID();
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
      `${n} id(s) in '${tableName}' already existed in another clinic on this install and were given fresh ids (values unchanged)`,
    );
  }

  // ---- FK integrity: every reference must resolve to a row in this
  // bundle or to an existing row in the session clinic. References to
  // remapped bundle rows are rewritten to the fresh id. ----
  const sqlite = getSqlite();
  const resolveFinalId = (foreignTable: string, value: string): string =>
    idRemap.get(foreignTable)?.get(value) ?? value;
  const targetExists = (foreignTable: string, value: string): boolean => {
    if (bundleIds.get(foreignTable)?.has(value)) return true;
    const meta = TABLE_META.get(foreignTable);
    if (!meta) return false;
    if (foreignTable === "clinics") return value === clinicId;
    const child = CHILD_PARENT[foreignTable];
    if (child) {
      const hit = sqlite
        .prepare(
          `SELECT 1 AS one FROM "${foreignTable}" c JOIN "${child.parentTable}" p ` +
            `ON p."id" = c."${child.parentKeyDb}" WHERE c."id" = ? AND p."clinic_id" = ?`,
        )
        .get(value, clinicId) as { one?: number } | undefined;
      return !!hit;
    }
    if (meta.byDb.has("clinic_id")) {
      const hit = sqlite
        .prepare(`SELECT 1 AS one FROM "${foreignTable}" WHERE "id" = ? AND "clinic_id" = ?`)
        .get(value, clinicId) as { one?: number } | undefined;
      return !!hit;
    }
    const hit = sqlite
      .prepare(`SELECT 1 AS one FROM "${foreignTable}" WHERE "id" = ?`)
      .get(value) as { one?: number } | undefined;
    return !!hit;
  };
  for (const tableName of [...EXPORT_TABLES, ...ARCHIVED_TABLES]) {
    if (tableName === "clinics") continue;
    const fks = FK_META.get(tableName) ?? [];
    (prepared.get(tableName) ?? []).forEach((row, idx) => {
      for (const fk of fks) {
        if (fk.foreignTable === "clinics") continue; // rewritten to session clinic
        for (const col of fk.columns) {
          const value = row[col];
          if (value === null || value === undefined) continue;
          const finalId = resolveFinalId(fk.foreignTable, String(value));
          if (!targetExists(fk.foreignTable, String(value)) && !targetExists(fk.foreignTable, finalId)) {
            failures.push({
              table: tableName,
              row: idx + 1,
              column: col,
              reason: `References missing ${fk.foreignTable} id '${String(value)}' (not in this file or this clinic)`,
            });
          } else if (finalId !== String(value)) {
            row[col] = finalId;
          }
        }
      }
    });
  }
  if (failures.length > 0) throw new ImportValidationError(failures);

  // ---- Write: one transaction, parents first. The clinics row updates
  // the session clinic's name only (never username/password/isDemo). ----
  const report: TableImportReport[] = [];
  const run = sqlite.transaction(() => {
    for (const tableName of [...EXPORT_TABLES, ...ARCHIVED_TABLES]) {
      const rows = prepared.get(tableName) ?? [];
      if (tableName === "clinics") {
        const sourceRow = rows.find((r) => String(r["id"]) === sourceClinicId) ?? rows[0];
        if (sourceRow && typeof sourceRow["name"] === "string") {
          sqlite.prepare(`UPDATE "clinics" SET "name" = ? WHERE "id" = ?`).run(sourceRow["name"], clinicId);
          report.push({ table: tableName, inserted: 0, updated: 1, skipped: rows.length > 1 ? rows.length - 1 : 0, remapped: 0 });
          if (rows.length > 1) {
            warnings.push(`Bundle contained ${rows.length} clinics rows; only the manifest clinic's name was applied`);
          }
        } else if (rows.length > 0) {
          report.push({ table: tableName, inserted: 0, updated: 0, skipped: rows.length, remapped: 0 });
          warnings.push("Clinics row in bundle had no usable name — clinic name left unchanged");
        } else {
          report.push({ table: tableName, inserted: 0, updated: 0, skipped: 0, remapped: 0 });
        }
        continue;
      }
      let inserted = 0;
      let updated = 0;
      // app_config is singleton-per-clinic (one row per clinic): an
      // upsert-by-id would leave the target's old config row beside the
      // imported one. Replace the clinic's config wholesale, but only
      // when the bundle actually carries config rows.
      if (tableName === "app_config" && rows.length > 0) {
        sqlite.prepare(`DELETE FROM "app_config" WHERE "clinic_id" = ?`).run(clinicId);
      }
      for (const row of rows) {
        const existed = rowExists(tableName, String(row["id"]));
        upsertRow(tableName, row);
        if (existed) updated += 1;
        else inserted += 1;
      }
      report.push({ table: tableName, inserted, updated, skipped: 0, remapped: remappedCounts.get(tableName) ?? 0 });
    }
    // FK integrity inside the transaction: a violation here rolls the
    // whole import back — a bad file can never half-land.
    const violations = sqlite.prepare("PRAGMA foreign_key_check").all() as unknown[];
    if (violations.length > 0) {
      throw new Error(`Import violates foreign keys: ${JSON.stringify(violations.slice(0, 5))}`);
    }
  });
  try {
    run();
  } catch (err) {
    if (err instanceof ImportValidationError) throw err;
    throw new ImportValidationError([
      { reason: `Import failed during write (nothing was saved): ${(err as Error).message}` },
    ]);
  }

  const total = report.reduce((n, r) => n + r.inserted + r.updated, 0);
  writeAudit(
    clinicId,
    "import",
    userId,
    "full_bundle",
    null,
    `Full data import: ${total} rows across ${report.filter((r) => r.inserted + r.updated > 0).length} tables` +
      (warnings.length ? `; warnings: ${warnings.join("; ")}` : ""),
  );
  return { clinicId, tables: report, skipped, warnings };
}

// ---------------------------------------------------------------------------
// Mode C — per-entity CSV (plan §6.4 table + §6.5 validation rules)
// ---------------------------------------------------------------------------

export type CsvColType =
  | "text"
  | "money"
  | "percent"
  | "int"
  | "bool"
  | "date"
  | "json"
  | "fkPatient"
  | "fkStaff"
  | "fkInventory";

export interface CsvColumn {
  /** CSV header name (camelCase jsKey, matching the client types). */
  key: string;
  required?: boolean;
  type: CsvColType;
  /** Sample value used in the template's sample row. */
  sample: string;
  /** Minimum allowed value (int columns). */
  min?: number;
}

export interface CsvEntitySpec {
  entity: string;
  label: string;
  table: string;
  /** Single-table entities: all template columns (id first, optional). */
  columns: CsvColumn[];
  /** Header+lines entities (bills, walk-in invoices/estimates). */
  headerLines?: {
    headerKind: string; // rowType value for header rows, e.g. "bill"
    headerColumns: CsvColumn[];
    lineTable: string;
    lineParentKey: string; // jsKey on the line row, e.g. "billId"
    lineParentDb: string; // db column on the line table, e.g. "bill_id"
    lineColumns: CsvColumn[];
  };
}

// FK references in a file resolve by id first, then by natural key
// (plan §6.4): patient = id | "petName|ownerPhone" | unique petName;
// staff = id | unique name; inventory = id | barcode | unique name.
const SAMPLE_PATIENT = "Bella|03001234567";
const SAMPLE_STAFF = "Ayesha Khan";
const SAMPLE_BARCODE = "8901234567890";

const ID_COL: CsvColumn = { key: "id", type: "text", sample: "" };

export const CSV_ENTITIES: Record<string, CsvEntitySpec> = {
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
      { key: "isActive", type: "bool", sample: "true" },
    ],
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
      { key: "isActive", type: "bool", sample: "true" },
    ],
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
      { key: "insurance", type: "json", sample: '{"provider":"PetCare","policy":"PC-1001"}' },
    ],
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
      { key: "isActive", type: "bool", sample: "true" },
    ],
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
      { key: "active", type: "bool", sample: "true" },
    ],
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
      { key: "status", type: "text", sample: "scheduled" },
    ],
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
      { key: "notes", type: "text", sample: "Give with food" },
    ],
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
      { key: "billable", type: "bool", sample: "true" },
    ],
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
      { key: "billable", type: "bool", sample: "true" },
    ],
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
      { key: "notes", type: "text", sample: "Recheck in one week" },
    ],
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
      { key: "notes", type: "text", sample: "" },
    ],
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
      { key: "tomorrow", type: "bool", sample: "false" },
    ],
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
        { key: "notes", type: "text", sample: "" },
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
        { key: "lineTotal", required: true, type: "money", sample: "3000.00" },
      ],
    },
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
        { key: "registeredPatientId", type: "fkPatient", sample: "" },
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
        { key: "lineTotal", required: true, type: "money", sample: "3000.00" },
      ],
    },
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
        { key: "registeredPatientId", type: "fkPatient", sample: "" },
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
        { key: "lineTotal", required: true, type: "money", sample: "3000.00" },
      ],
    },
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
      { key: "status", type: "text", sample: "draft" },
    ],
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
      { key: "activeStatus", type: "bool", sample: "true" },
    ],
  },
};

/** Template columns for an entity: single entities use `columns`;
 *  header+lines entities use one union header (rowType first). Columns
 *  shared by both row kinds (e.g. discountPercent) appear once — the
 *  same cell serves a header row or a line row, never both. */
export function templateColumns(spec: CsvEntitySpec): CsvColumn[] {
  if (!spec.headerLines) return spec.columns;
  const seen = new Set<string>();
  const cols: CsvColumn[] = [
    { key: "rowType", required: true, type: "text", sample: spec.headerLines.headerKind },
  ];
  for (const c of [...spec.headerLines.headerColumns, ...spec.headerLines.lineColumns]) {
    if (seen.has(c.key)) continue;
    seen.add(c.key);
    cols.push(c);
  }
  return cols;
}

/** Template CSV: exact header row + one sample row (two sample rows —
 *  one header, one line — for header+lines entities). */
export function csvTemplate(entity: string): string {
  const spec = CSV_ENTITIES[entity];
  if (!spec) throw new Error(`Unknown import entity '${entity}'`);
  const cols = templateColumns(spec);
  const header = cols.map((c) => c.key);
  const rows: string[][] = [header];
  if (!spec.headerLines) {
    rows.push(cols.map((c) => c.sample));
  } else {
    const hl = spec.headerLines;
    // The sample header id must match the sample line's parent
    // reference, or the template itself would fail validation.
    const parentSample =
      hl.lineColumns.find((x) => x.key === hl.lineParentKey)?.sample || "";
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

// ---------------------------------------------------------------------------
// FK resolvers (id first, then natural key — plan §6.4)
// ---------------------------------------------------------------------------

type ResolveResult = { ok: true; id: string } | { ok: false; reason: string };

function resolvePatient(ref: string, clinicId: string): ResolveResult {
  const sqlite = getSqlite();
  const byId = sqlite
    .prepare(`SELECT "id" FROM "patients" WHERE "id" = ? AND "clinic_id" = ?`)
    .get(ref, clinicId) as { id?: string } | undefined;
  if (byId) return { ok: true, id: byId.id as string };
  const pipe = ref.split("|");
  if (pipe.length === 2) {
    const [petName, phone] = pipe.map((s) => s.trim());
    const hit = sqlite
      .prepare(
        `SELECT "id" FROM "patients" WHERE lower("pet_name") = lower(?) AND "owner_phone" = ? AND "clinic_id" = ?`,
      )
      .get(petName, phone, clinicId) as { id?: string } | undefined;
    if (hit) return { ok: true, id: hit.id as string };
    return { ok: false, reason: `No patient named '${petName}' with owner phone '${phone}' in this clinic` };
  }
  const hits = sqlite
    .prepare(`SELECT "id" FROM "patients" WHERE lower("pet_name") = lower(?) AND "clinic_id" = ?`)
    .all(ref, clinicId) as Array<{ id: string }>;
  if (hits.length === 1) return { ok: true, id: hits[0].id };
  if (hits.length > 1) {
    return { ok: false, reason: `Patient name '${ref}' matches ${hits.length} patients — use "petName|ownerPhone" or the patient id` };
  }
  return { ok: false, reason: `Unknown patient '${ref}' (use the patient id, or "petName|ownerPhone")` };
}

function resolveStaff(ref: string, clinicId: string): ResolveResult {
  const sqlite = getSqlite();
  const byId = sqlite
    .prepare(`SELECT "id" FROM "staff" WHERE "id" = ? AND "clinic_id" = ?`)
    .get(ref, clinicId) as { id?: string } | undefined;
  if (byId) return { ok: true, id: byId.id as string };
  const hits = sqlite
    .prepare(`SELECT "id" FROM "staff" WHERE lower("name") = lower(?) AND "clinic_id" = ?`)
    .all(ref, clinicId) as Array<{ id: string }>;
  if (hits.length === 1) return { ok: true, id: hits[0].id };
  if (hits.length > 1) {
    return { ok: false, reason: `Staff name '${ref}' matches ${hits.length} staff members — use the staff id` };
  }
  return { ok: false, reason: `Unknown staff member '${ref}' (use the staff id, or the exact staff name)` };
}

function resolveInventory(ref: string, clinicId: string): ResolveResult {
  const sqlite = getSqlite();
  const byId = sqlite
    .prepare(`SELECT "id" FROM "inventory_items" WHERE "id" = ? AND "clinic_id" = ?`)
    .get(ref, clinicId) as { id?: string } | undefined;
  if (byId) return { ok: true, id: byId.id as string };
  if (ref.trim() !== "") {
    const byBarcode = sqlite
      .prepare(`SELECT "id" FROM "inventory_items" WHERE "barcode" = ? AND "clinic_id" = ?`)
      .all(ref, clinicId) as Array<{ id: string }>;
    if (byBarcode.length === 1) return { ok: true, id: byBarcode[0].id };
    if (byBarcode.length > 1) {
      return { ok: false, reason: `Barcode '${ref}' matches ${byBarcode.length} inventory items — use the item id` };
    }
    const byName = sqlite
      .prepare(`SELECT "id" FROM "inventory_items" WHERE lower("name") = lower(?) AND "clinic_id" = ?`)
      .all(ref, clinicId) as Array<{ id: string }>;
    if (byName.length === 1) return { ok: true, id: byName[0].id };
    if (byName.length > 1) {
      return { ok: false, reason: `Inventory name '${ref}' matches ${byName.length} items — use the item id or barcode` };
    }
  }
  return { ok: false, reason: `Unknown inventory item '${ref}' (use the item id, barcode, or exact name)` };
}

function resolveFk(type: CsvColType, ref: string, clinicId: string): ResolveResult {
  if (type === "fkPatient") return resolvePatient(ref, clinicId);
  if (type === "fkStaff") return resolveStaff(ref, clinicId);
  return resolveInventory(ref, clinicId);
}

// ---------------------------------------------------------------------------
// CSV export (GET /api/export/:entity, plan §6.8)
// ---------------------------------------------------------------------------

function displayCell(value: unknown, col: CsvColumn): string {
  if (value === null || value === undefined) return "";
  if (col.type === "bool") return value === true || value === 1 || value === "1" ? "true" : "false";
  if (col.type === "json") return typeof value === "string" ? value : JSON.stringify(value);
  return String(value);
}

/** Current session-clinic rows for one entity, as CSV (money as decimal
 *  text, JSON as one quoted cell — the same shape the import accepts). */
export function exportEntityCsv(entity: string, clinicId: string): string {
  const spec = CSV_ENTITIES[entity];
  if (!spec) throw new Error(`Unknown export entity '${entity}'`);
  const cols = templateColumns(spec);
  const dbNameOf = (table: string, jsKey: string): string | null => {
    if (jsKey === "rowType") return null;
    if (jsKey === "lineId") return "id";
    return TABLE_META.get(table)?.byJs.get(jsKey)?.dbName ?? null;
  };
  const rowCells = (table: string, row: Record<string, unknown>, rowType: string): string[] =>
    cols.map((c) => {
      if (c.key === "rowType") return rowType;
      const dbName = dbNameOf(table, c.key);
      if (!dbName) return "";
      return displayCell(row[dbName], c);
    });
  const rows: string[][] = [cols.map((c) => c.key)];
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
        const lineRow: Record<string, unknown> = { ...line, [hl.lineParentDb]: line[hl.lineParentDb] };
        rows.push(
          cols.map((c) => {
            if (c.key === "rowType") return "line";
            if (c.key === hl.lineParentKey) return String(line[hl.lineParentDb] ?? "");
            if (c.key === "lineId") return String(line["id"] ?? "");
            const dbName = TABLE_META.get(hl.lineTable)?.byJs.get(c.key)?.dbName;
            if (!dbName) return "";
            return displayCell(lineRow[dbName], c);
          }),
        );
      }
    }
  }
  return toCsv(rows);
}

// ---------------------------------------------------------------------------
// CSV import (POST /api/import/:entity, plan §6.5)
// Validate-first, all-or-nothing, one transaction. A row whose id already
// exists in this clinic is SKIPPED (add-only mode, plan §6.5 rule 2),
// never overwritten; an id that belongs to another clinic is a failure.
// ---------------------------------------------------------------------------

export interface CsvImportReport {
  entity: string;
  imported: number;
  skipped: RowSkipped[];
  failed: RowFailure[];
}

interface ConvertedRow {
  lineNo: number;
  record: Record<string, unknown>; // db-keyed, pre-normalisation values
  id: string | null; // supplied id, if any
}

function cellOf(cells: string[], headerIndex: Map<string, number>, key: string): string {
  const idx = headerIndex.get(key);
  if (idx === undefined || idx >= cells.length) return "";
  return cells[idx];
}

/** Convert one data row's cells into a db-keyed record. Returns null
 *  when the row has failures (they are appended to `failures`). */
function convertCsvRow(
  table: string,
  columns: CsvColumn[],
  cells: string[],
  headerIndex: Map<string, number>,
  lineNo: number,
  clinicId: string,
  failures: RowFailure[],
  entityLabel: string,
  opts?: { lineParentKey?: string; lineParentDb?: string },
): ConvertedRow | null {
  const meta = TABLE_META.get(table);
  if (!meta) {
    failures.push({ row: lineNo, table: entityLabel, reason: `Unknown table '${table}'` });
    return null;
  }
  const before = failures.length;
  const record: Record<string, unknown> = {};
  let suppliedId: string | null = null;
  for (const col of columns) {
    const raw = cellOf(cells, headerIndex, col.key).trim();
    if (raw === "") {
      if (col.required) {
        failures.push({ row: lineNo, table: entityLabel, column: col.key, reason: `Missing required value for '${col.key}'` });
      }
      continue;
    }
    // The line id column is named `lineId` in CSV, `id` in the DB.
    const dbName =
      col.key === "lineId"
        ? "id"
        : col.key === opts?.lineParentKey
          ? (opts?.lineParentDb as string)
          : (meta.byJs.get(col.key)?.dbName ?? col.key);
    if (col.key === "id" || col.key === "lineId") suppliedId = raw;
    switch (col.type) {
      case "text":
        record[dbName] = raw;
        break;
      case "date": {
        const d = normalizeDate(raw);
        if (d === null) {
          failures.push({ row: lineNo, table: entityLabel, column: col.key, reason: `Invalid date '${raw}' — use YYYY-MM-DD or YYYY-MM-DD HH:MM:SS` });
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
          if (col.min !== undefined && n < col.min) {
            failures.push({ row: lineNo, table: entityLabel, column: col.key, reason: `'${col.key}' must be at least ${col.min}` });
          } else record[dbName] = n;
        }
        break;
      }
      case "bool":
      case "money":
      case "percent":
        // Validated by normalizeRowForDb (bool coercion / exact cents).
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

/** Normalise a converted row; null when it has failures. */
function normaliseConverted(
  table: string,
  converted: ConvertedRow,
  clinicId: string,
  failures: RowFailure[],
  entityLabel: string,
): Record<string, unknown> | null {
  const before = failures.length;
  const norm = normalizeRowForDb(table, converted.record, clinicId, failures, converted.lineNo, entityLabel);
  if (!norm || failures.length > before) return null;
  return norm;
}

/** Id collision outcome for an add-only CSV import. */
function idCollision(
  table: string,
  id: string,
  clinicId: string,
  lineNo: number,
  entityLabel: string,
  failures: RowFailure[],
  skipped: RowSkipped[],
): "ok" | "skipped" | "failed" {
  const owner = owningClinicOf(table, id);
  if (owner !== null && owner !== clinicId) {
    failures.push({ row: lineNo, table: entityLabel, reason: `id '${id}' already exists in another clinic` });
    return "failed";
  }
  if (owner === clinicId) {
    skipped.push({ row: lineNo, table: entityLabel, reason: `id '${id}' already exists in this clinic — skipped (add-only import)` });
    return "skipped";
  }
  return "ok";
}

export function importCsvEntity(
  entity: string,
  csvText: string,
  clinicId: string,
  userId: string | null,
): CsvImportReport {
  const spec = CSV_ENTITIES[entity];
  if (!spec) throw new Error(`Unknown import entity '${entity}'`);
  const label = spec.label;
  let parsed: string[][];
  try {
    parsed = parseCsv(csvText);
  } catch (err) {
    throw new ImportValidationError([{ reason: (err as Error).message }]);
  }
  if (parsed.length === 0) {
    throw new ImportValidationError([{ reason: "File is empty" }]);
  }
  const header = parsed[0].map((h) => h.trim());
  const headerIndex = new Map<string, number>();
  header.forEach((h, i) => {
    if (!headerIndex.has(h)) headerIndex.set(h, i);
  });
  const failures: RowFailure[] = [];
  const skipped: RowSkipped[] = [];
  const cols = templateColumns(spec);
  const colByKey = new Map(cols.map((c) => [c.key, c]));
  if (new Set(header).size !== header.length) {
    failures.push({ row: 1, reason: "Duplicate column in header row" });
  }
  for (const h of header) {
    if (h !== "" && !colByKey.has(h)) {
      failures.push({ row: 1, column: h, reason: `Unknown column '${h}' — download the template for the exact headers` });
    }
  }
  for (const c of cols) {
    if (c.required && !headerIndex.has(c.key)) {
      failures.push({ row: 1, column: c.key, reason: `Missing required column '${c.key}'` });
    }
  }
  if (failures.length > 0) throw new ImportValidationError(failures);

  const dataRows = parsed
    .slice(1)
    .map((cells, i) => ({ cells, lineNo: i + 2 }))
    .filter((r) => r.cells.some((c) => c.trim() !== ""));
  for (const { cells, lineNo } of dataRows) {
    if (cells.length > header.length) {
      failures.push({
        row: lineNo,
        table: label,
        reason: `Row has ${cells.length} cells but the header has ${header.length} — check quoting (a stray comma or an unclosed quote shifts every column after it)`,
      });
    }
  }
  if (failures.length > 0) throw new ImportValidationError(failures);
  if (dataRows.length === 0) {
    return { entity, imported: 0, skipped, failed: [] };
  }

  // Prepared rows awaiting the single write transaction.
  const toInsert: Array<{ table: string; record: Record<string, unknown> }> = [];
  let imported = 0;

  const checkDuplicateInFile = (
    seen: Set<string>,
    id: string,
    lineNo: number,
  ): boolean => {
    if (seen.has(id)) {
      failures.push({ row: lineNo, table: label, reason: `Duplicate id '${id}' in this file` });
      return false;
    }
    seen.add(id);
    return true;
  };

  if (!spec.headerLines) {
    const seenIds = new Set<string>();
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
    // Pass 1 — header rows (rowType = header kind, or blank rowType on
    // a file that holds headers only is NOT allowed: rowType is required).
    const fileHeaders = new Map<string, { skipped: boolean; lineNo: number }>();
    const seenHeaderIds = new Set<string>();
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
    const strayCheck = (
      cells: string[],
      forbidden: Set<string>,
      kindLabel: string,
      lineNo: number,
    ): void => {
      for (const key of forbidden) {
        if (cellOf(cells, headerIndex, key).trim() !== "") {
          failures.push({
            row: lineNo,
            table: label,
            column: key,
            reason: `Column '${key}' belongs on ${kindLabel} rows, not on this row — move the value to the matching row`,
          });
        }
      }
    };
    for (const { cells, lineNo } of headerRows) {
      // Line-only columns must be empty on a header row (shared columns
      // such as discountPercent are allowed on both row kinds).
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
    // Pass 2 — line rows. The parent must be a header in this file or
    // an existing parent row in this clinic.
    const seenLineIds = new Set<string>();
    for (const { cells, lineNo } of lineRows) {
      const headerOnly = new Set([...headerKeys].filter((k) => !lineKeys.has(k) && k !== "id"));
      // The header `id` column on a line row is always a mistake (the
      // line's own id is `lineId`); the other header-only columns are
      // stray data that would otherwise be silently ignored.
      strayCheck(cells, new Set([...headerOnly, "id"]), "header", lineNo);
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
        failures.push({ row: lineNo, table: label, column: hl.lineParentKey, reason: `Unknown ${hl.headerKind} '${parentRef}' — no matching header row in this file and no such ${hl.headerKind} in this clinic` });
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
        { lineParentKey: hl.lineParentKey, lineParentDb: hl.lineParentDb },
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

  const sqlite = getSqlite();
  const run = sqlite.transaction(() => {
    for (const item of toInsert) {
      insertRow(item.table, item.record);
      imported += 1;
    }
    const violations = sqlite.prepare("PRAGMA foreign_key_check").all() as unknown[];
    if (violations.length > 0) {
      throw new Error(`Import violates foreign keys: ${JSON.stringify(violations.slice(0, 5))}`);
    }
  });
  try {
    run();
  } catch (err) {
    if (err instanceof ImportValidationError) throw err;
    throw new ImportValidationError([
      { reason: `Import failed during write (nothing was saved): ${(err as Error).message}` },
    ]);
  }

  writeAudit(
    clinicId,
    "import",
    userId,
    entity,
    null,
    `CSV import (${label}): ${imported} row(s) imported` +
      (skipped.length ? `, ${skipped.length} skipped` : ""),
  );
  return { entity, imported, skipped, failed: [] };
}
