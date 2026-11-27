#!/usr/bin/env python3
"""Convert the Phase A Postgres demo seed to SQLite.

Reads electron/assets/demo-seed.sql (pg_dump output, 376 INSERTs) and writes
server/demoSeedSql.ts exporting DEMO_SEED_SQL (a single SQLite script) plus
DEMO_SEED_COUNTS. The conversion is mechanical and column-aware:

- `public.` schema prefixes stripped.
- Boolean literals true/false -> 1/0.
- numeric(10,2) money columns -> INTEGER cents (x100, exact via Decimal).
- numeric(5,2) percent columns -> INTEGER hundredths of a percent (x100).
- Timestamps stay TEXT ISO strings; JSON columns stay JSON text.
- INSERTs are reordered parents-first (clinics, staff, inventory, patients,
  then children) so the script also loads with foreign_keys=ON.
- No gen_random_uuid / ON CONFLICT / COPY in the source (verified); the
  converter refuses to run if any appear.

Usage: python3 scripts/convert-demo-seed-sqlite.py
Re-run after any change to electron/assets/demo-seed.sql.
"""
import json
import re
import sys
from decimal import Decimal
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "electron" / "assets" / "demo-seed.sql"
DST = ROOT / "server" / "demoSeedSql.ts"

# Money (numeric(10,2)) and percent (numeric(5,2)) columns per table.
# Both map to INTEGER hundredths in SQLite (cents / hundredths of a percent).
NUMERIC_COLUMNS = {
    "inventory_items": {"price"},
    "prescription_items": {"unit_price", "line_total"},
    "archived_prescription_items": {"unit_price", "line_total"},
    "bills": {"subtotal", "discount", "discount_percent", "tax", "tax_percent",
              "total", "paid_amount", "balance_amount",
              "insurance_coverage_percent", "insurance_claim_amount"},
    "archived_bills": {"subtotal", "discount", "discount_percent", "tax", "tax_percent",
                       "total", "paid_amount", "balance_amount",
                       "insurance_coverage_percent", "insurance_claim_amount"},
    "bill_items": {"unit_price", "discount_percent", "discount_amount", "line_total"},
    "archived_bill_items": {"unit_price", "discount_percent", "discount_amount", "line_total"},
    "walkin_invoices": {"subtotal", "discount", "discount_percent", "tax", "tax_percent",
                        "total", "paid_amount", "balance_amount",
                        "insurance_coverage_percent", "insurance_claim_amount"},
    "walkin_invoice_items": {"unit_price", "discount_percent", "discount_amount", "line_total"},
    "walkin_estimates": {"subtotal", "discount", "discount_percent", "tax", "tax_percent", "total"},
    "walkin_estimate_items": {"unit_price", "discount_percent", "discount_amount", "line_total"},
    "vaccinations": {"cost", "admin_fee", "total"},
    "archived_vaccinations": {"cost", "admin_fee", "total"},
    "dewormings": {"cost", "admin_fee"},
    "archived_dewormings": {"cost", "admin_fee"},
    "estimates": {"total"},
    "archived_estimates": {"total"},
}

# Parents before children (matches the FK graph in shared/schema.ts).
TABLE_ORDER = [
    "clinics", "staff", "inventory_items", "patients",
    "appointments", "prescriptions", "prescription_items",
    "bills", "bill_items",
    "vaccinations", "dewormings", "diagnoses", "procedures",
    "reminders", "archived_reminders", "estimates",
    "walkin_invoices", "walkin_invoice_items",
    "walkin_estimates", "walkin_estimate_items",
    "archived_patients", "archived_prescriptions", "archived_prescription_items",
    "archived_bills", "archived_bill_items",
    "archived_appointments", "archived_vaccinations", "archived_dewormings",
    "archived_diagnoses", "archived_procedures", "archived_estimates",
]


def split_values(s: str) -> list[str]:
    """Split a VALUES (...) list on top-level commas (quote-aware)."""
    out, cur, quoted, i = [], "", False, 0
    while i < len(s):
        c = s[i]
        if quoted:
            if c == "'":
                if i + 1 < len(s) and s[i + 1] == "'":
                    cur += "''"
                    i += 2
                    continue
                quoted = False
                cur += c
                i += 1
                continue
            cur += c
            i += 1
            continue
        if c == "'":
            quoted = True
            cur += c
            i += 1
            continue
        if c == ",":
            out.append(cur.strip())
            cur = ""
            i += 1
            continue
        cur += c
        i += 1
    out.append(cur.strip())
    return out


def convert_value(table: str, column: str, value: str) -> str:
    if value == "NULL":
        return "NULL"
    if value == "true":
        return "1"
    if value == "false":
        return "0"
    if column in NUMERIC_COLUMNS.get(table, set()):
        # Unquoted decimal literal -> exact integer hundredths.
        cents = int((Decimal(value) * 100).to_integral_value())
        return str(cents)
    return value


def main() -> int:
    src = SRC.read_text(encoding="utf-8")
    for forbidden in ("gen_random_uuid", "ON CONFLICT", "COPY ", "\\COPY"):
        if forbidden in src:
            print(f"REFUSING: source contains {forbidden!r}", file=sys.stderr)
            return 1

    pat = re.compile(r"INSERT INTO public\.(\w+) \(([^)]*)\) VALUES \((.*)\);$")
    grouped: dict[str, list[str]] = {}
    counts: dict[str, int] = {}
    for line in src.splitlines():
        if not line.startswith("INSERT"):
            continue
        m = pat.match(line)
        if not m:
            print(f"UNPARSED INSERT: {line[:160]}", file=sys.stderr)
            return 1
        table, cols, vals = m.group(1), [c.strip() for c in m.group(2).split(",")], m.group(3)
        values = split_values(vals)
        if len(values) != len(cols):
            print(f"COLUMN/VALUE MISMATCH in {table}: {len(cols)} vs {len(values)}", file=sys.stderr)
            return 1
        converted = [convert_value(table, col, v) for col, v in zip(cols, values)]
        stmt = f"INSERT INTO {table} ({', '.join(cols)}) VALUES ({', '.join(converted)});"
        grouped.setdefault(table, []).append(stmt)
        counts[table] = counts.get(table, 0) + 1

    unknown = [t for t in grouped if t not in TABLE_ORDER]
    if unknown:
        print(f"TABLES WITH NO ORDER (appended last): {unknown}", file=sys.stderr)
    ordered = [t for t in TABLE_ORDER if t in grouped] + unknown
    statements = [s for t in ordered for s in grouped[t]]

    header = (
        "// GENERATED by scripts/convert-demo-seed-sqlite.py from\n"
        "// electron/assets/demo-seed.sql — do not hand-edit. Re-run the\n"
        "// converter after any change to the source seed.\n"
        "//\n"
        "// SQLite conversion: booleans 0/1, money + percents as INTEGER\n"
        "// hundredths (cents / hundredths of a percent), timestamps TEXT ISO,\n"
        "// JSON columns JSON text, INSERTs ordered parents-first.\n"
        "// Demo clinic id is 'clinic-demo' (is_demo = 1).\n"
    )
    body = (
        header
        + f"export const DEMO_SEED_COUNTS: Record<string, number> = {json.dumps(counts, indent=2, sort_keys=True)};\n\n"
        + f"export const DEMO_SEED_SQL: string = {json.dumps(chr(10).join(statements), indent=2)};\n"
    )
    DST.write_text(body, encoding="utf-8")
    total = sum(counts.values())
    print(f"wrote {DST} ({total} INSERTs across {len(counts)} tables)")
    for t in ordered:
        print(f"  {t}: {counts[t]}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
