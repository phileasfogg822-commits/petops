/**
 * First-run demo seeding (PetOps Desktop, Phase B).
 *
 * Loads the converted SQLite demo seed (server/demoSeedSql.ts, generated
 * from electron/assets/demo-seed.sql by scripts/convert-demo-seed-sqlite.py)
 * into a fresh SQLite file: clinic `clinic-demo` (is_demo = 1) with
 * 33 patients / 23 staff / 81 inventory items / 36 appointments /
 * 53 bills / 35 vaccinations (plus diagnoses, prescriptions, procedures,
 * reminders, estimates — see DEMO_SEED_COUNTS).
 *
 * This fixes the Phase A gap: the only Phase A loader was the owner-only
 * `POST /api/demo/reset` with no client caller, so a fresh install could
 * 404 on demo login. Phase B seeds the demo clinic at DB init (db.ts
 * calls seedDemoIfNeeded() on first open); the seeder is idempotent — it
 * does nothing when a `clinic-demo` row already exists, so owner data
 * and demo-reset flows are untouched.
 *
 * Loading runs inside one transaction with foreign_keys OFF (the pragma
 * is a no-op inside a transaction, so it is toggled outside it), then
 * foreign_keys is turned back ON and PRAGMA foreign_key_check must come
 * back clean — a seed that violates the FK graph fails loudly instead
 * of shipping a half-loaded demo clinic.
 */
import type Database from "better-sqlite3";
import { DEMO_SEED_COUNTS, DEMO_SEED_SQL } from "./demoSeedSql";

export const DEMO_CLINIC_ID = "clinic-demo";

export function isDemoSeeded(sqlite: Database.Database): boolean {
  const row = sqlite
    .prepare("SELECT COUNT(*) AS n FROM clinics WHERE id = ?")
    .get(DEMO_CLINIC_ID) as { n: number };
  return row.n > 0;
}

export function seedDemoClinic(sqlite: Database.Database): {
  seeded: boolean;
  counts: Record<string, number>;
} {
  if (isDemoSeeded(sqlite)) {
    return { seeded: false, counts: DEMO_SEED_COUNTS };
  }
  // Toggle FK enforcement outside the transaction (no-op inside one).
  sqlite.pragma("foreign_keys = OFF");
  try {
    const run = sqlite.transaction(() => {
      sqlite.exec(DEMO_SEED_SQL);
    });
    run();
  } finally {
    sqlite.pragma("foreign_keys = ON");
  }
  const violations = sqlite.prepare("PRAGMA foreign_key_check").all();
  if (violations.length > 0) {
    throw new Error(
      `Demo seed violates foreign keys: ${JSON.stringify(violations.slice(0, 5))}`,
    );
  }
  return { seeded: true, counts: DEMO_SEED_COUNTS };
}

/** Idempotent first-run entry point (called by server/db.ts on open). */
export function seedDemoIfNeeded(sqlite: Database.Database): {
  seeded: boolean;
  counts: Record<string, number>;
} {
  return seedDemoClinic(sqlite);
}
