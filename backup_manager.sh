#!/usr/bin/env bash
set -euo pipefail

APP_DIR="/opt/apps/app2"
BACKUP_DIR="${APP_DIR}/backup"
COMPOSE_FILE="${APP_DIR}/docker-compose.yml"
RETENTION_DAYS=7
TS="$(date +%Y%m%d_%H%M%S)"
RUN_DIR="${BACKUP_DIR}/.tmp_${TS}"
ARCHIVE="${BACKUP_DIR}/clinic_companion_app2_backup_${TS}.tar.gz"

if [[ -f "${APP_DIR}/.env" ]]; then
  set -a
  source "${APP_DIR}/.env"
  set +a
fi

PGUSER="${POSTGRES_USER:-AdminPetOps}"

mkdir -p "$BACKUP_DIR" "$RUN_DIR"

echo "[$(date)] Starting app2 backup..."

CONTAINER="$(docker compose -f "$COMPOSE_FILE" ps -q postgres)"
if [[ -z "$CONTAINER" ]]; then
  echo "[$(date)] ERROR: app2 postgres container not found"
  exit 1
fi

# Always include PetOps + admindb
DBS=("PetOps" "admindb")

# Pull tenant DB names dynamically from PetOps.tenants
while IFS= read -r db; do
  [[ -n "$db" ]] && DBS+=("$db")
done < <(
  docker exec "$CONTAINER" psql -U "$PGUSER" -d PetOps -At -c \
  "SELECT DISTINCT db_name FROM tenants WHERE db_name IS NOT NULL ORDER BY 1;"
)

# Deduplicate
mapfile -t DBS < <(printf "%s\n" "${DBS[@]}" | awk '!seen[$0]++')

# Manifest for visibility
printf "timestamp=%s\n" "$TS" > "${RUN_DIR}/manifest.txt"
printf "databases:\n" >> "${RUN_DIR}/manifest.txt"

for db in "${DBS[@]}"; do
  exists="$(docker exec "$CONTAINER" psql -U "$PGUSER" -d postgres -At -c "SELECT 1 FROM pg_database WHERE datname='${db}' LIMIT 1;")"
  if [[ "$exists" == "1" ]]; then
    echo "[$(date)] Dumping ${db}..."
    docker exec "$CONTAINER" pg_dump -U "$PGUSER" -d "$db" -F c > "${RUN_DIR}/${db}.dump"
    echo " - ${db}" >> "${RUN_DIR}/manifest.txt"
  else
    echo "[$(date)] WARNING: ${db} not found, skipping"
  fi
done

tar -czf "$ARCHIVE" -C "$RUN_DIR" .
rm -rf "$RUN_DIR"

echo "[$(date)] Created: $ARCHIVE ($(du -h "$ARCHIVE" | awk '{print $1}'))"

# Keep last 7 days; delete on day 8 right after new backup
find "$BACKUP_DIR" -maxdepth 1 -type f -name "clinic_companion_app2_backup_*.tar.gz" -mtime +6 -print -delete

# Cleanup stale temp dirs left by interrupted runs
find "$BACKUP_DIR" -maxdepth 1 -type d -name ".tmp_*" -mtime +1 -exec rm -rf {} +

echo "[$(date)] Backup complete."