# VPS Step 3 For Existing Server Stack

Use this when the VPS already has:

- PostgreSQL running in Docker on host port `5432`
- Nginx container already serving `80/443`
- Another app already using ports `5000` and `5001`

For this app, use only a new app container on `5004`.

## Recommendation

Do **not** put the new app inside the old `/opt/apps/app1` project.

Use a separate folder such as:

```bash
/opt/apps/thepetops
```

This keeps the new deployment isolated from the old one.

## Why 5432 and not 5433?

`5433` in this repo was only a local-machine convenience mapping.

On your VPS, the existing PostgreSQL is already available on `5432`, so the new app should use that.

## Folder Setup

```bash
su deploy
mkdir -p /opt/apps/thepetops
cd /opt/apps/thepetops
```

Put the repo contents there.

## .env

Create `/opt/apps/thepetops/.env` like this:

```env
POSTGRES_USER=AdminPetOps
POSTGRES_PASSWORD=YOUR_REAL_PASSWORD
POSTGRES_DB=PetOps

DATABASE_URL=postgresql://AdminPetOps:YOUR_REAL_PASSWORD@host.docker.internal:5432/PetOps
ADMIN_DATABASE_URL=postgresql://AdminPetOps:YOUR_REAL_PASSWORD@host.docker.internal:5432/admindb

NODE_ENV=production
PORT=5000
ALLOWED_ORIGINS=https://thepetops.com,https://www.thepetops.com
EXPO_PUBLIC_API_URL=https://www.thepetops.com

SUPER_ADMIN_USERNAME=superadmin
SUPER_ADMIN_PASSWORD=YOUR_SUPER_ADMIN_PASSWORD
```

## Start Only The New App On 5004

```bash
cd /opt/apps/thepetops/deploy
docker compose -f docker-compose.vps-app-only-5004.yml up -d --build
```

## Verify

```bash
docker ps
docker logs -f thepetops-app-5004
curl http://127.0.0.1:5004/api/health
```

Expected result:

```json
{"status":"ok","timestamp":"...","database":"connected"}
```

## Should You Create A Separate Container?

Yes:

- separate app container: **yes**
- separate app folder: **yes**
- separate postgres container: **no**, not needed right now

## Important Security Note

Your current PostgreSQL is exposed publicly on `0.0.0.0:5432`.

That is not ideal for production. It should be restricted by firewall or rebound to localhost later.

For now, this app-only setup will still work.