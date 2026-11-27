//! PetOps desktop shell (Tauri 2, Phase B Step 4).
//!
//! One-to-one replacement for `electron/main.js`, minus the embedded
//! database:
//!
//! 1. Creates the 1280x800 window on a bundled local `starting.html`.
//! 2. Spawns the Express server (`server_dist/index.js`) as a Node 24
//!    **sidecar** (`src-tauri/binaries/node-<triple>.exe`, declared in
//!    `tauri.conf.json` as `bundle.externalBin: ["binaries/node"]`).
//! 3. Polls `GET http://127.0.0.1:<port>/api/health` until 200 (120 s
//!    deadline, same numbers as Electron), then navigates to the app.
//!    On failure it shows the bundled `fatal.html` and logs the cause.
//! 4. External links (anything that is not the app origin) open in the
//!    system browser via the opener plugin; navigation to them is denied.
//! 5. On exit the sidecar is killed. No database stop step — SQLite WAL
//!    crash recovery covers a killed server (plan §2).
//!
//! Data dir is `%APPDATA%\PetOps` exactly (plan §0 decision 5) — NOT
//! Tauri's default `%APPDATA%\com.petops.app`. Logs live in
//! `%APPDATA%\PetOps\logs\main.log` (shell) and `server.log` (sidecar).
//!
//! Dev override (never used in the shipped build):
//! `PETOPS_SERVER_URL=http://127.0.0.1:5002` — skip the sidecar entirely
//! and load that URL (run the dev server yourself).

use std::fs::{create_dir_all, File, OpenOptions};
use std::io::{Read, Write};
use std::net::{SocketAddr, TcpStream};
use std::path::PathBuf;
use std::sync::atomic::{AtomicBool, Ordering};
use std::sync::{Arc, Mutex, OnceLock};
use std::time::{Duration, SystemTime, UNIX_EPOCH};

use tauri::{AppHandle, Manager, RunEvent, Url, WebviewUrl, WebviewWindow, WebviewWindowBuilder};
use tauri_plugin_opener::OpenerExt;
use tauri_plugin_shell::process::{CommandChild, CommandEvent};
use tauri_plugin_shell::ShellExt;

const APP_PORT_START: u16 = 5002;
const HEALTH_TIMEOUT: Duration = Duration::from_secs(120);
const HEALTH_INTERVAL: Duration = Duration::from_secs(1);
const HEALTH_REQUEST_TIMEOUT: Duration = Duration::from_secs(2);

// ---------------------------------------------------------------- logging

/// Append-only shell log. Created in [`run`] before the builder starts.
struct Logger {
    file: Mutex<File>,
}

impl Logger {
    fn log(&self, message: &str) {
        let line = format!("[{}] {}\n", iso_now(), message);
        eprintln!("{}", line.trim_end());
        if let Ok(mut file) = self.file.lock() {
            let _ = file.write_all(line.as_bytes());
            let _ = file.flush();
        }
    }
}

static LOGGER: OnceLock<Logger> = OnceLock::new();

fn log(message: &str) {
    match LOGGER.get() {
        Some(logger) => logger.log(message),
        None => eprintln!("[petops] {}", message),
    }
}

/// `2026-11-28T03:58:00Z` from `SystemTime`, no date crate needed.
fn iso_now() -> String {
    let secs = SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map(|d| d.as_secs())
        .unwrap_or(0);
    let days = (secs / 86400) as i64;
    let tod = secs % 86400;
    let (y, m, d) = civil_from_days(days);
    format!(
        "{:04}-{:02}-{:02}T{:02}:{:02}:{:02}Z",
        y,
        m,
        d,
        tod / 3600,
        (tod % 3600) / 60,
        tod % 60
    )
}

/// Howard Hinnant's civil-from-days algorithm (days since 1970-01-01).
fn civil_from_days(z: i64) -> (i64, u32, u32) {
    let z = z + 719_468;
    let era = if z >= 0 { z } else { z - 146_096 } / 146_097;
    let doe = z - era * 146_097;
    let yoe = (doe - doe / 1460 + doe / 36_524 - doe / 146_096) / 365;
    let y = yoe + era * 400;
    let doy = doe - (365 * yoe + yoe / 4 - yoe / 100);
    let mp = (5 * doy + 2) / 153;
    let d = (doy - (153 * mp + 2) / 5 + 1) as u32;
    let m = if mp < 10 { mp + 3 } else { mp - 9 } as u32;
    (if m <= 2 { y + 1 } else { y }, m, d)
}

// ------------------------------------------------------------------- paths

/// `%APPDATA%\PetOps` on Windows (plan §0 decision 5), `$XDG_DATA_HOME`
/// / `~/.local/share/PetOps` on dev Linux. `PETOPS_DATA_DIR` overrides
/// both (same env the server reads in `server/db.ts`).
fn petops_data_dir() -> PathBuf {
    if let Ok(dir) = std::env::var("PETOPS_DATA_DIR") {
        if !dir.is_empty() {
            return PathBuf::from(dir);
        }
    }
    #[cfg(target_os = "windows")]
    if let Ok(appdata) = std::env::var("APPDATA") {
        if !appdata.is_empty() {
            return PathBuf::from(appdata).join("PetOps");
        }
    }
    if let Ok(home) = std::env::var("HOME") {
        if !home.is_empty() {
            return PathBuf::from(home).join(".local").join("share").join("PetOps");
        }
    }
    PathBuf::from("PetOps-data")
}

/// First free loopback port at or above `start` (same probe-and-release
/// pattern Electron used for its embedded database; a small TOCTOU race is accepted —
/// the health poll fails fast and the fatal page names the port).
fn find_free_port(start: u16) -> u16 {
    for port in start..start + 100 {
        if std::net::TcpListener::bind(("127.0.0.1", port)).is_ok() {
            return port;
        }
    }
    start
}

// -------------------------------------------------------------- sidecar

/// Shared sidecar handle: spawned once in [`boot_backend`], killed once
/// on exit. `take()` makes the kill idempotent across the Destroyed /
/// ExitRequested / Exit paths.
struct SidecarState {
    child: Mutex<Option<CommandChild>>,
}

impl SidecarState {
    fn kill(&self) {
        if let Ok(mut slot) = self.child.lock() {
            if let Some(child) = slot.take() {
                // On Windows this is TerminateProcess; Node's SIGTERM
                // handlers never run there anyway (plan §2) and SQLite
                // WAL recovery covers a killed server.
                match child.kill() {
                    Ok(()) => log("Sidecar killed on shutdown."),
                    Err(err) => log(&format!("Sidecar kill failed (already gone?): {}", err)),
                }
            }
        }
    }
}

fn kill_sidecar(app: &AppHandle) {
    if let Some(state) = app.try_state::<SidecarState>() {
        state.kill();
    }
}

/// Raw-socket `GET /api/health` — no HTTP client crate needed. Accepts
/// only a 200 status line; anything else (refused, timeout, 503) is false.
fn health_ok(port: u16) -> bool {
    let addr: SocketAddr = match format!("127.0.0.1:{}", port).parse() {
        Ok(addr) => addr,
        Err(_) => return false,
    };
    let mut stream = match TcpStream::connect_timeout(&addr, HEALTH_REQUEST_TIMEOUT) {
        Ok(stream) => stream,
        Err(_) => return false,
    };
    let _ = stream.set_read_timeout(Some(HEALTH_REQUEST_TIMEOUT));
    let _ = stream.set_write_timeout(Some(HEALTH_REQUEST_TIMEOUT));
    if stream
        .write_all(b"GET /api/health HTTP/1.1\r\nHost: 127.0.0.1\r\nConnection: close\r\n\r\n")
        .is_err()
    {
        return false;
    }
    let mut buf = [0u8; 1024];
    match stream.read(&mut buf) {
        Ok(n) => {
            let text = String::from_utf8_lossy(&buf[..n]);
            text.starts_with("HTTP/1.1 200") || text.starts_with("HTTP/1.0 200")
        }
        Err(_) => false,
    }
}

/// Electron's `isAppUrl`, plus the schemes the bundled starting/fatal
/// pages load under (`tauri://localhost/...`, `data:`). Everything else
/// is external and must leave the app for the system browser.
fn is_app_url(url: &Url, app_port: u16) -> bool {
    match url.scheme() {
        "data" | "tauri" => true,
        "http" | "https" => {
            let host = url.host_str().unwrap_or("");
            if host == "tauri.localhost" {
                return true;
            }
            (host == "127.0.0.1" || host == "localhost")
                && url.port().unwrap_or(80) == app_port
        }
        _ => false,
    }
}

fn show_fatal(window: &WebviewWindow, message: &str) {
    log(&format!("Startup failed: {}", message));
    // Replace the starting page in place via eval: this needs no guess
    // about which scheme Tauri serves WebviewUrl::App pages under
    // (`tauri://localhost` vs `http://tauri.localhost` changed between
    // versions), and it lets the specific error be injected. If the eval
    // misses, the starting page stays up and main.log names the cause.
    let log_dir = petops_data_dir().join("logs");
    let html = format!(
        "<!doctype html><html><head><meta charset=\"utf-8\">\
        <title>PetOps — could not start</title><style>\
        body{{font-family:Segoe UI,system-ui,sans-serif;background:#0b1220;color:#e5e7eb;\
        display:flex;align-items:center;justify-content:center;height:100vh;margin:0}}\
        .box{{max-width:560px;text-align:center}}h2{{color:#f87171}}code{{color:#94a3b8}}\
        </style></head><body><div class=\"box\"><h2>PetOps could not start</h2>\
        <p>{}</p><p><small>Logs: <code>{}</code></small></p></div></body></html>",
        html_escape(message),
        html_escape(&log_dir.display().to_string())
    );
    let js = format!(
        "document.open();document.write({});document.close();",
        serde_json::to_string(&html).unwrap_or_else(|_| "\"PetOps could not start.\"".into())
    );
    if let Err(err) = window.eval(&js) {
        log(&format!("Could not show fatal page: {}", err));
    }
}

fn html_escape(text: &str) -> String {
    text.replace('&', "&amp;")
        .replace('<', "&lt;")
        .replace('>', "&gt;")
        .replace('"', "&quot;")
}

/// Spawn the Node sidecar and drive the window to the app (or the fatal
/// page). Runs on its own thread so `setup` returns immediately and the
/// starting page is visible while the server boots.
fn boot_backend(app: AppHandle, window: WebviewWindow, app_port: Arc<Mutex<u16>>) {
    std::thread::spawn(move || {
        // Dev override (plan §3.9): load an external server, skip the
        // sidecar entirely. Never set in the shipped build.
        if let Ok(url) = std::env::var("PETOPS_SERVER_URL") {
            if !url.is_empty() {
                log(&format!("PETOPS_SERVER_URL set — loading external server {}", url));
                match Url::parse(&url) {
                    Ok(url) => {
                        let _ = window.navigate(url);
                    }
                    Err(err) => show_fatal(&window, &format!("Bad PETOPS_SERVER_URL: {}", err)),
                }
                return;
            }
        }

        let data_dir = petops_data_dir();
        if let Err(err) = create_dir_all(data_dir.join("logs")) {
            show_fatal(&window, &format!("Cannot create data dir {}: {}", data_dir.display(), err));
            return;
        }

        let resource_dir = match app.path().resource_dir() {
            Ok(dir) => dir,
            Err(err) => {
                show_fatal(&window, &format!("Cannot resolve resource dir: {}", err));
                return;
            }
        };
        let server_js = resource_dir.join("server_dist").join("index.js");
        if !server_js.exists() {
            show_fatal(
                &window,
                &format!(
                    "Server bundle not found at {} — the installer must ship server_dist/index.js (see src-tauri/README.md).",
                    server_js.display()
                ),
            );
            return;
        }

        // Free-port fallback (plan §3.4 — Electron never did this; the
        // server only ever listened on 5002 and died if it was taken).
        let port = find_free_port(APP_PORT_START);
        if port != APP_PORT_START {
            log(&format!("Port {} in use — using {} instead.", APP_PORT_START, port));
        }
        if let Ok(mut slot) = app_port.lock() {
            *slot = port;
        }

        let server_log = data_dir.join("logs").join("server.log");
        log(&format!(
            "Starting Node sidecar (server {}, port {}, data dir {}, log {})",
            server_js.display(),
            port,
            data_dir.display(),
            server_log.display()
        ));

        // NOTE — the sidecar name is "node", NOT "binaries/node": the
        // `externalBin` entry is "binaries/node" but the shell plugin's
        // `sidecar()` takes the bare name and resolves the
        // `-<target-triple>` file itself (Tauri sidecar docs).
        let sidecar = match app.shell().sidecar("node") {
            Ok(cmd) => cmd,
            Err(err) => {
                show_fatal(
                    &window,
                    &format!("Cannot resolve Node sidecar (binaries/node-<triple>.exe): {}", err),
                );
                return;
            }
        };
        let (mut rx, child) = match sidecar
            .args([server_js.to_string_lossy().into_owned()])
            .envs([
                ("NODE_ENV", "production".to_string()),
                ("PORT", port.to_string()),
                ("PETOPS_DATA_DIR", data_dir.to_string_lossy().into_owned()),
            ])
            .current_dir(&resource_dir)
            .spawn()
        {
            Ok(pair) => pair,
            Err(err) => {
                show_fatal(&window, &format!("Failed to spawn Node sidecar: {}", err));
                return;
            }
        };
        log(&format!("Node sidecar started (pid {}).", child.pid()));

        let state = app.state::<SidecarState>();
        if let Ok(mut slot) = state.child.lock() {
            *slot = Some(child);
        }

        // Drain stdout/stderr into <data>/logs/server.log (append).
        // Phase A lesson: never pipe a long-lived child into a pipe
        // nobody drains — the shell plugin's event channel is the drain.
        let exited = Arc::new(AtomicBool::new(false));
        let exited_for_drain = exited.clone();
        let server_log_for_drain = server_log.clone();
        tauri::async_runtime::spawn(async move {
            let mut file = OpenOptions::new()
                .create(true)
                .append(true)
                .open(&server_log_for_drain)
                .ok();
            while let Some(event) = rx.recv().await {
                let line = match event {
                    CommandEvent::Stdout(bytes) => String::from_utf8_lossy(&bytes).into_owned(),
                    CommandEvent::Stderr(bytes) => String::from_utf8_lossy(&bytes).into_owned(),
                    CommandEvent::Terminated(payload) => {
                        exited_for_drain.store(true, Ordering::SeqCst);
                        log(&format!(
                            "Node sidecar terminated (code {:?}, signal {:?}).",
                            payload.code, payload.signal
                        ));
                        break;
                    }
                    _ => continue,
                };
                if let Some(file) = file.as_mut() {
                    let _ = file.write_all(line.as_bytes());
                    let _ = file.flush();
                }
            }
        });

        let deadline = std::time::Instant::now() + HEALTH_TIMEOUT;
        loop {
            if exited.load(Ordering::SeqCst) {
                show_fatal(
                    &window,
                    &format!(
                        "The PetOps server stopped unexpectedly. See {} for details.",
                        server_log.display()
                    ),
                );
                return;
            }
            if health_ok(port) {
                log("Server healthy — loading app.");
                let url = format!("http://127.0.0.1:{}/", port);
                match Url::parse(&url) {
                    Ok(url) => {
                        let _ = window.navigate(url);
                    }
                    Err(err) => show_fatal(&window, &format!("Bad app URL {}: {}", url, err)),
                }
                return;
            }
            if std::time::Instant::now() >= deadline {
                state.kill();
                show_fatal(
                    &window,
                    &format!(
                        "Server did not answer /api/health within {}s. See {} for details.",
                        HEALTH_TIMEOUT.as_secs(),
                        server_log.display()
                    ),
                );
                return;
            }
            std::thread::sleep(HEALTH_INTERVAL);
        }
    });
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    // Logging first: the data dir is fixed (%APPDATA%\PetOps), so the
    // log file path does not depend on the app handle.
    let data_dir = petops_data_dir();
    let log_dir = data_dir.join("logs");
    let _ = create_dir_all(&log_dir);
    let log_file = log_dir.join("main.log");
    match OpenOptions::new().create(true).append(true).open(&log_file) {
        Ok(file) => {
            let _ = LOGGER.set(Logger { file: Mutex::new(file) });
        }
        Err(err) => eprintln!("[petops] Cannot open {}: {}", log_file.display(), err),
    }
    log(&format!("PetOps starting (data dir {}).", data_dir.display()));

    // The port the app will listen on — shared with the on_navigation
    // hook so a free-port fallback (§3.4) still counts as "the app".
    let app_port: Arc<Mutex<u16>> = Arc::new(Mutex::new(APP_PORT_START));

    let app = tauri::Builder::default()
        .manage(SidecarState {
            child: Mutex::new(None),
        })
        .plugin(tauri_plugin_single_instance::init(|app, _args, _cwd| {
            // Second launch: restore + focus the existing window
            // (mirrors electron/main.js second-instance handler).
            if let Some(window) = app.get_webview_window("main") {
                let _ = window.unminimize();
                let _ = window.show();
                let _ = window.set_focus();
            }
        }))
        .plugin(tauri_plugin_shell::init())
        .plugin(tauri_plugin_opener::init())
        .setup({
            let app_port = app_port.clone();
            move |app| {
                let app_handle = app.handle().clone();
                let port_for_nav = app_port.clone();
                let window = WebviewWindowBuilder::new(
                    app.handle(),
                    "main",
                    WebviewUrl::App("starting.html".into()),
                )
                .title("PetOps")
                .inner_size(1280.0, 800.0)
                .min_inner_size(1024.0, 600.0)
                .on_navigation(move |url| {
                    let port = port_for_nav.lock().map(|slot| *slot).unwrap_or(APP_PORT_START);
                    if is_app_url(url, port) {
                        return true;
                    }
                    // External link (WhatsApp wa.me, mailto:, tel:, …) —
                    // open in the system browser, never inside the app.
                    // `on_navigation` returning false cancels the
                    // in-app navigation. Live-test note: RN-Web
                    // `Linking.openURL` → `window.open` behaviour under
                    // WebView2 is unverified until Umar's PC run (plan §3).
                    let app = app_handle.clone();
                    let url_string = url.to_string();
                    tauri::async_runtime::spawn(async move {
                        if let Err(err) = app.opener().open_url(url_string.clone(), None::<&str>) {
                            log(&format!("Failed to open external URL {}: {}", url_string, err));
                        }
                    });
                    false
                })
                .build()?;
                boot_backend(app.handle().clone(), window, app_port.clone());
                Ok(())
            }
        })
        .build(tauri::generate_context!())
        .expect("error while building PetOps application");

    app.run(|app, event| {
        match event {
            // Closing the window quits the app (and the handler below
            // stops the sidecar) — same as Electron's window-all-closed.
            RunEvent::WindowEvent {
                label,
                event: tauri::WindowEvent::Destroyed,
                ..
            } if label == "main" => {
                kill_sidecar(app);
            }
            RunEvent::ExitRequested { .. } => {
                kill_sidecar(app);
            }
            RunEvent::Exit => {
                kill_sidecar(app);
            }
            _ => {}
        }
    });
}
