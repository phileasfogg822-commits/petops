/**
 * SQLite database layer (PetOps Desktop, Phase B).
 *
 * Single local SQLite file via better-sqlite3 (sync driver) + Drizzle
 * `sqlite-core`, replacing the Phase A pg.Pool (`DATABASE_URL`).
 *
 * - File location: `PETOPS_DB_PATH` wins; else `$PETOPS_DATA_DIR/petops.db`;
 *   else `<cwd>/data/petops.db` (dev default). The Tauri sidecar passes
 *   `PETOPS_DATA_DIR=%APPDATA%\PetOps`, so the shipped file is
 *   `%APPDATA%\PetOps\petops.db` (plan §0 decision 5 — NOT Tauri's
 *   default app-data dir).
 * - Pragmas on open, in order: `journal_mode = WAL`, `foreign_keys = ON`,
 *   `busy_timeout = 5000` (single-writer clinic model).
 * - Schema is created from the Drizzle schema metadata itself
 *   (`ensureSchema`, below) — `CREATE TABLE IF NOT EXISTS` + indexes +
 *   FKs + CHECKs generated from `getTableConfig()`, so there is exactly
 *   one source of truth (shared/schema.ts). No hand-written DDL copy.
 * - First-run demo seeding: on first open (fresh process), if no
 *   `clinic-demo` row exists the built-in demo clinic is seeded
 *   (server/demoSeed.ts). This fixes the Phase A gap where a fresh
 *   install had no demo clinic and demo login 404'd. Restore flows
 *   reopen with seeding disabled via `reopenDbAfterRestore()`.
 */

import Database from "better-sqlite3";
import { drizzle, type BetterSQLite3Database } from "drizzle-orm/better-sqlite3";
import { SQL, getTableName, isTable } from "drizzle-orm";
import { getTableConfig } from "drizzle-orm/sqlite-core";
import * as fs from "node:fs";
import * as path from "node:path";
import { randomUUID } from "node:crypto";
import * as schema from "@shared/schema";
import { seedDemoIfNeeded } from "./demoSeed";

export type PetOpsDatabase = BetterSQLite3Database<typeof schema> & {
  /**
   * pg-era `db.execute(sql...)` compatibility, used by the health check
   * (server/index.ts, which this step must not modify). Drizzle's SQLite
   * database class has no `execute` — only `run`/`all`/`get`/`values` —
   * so the exported `db` proxy implements it via `run`. Only the
   * no-throw behaviour matters to the caller.
   */
  execute(query: SQL | string): unknown;
};

/** Resolve the SQLite file path (no side effects — safe for drizzle.config.ts). */
export function resolveDbPath(): string {
  if (process.env.PETOPS_DB_PATH) return process.env.PETOPS_DB_PATH;
  const dataDir = process.env.PETOPS_DATA_DIR;
  if (dataDir) return path.join(dataDir, "petops.db");
  return path.join(process.cwd(), "data", "petops.db");
}

export function getDbPath(): string {
  return resolveDbPath();
}

/** Render a Drizzle SQL fragment (CURRENT_TIMESTAMP defaults, CHECKs,
 *  expression indexes) to plain SQL text. Only the shapes this schema
 *  uses are supported: string chunks, columns, nested SQL. */
function sqlToText(value: SQL): string {
  let out = "";
  const chunks = (value as unknown as { queryChunks: unknown[] }).queryChunks ?? [];
  for (const chunk of chunks) {
    if (typeof chunk === "string") {
      out += chunk;
    } else if (Array.isArray((chunk as { value?: unknown }).value)) {
      out += ((chunk as { value: readonly string[] }).value ?? []).join("");
    } else if (chunk instanceof SQL) {
      out += sqlToText(chunk);
    } else if (
      chunk !== null &&
      typeof chunk === "object" &&
      "name" in chunk &&
      typeof (chunk as { name: unknown }).name === "string"
    ) {
      // A column reference (e.g. lower(username) in the users unique index).
      out += `"${(chunk as { name: string }).name}"`;
    } else {
      throw new Error(`ensureSchema: unsupported SQL chunk ${JSON.stringify(chunk)}`);
    }
  }
  return out;
}

function escapeLiteral(value: string): string {
  return `'${value.replace(/'/g, "''")}'`;
}

/** Render one column's DEFAULT clause, or null when it has none.
 *  Columns with a $defaultFn (UUID PKs) have no SQL default — the value
 *  is generated in JS by Drizzle. */
function defaultClause(column: {
  hasDefault: boolean;
  default: unknown;
}): string | null {
  if (!column.hasDefault || column.default === undefined) return null;
  const d = column.default;
  if (d instanceof SQL) return ` DEFAULT ${sqlToText(d)}`;
  if (typeof d === "string") return ` DEFAULT ${escapeLiteral(d)}`;
  if (typeof d === "number") return ` DEFAULT ${d}`;
  if (typeof d === "boolean") return ` DEFAULT ${d ? "true" : "false"}`;
  if (d === null) return " DEFAULT NULL";
  throw new Error(`ensureSchema: unsupported default ${JSON.stringify(d)}`);
}

/** Build the CREATE TABLE + CREATE INDEX statements for one Drizzle table. */
function buildTableDdl(table: Parameters<typeof getTableConfig>[0]): {
  createTable: string;
  createIndexes: string[];
} {
  const cfg = getTableConfig(table);
  const tableName = cfg.name;
  const lines: string[] = [];
  for (const column of cfg.columns as Array<{
    name: string;
    primary: boolean;
    notNull: boolean;
    isUnique: boolean;
    getSQLType: () => string;
    hasDefault: boolean;
    default: unknown;
  }>) {
    let def = `  "${column.name}" ${column.getSQLType()}`;
    if (column.primary) def += " PRIMARY KEY";
    if (column.notNull) def += " NOT NULL";
    if (column.isUnique) def += " UNIQUE";
    const dflt = defaultClause(column);
    if (dflt) def += dflt;
    lines.push(def);
  }
  for (const fk of cfg.foreignKeys ?? []) {
    const ref = fk.reference() as {
      columns: Array<{ name: string }>;
      foreignColumns: Array<{ name: string }>;
      foreignTable: unknown;
      onDelete?: string;
      onUpdate?: string;
    };
    let clause =
      `  FOREIGN KEY (${ref.columns.map((c) => `"${c.name}"`).join(", ")}) ` +
      `REFERENCES "${getTableName(ref.foreignTable as Parameters<typeof getTableName>[0])}" ` +
      `(${ref.foreignColumns.map((c) => `"${c.name}"`).join(", ")})`;
    if (ref.onDelete) clause += ` ON DELETE ${ref.onDelete.toUpperCase()}`;
    if (ref.onUpdate) clause += ` ON UPDATE ${ref.onUpdate.toUpperCase()}`;
    lines.push(clause);
  }
  for (const chk of cfg.checks ?? []) {
    const check = chk as unknown as { name: string; value: SQL };
    lines.push(`  CONSTRAINT "${check.name}" CHECK (${sqlToText(check.value)})`);
  }
  const createTable =
    `CREATE TABLE IF NOT EXISTS "${tableName}" (\n${lines.join(",\n")}\n);`;
  const createIndexes = (cfg.indexes ?? []).map((idx) => {
    const iconfig = idx.config as {
      name: string;
      unique: boolean;
      columns: Array<{ name: string } | SQL>;
      where?: SQL;
    };
    const cols = iconfig.columns
      .map((c) => (c instanceof SQL ? sqlToText(c) : `"${(c as { name: string }).name}"`))
      .join(", ");
    let stmt = `CREATE ${iconfig.unique ? "UNIQUE " : ""}INDEX IF NOT EXISTS "${iconfig.name}" ON "${tableName}" (${cols})`;
    if (iconfig.where) stmt += ` WHERE ${sqlToText(iconfig.where)}`;
    return stmt + ";";
  });
  return { createTable, createIndexes };
}

/** All Drizzle tables exported from shared/schema.ts, dependency-ordered
 *  (parents first) so FK targets exist before children are created.
 *  Cycles fall back to declaration order — SQLite tolerates forward
 *  FK references at CREATE TABLE time, so this is belt-and-braces. */
function orderedTables(): Array<Parameters<typeof getTableConfig>[0]> {
  const tables = Object.values(schema).filter((v) => isTable(v)) as Array<
    Parameters<typeof getTableConfig>[0]
  >;
  const byName = new Map(tables.map((t) => [getTableName(t), t]));
  const deps = new Map<string, Set<string>>();
  for (const t of tables) {
    const cfg = getTableConfig(t);
    const d = new Set<string>();
    for (const fk of cfg.foreignKeys ?? []) {
      const ref = fk.reference() as { foreignTable: unknown };
      d.add(getTableName(ref.foreignTable as Parameters<typeof getTableName>[0]));
    }
    d.delete(getTableName(t)); // self-references (users.created_by) are fine
    deps.set(getTableName(t), d);
  }
  const ordered: typeof tables = [];
  const done = new Set<string>();
  let remaining = [...tables];
  while (remaining.length) {
    const ready = remaining.filter((t) =>
      [...(deps.get(getTableName(t)) ?? [])].every((dep) => done.has(dep) || !byName.has(dep)),
    );
    const pick = ready.length ? ready : remaining.slice(0, 1);
    for (const t of pick) {
      ordered.push(t);
      done.add(getTableName(t));
    }
    remaining = remaining.filter((t) => !pick.includes(t));
  }
  return ordered;
}

/** Create every schema table + index if missing. Idempotent; safe to run
 *  on every open (fresh installs, restores, and dev DBs). */
export function ensureSchema(sqlite: Database.Database): void {
  for (const table of orderedTables()) {
    const { createTable, createIndexes } = buildTableDdl(table);
    sqlite.exec(createTable);
    for (const stmt of createIndexes) sqlite.exec(stmt);
  }
}

/**
 * Eager owner migration (Phase B §5): on first Phase B launch, a legacy
 * clinic-level login (clinics.username/password, no users row) becomes
 * an admin user — the bcrypt hash is copied verbatim (bcryptjs verifies
 * existing hashes, no re-hash needed), display_name = clinic name,
 * created_by = NULL. All of the clinic's sessions are deleted so the
 * stale clinic-level tokens stop working and the owner signs in again
 * as the admin user. Idempotent: clinics that already have users are
 * skipped. Runs at every open; a fresh install (no real clinic) is a
 * no-op. The demo clinic (is_demo = 1) never owns users.
 */
export function migrateLegacyOwnerToUsers(sqlite: Database.Database): void {
  const clinics = sqlite
    .prepare(`SELECT id, name, username, password, is_active FROM clinics WHERE is_demo = 0`)
    .all() as Array<{
    id: string;
    name: string;
    username: string;
    password: string;
    is_active: number;
  }>;
  for (const clinic of clinics) {
    const existing = sqlite
      .prepare(`SELECT id FROM users WHERE clinic_id = ? LIMIT 1`)
      .get(clinic.id);
    if (existing) continue;
    sqlite
      .prepare(
        `INSERT INTO users (id, clinic_id, username, password_hash, role, display_name, ` +
          `staff_id, is_active, must_change_password, created_by, created_at) ` +
          `VALUES (?, ?, ?, ?, 'admin', ?, NULL, ?, 0, NULL, CURRENT_TIMESTAMP)`,
      )
      .run(
        randomUUID(),
        clinic.id,
        clinic.username,
        clinic.password,
        clinic.name,
        clinic.is_active === 0 ? 0 : 1,
      );
    sqlite.prepare(`DELETE FROM local_sessions WHERE clinic_id = ?`).run(clinic.id);
  }
}

// ---------------------------------------------------------------------------
// Singleton handle
// ---------------------------------------------------------------------------

let sqlite: Database.Database | null = null;
let drizzleDb: BetterSQLite3Database<typeof schema> | null = null;

function openDatabase(seedDemo: boolean): void {
  const dbPath = resolveDbPath();
  fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  sqlite = new Database(dbPath);
  sqlite.pragma("journal_mode = WAL");
  sqlite.pragma("foreign_keys = ON");
  sqlite.pragma("busy_timeout = 5000");
  ensureSchema(sqlite);
  migrateLegacyOwnerToUsers(sqlite);
  drizzleDb = drizzle(sqlite, { schema });
  if (seedDemo) seedDemoIfNeeded(sqlite);
}

/** The raw Drizzle instance (no `execute` — use the `db` proxy). */
function liveRaw(): BetterSQLite3Database<typeof schema> {
  if (!drizzleDb) openDatabase(true);
  return drizzleDb!;
}

/** Raw better-sqlite3 handle (backup/restore, integrity checks, seed). */
export function getSqlite(): Database.Database {
  if (!sqlite) openDatabase(true);
  return sqlite!;
}

/** Drizzle handle — the exported `db` proxy (see below), so `execute`
 *  works on it too. Never the raw instance. */
export function getDb(): PetOpsDatabase {
  liveRaw();
  return db;
}

/** Reopen after a restore replaced the file on disk (no demo re-seed:
 *  the restored file's own rows stand, even if it has no demo clinic). */
export function reopenDbAfterRestore(): PetOpsDatabase {
  if (sqlite || drizzleDb) {
    throw new Error("reopenDbAfterRestore: closeDb() must be called first");
  }
  openDatabase(false);
  return db;
}

/** Close the singleton (restore flow). The next getDb()/getSqlite() call
 *  reopens the file — with first-run demo seeding, as on a fresh start. */
export function closeDb(): void {
  if (sqlite) {
    try {
      sqlite.close();
    } catch {
      // Already closed; ignore.
    }
  }
  sqlite = null;
  drizzleDb = null;
}

/** The `db` handle every server module already imports. A Proxy — not a
 *  captured instance — so a restore that closes + reopens the file does
 *  not strand importers on a closed handle: every property access resolves
 *  against the current singleton, with methods bound to it. The database
 *  itself opens lazily on first use (first query, first getTenantDb call,
 *  or first health check). */
export const db: PetOpsDatabase = new Proxy({} as PetOpsDatabase, {
  get(_target, prop) {
    if (prop === "execute") {
      // No `execute` on Drizzle's SQLite database class — implement it
      // via `run` for the health check (server/index.ts).
      return (query: SQL | string) =>
        (liveRaw() as unknown as { run(q: SQL | string): unknown }).run(query);
    }
    const live = liveRaw() as unknown as Record<string | symbol, unknown>;
    const value = live[prop];
    return typeof value === "function"
      ? (value as (...args: unknown[]) => unknown).bind(live)
      : value;
  },
  has(_target, prop) {
    return prop in (liveRaw() as unknown as object);
  },
  set(_target, prop, value) {
    (liveRaw() as unknown as Record<string | symbol, unknown>)[prop] = value;
    return true;
  },
});
