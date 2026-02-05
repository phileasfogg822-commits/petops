# 🌐 Cloudflared Tunnel DNS Timeout Fix

## The Error You're Getting

```
ERR Failed to initialize DNS local resolver error="lookup region1.v2.argotunnel.com: i/o timeout"
ERR Failed to dial a quic connection error="failed to dial to edge with quic: timeout: no recent network activity"
```

## Root Cause
Your network/ISP is blocking or timing out DNS lookups to Cloudflare's edge servers. This is a **DNS resolution issue**, not a problem with your app.

## Solutions (Try in Order)

### Solution 1: Use Google DNS (Fastest Fix ⭐)
```powershell
# Add --origin-ca-pool with explicit DNS
& "C:\Program Files (x86)\cloudflared\cloudflared.exe" `
  tunnel run clinic-companion `
  --proto-timeout=30s
```

### Solution 2: Force IPv4 and Increase Timeouts
```powershell
# Run with explicit settings
& "C:\Program Files (x86)\cloudflared\cloudflared.exe" `
  tunnel run clinic-companion `
  --protocol quic `
  --retries 5 `
  --edge-ip-version 4
```

### Solution 3: Check Your DNS Settings
```powershell
# Test DNS resolution
nslookup region1.v2.argotunnel.com

# If it fails, change DNS to:
# - 8.8.8.8 (Google)
# - 1.1.1.1 (Cloudflare)
# - 208.67.222.222 (OpenDNS)
```

### Solution 4: Change Windows Network DNS

**Settings → Network & Internet → Advanced network settings → Network settings**
- Change DNS to `8.8.8.8` (Google Public DNS)
- Or `1.1.1.1` (Cloudflare DNS)

### Solution 5: Restart Cloudflared with Debug Logging
```powershell
$env:CF_LOG = "debug"
& "C:\Program Files (x86)\cloudflared\cloudflared.exe" `
  tunnel run clinic-companion `
  --loglevel debug
```

---

## Check If Tunnel is Actually Running

Once cloudflared **finally** connects (it will after timeout retries), check:

```powershell
# In another PowerShell:
$headers = @{"Authorization" = "Bearer <your-token>"}
Invoke-RestMethod -Uri "http://localhost:5000/api/health" -Headers $headers
```

## Network Configuration

If none of the above work, you may have:
- ✅ ISP blocking Cloudflare traffic
- ✅ Corporate firewall blocking DNS
- ✅ VPN/Proxy interfering

**Workaround**: Use `localhost:5000` directly for local testing instead of public tunnel.

---

## What's Working Now

✅ Docker removed tunnel (lighter, faster)
✅ App runs on `http://localhost:5000`
✅ PostgreSQL on `localhost:5432`
✅ Your manual tunnel runs independently

**Next Step**: Pick a solution above and try it!

---

## Quick Test (No Tunnel Needed)

```powershell
# App is already running on localhost:5000
curl http://localhost:5000/api/health

# Or with PowerShell:
Invoke-WebRequest -Uri "http://localhost:5000/api/health"
```

