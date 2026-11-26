# PetOps desktop shell (Electron)

## What ships

| Piece | Source | Where it lands in the installed app |
|---|---|---|
| Electron shell | `electron/main.js`, `electron/preload.js` | `resources/app/electron/` |
| Express server bundle | `npm run server:build` → `server_dist/index.js` | `resources/app/server_dist/` |
| Web export | `npx expo export -p web --output-dir server/public` | `resources/app/server/public/` |
| Node runtime for the server | `scripts/fetch-node-win.ps1` (Node 24.22.1 win-x64) | `resources/node/node.exe` (extraResources) |
| PostgreSQL 16 binaries | `scripts/fetch-postgres-win.ps1` (EDB binaries ZIP) | `resources/postgres/` (extraResources) |
| App icon | `electron/build/icon.ico` (from `assets/images/icon.png`) | installer + window icon |

## How the server runs (the mechanism)

Electron's `process.execPath` is `electron.exe` — **not** a standalone Node
binary — so `main.js` cannot spawn `node` from Electron itself. It spawns
the **bundled standalone `node.exe`** shipped as an extraResource:

```
resources/node/node.exe  resources/app/server_dist/index.js
```

with `cwd = resources/app`, `NODE_ENV=production`, `PORT=5002`, and
`DATABASE_URL` / `ADMIN_DATABASE_URL` pointing at the embedded Postgres
(see below). The child inherits no other PetOps state; its stdout/stderr go
to `%APPDATA%\PetOps\logs\server.log`.

`utilityProcess.fork` was considered and rejected: it cannot reliably load
a script from inside `app.asar`. A plain `node.exe` has no such problem and
matches the Node 24 ABI that `npm ci` built native modules (bcrypt) against.

## Embedded Postgres

- Binaries: PostgreSQL **16.16-2** Windows x64 binaries ZIP from EDB —
  `https://get.enterprisedb.com/postgresql/postgresql-16.16-2-windows-x64-binaries.zip`
  SHA-256 `add1de261b150e6923266abee293f05050795e73f5356158aee4221a2170c073`
  (official `.sha256` sidecar, verified 2026-11-26; the fetch script re-checks
  both the pinned hash and the live sidecar).
- Layout after unpack (the ZIP wraps everything in a top-level `pgsql/`):
  `resources/postgres/bin/{postgres,initdb,pg_ctl,pg_isready,psql,createdb}.exe`,
  `resources/postgres/lib/*.dll`, `resources/postgres/share/…`.
- First run: `initdb -D %APPDATA%\PetOps\data -U petops -A scram-sha-256`
  with a random 32-byte password written only to
  `%APPDATA%\PetOps\db-password` (mode 0600 where supported). No password or
  credential is ever in the repo or the installer.
- Started on `127.0.0.1:5433` (next free port if taken), readiness via
  `pg_isready`, database `petops` created if missing, stopped with
  `pg_ctl -m fast stop` on quit.
- On Linux dev machines `main.js` prefers the system Postgres 16
  (`/usr/lib/postgresql/16/bin`) if present, else the bundled copy.

## Run in dev (Linux)

```sh
npm ci
npx expo export -p web --output-dir server/public   # or reuse the shipped export
npm run server:build
npm run electron:dev        # needs a local Postgres 16 or resources/postgres
```

`PETOPS_SERVER_URL=http://127.0.0.1:5002` skips the backend entirely and
just loads that URL (run `npm run server:dev` yourself).
`PETOPS_SKIP_DB=1` skips Postgres but still spawns the server.

## Version display

`scripts/write-version-json.js` (run by CI after the export) writes
`server/public/version.json` — `{ version, buildSha, buildDate }` — from
`package.json` + `GITHUB_SHA`. The login footer fetches it same-origin and
shows `PetOps v1.0.0 · build <sha>`; if the file is absent (e.g. the live
website) the footer is unchanged.

## What is NOT verified on Linux (Windows-only)

- The NSIS installer itself (built only by the Windows CI job).
- `initdb` / `pg_ctl` against the EDB Windows binaries.
- The bundled `node.exe` spawn path on Windows.
- SmartScreen / antivirus behaviour, first-run `initdb` time on a real PC.
- Printing via Electron/Chromium and the login collage rendering.
See `.github/workflows/windows-app.yml` for what the Windows run must check.
