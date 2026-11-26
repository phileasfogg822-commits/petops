# Upload + Safe Migration Guide (Existing `app2` Folder)

This guide does exactly what you asked:

- upload full app code into existing `app2` folder
- include `.env` and docker compose
- keep PostgreSQL data safe (no loss)
- create a fully separate ThePetOps tenant set
- seed usernames `THEPETOPS-001` to `THEPETOPS-010`

## 0) Preconditions

- You already have `app2` folder on VPS.
- Existing PostgreSQL container is running on port `5432`.
- New app container should run on `5004`.

---

## 1) Upload Full App To Existing `app2` Folder

### Option A (recommended): `rsync` from local machine

From your local machine:

```bash
rsync -avz --delete \
  --exclude '.git' \
  --exclude 'node_modules' \
  --exclude '.expo' \
  --exclude 'dist' \
  ./ deploy@YOUR_VPS_IP:/opt/apps/app2/
```

### Option B: tar + scp

From local:

```bash
tar --exclude='.git' --exclude='node_modules' --exclude='.expo' --exclude='dist' -czf app2_upload.tgz .
scp app2_upload.tgz deploy@YOUR_VPS_IP:/opt/apps/app2/
```

On VPS:

```bash
cd /opt/apps/app2
tar -xzf app2_upload.tgz
rm -f app2_upload.tgz
```

---

## 2) Put `.env` In Place

On VPS, create `/opt/apps/app2/.env`:

```env
POSTGRES_USER=AdminPetOps
POSTGRES_PASSWORD=YOUR_REAL_DB_PASSWORD
POSTGRES_DB=PetOps

DATABASE_URL=postgresql://AdminPetOps:YOUR_REAL_DB_PASSWORD@host.docker.internal:5432/PetOps
ADMIN_DATABASE_URL=postgresql://AdminPetOps:YOUR_REAL_DB_PASSWORD@host.docker.internal:5432/admindb

NODE_ENV=production
PORT=5000
ALLOWED_ORIGINS=https://thepetops.com,https://www.thepetops.com
EXPO_PUBLIC_API_URL=https://www.thepetops.com

SUPER_ADMIN_USERNAME=superadmin
SUPER_ADMIN_PASSWORD=CHANGE_THIS
```

Notes:

- This app container maps to `127.0.0.1:5004` via compose, but app `PORT` remains `5000` inside container.
- Keep DB host as `host.docker.internal:5432` for your current VPS setup.

---

## 3) Ensure PostgreSQL Data Is Safe (Backup First)

On VPS:

```bash
docker ps --format 'table {{.Names}}\t{{.Image}}'
```

Find postgres container name, then:

```bash
POSTGRES_CONTAINER=<your_postgres_container_name>

docker exec "$POSTGRES_CONTAINER" sh -lc 'mkdir -p /tmp/thepetops_backup'
docker exec "$POSTGRES_CONTAINER" sh -lc 'pg_dumpall -U "$POSTGRES_USER" > /tmp/thepetops_backup/pre_thepetops_dumpall.sql'
```

This is your rollback safety net.

---

## 4) Create Separate ThePetOps Databases + Users

On VPS:

```bash
cd /opt/apps/app2
chmod +x deploy/scripts/vps_setup_thepetops_tenants.sh

# Replace with your actual postgres container name and main DB name
./deploy/scripts/vps_setup_thepetops_tenants.sh <postgres_container_name> PetOps
```

What this does:

- creates `thepetops_db_001` ... `thepetops_db_010`
- creates/updates login users in each tenant DB:
  - `THEPETOPS-001` / `admin123`
  - `THEPETOPS-002` / `admin234`
  - `THEPETOPS-003` / `admin345`
  - `THEPETOPS-004` / `admin456`
  - `THEPETOPS-005` / `admin567`
  - `THEPETOPS-006` / `admin678`
  - `THEPETOPS-007` / `admin789`
  - `THEPETOPS-008` / `admin890`
  - `THEPETOPS-009` / `admin901`
  - `THEPETOPS-010` / `admin012`
- registers these tenant mappings in `PetOps.tenants`

---

## 5) Start New App On Port `5004`

On VPS:

```bash
cd /opt/apps/app2/deploy
docker compose -f docker-compose.vps-app-only-5004.yml up -d --build
```

Verify:

```bash
docker ps | grep thepetops-app-5004
curl http://127.0.0.1:5004/api/health
```

---

## 6) Keep Existing Data Safe

Do **not** run:

- `docker compose down -v`
- `docker volume rm ...`
- `DROP DATABASE ...` on existing databases

Do run only additive operations (as above), so old app data is untouched.

---

## 7) Quick Rollback

If needed:

```bash
cd /opt/apps/app2/deploy
docker compose -f docker-compose.vps-app-only-5004.yml down
```

And restore DB from backup only if absolutely required.
