/* Step 3 verification harness — throwaway SQLite DBs only, never VPS/live.
 * Usage: node /tmp/step3-verify.mjs
 * Starts throwaway servers on ports 5111-5114 with PETOPS_DB_PATH under /tmp/step3/.
 */
import { spawn } from "node:child_process";
import * as fs from "node:fs";
import * as path from "node:path";
import { createRequire } from "node:module";

const require = createRequire("/home/hatch/workspace/petops-desktop-v2/package.json");
const Database = require("better-sqlite3");

const REPO = "/home/hatch/workspace/petops-desktop-v2";
const TMP = "/tmp/step3";
fs.rmSync(TMP, { recursive: true, force: true });
fs.mkdirSync(TMP, { recursive: true });

let failures = [];
let checks = 0;
function check(name, cond, extra = "") {
  checks++;
  if (cond) console.log(`  PASS ${name}`);
  else {
    console.log(`  FAIL ${name} ${extra}`);
    failures.push(name);
  }
}
function eq(a, b) { return JSON.stringify(a) === JSON.stringify(b); }

const servers = [];
async function startServer(dbPath, port) {
  const proc = spawn("node", ["server_dist/index.js"], {
    cwd: REPO,
    env: { ...process.env, PORT: String(port), PETOPS_DB_PATH: dbPath, NODE_ENV: "production" },
    stdio: ["ignore", "pipe", "pipe"],
  });
  servers.push(proc);
  proc.stderr.on("data", (d) => process.stderr.write(`[srv:${port}] ${d}`));
  const base = `http://127.0.0.1:${port}`;
  for (let i = 0; i < 60; i++) {
    try {
      const r = await fetch(`${base}/api/health`);
      if (r.ok) return base;
    } catch { /* not up yet */ }
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error(`server on ${port} did not become healthy`);
}
async function stopServers() {
  for (const p of servers) { try { p.kill("SIGTERM"); } catch {} }
  await new Promise((r) => setTimeout(r, 1500));
}

async function api(base, method, p, token, body, raw = false) {
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  const hasBody = body !== undefined && body !== null;
  if (hasBody) headers["Content-Type"] = "application/json";
  const r = await fetch(`${base}${p}`, {
    method,
    headers,
    body: hasBody ? JSON.stringify(body) : undefined,
  });
  if (raw) return { status: r.status, buf: Buffer.from(await r.arrayBuffer()), text: await r.text().catch(() => "") };
  const text = await r.text();
  let json = null;
  try { json = JSON.parse(text); } catch { json = { _raw: text }; }
  return { status: r.status, json, text };
}
async function apiRaw(base, method, p, token, body) {
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body !== undefined) headers["Content-Type"] = "application/json";
  const r = await fetch(`${base}${p}`, { method, headers, body: body !== undefined ? JSON.stringify(body) : undefined });
  return { status: r.status, buf: Buffer.from(await r.arrayBuffer()) };
}

function openDb(dbPath) {
  return new Database(dbPath, { readonly: true });
}
function counts(db, clinicId, tables) {
  const out = {};
  for (const t of tables) {
    try {
      const cols = db.prepare(`PRAGMA table_info("${t}")`).all().map((c) => c.name);
      if (t === "clinics") out[t] = db.prepare(`SELECT COUNT(*) n FROM clinics WHERE id = ?`).get(clinicId).n;
      else if (!cols.includes("clinic_id")) out[t] = db.prepare(`SELECT COUNT(*) n FROM "${t}"`).get().n;
      else if (["bill_items", "prescription_items", "walkin_invoice_items", "walkin_estimate_items", "archived_bill_items", "archived_prescription_items"].includes(t)) {
        const parent = { bill_items: ["bills", "bill_id"], prescription_items: ["prescriptions", "prescription_id"], walkin_invoice_items: ["walkin_invoices", "invoice_id"], walkin_estimate_items: ["walkin_estimates", "estimate_id"], archived_bill_items: ["archived_bills", "bill_id"], archived_prescription_items: ["archived_prescriptions", "prescription_id"] }[t];
        out[t] = db.prepare(`SELECT COUNT(*) n FROM "${t}" c JOIN "${parent[0]}" p ON p.id = c."${parent[1]}" WHERE p.clinic_id = ?`).get(clinicId).n;
      } else {
        out[t] = db.prepare(`SELECT COUNT(*) n FROM "${t}" WHERE clinic_id = ?`).get(clinicId).n;
      }
    } catch (e) { out[t] = `ERR:${e.message}`; }
  }
  return out;
}
/** Whole-file per-table totals (no clinic filter) — for backup/restore. */
function totalCounts(db) {
  const tables = db.prepare(`SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name`).all().map((r) => r.name);
  const out = {};
  for (const t of tables) out[t] = db.prepare(`SELECT COUNT(*) n FROM "${t}"`).get().n;
  return out;
}
function allCounts(db, clinicId) {
  const tables = db.prepare(`SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name`).all().map((r) => r.name);
  return counts(db, clinicId, tables);
}
function fkCheck(dbPath) {
  const db = openDb(dbPath);
  try {
    const v = db.prepare("PRAGMA foreign_key_check").all();
    const ic = db.prepare("PRAGMA integrity_check").get();
    return { fk: v, integrity: ic.integrity_check };
  } finally { db.close(); }
}

const LIVE_TABLES = ["clinics", "staff", "inventory_items", "patients", "appointments", "prescriptions", "prescription_items", "bills", "bill_items", "vaccinations", "dewormings", "diagnoses", "procedures", "reminders", "broadcasts", "home_announcements", "app_config", "estimates", "walkin_invoices", "walkin_invoice_items", "walkin_estimates", "walkin_estimate_items", "pet_insurance", "insurance_documents", "insurance_claims"];
const ARCHIVED_TABLES = ["archived_patients", "archived_prescriptions", "archived_prescription_items", "archived_appointments", "archived_bills", "archived_bill_items", "archived_vaccinations", "archived_dewormings", "archived_diagnoses", "archived_procedures", "archived_reminders", "archived_estimates"];

async function main() {
  // ---------- A: fresh DB, demo seed ----------
  console.log("== A. fresh DB + demo seed ==");
  const dbA = `${TMP}/a/petops.db`;
  const baseA = await startServer(dbA, 5111);
  let r = await api(baseA, "POST", "/api/auth/demo", null, {});
  check("demo login 200", r.status === 200, JSON.stringify(r.json)?.slice(0, 200));
  const demoToken = r.json?.token;
  const db = openDb(dbA);
  const demoCounts = counts(db, "clinic-demo", ["patients", "staff", "inventory_items", "appointments", "bills", "vaccinations"]);
  check("demo seed counts 33/23/81/36/53/35", eq(demoCounts, { patients: 33, staff: 23, inventory_items: 81, appointments: 36, bills: 53, vaccinations: 35 }), JSON.stringify(demoCounts));
  db.close();

  // ---------- owner setup + doctor/cashier ----------
  console.log("== owner setup + users ==");
  r = await api(baseA, "POST", "/api/auth/setup", null, { clinicName: "Test Clinic", username: "owner", password: "ownerpass1" });
  check("owner setup 200", r.status === 200, JSON.stringify(r.json)?.slice(0, 200));
  const adminToken = r.json?.token;
  const ownerClinicId = r.json?.doctor?.clinicId;
  check("owner clinic id present", typeof ownerClinicId === "string" && ownerClinicId.length > 0);
  r = await api(baseA, "POST", "/api/users", adminToken, { username: "doc1", password: "docpass1", displayName: "Dr One", role: "doctor" });
  check("create doctor user 200/201", r.status === 200 || r.status === 201, JSON.stringify(r.json)?.slice(0, 200));
  r = await api(baseA, "POST", "/api/auth/login", null, { username: "doc1", password: "docpass1" });
  check("doctor login 200", r.status === 200);
  const doctorToken = r.json?.token;
  r = await api(baseA, "POST", "/api/users", adminToken, { username: "cash1", password: "cashpass1", displayName: "Cash One", role: "cashier" });
  const cashierId = r.json?.id;
  r = await api(baseA, "POST", "/api/auth/login", null, { username: "cash1", password: "cashpass1" });
  const cashierToken = r.json?.token;
  check("cashier login 200", r.status === 200);

  // ---------- negative checks ----------
  console.log("== negative checks (demo / doctor / cashier / anon) ==");
  const negPaths = [
    ["GET", "/api/backup/download", null],
    ["GET", "/api/export", null],
    ["POST", "/api/export", {}],
    ["POST", "/api/import", { bundle: {} }],
    ["GET", "/api/import/templates/patients", null],
    ["POST", "/api/import/patients", { csvText: "id,petName\n" }],
    ["GET", "/api/export/patients", null],
    ["POST", "/api/restore", { fileData: Buffer.from("x").toString("base64") }],
  ];
  for (const [m, p, b] of negPaths) {
    const rd = await api(baseA, m, p, demoToken, b);
    check(`demo ${m} ${p} -> 403`, rd.status === 403, `got ${rd.status}`);
    const rdoc = await api(baseA, m, p, doctorToken, b);
    check(`doctor ${m} ${p} -> 403`, rdoc.status === 403, `got ${rdoc.status}`);
  }
  const rcash = await api(baseA, "GET", "/api/export", cashierToken, null);
  check("cashier GET /api/export -> 403", rcash.status === 403, `got ${rcash.status}`);
  const ranon = await api(baseA, "GET", "/api/export", null, null);
  check("anon GET /api/export -> 401", ranon.status === 401, `got ${ranon.status}`);

  // ---------- backup / restore ----------
  console.log("== backup / restore ==");
  const bak = await apiRaw(baseA, "GET", "/api/backup/download", adminToken);
  check("backup download 200", bak.status === 200, `got ${bak.status}`);
  check("backup is SQLite file", bak.buf.toString("latin1", 0, 16) === "SQLite format 3\0");
  check("backup non-empty", bak.buf.length > 100000, `bytes=${bak.buf.length}`);
  fs.writeFileSync(`${TMP}/backup.petopsbackup`, bak.buf);
  const dbB = `${TMP}/b/petops.db`;
  const baseB = await startServer(dbB, 5112);
  // Restore is called with the TARGET install's own admin token (a
  // fresh install has no session from the backup's install).
  r = await api(baseB, "POST", "/api/auth/setup", null, { clinicName: "Target Clinic", username: "towner", password: "townerpass1" });
  check("B setup 200", r.status === 200);
  const adminTokenB = r.json?.token;
  r = await api(baseB, "POST", "/api/restore", adminTokenB, { fileData: bak.buf.toString("base64") });
  check("restore into fresh DB 200", r.status === 200, JSON.stringify(r.json)?.slice(0, 300));
  const dbAr = openDb(dbA);
  const dbBr = openDb(dbB);
  const countsA = totalCounts(dbAr);
  const countsB = totalCounts(dbBr);
  // activity_logs is excluded: the backup audit row is written into A
  // AFTER the snapshot is taken, so it can never be in the file.
  delete countsA.activity_logs;
  delete countsB.activity_logs;
  check("restore: whole-file per-table counts identical", eq(countsA, countsB), JSON.stringify({ countsA, countsB }));
  const usersA = dbAr.prepare(`SELECT COUNT(*) n FROM users`).get().n;
  const usersB = dbBr.prepare(`SELECT COUNT(*) n FROM users`).get().n;
  check("restore: users identical", usersA === usersB && usersA === 3, `${usersA} vs ${usersB}`);
  dbAr.close(); dbBr.close();
  const fkB = fkCheck(dbB);
  check("restored DB foreign_key_check []", fkB.fk.length === 0, JSON.stringify(fkB.fk));
  check("restored DB integrity ok", fkB.integrity === "ok");

  // ---------- move demo rows into owner clinic (throwaway A only) ----------
  console.log("== move demo rows -> owner clinic (test-only, throwaway A) ==");
  {
    const w = new Database(dbA);
    const tables = w.prepare(`SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'`).all().map((x) => x.name);
    for (const t of tables) {
      const cols = w.prepare(`PRAGMA table_info("${t}")`).all().map((c) => c.name);
      if (cols.includes("clinic_id")) {
        w.prepare(`UPDATE "${t}" SET clinic_id = ? WHERE clinic_id = 'clinic-demo'`).run(ownerClinicId);
      }
    }
    w.close();
  }
  const dbA2 = openDb(dbA);
  const moved = counts(dbA2, ownerClinicId, ["patients", "staff", "inventory_items", "appointments", "bills", "vaccinations"]);
  check("owner clinic now holds demo data", eq(moved, { patients: 33, staff: 23, inventory_items: 81, appointments: 36, bills: 53, vaccinations: 35 }), JSON.stringify(moved));
  const sampleBill = dbA2.prepare(`SELECT id, subtotal, total FROM bills WHERE clinic_id = ? LIMIT 1`).get(ownerClinicId);
  console.log(`  sample bill ${sampleBill.id}: subtotal=${sampleBill.subtotal} total=${sampleBill.total} (integer cents)`);
  dbA2.close();

  // ---------- full JSON export ----------
  console.log("== full JSON export ==");
  r = await api(baseA, "GET", "/api/export", adminToken, null);
  check("full export 200", r.status === 200, `got ${r.status}`);
  const bundle = r.json;
  check("manifest formatVersion 1", bundle?.formatVersion === 1);
  check("manifest isDemo false", bundle?.isDemo === false);
  check("manifest clinicId = owner", bundle?.clinicId === ownerClinicId);
  check("manifest exportedByUserId set", typeof bundle?.exportedByUserId === "string");
  check("export patients 33", bundle?.tables?.patients?.length === 33, `got ${bundle?.tables?.patients?.length}`);
  check("export bills 53", bundle?.tables?.bills?.length === 53);
  check("export has archived section", Array.isArray(bundle?.archived?.archived_reminders) && bundle.archived.archived_reminders.length === 5);
  check("no users/local_sessions/google tables in bundle", !("users" in (bundle?.tables ?? {})) && !("local_sessions" in (bundle?.tables ?? {})) && !("google_calendar_tokens" in (bundle?.tables ?? {})));
  check("clinics row has no password", bundle?.tables?.clinics?.[0] && !("password" in bundle.tables.clinics[0]) && bundle.tables.clinics[0].passwordHashPresent === true);
  const billJson = bundle?.tables?.bills?.find((x) => x.id === sampleBill.id);
  check("bill money is decimal text in bundle", typeof billJson?.subtotal === "string" && /^\d+\.\d{2}$/.test(billJson.subtotal), `subtotal=${billJson?.subtotal}`);
  fs.writeFileSync(`${TMP}/bundle.json`, JSON.stringify(bundle));

  // ---------- full JSON import into empty clinic D ----------
  console.log("== full JSON import into empty clinic ==");
  const dbD = `${TMP}/d/petops.db`;
  const baseD = await startServer(dbD, 5114);
  r = await api(baseD, "POST", "/api/auth/setup", null, { clinicName: "Second Clinic", username: "owner2", password: "ownerpass2" });
  const adminTokenD = r.json?.token;
  const clinicD = r.json?.doctor?.clinicId;
  check("D setup 200", r.status === 200);
  r = await api(baseD, "POST", "/api/import", adminTokenD, { bundle });
  check("full import 200", r.status === 200, JSON.stringify(r.json)?.slice(0, 400));
  const dbA3 = openDb(dbA);
  const dbD3 = openDb(dbD);
  const cA = allCounts(dbA3, ownerClinicId);
  const cD = allCounts(dbD3, clinicD);
  // clinics row: D keeps its own id; counts compare equal anyway (1 row each).
  // Sessions/users/audit are per-install and never exported — excluded.
  for (const k of ["activity_logs", "local_sessions", "users"]) {
    delete cA[k];
    delete cD[k];
  }
  check("import: per-table counts identical", eq(cA, cD), JSON.stringify({ cA, cD }));
  const billD = dbD3.prepare(`SELECT subtotal, total FROM bills WHERE clinic_id = ? AND subtotal = ? AND total = ?`).get(clinicD, sampleBill.subtotal, sampleBill.total);
  check("import: bill integer cents preserved (by value — ids may remap)", !!billD, JSON.stringify(billD));
  const patA = dbA3.prepare(`SELECT pet_name, owner_name FROM patients WHERE clinic_id = ? ORDER BY pet_name LIMIT 3`).all(ownerClinicId);
  const patD = dbD3.prepare(`SELECT pet_name, owner_name FROM patients WHERE clinic_id = ? ORDER BY pet_name LIMIT 3`).all(clinicD);
  check("import: spot-check patients match", eq(patA, patD), JSON.stringify({ patA, patD }));
  dbA3.close(); dbD3.close();
  const fkD = fkCheck(dbD);
  check("imported DB foreign_key_check []", fkD.fk.length === 0, JSON.stringify(fkD.fk));
  check("imported DB integrity ok", fkD.integrity === "ok");

  // ---------- clinic rewrite proof ----------
  console.log("== clinic rewrite proof ==");
  const foreign = JSON.parse(JSON.stringify(bundle));
  foreign.clinicId = "clinic-foreign";
  foreign.tables.patients[0].clinic_id = "clinic-foreign";
  r = await api(baseD, "POST", "/api/import", adminTokenD, { bundle: foreign });
  check("foreign-clinic bundle imports 200", r.status === 200, JSON.stringify(r.json)?.slice(0, 200));
  const dbD4 = openDb(dbD);
  // The first bundle patient may have been remapped to a fresh id on
  // the first import, so prove the rewrite by value, not by id: the
  // patient must exist under the session clinic, and nothing may land
  // under the foreign clinic id.
  const firstPat = foreign.tables.patients[0];
  const rewritten = dbD4.prepare(`SELECT clinic_id FROM patients WHERE pet_name = ? AND owner_name = ? AND clinic_id = ?`).get(firstPat.pet_name, firstPat.owner_name, clinicD);
  check("patient landed under session clinic (by value)", !!rewritten, JSON.stringify(rewritten));
  const foreignRows = dbD4.prepare(`SELECT COUNT(*) n FROM patients WHERE clinic_id = 'clinic-foreign'`).get().n;
  check("no rows land under foreign clinic id", foreignRows === 0);
  dbD4.close();

  // ---------- demo-manifest rejection ----------
  console.log("== demo-manifest rejection ==");
  const demoBundle = JSON.parse(JSON.stringify(bundle));
  demoBundle.isDemo = true;
  r = await api(baseD, "POST", "/api/import", adminTokenD, { bundle: demoBundle });
  check("demo-manifest bundle rejected 400", r.status === 400, `got ${r.status}`);
  const badVersion = JSON.parse(JSON.stringify(bundle));
  badVersion.formatVersion = 99;
  r = await api(baseD, "POST", "/api/import", adminTokenD, { bundle: badVersion });
  check("bad formatVersion rejected 400", r.status === 400, `got ${r.status}`);

  // ---------- CSV templates ----------
  console.log("== CSV templates ==");
  const entities = ["staff", "inventory", "patients", "home_announcements", "broadcasts", "appointments", "prescriptions", "vaccinations", "dewormings", "diagnoses", "procedures", "reminders", "bills", "walkin_invoices", "walkin_estimates", "estimates", "pet_insurance"];
  for (const e of entities) {
    const t = await api(baseD, "GET", `/api/import/templates/${e}`, adminTokenD, null);
    const lines = (t.text || "").split("\r\n").filter(Boolean);
    check(`template ${e} 200 + header + sample`, t.status === 200 && lines.length >= 2, `status=${t.status} lines=${lines.length}`);
  }
  const billsTpl = await api(baseD, "GET", "/api/import/templates/bills", adminTokenD, null);
  const billsLines = billsTpl.text.split("\r\n").filter(Boolean);
  check("bills template: sample line references sample header id", billsLines.length === 3 && billsLines[2].includes("bill-001"), billsTpl.text.slice(0, 300));

  // Real references from D for CSV tests.
  const dbD5 = openDb(dbD);
  const staffRow = dbD5.prepare(`SELECT name FROM staff WHERE clinic_id = ? GROUP BY lower(name) HAVING COUNT(*) = 1 LIMIT 1`).get(clinicD);
  const staffName = staffRow.name;
  const patient = dbD5.prepare(`SELECT id, pet_name, owner_phone FROM patients WHERE clinic_id = ? LIMIT 1`).get(clinicD);
  const barcode = dbD5.prepare(`SELECT barcode FROM inventory_items WHERE clinic_id = ? AND barcode IS NOT NULL AND barcode != '' LIMIT 1`).get(clinicD).barcode;
  console.log(`  refs: staff='${staffName}' patient='${patient.pet_name}|${patient.owner_phone}' barcode='${barcode}'`);
  dbD5.close();

  // ---------- CSV imports ----------
  console.log("== CSV imports ==");
  const postCsv = (entity, csvText) => api(baseD, "POST", `/api/import/${entity}`, adminTokenD, { csvText });

  // staff: valid
  r = await postCsv("staff", `id,name,role,email,phone,isActive\r\n,Test Nurse,nurse,nurse@test.pk,03001111111,true\r\n,Test Vet,doctor,vet@test.pk,03002222222,true\r\n`);
  check("staff CSV valid -> 200 imported 2", r.status === 200 && r.json?.imported === 2, JSON.stringify(r.json)?.slice(0, 300));

  // staff: invalid row (missing role) -> all-or-nothing
  const staffBefore = openDb(dbD).prepare(`SELECT COUNT(*) n FROM staff WHERE clinic_id = ?`).get(clinicD).n;
  r = await postCsv("staff", `id,name,role,email,phone,isActive\r\n,Bad One,,bad@test.pk,03003333333,true\r\n,Good One,doctor,good@test.pk,03004444444,true\r\n`);
  check("staff CSV with bad row -> 400", r.status === 400, `got ${r.status}`);
  check("staff CSV bad row reported per-row", Array.isArray(r.json?.failed) && r.json.failed.length === 1 && r.json.failed[0].row === 2, JSON.stringify(r.json?.failed));
  check("staff CSV all-or-nothing: count unchanged", openDb(dbD).prepare(`SELECT COUNT(*) n FROM staff WHERE clinic_id = ?`).get(clinicD).n === staffBefore);

  // inventory: bad money
  const invBefore = openDb(dbD).prepare(`SELECT COUNT(*) n FROM inventory_items WHERE clinic_id = ?`).get(clinicD).n;
  r = await postCsv("inventory", `id,type,name,price,category,barcode,stockQty,minStock,isActive\r\n,medicine,Valid Item,100.00,Test,,10,1,true\r\n,medicine,Bad Money,abc,Test,,10,1,true\r\n,medicine,Comma Money,"12,50",Test,,10,1,true\r\n`);
  check("inventory CSV bad money -> 400", r.status === 400, `got ${r.status}`);
  check("inventory CSV 2 bad rows reported", Array.isArray(r.json?.failed) && r.json.failed.length === 2, JSON.stringify(r.json?.failed));
  check("inventory CSV all-or-nothing", openDb(dbD).prepare(`SELECT COUNT(*) n FROM inventory_items WHERE clinic_id = ?`).get(clinicD).n === invBefore);

  // inventory: valid (incl. RFC 4180 quoted comma in name)
  r = await postCsv("inventory", `id,type,name,price,category,barcode,stockQty,minStock,isActive\r\ninv-777001,medicine,"Amoxicillin, 250mg capsules",250.50,Antibiotics,777001,50,5,true\r\ninv-777002,medicine,Plain Item,99.99,Test,777002,10,1,true\r\n`);
  check("inventory CSV valid -> 200 imported 2", r.status === 200 && r.json?.imported === 2, JSON.stringify(r.json)?.slice(0, 200));
  const invItem = openDb(dbD).prepare(`SELECT name, price FROM inventory_items WHERE barcode = '777001'`).get();
  check("RFC4180 quoted comma preserved + cents exact", invItem?.name === "Amoxicillin, 250mg capsules" && invItem?.price === 25050, JSON.stringify(invItem));

  // inventory: duplicate-id re-import -> skipped, not failed
  r = await postCsv("inventory", `id,type,name,price,category,barcode,stockQty,minStock,isActive\r\ninv-777001,medicine,"Amoxicillin, 250mg capsules",250.50,Antibiotics,777001,50,5,true\r\ninv-777002,medicine,Plain Item,99.99,Test,777002,10,1,true\r\n`);
  check("inventory re-import -> 200, 0 imported, 2 skipped", r.status === 200 && r.json?.imported === 0 && (r.json?.skipped?.length ?? 0) === 2, JSON.stringify(r.json)?.slice(0, 300));

  // patients: valid with staff-name FK + JSON cells + quoted comma address
  r = await postCsv("patients", `id,petName,species,breed,dob,gender,weight,weightUnit,color,microchipId,neutered,ownerName,ownerPhone,ownerEmail,ownerAddress,ownerAddressStructured,emergencyContact,assignedStaffId,registrationDate,status,medicalAlerts,allergies,chronicConditions,behavioralWarnings,vaccinated,insurance\r\n,CSV Cat,Cat,Persian,2024-01-15,Female,4,kg,White,,true,Test Owner,03005555555,test@x.pk,"12 Main Street, Apt 4","{""street"":""12 Main Street"",""city"":""Islamabad""}","{""name"":""Kin"",""phone"":""03006666666""}",${staffName},2026-03-01,active,"[""allergy: fish""]","[""fish""]",[],[],true,"{""provider"":""PetCare""}"\r\n`);
  check("patients CSV valid -> 200 imported 1", r.status === 200 && r.json?.imported === 1, JSON.stringify(r.json)?.slice(0, 400));
  const csvPat = openDb(dbD).prepare(`SELECT pet_name, owner_address, medical_alerts FROM patients WHERE pet_name = 'CSV Cat'`).get();
  check("patients CSV: comma address + JSON preserved", csvPat?.owner_address === "12 Main Street, Apt 4" && csvPat?.medical_alerts === '["allergy: fish"]', JSON.stringify(csvPat));

  // patients: missing required species -> 400, nothing imported
  r = await postCsv("patients", `id,petName,species,breed,dob,gender,weight,weightUnit,color,microchipId,neutered,ownerName,ownerPhone,ownerEmail,ownerAddress,ownerAddressStructured,emergencyContact,assignedStaffId,registrationDate,status,medicalAlerts,allergies,chronicConditions,behavioralWarnings,vaccinated,insurance\r\n,NoSpecies,,Breed,,,,,,,,,Test Owner,,,,,,${staffName},,,,,,,,\r\n`);
  check("patients CSV missing species -> 400", r.status === 400, `got ${r.status} ${JSON.stringify(r.json?.failed)}`);

  // appointments: bad date + unknown patient
  r = await postCsv("appointments", `id,patientId,scheduledAt,type,assignedStaff,notes,status\r\n,${patient.id},2026-02-30 10:00:00,checkup,${staffName},Bad date,scheduled\r\n,Nobody|00000000000,2026-03-02 10:00:00,checkup,${staffName},Unknown patient,scheduled\r\n`);
  check("appointments CSV bad date + unknown patient -> 400", r.status === 400, `got ${r.status}`);
  check("appointments CSV 2 failures with reasons", Array.isArray(r.json?.failed) && r.json.failed.length === 2, JSON.stringify(r.json?.failed));
  check("appointments CSV all-or-nothing", openDb(dbD).prepare(`SELECT COUNT(*) n FROM appointments WHERE clinic_id = ? AND notes IN ('Bad date','Unknown patient')`).get(clinicD).n === 0);

  // appointments: valid (natural-key patient ref)
  r = await postCsv("appointments", `id,patientId,scheduledAt,type,assignedStaff,notes,status\r\n,${patient.pet_name}|${patient.owner_phone},2026-03-02 10:00:00,checkup,${staffName},CSV appointment,scheduled\r\n`);
  check("appointments CSV natural-key ref -> 200 imported 1", r.status === 200 && r.json?.imported === 1, JSON.stringify(r.json)?.slice(0, 200));

  // vaccinations: valid, money -> cents
  r = await postCsv("vaccinations", `id,patientId,staffId,vaccineName,vaccineId,cost,adminFee,total,adminDate,batch,nextDueDate,category,status,items,quantity,billable\r\n,${patient.id},${staffName},Rabies,,1500.00,200.00,1700.00,2026-03-01,RB-1,2027-03-01,core,completed,[],1,true\r\n`);
  check("vaccinations CSV valid -> 200 imported 1", r.status === 200 && r.json?.imported === 1, JSON.stringify(r.json)?.slice(0, 300));
  const vax = openDb(dbD).prepare(`SELECT cost, admin_fee, total FROM vaccinations WHERE vaccine_name='Rabies' AND clinic_id = ? ORDER BY created_at DESC LIMIT 1`).get(clinicD);
  check("vaccinations money stored as integer cents", vax?.cost === 150000 && vax?.admin_fee === 20000 && vax?.total === 170000, JSON.stringify(vax));

  // prescriptions: JSON medications with commas
  r = await postCsv("prescriptions", `id,patientId,medicineName,staffId,dosage,frequency,duration,date,status,medications,diagnosis,notes\r\n,${patient.id},Amoxicillin,${staffName},250mg,Twice daily,7 days,2026-03-01,active,"[{""name"":""Amoxicillin, 250mg"",""dosage"":""250mg""}]",Infection,Give with food\r\n`);
  check("prescriptions CSV JSON-with-comma -> 200 imported 1", r.status === 200 && r.json?.imported === 1, JSON.stringify(r.json)?.slice(0, 300));

  // bills: valid header + 1 line. Rows are built from the template
  // header itself, so column alignment is exact by construction.
  const billsHeader = billsLines[0].split(",");
  const mkRow = (vals) => billsHeader.map((h) => vals[h] ?? "").join(",") + "\r\n";
  const billCsv2 =
    billsLines[0] + "\r\n" +
    mkRow({ rowType: "bill", id: "csv-bill-001", patientId: patient.id, staffId: staffName, subtotal: "3000.00", discount: "0.00", discountPercent: "0", tax: "0.00", taxPercent: "0", total: "3000.00", paidAmount: "3000.00", balanceAmount: "0.00", status: "paid", date: "2026-03-01", time: "10:00", paymentMode: "cash" }) +
    mkRow({ rowType: "line", lineId: "csv-line-001", billId: "csv-bill-001", inventoryItemId: barcode, description: "Demo Item", category: "medicine", qty: "2", unitPrice: "1500.00", discountPercent: "0", discountAmount: "0.00", lineTotal: "3000.00" });
  r = await postCsv("bills", billCsv2);
  check("bills CSV header+lines -> 200 imported 2", r.status === 200 && r.json?.imported === 2, JSON.stringify(r.json)?.slice(0, 400));
  const billRow = openDb(dbD).prepare(`SELECT total FROM bills WHERE id = 'csv-bill-001'`).get();
  const lineRow = openDb(dbD).prepare(`SELECT unit_price, line_total, qty FROM bill_items WHERE bill_id = 'csv-bill-001'`).get();
  check("bills CSV: totals as integer cents", billRow?.total === 300000 && lineRow?.unit_price === 150000 && lineRow?.line_total === 300000 && lineRow?.qty === 2, JSON.stringify({ billRow, lineRow }));

  // bills: line references unknown bill -> 400, nothing imported
  const ghostCsv = billsLines[0] + "\r\n" +
    mkRow({ rowType: "line", lineId: "csv-line-999", billId: "ghost-bill", inventoryItemId: barcode, description: "Demo Item", category: "medicine", qty: "1", unitPrice: "100.00", discountPercent: "0", discountAmount: "0.00", lineTotal: "100.00" });
  r = await postCsv("bills", ghostCsv);
  check("bills CSV ghost parent -> 400", r.status === 400, `got ${r.status}`);
  check("bills CSV ghost parent: no line landed", openDb(dbD).prepare(`SELECT COUNT(*) n FROM bill_items WHERE id='csv-line-999'`).get().n === 0);

  // Remaining entities: import each template's own sample row (with
  // the FK samples swapped for real references from this clinic).
  console.log("== CSV imports: remaining entities via templates ==");
  const patientRef = `${patient.pet_name}|${patient.owner_phone}`;
  const remaining = ["dewormings", "diagnoses", "procedures", "reminders", "walkin_invoices", "walkin_estimates", "estimates", "pet_insurance", "home_announcements", "broadcasts"];
  for (const e of remaining) {
    const t = await api(baseD, "GET", `/api/import/templates/${e}`, adminTokenD, null);
    let csv = t.text || "";
    csv = csv.split("Ayesha Khan").join(staffName);
    csv = csv.split("Bella|03001234567").join(patientRef);
    csv = csv.split("8901234567890").join(barcode);
    const rr = await postCsv(e, csv);
    check(`${e} template sample import -> 200 imported >= 1`, rr.status === 200 && (rr.json?.imported ?? 0) >= 1, JSON.stringify(rr.json)?.slice(0, 300));
  }
  // reminders: missing required reminderDate -> 400, nothing imported
  {
    const t = await api(baseD, "GET", "/api/import/templates/reminders", adminTokenD, null);
    let csv = (t.text || "").split("Ayesha Khan").join(staffName).split("Bella|03001234567").join(patientRef);
    csv = csv.replace("2026-03-05", "");
    const before = openDb(dbD).prepare(`SELECT COUNT(*) n FROM reminders WHERE clinic_id = ? AND message = 'Rabies booster due'`).get(clinicD).n;
    const rr = await postCsv("reminders", csv);
    check("reminders CSV missing date -> 400", rr.status === 400, `got ${rr.status}`);
    check("reminders CSV all-or-nothing", openDb(dbD).prepare(`SELECT COUNT(*) n FROM reminders WHERE clinic_id = ? AND message = 'Rabies booster due'`).get(clinicD).n === before);
  }

  // CSV export round-trip
  r = await api(baseD, "GET", "/api/export/patients", adminTokenD, null);
  check("CSV export patients 200 + contains CSV Cat", r.status === 200 && (r.text || "").includes("CSV Cat"), `status=${r.status}`);
  r = await api(baseD, "GET", "/api/export/bills", adminTokenD, null);
  check("CSV export bills 200 + contains csv-bill-001", r.status === 200 && (r.text || "").includes("csv-bill-001"), `status=${r.status}`);

  // audit rows exist (export from D once so D holds both kinds)
  const expD = await api(baseD, "GET", "/api/export", adminTokenD, null);
  check("export from D 200 (audit)", expD.status === 200);
  const audit = openDb(dbD).prepare(`SELECT action_type, COUNT(*) n FROM activity_logs WHERE clinic_id = ? GROUP BY action_type`).all(clinicD);
  console.log("  audit rows:", JSON.stringify(audit));
  check("audit has export + import rows", audit.some((x) => x.action_type === "export") && audit.some((x) => x.action_type === "import"));

  const fkD2 = fkCheck(dbD);
  check("final DB foreign_key_check []", fkD2.fk.length === 0, JSON.stringify(fkD2.fk));
  check("final DB integrity ok", fkD2.integrity === "ok");

  console.log(`\n== ${checks} checks, ${failures.length} failures ==`);
  if (failures.length) console.log("FAILED:", failures.join(" | "));
  await stopServers();
  process.exit(failures.length ? 1 : 0);
}

main().catch(async (e) => {
  console.error("HARNESS ERROR:", e);
  await stopServers();
  process.exit(2);
});
