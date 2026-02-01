#!/usr/bin/env bash
# Script to expose local API via Cloudflare Tunnel
# Usage: chmod +x expose-public.sh; ./expose-public.sh

set -euo pipefail

# Check app health
if ! curl -fsS http://localhost:5000/api/health >/dev/null; then
  echo "ERROR: API not responding at http://localhost:5000/api/health" >&2
  echo "Start the server first: npm run server:prod" >&2
  exit 1
fi

echo "API health OK"

# Check cloudflared
if ! command -v cloudflared >/dev/null 2>&1; then
  echo "cloudflared not found in PATH." >&2
  echo "Install with:"
  echo "  macOS: brew install cloudflare/cloudflare/cloudflared"
  echo "  Windows (use PowerShell): winget install --id Cloudflare.cloudflared"
  echo "  Linux: see https://developers.cloudflare.com/cloudflare-one/connections/connect-apps/install-and-setup/installation/"
  exit 2
fi

echo "Starting Cloudflare Tunnel to http://localhost:5000... (Press Ctrl+C to stop)"

# Run cloudflared and show public URL when available
cloudflared tunnel --url http://localhost:5000 2>&1 | while IFS= read -r line; do
  echo "$line"
  if [[ $line =~ https?://[^[:space:]]+ ]]; then
    echo "\nPUBLIC URL: ${BASH_REMATCH[0]}"
  fi
done

echo "Cloudflare Tunnel stopped."