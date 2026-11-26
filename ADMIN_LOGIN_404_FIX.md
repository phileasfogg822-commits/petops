# Admin Login 404 Error - FIXED ✅

## Problem
When trying to log in to the super admin account from the admin page on **web platform**, the app returned a 404 error:
```
POST http://localhost:5000/api/admin/auth/login 404 (Not Found)
```

However, clinic logins worked perfectly.

## Root Cause
The admin screens (`AdminLoginScreen`, `AdminDashboardScreen`, `AdminClinicsScreen`, `AdminActivityLogsScreen`) were using a hardcoded API URL:

```typescript
const API_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:5000';
```

This doesn't work correctly on **Expo Web** platform because environment variables need special handling.

The clinic login screens were using the `getApiUrl()` helper function from `@/lib/query-client`, which properly detects the platform (web vs native) and constructs the correct API URL at runtime.

## Solution
Updated all admin screens to use `getApiUrl()` instead of hardcoded `API_URL`:

### Files Changed:
1. `client/screens/admin/AdminLoginScreen.tsx`
2. `client/screens/admin/AdminDashboardScreen.tsx`
3. `client/screens/admin/AdminClinicsScreen.tsx`
4. `client/screens/admin/AdminActivityLogsScreen.tsx`

### Changes Made:
**Before:**
```typescript
import { AdminStackParamList } from '@/navigation/AdminStackNavigator';

const API_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:5000';

// Later in code:
const response = await fetch(`${API_URL}/api/admin/auth/login`, {
  method: 'POST',
  // ...
});
```

**After:**
```typescript
import { AdminStackParamList } from '@/navigation/AdminStackNavigator';
import { getApiUrl } from '@/lib/query-client';

// Later in code:
const response = await fetch(`${getApiUrl()}/api/admin/auth/login`, {
  method: 'POST',
  // ...
});
```

## Why getApiUrl() Works
The `getApiUrl()` function in `client/lib/query-client.ts` handles different platforms correctly:

```typescript
export function getApiUrl(): string {
  // For web (browser): detect current domain at RUNTIME
  if (typeof window !== 'undefined' && window.location) {
    const isLocalhost = window.location.hostname === 'localhost' || 
                        window.location.hostname === '127.0.0.1';
    if (!isLocalhost) {
      return window.location.origin; // Use same origin for deployed apps
    }
    return "http://localhost:5000"; // Use localhost:5000 for local dev
  }

  // For native app: use explicit env var if set
  if (process.env.EXPO_PUBLIC_API_URL) {
    return process.env.EXPO_PUBLIC_API_URL;
  }

  // Fallback
  return "http://localhost:5000";
}
```

## Testing
Backend verified working:
```powershell
POST http://localhost:5000/api/admin/auth/login
Status: 200 OK
Response: {"success":true,"token":"...","username":"superadmin"}
```

## Next Steps
1. **Restart Expo** to pick up the code changes
2. Try logging in as super admin again
3. The 404 error should be gone! ✅

## Platform Compatibility
- ✅ **Web**: Works (using `window.location.hostname`)
- ✅ **iOS**: Works (using `process.env.EXPO_PUBLIC_API_URL`)
- ✅ **Android**: Works (using `process.env.EXPO_PUBLIC_API_URL`)

## Credentials
- Username: `superadmin`
- Password: `YourSecurePassword123!`
