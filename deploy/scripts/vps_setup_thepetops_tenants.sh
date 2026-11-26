#!/usr/bin/env bash
set -euo pipefail

# Usage:
#   ./vps_setup_thepetops_tenants.sh <postgres_container_name> [main_db_name]
# Example:
#   ./vps_setup_thepetops_tenants.sh c6be5972aa97_clinic-companion-postgres PetOps

POSTGRES_CONTAINER="${1:-}"
MAIN_DB="${2:-PetOps}"

if [[ -z "$POSTGRES_CONTAINER" ]]; then
  echo "Usage: $0 <postgres_container_name> [main_db_name]"
  exit 1
fi

echo "[1/5] Backing up existing PostgreSQL (all databases)"
docker exec "$POSTGRES_CONTAINER" sh -lc 'mkdir -p /tmp/thepetops_backup'
docker exec "$POSTGRES_CONTAINER" sh -lc "pg_dumpall -U \"$POSTGRES_USER\" > /tmp/thepetops_backup/pre_thepetops_dumpall_$(date +%F_%H%M%S).sql"

echo "[2/5] Ensuring tenants table exists in main DB: $MAIN_DB"
docker exec -i "$POSTGRES_CONTAINER" psql -U "$POSTGRES_USER" -d "$MAIN_DB" <<'SQL'
CREATE TABLE IF NOT EXISTS tenants (
  clinic_id VARCHAR PRIMARY KEY,
  db_name VARCHAR NOT NULL UNIQUE,
  username VARCHAR UNIQUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_tenants_db_name ON tenants(db_name);
CREATE INDEX IF NOT EXISTS idx_tenants_username ON tenants(username);
SQL

echo "[3/5] Creating dedicated ThePetOps tenant databases"
for idx in $(seq 1 10); do
  i=$(printf "%03d" "$idx")
  DB_NAME="thepetops_db_${i}"
  docker exec -i "$POSTGRES_CONTAINER" psql -U "$POSTGRES_USER" -d postgres <<SQL
SELECT 'CREATE DATABASE ${DB_NAME}'
WHERE NOT EXISTS (SELECT FROM pg_database WHERE datname = '${DB_NAME}')\gexec
SQL
done

echo "[4/5] Seeding clinic login users in each ThePetOps tenant DB"
PASSWORDS=(admin123 admin234 admin345 admin456 admin567 admin678 admin789 admin890 admin901 admin012)

for idx in $(seq 1 10); do
  i=$(printf "%03d" "$idx")
  CLINIC_ID="THEPETOPS-${i}"
  DB_NAME="thepetops_db_${i}"
  USERNAME="THEPETOPS-${i}"
  PASSWORD="${PASSWORDS[$((idx-1))]}"

  docker exec -i "$POSTGRES_CONTAINER" psql -U "$POSTGRES_USER" -d "$DB_NAME" <<SQL
CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS clinics (
  id VARCHAR PRIMARY KEY,
  name TEXT NOT NULL,
  username TEXT NOT NULL UNIQUE,
  password TEXT NOT NULL,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  last_login_at TIMESTAMP
);

INSERT INTO clinics (id, name, username, password, is_active, created_at)
VALUES (
  '${CLINIC_ID}',
  'ThePetOps ${i}',
  '${USERNAME}',
  crypt('${PASSWORD}', gen_salt('bf', 10)),
  true,
  CURRENT_TIMESTAMP
)
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  username = EXCLUDED.username,
  password = EXCLUDED.password,
  is_active = true;
SQL

done

echo "[5/5] Registering tenants in main DB"
docker exec -i "$POSTGRES_CONTAINER" psql -U "$POSTGRES_USER" -d "$MAIN_DB" <<'SQL'
INSERT INTO tenants (clinic_id, db_name, username, created_at, updated_at)
VALUES
  ('THEPETOPS-001', 'thepetops_db_001', 'THEPETOPS-001', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('THEPETOPS-002', 'thepetops_db_002', 'THEPETOPS-002', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('THEPETOPS-003', 'thepetops_db_003', 'THEPETOPS-003', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('THEPETOPS-004', 'thepetops_db_004', 'THEPETOPS-004', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('THEPETOPS-005', 'thepetops_db_005', 'THEPETOPS-005', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('THEPETOPS-006', 'thepetops_db_006', 'THEPETOPS-006', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('THEPETOPS-007', 'thepetops_db_007', 'THEPETOPS-007', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('THEPETOPS-008', 'thepetops_db_008', 'THEPETOPS-008', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('THEPETOPS-009', 'thepetops_db_009', 'THEPETOPS-009', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('THEPETOPS-010', 'thepetops_db_010', 'THEPETOPS-010', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
ON CONFLICT (clinic_id) DO UPDATE SET
  db_name = EXCLUDED.db_name,
  username = EXCLUDED.username,
  updated_at = CURRENT_TIMESTAMP;
SQL

echo "Done. ThePetOps tenant DBs and users are ready."
