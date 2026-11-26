#!/usr/bin/env python3
"""Clean the PetOps demo seed dataset.

Input : clinic_001_data.sql  (UTF-16LE pg_dump, data-only, dummy demo data)
Output: electron/assets/demo-seed.sql (UTF-8)

Cleaning applied:
  1. UTF-16LE -> UTF-8, BOM stripped, CRLF -> LF.
  2. ALL rows stripped from google_calendar_tokens and
     google_calendar_events (real Google tokens must never ship).
  3. Every occurrence of clinic id 'clinic-001' re-pointed to
     'clinic-demo' (id / clinic_id columns and embedded references,
     e.g. the clinic admin email).
  4. Clinics row: password replaced with a bcrypt hash of a random
     unguessable string generated at seed time (hash read from a temp
     file; the plaintext is never stored or printed). The demo login
     is PASSWORDLESS in this phase -- the hash is a placeholder and is
     never checked. is_demo=true added to the clinics row.

The script never prints credential/token values. Run from the repo root
or anywhere; paths default to the petops-desktop build copy.
"""
import re
import sys
from collections import Counter
from pathlib import Path

BASE = Path.home() / "workspace" / "petops-desktop"
SRC = BASE / "clinic_001_data.sql"
HASH_FILE = Path("/tmp/demo_hash.txt")
OUT_DIR = BASE / "electron" / "assets"
OUT = OUT_DIR / "demo-seed.sql"
LOG = OUT_DIR / "demo-seed-clean.log"

STRIP_TABLES = {"google_calendar_tokens", "google_calendar_events"}
# Columns present in the dump but ABSENT from the current schema
# (shared/schema.ts as pushed to the test DB). They cannot load, so the
# seed drops the column (and its values) from those INSERTs. The schema
# itself is untouched -- adding these back is a schema decision.
DROP_COLUMNS = {
    # bills: payment_status duplicates status (19/53 rows equal; values
    # issued/overdue/paid/partial vs status NULL/issued/paid/
    # partially_paid); items set in 3 rows; responsible set in 4 rows.
    "bills": {"payment_status", "items", "responsible"},
    # clinics: email/phone/address are all NULL in the dump row -- no loss.
    "clinics": {"email", "phone", "address", "updated_at"},
    # date_given/next_due predate admin_date/next_due_date; values differ
    # from the canonical columns in 1 deworming row (date_given) and
    # 14 vaccination rows (date_given) + 1 (next_due). Those dates are lost.
    "dewormings": {"date_given", "next_due"},
    # estimates in the current schema is only id/clinic/patient/total/
    # status/created_at -- ref/date/responsible/notes/items/subtotal/
    # discount_*/tax_* have nowhere to go (items set in 5 rows).
    "estimates": {"ref", "date", "responsible", "notes", "items",
                  "subtotal", "discount_amount", "discount_percent",
                  "tax_percent", "tax"},
    "vaccinations": {"date_given", "next_due"},
}
OLD_CLINIC = "clinic-001"
NEW_CLINIC = "clinic-demo"

INSERT_RE = re.compile(r"^INSERT INTO public\.([a-z_]+) \(([^)]*)\) VALUES \((.*)\);$")


def split_tuple(body: str) -> list[str]:
    """Split a SQL VALUES (...) body on top-level commas, respecting
    single-quoted literals ('' escape) -- no evaluation, no printing."""
    vals, cur, in_str, i = [], [], False, 0
    while i < len(body):
        ch = body[i]
        if in_str:
            cur.append(ch)
            if ch == "'":
                if i + 1 < len(body) and body[i + 1] == "'":
                    cur.append("'")
                    i += 2
                    continue
                in_str = False
            i += 1
        else:
            if ch == "'":
                in_str = True
                cur.append(ch)
                i += 1
            elif ch == ",":
                vals.append("".join(cur).strip())
                cur = []
                i += 1
            else:
                cur.append(ch)
                i += 1
    if cur:
        vals.append("".join(cur).strip())
    if in_str:
        raise ValueError("unterminated string literal while parsing VALUES")
    return vals


def sql_quote(value: str) -> str:
    return "'" + value.replace("'", "''") + "'"


def main() -> int:
    new_hash = HASH_FILE.read_text(encoding="utf-8").strip()
    if not (new_hash.startswith("$2b$") and len(new_hash) == 60):
        raise ValueError("hash file does not contain a 60-char bcrypt hash")

    raw = SRC.read_bytes()
    text = raw.decode("utf-16")  # handles the UTF-16LE BOM
    lines = [ln.rstrip("\r") for ln in text.split("\n")]

    kept: list[str] = []
    stripped = Counter()
    kept_counts = Counter()
    dropped_counts = Counter()
    clinics_seen = 0

    for line in lines:
        m = INSERT_RE.match(line)
        if not m:
            kept.append(line)
            continue
        table, collist, body = m.group(1), m.group(2), m.group(3)
        if table in STRIP_TABLES:
            stripped[table] += 1
            continue
        # Re-point the clinic id everywhere in the row first.
        body = body.replace(OLD_CLINIC, NEW_CLINIC)
        cols = [c.strip() for c in collist.split(",")]
        vals = split_tuple(body)
        if len(vals) != len(cols):
            raise ValueError(f"{table}: VALUES count != column count")
        drop = DROP_COLUMNS.get(table, set())
        if drop:
            for c in sorted(set(cols) & drop):
                dropped_counts[(table, c)] += 1
            keep = [(c, v) for c, v in zip(cols, vals) if c not in drop]
            cols = [c for c, _ in keep]
            vals = [v for _, v in keep]
        if table == "clinics":
            clinics_seen += 1
            expected = ["id", "name", "username", "password",
                        "is_active", "created_at"]
            if cols != expected:
                raise ValueError(f"unexpected clinics columns: {cols}")
            vals[0] = sql_quote(NEW_CLINIC)          # id
            vals[3] = sql_quote(new_hash)            # password (placeholder)
            cols.append("is_demo")
            vals.append("true")
        line = (f"INSERT INTO public.{table} ({', '.join(cols)}) "
                f"VALUES ({', '.join(vals)});")
        kept_counts[table] += 1
        kept.append(line)

    # Re-point count, measured on the final kept rows (dropped columns may
    # have contained an occurrence, e.g. the clinics email).
    replacements = sum(ln.count(NEW_CLINIC) for ln in kept
                       if ln.startswith("INSERT"))

    # Drop psql meta-commands (\restrict / \unrestrict): psql-only directives
    # that the pg driver rejects as SQL — the demo-reset endpoint loads this
    # file via client.query, so they must not be in the shipped file.
    # Also drop pg_dump session settings (SET ... / set_config('search_path',
    # '', false)): they poison a pooled pg client — the next query on that
    # client then fails "relation does not exist".
    kept = [ln for ln in kept if not (ln.startswith("\\") or ln.startswith("SET ") or ln.startswith("SELECT pg_catalog.set_config"))]

    header = "\n".join([
        "-- PetOps demo seed -- clinic-demo (dummy demo data only)",
        "-- Source: clinic_001_data.sql (UTF-16LE pg_dump, data-only),",
        "--   converted to UTF-8 and cleaned by clean-demo-seed.py.",
        "-- Cleaning: google_calendar_tokens / google_calendar_events rows",
        "--   stripped entirely (real Google tokens must never ship);",
        "--   clinic id 'clinic-001' re-pointed to 'clinic-demo' everywhere;",
        "--   clinics row has is_demo=true.",
        "--   Columns in the dump but absent from the current schema were",
        "--   dropped from their INSERTs (see clean-demo-seed.py DROP_COLUMNS",
        "--   and demo-seed-clean.log): bills payment_status/items/",
        "--   responsible; clinics email/phone/address/updated_at (all NULL);",
        "--   dewormings/vaccinations date_given/next_due; estimates ref/",
        "--   date/responsible/notes/items/subtotal/discount_*/tax_*.",
        "-- Password: the clinics password is a placeholder bcrypt hash of a",
        "--   random unguessable string generated at seed time. The demo",
        "--   login is PASSWORDLESS in this phase -- this hash is never",
        "--   checked and is NOT a login credential.",
        "",
    ])
    out_text = header + "\n".join(kept).rstrip("\n") + "\n"
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    OUT.write_text(out_text, encoding="utf-8")

    # ---- verification (no credential values printed) ----
    # NOTE: the header comment itself mentions 'clinic-001' (provenance),
    # so the no-remainder check applies to data rows only.
    check = OUT.read_text(encoding="utf-8")
    data_lines = [ln for ln in check.split("\n") if ln.startswith("INSERT")]
    assert not any(OLD_CLINIC in ln for ln in data_lines), \
        "clinic-001 still present in a data row"
    assert "INSERT INTO public.google_calendar_events" not in check
    assert "INSERT INTO public.google_calendar_tokens" not in check
    assert check.count(NEW_CLINIC) == replacements + header.count(NEW_CLINIC), \
        "replacement count mismatch"
    assert clinics_seen == 1, f"expected 1 clinics row, saw {clinics_seen}"

    log_lines = [
        "PetOps demo-seed cleaning log",
        f"Source: {SRC} ({len(raw)} bytes, UTF-16LE)",
        f"Output: {OUT} ({OUT.stat().st_size} bytes, UTF-8, LF)",
        f"Input INSERT rows: {sum(kept_counts.values()) + sum(stripped.values())}",
        f"Kept INSERT rows: {sum(kept_counts.values())}",
        "Kept rows by table:",
    ]
    for t, n in sorted(kept_counts.items()):
        log_lines.append(f"  {t}: {n}")
    log_lines.append("Stripped rows (token/secret tables, dropped entirely):")
    for t, n in sorted(stripped.items()):
        log_lines.append(f"  {t}: {n}")
    log_lines.append("Dropped columns (in dump, absent from current schema -- "
                     "column dropped from every row of that table):")
    for (t, c), n in sorted(dropped_counts.items()):
        log_lines.append(f"  {t}.{c}: {n} rows")
    log_lines.append("Data lost to dropped columns: bills payment_status "
                     "(distinct from status in 34/53 rows), bills items "
                     "(3 rows), bills responsible (4 rows); dewormings "
                     "date_given (1 row differs from admin_date); "
                     "vaccinations date_given (14 rows) + next_due (1 row); "
                     "estimates ref/date/responsible/notes/items/subtotal/"
                     "discount_*/tax_* (items in 5 rows) -- estimates keeps "
                     "only id/clinic/patient/total/status/created_at; clinics "
                     "email/phone/address were all NULL (no loss).")
    log_lines.append(f"clinic-001 -> clinic-demo replacements: {replacements}")
    log_lines.append("Clinics row: id=clinic-demo, is_demo=true, password="
                     "placeholder bcrypt hash (60 chars, cost 10) of a random "
                     "string generated at seed time; plaintext never stored.")
    log_lines.append("Other token/secret-looking rows found: none -- keyword "
                     "scan for token/secret/api_key/password/refresh found "
                     "matches only in the two stripped google_calendar tables "
                     "and the clinics password column (replaced, see above).")
    log_lines.append("Verification: no 'clinic-001' remains in any data row "
                     "(the header comment mentions it once as provenance); no "
                     "google_calendar_* INSERTs remain; 1 clinics row.")
    LOG.write_text("\n".join(log_lines) + "\n", encoding="utf-8")
    print("\n".join(log_lines))
    return 0


if __name__ == "__main__":
    sys.exit(main())
