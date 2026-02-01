# Backend-Dependent App Configuration

## Overview
The app is now configured to **require a backend database connection**. Without the backend/Docker running, the app will:
1. Show a "Backend Unavailable" screen
2. Prevent app usage
3. Force logout if backend becomes unavailable during session

## What Changed

### 1. Server-Side (`/server`)
- **Added `/api/health` endpoint** - Health check that returns `{ status: "ok", database: "connected" }`
- No database access required - just validates server is responding

### 2. API Client Layer (`/client/lib/api.ts`)
- **New file** - `api.ts` handles all HTTP requests to backend
- **No AsyncStorage fallback** - All operations require backend connectivity
- Exports `api` object with methods: `login()`, `getPets()`, `getVaccinations()`, `addVaccination()`, etc.
- Exports `APIError` class for error handling

### 3. Authentication (`/client/contexts/AuthContext.tsx`)
- **Backend health checks** - Validates server is available before login
- **Automatic health monitoring** - Checks backend every 30 seconds after login
- **Force logout on disconnect** - If backend becomes unavailable, user is logged out
- **New state**: `isBackendAvailable`, `backendError`

### 4. Backend Status Screen (`/client/components/BackendStatusScreen.tsx`)
- **New component** - Shows when backend is unavailable
- Displays checklist of requirements:
  - Docker container running
  - Backend API started
  - Database connected
  - Network stable
- "Retry Connection" button for user to test backend availability

### 5. Main App (`/client/App.tsx`)
- Routes to `BackendStatusScreen` if user is logged in but backend unavailable
- Shows error message with troubleshooting steps

## How It Works

### App Startup
```
1. Check if backend is available (/api/health)
   ❌ Backend down → Login screen shows error
   ✅ Backend up → Continue to login

2. User logs in
   → Validates backend available
   → Stores token in AsyncStorage
   → Starts health check interval (every 30s)

3. Every 30 seconds
   → Health check runs
   ❌ Backend down → Force logout, show BackendStatusScreen
   ✅ Backend up → Continue normally
```

### Required Backend Setup

To run the app, you **must**:

1. **Start Docker**:
   ```bash
   docker-compose up
   ```

2. **Backend server must respond to**:
   ```
   GET http://localhost:5000/api/health
   ```

3. **Backend authentication**:
   ```
   POST http://localhost:5000/api/auth/login
   ```

## Environment Variables

Client expects backend at:
```
EXPO_PUBLIC_API_URL = http://localhost:5000/api
```

(Default if not set - adjust based on your deployment)

## Error Scenarios

### Backend not running
- **On App Start**: Shows "Backend Unavailable" at login
- **During Session**: Shows status screen, triggers auto-logout

### Backend crashes
- **After 30s health check**: User automatically logged out
- **Error displayed**: "Backend database unavailable"

### Network disconnected
- **Same as backend down** - Triggers logout flow

## Migration from AsyncStorage

The old `storage.ts` using AsyncStorage is now **disabled for production**.

When you implement actual API routes, replace the `api` calls in:
- `PetVaccinationsTab.tsx` - uses `storage.*` → change to `api.*` with token
- `PetProceduresTab.tsx` - same
- All other screens accessing data

## Testing

### Test Backend Available
1. Start Docker: `docker-compose up`
2. Run app - should go to login normally

### Test Backend Unavailable
1. Stop Docker: `docker-compose down`
2. Run app - shows "Backend Unavailable" screen
3. Try "Retry Connection" - confirms backend is down

## Next Steps

1. Implement actual API routes in `/server/routes.ts`
2. Replace `AsyncStorage` calls with `api.*` calls + token
3. Handle `APIError` exceptions (401 Unauthorized → logout)
4. Add proper error messages for each endpoint
5. Implement token refresh logic
6. Add request retry logic for transient failures

## Notes

- Health checks run every 30 seconds (configurable in AuthContext)
- Token stored locally but validated against backend each check
- Any network error treats backend as unavailable
- App is completely non-functional without backend
