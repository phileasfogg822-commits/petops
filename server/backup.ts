/**
 * SQLite backup / restore helpers (PetOps Desktop, Phase B, plan §6.3 mode A).
 *
 * Full backup = a copy of the live SQLite file. Full restore = validate
 * the file first, then swap it in. No HTTP routes here — the routes worker
 * wires these behind admin-only endpoints.
 *
 * - backupDatabase(): online backup via better-sqlite3's `.backup()` API
 *   (safe against the live WAL; no checkpoint dance needed), then
 *   `PRAGMA integrity_check` on the copy. Never serves an unchecked file.
 * - restoreDatabase(): verifies the candidate FIRST (SQLite header,
 *   integrity_check, foreign_key_check, required tables present) and only
 *   then closes the live handle, keeps the current file as
 *   `petops.db.bak`, swaps the candidate in and reopens. A bad file never
 *   replaces the live DB; if the swap itself fails the `.bak` is put back.
 *
 * NOTE on the live `db` handle: server/db.ts exports `db` as a proxy that
 * always forwards to the current singleton, so code holding the imported
 * `db` keeps working after a restore reopens the file. A process restart
 * after restore is still the safest option on the shipped app.
 */
import * as fs from "node:fs";
import * as path from "node:path";
import Database from "better-sqlite3";
import { closeDb, getDbPath, getSqlite, reopenDbAfterRestore } from "./db";

export const REQUIRED_TABLES = [
  "clinics",
  "patients",
  "staff",
  "inventory_items",
  "appointments",
  "bills",
  "vaccinations",
  "local_sessions",
] as const;

export interface IntegrityResult {
  ok: boolean;
  integrity: string;
  foreignKeyViolations: unknown[];
  missingTables: string[];
}

function defaultBackupPath(): string {
  const stamp = new Date()
    .toISOString()
    .replace(/[-:]/g, "")
    .replace(/\..+$/, "")
    .replace("T", "-");
  return path.join(path.dirname(getDbPath()), `petops-backup-${stamp}.db`);
}

/** Open a file read-only and verify it: integrity, FKs, required tables. */
export function checkIntegrity(dbPath: string): IntegrityResult {
  const ro = new Database(dbPath, { readonly: true });
  try {
    const integrityRow = ro.prepare("PRAGMA integrity_check").get() as {
      integrity_check: string;
    };
    const integrity = integrityRow?.integrity_check ?? "unknown";
    const foreignKeyViolations = ro.prepare("PRAGMA foreign_key_check").all();
    const present = new Set(
      (
        ro
          .prepare("SELECT name FROM sqlite_master WHERE type = 'table'")
          .all() as Array<{ name: string }>
      ).map((r) => r.name),
    );
    const missingTables = REQUIRED_TABLES.filter((t) => !present.has(t));
    return {
      ok: integrity === "ok" && foreignKeyViolations.length === 0 && missingTables.length === 0,
      integrity,
      foreignKeyViolations,
      missingTables,
    };
  } finally {
    ro.close();
  }
}

/** Copy the live database file to `destPath` (default: timestamped file
 *  next to petops.db) and verify the copy. Returns the backup's path. */
export async function backupDatabase(destPath: string = defaultBackupPath()): Promise<{
  path: string;
  bytes: number;
  integrity: string;
}> {
  fs.mkdirSync(path.dirname(destPath), { recursive: true });
  // Online backup API: consistent snapshot even while the server writes.
  await getSqlite().backup(destPath);
  const result = checkIntegrity(destPath);
  if (!result.ok) {
    throw new Error(
      `Backup failed integrity check (${destPath}): integrity=${result.integrity}, ` +
        `fkViolations=${result.foreignKeyViolations.length}, ` +
        `missingTables=${result.missingTables.join(",")}`,
    );
  }
  return { path: destPath, bytes: fs.statSync(destPath).size, integrity: result.integrity };
}

/** Validate `backupPath` and swap it in as the live database.
 *  The previous live file is kept as `petops.db.bak` until the new one
 *  proves healthy (reopened + integrity-checked). */
export function restoreDatabase(backupPath: string): {
  path: string;
  bytes: number;
  previousBackupPath: string;
} {
  if (!fs.existsSync(backupPath)) {
    throw new Error(`Restore file not found: ${backupPath}`);
  }
  const fd = fs.openSync(backupPath, "r");
  try {
    const buf = Buffer.alloc(16);
    fs.readSync(fd, buf, 0, 16, 0);
    if (buf.toString("latin1") !== "SQLite format 3\0") {
      throw new Error(`Restore file is not a SQLite database: ${backupPath}`);
    }
  } finally {
    fs.closeSync(fd);
  }
  const result = checkIntegrity(backupPath);
  if (!result.ok) {
    throw new Error(
      `Restore file failed validation (${backupPath}): integrity=${result.integrity}, ` +
        `fkViolations=${result.foreignKeyViolations.length}, ` +
        `missingTables=${result.missingTables.join(",")}`,
    );
  }

  const livePath = getDbPath();
  const previousBackupPath = `${livePath}.bak`;
  closeDb();
  try {
    if (fs.existsSync(livePath)) {
      fs.copyFileSync(livePath, previousBackupPath);
    }
    fs.copyFileSync(backupPath, livePath);
    const reopened = reopenDbAfterRestore();
    // Prove the new file is healthy behind the reopened handle.
    getSqlite().prepare("SELECT 1").get();
    void reopened;
    const post = checkIntegrity(livePath);
    if (!post.ok) {
      throw new Error(`Restored database failed post-restore check: ${post.integrity}`);
    }
  } catch (err) {
    // Roll back: put the previous file back and reopen it.
    try {
      if (fs.existsSync(previousBackupPath)) {
        fs.copyFileSync(previousBackupPath, livePath);
      }
      closeDb();
      reopenDbAfterRestore();
    } catch {
      // Best effort only — the caller must surface the original error.
    }
    throw err;
  }
  return { path: livePath, bytes: fs.statSync(livePath).size, previousBackupPath };
}
