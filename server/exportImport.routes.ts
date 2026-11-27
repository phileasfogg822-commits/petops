/**
 * Export / import routes (PetOps Desktop, Phase B Step 3, plan §6).
 *
 * All routes are admin-only AND non-demo:
 *  - requireLocalAuth + requireRole('admin') on EVERY ROUTE in this
 *    router (per-route middleware, NOT router.use — the router is
 *    mounted at bare /api in server/routes.ts, so a router-level gate
 *    would run for every /api/* request and 403 all non-admin sessions
 *    — demo, doctor, cashier — before any route matching happened.
 *    Found live 2026-11-28: demo GET /api/pets/clinic-demo 403'd.)
 *  - the route role gate in server/routes.ts enforces the same bar a
 *    second time (DEMO_BARRED 403s demo sessions on /api/export*,
 *    /api/import*, /api/backup*, /api/restore*).
 *  - Every handler takes the clinic from req.sessionClinicId only —
 *    never from a query param, body field, or file header.
 *
 * Endpoints:
 *  GET  /api/backup/download          full backup (SQLite file copy)
 *  POST /api/restore                  restore from an uploaded backup
 *  GET  /api/export                   full data export (JSON bundle)
 *  POST /api/export                   same (for API clients)
 *  POST /api/import                   full data import (JSON bundle)
 *  GET  /api/export/:entity           per-entity CSV export
 *  GET  /api/import/templates/:entity per-entity CSV template
 *  POST /api/import/:entity           per-entity CSV import
 *
 * Uploads reuse the existing insurance-upload pattern: base64 `fileData`
 * in a JSON body (no multipart dependency). CSV imports also accept
 * plain `csvText`; full imports also accept a parsed `bundle` object.
 */
import { Router, Request, Response } from "express";
import * as fs from "node:fs";
import * as os from "node:os";
import * as path from "node:path";
import { requireLocalAuth } from "./auth/auth.routes";
import { requireRole } from "./auth/roles";
import { backupDatabase, restoreDatabase } from "./backup";
import { getSqlite } from "./db";
import { isDemoSeeded, seedDemoClinic } from "./demoSeed";
import {
  buildFullExport,
  importFullBundle,
  csvTemplate,
  importCsvEntity,
  exportEntityCsv,
  writeAudit,
  ImportValidationError,
  CSV_ENTITIES,
} from "./exportImport";

const router = Router();
// NOTE: no router.use(...) gate here — see the header comment. The
// admin gate is applied per route below.
const ADMIN = [requireLocalAuth, requireRole("admin")] as const;

function sessionOf(req: Request): { clinicId: string; userId: string | null } {
  return {
    clinicId: (req as unknown as { sessionClinicId: string }).sessionClinicId,
    userId: ((req as unknown as { sessionUserId?: string | null }).sessionUserId ?? null) as string | null,
  };
}

function appVersion(): string {
  return process.env.PETOPS_APP_VERSION || "1.0.0";
}

function dateStamp(): string {
  return new Date().toISOString().replace(/[-:]/g, "").replace(/\..+$/, "").replace("T", "-");
}

function handleImportError(res: Response, err: unknown): void {
  if (err instanceof ImportValidationError) {
    res.status(400).json({ error: err.message, imported: 0, failed: err.failures });
    return;
  }
  console.error("[exportImport] import error:", err);
  res.status(500).json({ error: (err as Error).message || "Import failed" });
}

// ---------------------------------------------------------------------------
// Mode A — full backup (SQLite file copy) + restore
// ---------------------------------------------------------------------------

/** Download a verified copy of the live SQLite file. The copy is made
 *  with better-sqlite3's online backup API and integrity-checked before
 *  it is ever served (server/backup.ts). */
router.get("/backup/download", ...ADMIN, async (req: Request, res: Response) => {
  try {
    const { clinicId, userId } = sessionOf(req);
    const tmpPath = path.join(os.tmpdir(), `petops-backup-${dateStamp()}-${process.pid}.db`);
    try {
      const info = await backupDatabase(tmpPath);
      writeAudit(clinicId, "export", userId, "backup", null, `Full backup downloaded (${info.bytes} bytes, integrity ${info.integrity})`);
      res.setHeader("Content-Type", "application/octet-stream");
      res.setHeader(
        "Content-Disposition",
        `attachment; filename="petops-backup-${dateStamp()}.petopsbackup"`,
      );
      res.sendFile(tmpPath, (err) => {
        fs.unlink(tmpPath, () => undefined);
        if (err) console.error("[exportImport] backup send failed:", err);
      });
    } catch (err) {
      fs.unlink(tmpPath, () => undefined);
      throw err;
    }
  } catch (err) {
    console.error("[exportImport] backup failed:", err);
    if (!res.headersSent) {
      res.status(500).json({ error: (err as Error).message || "Backup failed" });
    }
  }
});

/** Restore from an uploaded backup file. Validated FIRST (SQLite header,
 *  integrity_check, foreign_key_check, required tables); the live file
 *  is kept as petops.db.bak until the restored file proves healthy
 *  (server/backup.ts). The caller's session usually dies with the old
 *  DB file, so the client signs out after a successful restore. */
router.post("/restore", ...ADMIN, async (req: Request, res: Response) => {
  const { clinicId } = sessionOf(req);
  const fileData = (req.body as { fileData?: string })?.fileData;
  if (typeof fileData !== "string" || fileData.length === 0) {
    return res.status(400).json({ error: "fileData (base64 backup file) is required" });
  }
  let buffer: Buffer;
  try {
    buffer = Buffer.from(fileData, "base64");
  } catch {
    return res.status(400).json({ error: "fileData is not valid base64" });
  }
  if (buffer.length < 100 || buffer.toString("latin1", 0, 16) !== "SQLite format 3\0") {
    return res.status(400).json({ error: "Uploaded file is not a SQLite database" });
  }
  const tmpPath = path.join(os.tmpdir(), `petops-restore-${dateStamp()}-${process.pid}.db`);
  try {
    fs.writeFileSync(tmpPath, buffer);
    const info = restoreDatabase(tmpPath);
    // A restored file that carries no demo clinic gets the bundled demo
    // seed (plan §7) — the live demo rows are never trusted from a
    // foreign backup, but a same-install backup keeps its own demo rows.
    let demoSeeded = false;
    try {
      const sqlite = getSqlite();
      if (!isDemoSeeded(sqlite)) {
        seedDemoClinic(sqlite);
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
      message: "Backup restored. Please sign in again.",
    });
  } catch (err) {
    console.error("[exportImport] restore failed:", err);
    res.status(400).json({ error: (err as Error).message || "Restore failed" });
  } finally {
    fs.unlink(tmpPath, () => undefined);
  }
});

// ---------------------------------------------------------------------------
// Mode B — full data export / import (versioned JSON bundle)
// ---------------------------------------------------------------------------

function sendFullExport(req: Request, res: Response): void {
  const { clinicId, userId } = sessionOf(req);
  const bundle = buildFullExport(clinicId, userId, appVersion());
  const totalRows = Object.values(bundle.counts).reduce((n, c) => n + c, 0);
  writeAudit(
    clinicId,
    "export",
    userId,
    "full_bundle",
    null,
    `Full data export: ${totalRows} rows across ${Object.keys(bundle.counts).length} tables`,
  );
  res.setHeader("Content-Type", "application/json");
  res.setHeader(
    "Content-Disposition",
    `attachment; filename="petops-export-${bundle.clinicId}-${dateStamp()}.petops.json"`,
  );
  res.send(JSON.stringify(bundle, null, 2));
}

router.get("/export", ...ADMIN, (req: Request, res: Response) => {
  try {
    sendFullExport(req, res);
  } catch (err) {
    console.error("[exportImport] export failed:", err);
    if (!res.headersSent) res.status(500).json({ error: (err as Error).message || "Export failed" });
  }
});

router.post("/export", ...ADMIN, (req: Request, res: Response) => {
  try {
    sendFullExport(req, res);
  } catch (err) {
    console.error("[exportImport] export failed:", err);
    if (!res.headersSent) res.status(500).json({ error: (err as Error).message || "Export failed" });
  }
});

router.post("/import", ...ADMIN, async (req: Request, res: Response) => {
  try {
    const { clinicId, userId } = sessionOf(req);
    const body = (req.body ?? {}) as { bundle?: unknown; fileData?: string };
    let bundle: unknown = body.bundle;
    if (bundle === undefined && typeof body.fileData === "string") {
      try {
        bundle = JSON.parse(Buffer.from(body.fileData, "base64").toString("utf-8"));
      } catch {
        return res.status(400).json({ error: "fileData is not valid base64 JSON" });
      }
    }
    if (bundle === undefined) {
      return res.status(400).json({ error: "Provide the bundle object or base64 fileData" });
    }
    const report = importFullBundle(bundle, clinicId, userId);
    res.json({ ...report, message: "Import complete" });
  } catch (err) {
    handleImportError(res, err);
  }
});

// ---------------------------------------------------------------------------
// Mode C — per-entity CSV export / template / import
// ---------------------------------------------------------------------------

router.get("/export/:entity", ...ADMIN, (req: Request, res: Response) => {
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
    if (!res.headersSent) res.status(500).json({ error: (err as Error).message || "Export failed" });
  }
});

router.get("/import/templates/:entity", ...ADMIN, (req: Request, res: Response) => {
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
    if (!res.headersSent) res.status(500).json({ error: (err as Error).message || "Template failed" });
  }
});

router.post("/import/:entity", ...ADMIN, async (req: Request, res: Response) => {
  try {
    const { clinicId, userId } = sessionOf(req);
    const entity = String(req.params.entity);
    if (!CSV_ENTITIES[entity]) {
      return res.status(404).json({ error: `Unknown import entity '${entity}'` });
    }
    const body = (req.body ?? {}) as { csvText?: string; fileData?: string };
    let csvText = body.csvText;
    if (csvText === undefined && typeof body.fileData === "string") {
      csvText = Buffer.from(body.fileData, "base64").toString("utf-8");
    }
    if (typeof csvText !== "string") {
      return res.status(400).json({ error: "Provide csvText or base64 fileData" });
    }
    const report = importCsvEntity(entity, csvText, clinicId, userId);
    if (report.failed.length > 0) {
      return res.status(400).json({ ...report, error: `Import rejected: ${report.failed.length} row(s) failed validation — nothing was imported` });
    }
    res.json({ ...report, message: `Imported ${report.imported} row(s)` });
  } catch (err) {
    handleImportError(res, err);
  }
});

export default router;
