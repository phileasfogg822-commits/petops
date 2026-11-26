/**
 * PetOps desktop shell — Electron main process.
 *
 * What it does, in order:
 *   1. Single-instance lock (a second launch focuses the running window).
 *   2. Finds the bundled PostgreSQL 16 binaries (resources/postgres/bin on
 *      Windows; /usr/lib/postgresql/16/bin on Linux if present, else the
 *      bundled copy) and, on first run, runs initdb into the per-user data
 *      dir (app.getPath('userData')/data — %APPDATA%\PetOps\data on Windows)
 *      with a random superuser password stored ONLY in userData
 *      (db-password, mode 0600 where the OS supports it — never in the repo
 *      or the installer).
 *   3. Starts postgres on 127.0.0.1 (port 5433, or the next free port),
 *      waits for pg_isready, creates database `petops` if missing.
 *   4. Spawns the Express server (server_dist/index.js) as a child process
 *      using a BUNDLED standalone Node binary — NOT Electron's node
 *      (process.execPath is electron.exe, not a usable node binary).
 *      The Node binary is fetched by scripts/fetch-node-win.ps1 in CI and
 *      shipped as extraResources: resources/node/node.exe (Windows).
 *      In dev on Linux it falls back to the system `node` on PATH.
 *   5. Polls GET http://127.0.0.1:5002/api/health until 200, showing a
 *      "starting…" screen meanwhile, then loads the app in a 1280x800
 *      window. All external links open in the system browser.
 *   6. On quit: stops the server child, then `pg_ctl stop`, then quits.
 *
 * Dev overrides (never used in the shipped build):
 *   PETOPS_SERVER_URL=http://127.0.0.1:5002  — skip postgres + server
 *     spawn entirely and just load that URL (run the dev server yourself).
 *   PETOPS_SKIP_DB=1                         — skip postgres, still spawn
 *     the server (server must reach a DB some other way).
 *
 * NOTE: /api/health currently returns a hardcoded "connected" (see
 * server/index.ts setupHealthCheck). The poll here only proves the HTTP
 * server answers; a real DB check in /api/health is parent-agent scope.
 */
'use strict';

const { app, BrowserWindow, shell, ipcMain } = require('electron');
const { spawn, execFile } = require('child_process');
const crypto = require('crypto');
const fs = require('fs');
const http = require('http');
const net = require('net');
const path = require('path');

const APP_PORT = 5002;
const PG_PORT_START = 5433;
const PG_DB = 'petops';
const PG_USER = 'petops';
const HEALTH_TIMEOUT_MS = 120_000;
const HEALTH_INTERVAL_MS = 1000;
const PG_READY_TIMEOUT_MS = 60_000;

let mainWindow = null;
let serverChild = null;
let pgPort = PG_PORT_START;
let pgStartedByUs = false;
let shuttingDown = false;
let pgBinDir = null;
let dbPassword = null;

// ---------------------------------------------------------------- logging
const userDataDir = app.getPath('userData');
const logDir = path.join(userDataDir, 'logs');
fs.mkdirSync(logDir, { recursive: true });
const logFile = path.join(logDir, 'main.log');
const logStream = fs.createWriteStream(logFile, { flags: 'a' });
function log(...args) {
  const line = `[${new Date().toISOString()}] ${args.map(String).join(' ')}`;
  console.log(line);
  logStream.write(line + '\n');
}
process.on('uncaughtException', (err) => log('UNCAUGHT', err && err.stack || err));

// ------------------------------------------------------------- paths
function projectRoot() {
  // Packaged: resources/app; dev: <repo>/electron/..
  return app.isPackaged ? app.getAppPath() : path.join(__dirname, '..');
}
function resourcesDir() {
  return app.isPackaged ? process.resourcesPath : path.join(__dirname, '..', 'resources');
}

// ------------------------------------------------------------- helpers
function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
function run(cmd, args, opts = {}) {
  return new Promise((resolve, reject) => {
    // opts.stdio defaults to 'pipe'; callers that spawn a daemon
    // (pg_ctl start) pass 'ignore' — see startPostgres.
    execFile(cmd, args, { ...opts, windowsHide: true }, (err, stdout, stderr) => {
      if (err) {
        err.stdout = stdout;
        err.stderr = stderr;
        reject(err);
      } else {
        resolve({ stdout, stderr });
      }
    });
  });
}
function findFreePort(start) {
  return new Promise((resolve) => {
    const tryPort = (port) => {
      const srv = net.createServer();
      srv.once('error', () => tryPort(port + 1));
      srv.once('listening', () => srv.close(() => resolve(port)));
      srv.listen(port, '127.0.0.1');
    };
    tryPort(start);
  });
}

// ------------------------------------------------------------- postgres
function resolvePostgresBinDir() {
  const bundled = path.join(resourcesDir(), 'postgres', 'bin');
  if (process.platform === 'linux') {
    const systemPg = '/usr/lib/postgresql/16/bin';
    if (fs.existsSync(path.join(systemPg, 'postgres'))) return systemPg;
  }
  return bundled;
}

function getOrCreateDbPassword() {
  const pwFile = path.join(userDataDir, 'db-password');
  if (fs.existsSync(pwFile)) {
    return fs.readFileSync(pwFile, 'utf8').trim();
  }
  const pw = crypto.randomBytes(32).toString('base64');
  fs.writeFileSync(pwFile, pw + '\n', { mode: 0o600 });
  try { fs.chmodSync(pwFile, 0o600); } catch { /* Windows has no POSIX modes */ }
  log('Generated new local database password (stored in userData only).');
  return pw;
}

async function initPostgresIfNeeded(dataDir, password) {
  if (fs.existsSync(path.join(dataDir, 'PG_VERSION'))) {
    log('Postgres data dir already initialised:', dataDir);
    return;
  }
  fs.mkdirSync(dataDir, { recursive: true });
  const pwFile = path.join(userDataDir, 'db-password');
  log('First run: initdb into', dataDir);
  // --auth=scram-sha-256 so loopback connections need the password.
  await run(path.join(pgBinDir, 'initdb'), [
    '-D', dataDir,
    '-U', PG_USER,
    '-E', 'UTF8',
    '-A', 'scram-sha-256',
    '--pwfile=' + pwFile,
  ]);
  log('initdb complete.');
}

async function startPostgres(dataDir) {
  const logPath = path.join(logDir, 'postgres.log');
  // Unix-socket dir inside userData: the system default (/var/run/postgresql
  // on Linux) is not writable by an unprivileged app user, and the spike
  // proved postgres then fails at startup with "could not create lock file".
  // On Windows -k is ignored (no Unix sockets) — harmless to pass.
  const socketDir = path.join(userDataDir, 'sockets');
  fs.mkdirSync(socketDir, { recursive: true });
  await run(path.join(pgBinDir, 'pg_ctl'), [
    '-D', dataDir,
    '-l', logPath,
    '-o', `-h 127.0.0.1 -p ${pgPort} -k ${socketDir}`,
    '-w',
    'start',
  ], {
    // stdio 'ignore': pg_ctl spawns the postgres daemon, which inherits
    // any pipe handle execFile creates. A piped stdout would then never
    // see EOF while the server lives, so the wait for pg_ctl would hang
    // forever — exactly what hung the CI smoke test for 45+ minutes
    // (scripts/smoke-test-win.ps1, same trap in PowerShell). With stdio
    // ignored there is no pipe to hold open; the server's own output
    // goes to postgres.log via -l, and pg_ctl -w times out on its own
    // after 60s if the server fails to start.
    stdio: 'ignore',
  });
  pgStartedByUs = true;
  log(`Postgres started on 127.0.0.1:${pgPort} (log: ${logPath})`);
}

async function waitForPostgres() {
  const deadline = Date.now() + PG_READY_TIMEOUT_MS;
  while (Date.now() < deadline) {
    try {
      await run(path.join(pgBinDir, 'pg_isready'), ['-h', '127.0.0.1', '-p', String(pgPort)]);
      return;
    } catch {
      await sleep(1000);
    }
  }
  throw new Error(`Postgres did not become ready on port ${pgPort} within ${PG_READY_TIMEOUT_MS / 1000}s`);
}

async function ensureDatabase() {
  const env = { ...process.env, PGPASSWORD: dbPassword };
  try {
    await run(path.join(pgBinDir, 'createdb'), ['-h', '127.0.0.1', '-p', String(pgPort), '-U', PG_USER, PG_DB], { env });
    log(`Created database ${PG_DB}.`);
  } catch (err) {
    if (String(err.stderr || err.message).includes('already exists')) {
      log(`Database ${PG_DB} already exists.`);
    } else {
      throw err;
    }
  }
}

async function stopPostgres() {
  if (!pgStartedByUs) return;
  pgStartedByUs = false;
  try {
    const dataDir = path.join(userDataDir, 'data');
    await run(path.join(pgBinDir, 'pg_ctl'), ['-D', dataDir, '-m', 'fast', '-w', 'stop']);
    log('Postgres stopped.');
  } catch (err) {
    log('pg_ctl stop failed (may already be stopped):', err.message);
  }
}

// ------------------------------------------------------------- server child
function resolveNodeBinary() {
  // Windows packaged build: bundled standalone node (extraResources).
  if (process.platform === 'win32') {
    const bundled = path.join(resourcesDir(), 'node', 'node.exe');
    if (fs.existsSync(bundled)) return bundled;
    throw new Error(
      'Bundled node.exe not found at ' + bundled +
      ' — the installer must ship resources/node/node.exe (see scripts/fetch-node-win.ps1).',
    );
  }
  // Linux/mac dev or packaged: bundled node if present, else system node.
  const bundled = path.join(resourcesDir(), 'node', 'bin', 'node');
  if (fs.existsSync(bundled)) return bundled;
  return 'node'; // resolved from PATH
}

function serverEnv() {
  const dbUrl = `postgresql://${PG_USER}:${encodeURIComponent(dbPassword)}@127.0.0.1:${pgPort}/${PG_DB}`;
  return {
    ...process.env,
    NODE_ENV: 'production',
    PORT: String(APP_PORT),
    DATABASE_URL: dbUrl,
    ADMIN_DATABASE_URL: dbUrl,
  };
}

function spawnServer() {
  const nodeBin = resolveNodeBinary();
  const entry = path.join(app.getAppPath(), 'server_dist', 'index.js');
  if (!fs.existsSync(entry)) {
    throw new Error('Server bundle not found: ' + entry);
  }
  log(`Spawning server: ${nodeBin} ${entry}`);
  serverChild = spawn(nodeBin, [entry], {
    cwd: app.getAppPath(),
    env: serverEnv(),
    windowsHide: true,
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  const serverLog = fs.createWriteStream(path.join(logDir, 'server.log'), { flags: 'a' });
  serverChild.stdout.pipe(serverLog);
  serverChild.stderr.pipe(serverLog);
  serverChild.on('exit', (code, signal) => {
    log(`Server child exited code=${code} signal=${signal}`);
    serverChild = null;
    if (!shuttingDown && mainWindow && !mainWindow.isDestroyed()) {
      showFatal(`The PetOps server stopped unexpectedly (exit code ${code}). See ${path.join(logDir, 'server.log')} for details.`);
    }
  });
  return serverChild;
}

async function waitForHealth() {
  const deadline = Date.now() + HEALTH_TIMEOUT_MS;
  while (Date.now() < deadline) {
    if (serverChild === null && !process.env.PETOPS_SERVER_URL) {
      throw new Error('Server process exited while waiting for /api/health.');
    }
    const ok = await new Promise((resolve) => {
      const req = http.get(
        { host: '127.0.0.1', port: APP_PORT, path: '/api/health', timeout: 2000 },
        (res) => { res.resume(); resolve(res.statusCode === 200); },
      );
      req.on('error', () => resolve(false));
      req.on('timeout', () => { req.destroy(); resolve(false); });
    });
    if (ok) return;
    await sleep(HEALTH_INTERVAL_MS);
  }
  throw new Error(`Server did not answer /api/health within ${HEALTH_TIMEOUT_MS / 1000}s`);
}

// ------------------------------------------------------------- window
const STARTING_HTML = `<!doctype html><html><head><meta charset="utf-8">
<title>PetOps — starting…</title><style>
body{font-family:Segoe UI,system-ui,sans-serif;background:#0b1220;color:#e5e7eb;
display:flex;align-items:center;justify-content:center;height:100vh;margin:0}
.box{text-align:center}.spin{width:36px;height:36px;border:4px solid #334155;
border-top-color:#2563eb;border-radius:50%;margin:0 auto 16px;animation:s 1s linear infinite}
@keyframes s{to{transform:rotate(360deg)}}small{color:#94a3b8}</style></head>
<body><div class="box"><div class="spin"></div><h2>Starting PetOps…</h2>
<p><small>Starting the local database and server.<br>First run takes a little longer.</small></p></div></body></html>`;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 1024,
    minHeight: 600,
    title: 'PetOps',
    icon: path.join(__dirname, 'build', 'icon.ico'),
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
    },
  });
  mainWindow.loadURL('data:text/html;charset=utf-8,' + encodeURIComponent(STARTING_HTML));

  // Every external link leaves the app and opens in the system browser.
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (isAppUrl(url)) return { action: 'allow' };
    shell.openExternal(url);
    return { action: 'deny' };
  });
  mainWindow.webContents.on('will-navigate', (event, url) => {
    if (!isAppUrl(url)) {
      event.preventDefault();
      shell.openExternal(url);
    }
  });
  mainWindow.on('closed', () => { mainWindow = null; });
}

function isAppUrl(url) {
  try {
    const u = new URL(url);
    return (u.hostname === '127.0.0.1' || u.hostname === 'localhost') &&
      Number(u.port || 80) === APP_PORT;
  } catch {
    return false;
  }
}

function showFatal(message) {
  if (!mainWindow || mainWindow.isDestroyed()) return;
  const html = `<!doctype html><html><head><meta charset="utf-8"><title>PetOps — could not start</title>
<style>body{font-family:Segoe UI,system-ui,sans-serif;background:#0b1220;color:#e5e7eb;
display:flex;align-items:center;justify-content:center;height:100vh;margin:0}
.box{max-width:560px;text-align:center}h2{color:#f87171}code{color:#94a3b8}</style></head>
<body><div class="box"><h2>PetOps could not start</h2><p>${message}</p>
<p><small>Logs: <code>${logDir}</code></small></p></div></body></html>`;
  mainWindow.loadURL('data:text/html;charset=utf-8,' + encodeURIComponent(html));
}

// ------------------------------------------------------------- startup
async function startBackend() {
  pgBinDir = resolvePostgresBinDir();
  const pgBin = path.join(pgBinDir, 'postgres');
  if (!fs.existsSync(pgBin) && !fs.existsSync(pgBin + '.exe')) {
    throw new Error(
      'PostgreSQL binaries not found in ' + pgBinDir +
      ' — the installer must ship resources/postgres/bin (see scripts/fetch-postgres-win.ps1).',
    );
  }
  if (process.env.PETOPS_SKIP_DB) {
    log('PETOPS_SKIP_DB set — skipping embedded Postgres.');
    return;
  }
  dbPassword = getOrCreateDbPassword();
  const dataDir = path.join(userDataDir, 'data');
  pgPort = await findFreePort(PG_PORT_START);
  await initPostgresIfNeeded(dataDir, dbPassword);
  await startPostgres(dataDir);
  await waitForPostgres();
  await ensureDatabase();
  log('Embedded Postgres ready.');
}

async function boot() {
  createWindow();
  try {
    if (process.env.PETOPS_SERVER_URL) {
      log('PETOPS_SERVER_URL set — loading external server, no local backend.');
      mainWindow.loadURL(process.env.PETOPS_SERVER_URL);
      return;
    }
    await startBackend();
    spawnServer();
    await waitForHealth();
    log('Server healthy — loading app.');
    mainWindow.loadURL(`http://127.0.0.1:${APP_PORT}/`);
  } catch (err) {
    log('Startup failed:', err && err.stack || err);
    showFatal(String(err && err.message || err));
  }
}

// ------------------------------------------------------------- shutdown
async function shutdown() {
  if (shuttingDown) return;
  shuttingDown = true;
  log('Shutting down…');
  if (serverChild) {
    const child = serverChild;
    serverChild = null;
    child.kill('SIGTERM');
    await Promise.race([new Promise((r) => child.on('exit', r)), sleep(5000)]);
    if (!child.killed) { try { child.kill('SIGKILL'); } catch { /* already gone */ } }
  }
  await stopPostgres();
  logStream.end();
}

const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.focus();
    }
  });

  ipcMain.handle('petops:get-version', () => {
    let buildSha = '';
    try {
      const v = JSON.parse(fs.readFileSync(path.join(app.getAppPath(), 'server', 'public', 'version.json'), 'utf8'));
      buildSha = v.buildSha || '';
    } catch { /* version.json absent in dev — fine */ }
    return { version: app.getVersion(), buildSha };
  });

  app.whenReady().then(boot);
  app.on('before-quit', (event) => {
    if (!shuttingDown) {
      event.preventDefault();
      shutdown().finally(() => app.quit());
    }
  });
  app.on('window-all-closed', () => {
    // This is a single-window desktop app: closing the window quits it
    // (and the shutdown above stops the server + Postgres).
    if (process.platform !== 'darwin') app.quit();
  });
}
