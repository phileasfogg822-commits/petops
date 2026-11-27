# PetOps desktop shell — Tauri 2 (Phase B Step 4)

Rust shell + Node 24 sidecar running the same Express server as Phase A
(`server_dist/index.js` + `server/public/`), against a local SQLite file.
Replaces `electron/` (untouched — Phase A stays shippable on `windows-app`).

## Version pins (exact — see `Cargo.toml`, `package.json`)

| Piece | Version | Source |
|---|---|---|
| Tauri core (`tauri` crate) | **2.12.7** (2026-11-18) | tauri.app release notes |
| Tauri CLI (`@tauri-apps/cli`) | **2.12.6** | same release line |
| `tauri-build` | **2.7.6** | dependency of tauri 2.12.7 |
| `tauri-plugin-shell` | **2.6.0** | plugins-workspace, 2026-10-28 |
| `tauri-plugin-opener` | **2.7.3** | plugins-workspace, 2026-11-10 |
| `tauri-plugin-single-instance` | **2.5.5** | plugins-workspace, 2026-10-28 |
| Node sidecar | **24.22.1** | nodejs.org, SHASUMS256-verified |
| Rust | ≥ 1.90 (plugins' MSRV); this VM has 1.100.1 | — |

`Cargo.lock` is committed. Bump a pin only together with its matching
crate/CLI (core 2.12.x ↔ CLI 2.12.x ↔ tauri-build 2.7.x).

## How it works

- Window 1280×800 (min 1024×600), title `PetOps`, opens on bundled
  `frontend/starting.html`, then navigates to `http://127.0.0.1:<port>/`
  once `GET /api/health` returns 200 (120 s deadline, 1 s interval,
  2 s per-request timeout — same numbers as Electron). On failure the
  shell replaces the page in place with the fatal copy (message +
  `%APPDATA%\PetOps\logs` path) and logs the cause to `main.log`.
- **Sidecar:** `bundle.externalBin: ["binaries/node"]` in
  `tauri.conf.json`. The file on disk MUST be named
  `src-tauri/binaries/node-<target-triple>.exe` (e.g.
  `node-x86_64-pc-windows-msvc.exe`) — Tauri errors if it is named
  plain `node.exe`. The Rust call is `app.shell().sidecar("node")`
  (bare name, no `binaries/` prefix — the plugin resolves the triple
  file itself). Spawned with `server_dist/index.js` as its only arg,
  cwd = resource dir, env `NODE_ENV=production`, `PORT=<port>`,
  `PETOPS_DATA_DIR=<data dir>`. Stdout/stderr drain into
  `<data>/logs/server.log`.
- **Port:** 5002, or the next free loopback port if 5002 is taken
  (improvement over Electron, which never did this). The chosen port is
  passed to the sidecar env AND the webview URL, and the
  `on_navigation` allowlist uses it — `getApiUrl()` is origin-based,
  so the client follows.
- **Data dir:** `%APPDATA%\PetOps` exactly (logs, `petops.db`, backups).
  NOT Tauri's default `%APPDATA%\com.petops.app`.
- **Single instance:** `tauri-plugin-single-instance` — a second launch
  restores + focuses the existing window.
- **External links:** `on_navigation` allows only the app origin
  (`127.0.0.1`/`localhost` on the app port), the bundled starting page,
  and `data:` URLs. Everything else (WhatsApp `wa.me`, `mailto:`,
  `tel:`) opens in the system browser via the opener plugin and the
  in-app navigation is cancelled.
- **Shutdown:** the sidecar is killed when the main window is destroyed
  or the app is asked to exit. On Windows this is TerminateProcess —
  Node's SIGTERM handlers never run there anyway — and SQLite WAL
  crash recovery covers a killed server (plan §2).
- **Dev override:** `PETOPS_SERVER_URL=http://127.0.0.1:5002` skips the
  sidecar and loads that URL. Never set in the shipped build.

## Bundle layout (what the installer ships)

`tauri.conf.json` `bundle.resources` uses the **map form** so each
tree lands at a fixed path under the resource dir (`$RESOURCE`):

| Source | Destination in bundle | Why |
|---|---|---|
| `../server_dist` | `server_dist/` | server bundle + staged `node_modules/` (see below) |
| `../server/public` | `server/public/` | Expo web export; the server also resolves it via `__dirname/../server/public` |
| `../assets/images/favicon.png` | `assets/images/favicon.png` | server's `__dirname/../assets/images/favicon.png` |

(The list form would have put `../` sources under
`$RESOURCE/_up_/…` — the map form is what keeps the `server_dist`
layout the server's `__dirname` + `process.cwd()` lookups expect.)

The sidecar binary is NOT a resource — `externalBin` files are placed
next to the main binary by the bundler.

## The server's node_modules (why `stage-tauri-server.mjs` exists)

`npm run server:build` uses esbuild `--packages=external`, so
`server_dist/index.js` requires `express`, `better-sqlite3`, `dotenv`,
`drizzle-orm`, `googleapis`, … from `node_modules` at runtime. Phase A
shipped the whole `node_modules` inside Electron's app.asar; Tauri
ships only listed resources, so CI runs
`node scripts/stage-tauri-server.mjs --clean` after `server:build` to
copy exactly the runtime closure (99 packages, ~40 MB staged) into
`server_dist/node_modules/`, which the map above then includes.
Prunes: `*.d.ts`/`*.map` files, non-Windows `better-sqlite3` prebuilds,
and its build-time `deps/`/`src/`/`binding.gyp`. The staged dir is
gitignored and rebuilt every CI run. `dotenv` is a top-level server
import but was only a transitive dependency — it is now also a direct
dependency in `package.json` (16.4.7, the hoisted version).

## Icons

`src-tauri/icons/` was generated from `assets/images/icon.png`
(710×442, square-padded with transparency): `icon.png` 512×512,
`128x128@2x.png` (256), `128x128.png`, `32x32.png`, `icon.ico`
(256/128/64/48/32/16). Regenerate from the same source if the logo
changes; the NSIS bundle needs the `.ico`.

## Local checks (Linux VM — what can and cannot be proven here)

- `cargo check --target x86_64-pc-windows-msvc` passes (Rust 1.100.1).
  Two local prerequisites, both one-off environment gaps rather than
  code issues: (1) the Tauri build script validates `externalBin`, so a
  placeholder `src-tauri/binaries/node-x86_64-pc-windows-msvc.exe` must
  exist for the check — the real binary is staged by
  `scripts/fetch-node-win-tauri.ps1` in CI (the placeholder is
  gitignored and was removed after the check); (2) the Windows resource
  compiler defaults to `llvm-rc`, which this VM lacks — install
  `binutils-mingw-w64-x86-64` + `gcc-mingw-w64-x86-64` and set
  `RC=x86_64-w64-mingw32-windres` so `embed-resource` uses mingw
  windres instead. Neither affects the Windows CI run (real `rc.exe`
  is present on windows-latest).
- A Linux `cargo check` for the host target is NOT possible here:
  no WebKitGTK dev libraries (`webkit2gtk-4.1` not installed), so the
  `wry` build fails before type-checking. The Windows-target check
  above is the local proof; the real build is CI's.
- The sidecar spawn + health poll logic was verified by running the
  built `server_dist` with system Node on a throwaway SQLite file
  (see Step 4 report): `/api/health` 200, demo login 200, 33 demo
  patients, owner setup, demo reset, 33 patients again.

## CI (`.github/workflows/windows-app-tauri.yml`)

windows-latest · Node 24 · Rust stable + `Swatinem/rust-cache` ·
`npm ci` · `tsc --noEmit` (hard gate) · expo export · `server:build` ·
`write-version-json` · stage server runtime · fetch Node sidecar
(SHASUMS-verified) · headless smoke test (`timeout-minutes: 10`) ·
`npx tauri build` (NSIS) · installer SHA-256 + size · artifact
`petops-windows-installer-tauri`.

Expected artifact: `PetOps Setup 1.0.0.exe` under
`src-tauri/target/release/bundle/nsis/`. Size target **~50–80 MB**
(plan §4); the actual size is only known once CI produces it — if it
lands far above 80 MB the size claim must be re-examined before
delivery. (Staged server runtime alone is ~40 MB on disk pre-compression,
mostly `googleapis` + `drizzle-orm`; NSIS LZMA compresses it.)

## What CI still has to prove (not verifiable on Linux)

- `tauri build` on windows-latest: NSIS installer builds, resources +
  sidecar land in the right places, installer installs per-user with no
  admin prompt, desktop + Start-menu shortcuts appear.
- The installed app on Umar's PC: window opens on the starting page,
  sidecar boots, health poll passes, app loads, demo login works,
  second launch focuses the existing window, WebView2 bootstrapper
  installs the runtime if missing, `window.open`/`Linking.openURL`
  (WhatsApp `wa.me`, `mailto:`, `tel:`) opens the system browser
  instead of a blank Tauri window, file pickers work under WebView2
  (inventory CSV import), `window.print()` shows the Edge print dialog.
- Installer size vs the 50–80 MB target (see above).

## Known deviations from PHASE-B-PLAN.md §3

- §3.3 wrote `Command::sidecar("binaries/node")` — the correct Rust
  call is `sidecar("node")` (bare name; the plugin resolves the
  triple-suffixed file). Verified against the official Tauri sidecar
  docs (`app.shell().sidecar("my-sidecar")`).
- §3.10 listed a "SQLite seed file" as a bundle resource — there is
  none to ship: Step 1 embedded the demo seed as `server/demoSeedSql.ts`,
  compiled into `server_dist/index.js`. Nothing extra is bundled.
- §3.1 fatal page: implemented by replacing the starting page in place
  via `eval(document.write(...))` rather than navigating to a second
  local page, so no guess is needed about which scheme Tauri serves
  `WebviewUrl::App` pages under. The static `frontend/fatal.html`
  copy is kept as documentation of the text.
- Shutdown is a single kill (no 5 s SIGTERM grace): Windows has no
  SIGTERM for the sidecar, and WAL recovery covers the kill (plan §2).
- Capabilities (`capabilities/default.json`) grant the Rust backend
  `shell:allow-spawn` / `shell:allow-execute` scoped to the `binaries/node`
  sidecar with `args: true`, `shell:allow-kill`, and
  `opener:allow-open-url` for `https:`/`http:`/`mailto:`/`tel:`.
  Capabilities gate the Rust backend as well as the webview in Tauri 2,
  so these entries are load-bearing, not decorative.
