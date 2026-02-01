# LOCAL_PUBLIC_ACCESS.md

This document explains how to expose your local PetClinic AI API (`http://localhost:5000`) to a public HTTPS URL using Cloudflare Tunnel (`cloudflared`). This is intended for quick, secure sharing of a local instance for testing and collaboration — NOT a replacement for production hosting.

---

## What is Cloudflare Tunnel?
Cloudflare Tunnel (cloudflared) creates an outbound-only TLS connection from your local machine to Cloudflare's network and assigns a public HTTPS URL (e.g. `https://abcd.trycloudflare.com`) that forwards traffic securely to your local server.

Benefits:
- No firewall or router changes needed
- Traffic is encrypted end-to-end via Cloudflare
- Simple way to share local development server

Limitations:
- This is for testing/demo only — the URL is ephemeral unless you configure a named tunnel with account credentials
- Do NOT expose sensitive services (databases) publicly

---

## Files Added
- `expose-public.ps1` — PowerShell script for Windows to start a Cloudflare Tunnel
- `expose-public.sh` — Bash script for macOS/Linux to start a Cloudflare Tunnel

Both scripts:
- Check that your API responds at `http://localhost:5000/api/health` before starting
- Detect if `cloudflared` is present, otherwise print installation instructions
- Start `cloudflared tunnel --url http://localhost:5000` and print the public HTTPS URL when available

---

## Quick Steps (Windows)
1. Ensure the API is running:
```powershell
# From repo root
npm run server:prod
# In another terminal (PowerShell):
Invoke-WebRequest -Uri http://localhost:5000/api/health
```
2. Install Cloudflared if missing:
```powershell
winget install --id Cloudflare.cloudflared
```
3. Start the tunnel:
```powershell
# From repo root (PowerShell)
.\expose-public.ps1
```
4. The script prints a `PUBLIC URL:` line (example `https://abcd.trycloudflare.com`). Open it in your browser; Cloudflare will forward requests to your local API.
5. Stop the tunnel with Ctrl+C in the terminal running the script.

---

## Quick Steps (macOS / Linux)
1. Ensure API is running (`npm run server:prod`).
2. Install cloudflared if missing (Homebrew on macOS):
```bash
brew install cloudflare/cloudflare/cloudflared
```
3. Start tunnel:
```bash
./expose-public.sh
```
4. The script will echo `PUBLIC URL:` once Cloudflare provides it.
5. Stop with Ctrl+C.

---

## Environment Variables & Local Dev Alignment
The app reads `ALLOWED_ORIGINS` and `EXPO_PUBLIC_DOMAIN` from `.env` for CORS and client build. When you obtain a Cloudflare Tunnel URL you should:
- Update `.env` (locally) to include the tunnel URL in `ALLOWED_ORIGINS`, for example:
```
ALLOWED_ORIGINS=https://abcd.trycloudflare.com
```
- For the client (Expo web), either set `EXPO_PUBLIC_API_URL` at runtime:
```powershell
# PowerShell example
$env:EXPO_PUBLIC_API_URL = "https://abcd.trycloudflare.com"
cd client
npx expo start --web
```
Or update `EXPO_PUBLIC_DOMAIN` in `.env` for builds.

Important: Do NOT hardcode the tunnel URL in source control. Update `.env` locally and revert when finished.

### Quick check: will ALLOWED_ORIGINS block access?
If `ALLOWED_ORIGINS` doesn't include the Cloudflare URL, the CORS middleware will block the browser requests. Update `.env` or set `EXPO_PUBLIC_API_URL` when running the client.

---

## Safety Notes & Recommendations
- Ensure PostgreSQL (port 5432) is NOT publicly accessible. In this repo `docker-compose.yml` maps `5432:5432` which exposes the DB to the host. If your machine is publicly accessible, ensure firewall blocks external access to 5432.
- The tunnel only forwards port 5000. Do NOT attempt to forward your database port.
- Cloudflare enforces HTTPS on the public URL — your traffic from internet to Cloudflare is HTTPS. The connection from Cloudflare to your local `http://localhost:5000` is encrypted via the tunnel.
- Stop the tunnel when not in use (Ctrl+C) to avoid leaving your API publicly reachable.

---

## When to use Tunnel vs VPS
Use Cloudflare Tunnel when:
- You need quick external access to a local dev server
- You want to demo features to a remote reviewer

Use VPS (production deploy) when:
- You need persistent, scalable, secure hosting
- You require DNS-managed domain, SSL automation, backups and monitoring

---

## Troubleshooting
- If the tunnel starts but you get CORS errors in browser: add the tunnel URL to `ALLOWED_ORIGINS` or set `EXPO_PUBLIC_API_URL`.
- If `cloudflared` not found: follow platform-specific install instructions printed by the scripts.
- If public URL not printed: watch the script output for lines containing `https://`; sometimes the URL prints after a few seconds.

---

## Final Checklist
- [ ] App running locally on `http://localhost:5000` (check `/api/health`)
- [ ] `cloudflared` installed
- [ ] Run `expose-public.ps1` or `expose-public.sh` and obtain public URL
- [ ] Add tunnel URL to `ALLOWED_ORIGINS` or set `EXPO_PUBLIC_API_URL` for client
- [ ] Verify public URL `https://.../api/health` returns JSON
- [ ] Stop tunnel when finished

