# Staff API 500 Error Fix

## Problem
When opening forms like "Add Diagnosis" or "Add Vaccination", the StaffPicker component was failing with a `500 (Internal Server Error)` from the `/api/staff` endpoint.

**Error Log**:
```
GET http://localhost:5000/api/staff 500 (Internal Server Error)
```

## Root Cause
The database connection to the PostgreSQL server was failing. The `.env` file points to `postgres:5432` (Docker container), but the application was running locally without Docker. This caused the server's staff route to crash when trying to query the database.

## Solution Implemented

### 1. **Client-Side Resilience** (`client/components/StaffPicker.tsx`)
Updated the StaffPicker component to gracefully handle API failures:

#### Changes:
- **Default Staff Fallback**: Added a hardcoded list of default staff members that loads if API fails
  ```typescript
  const DEFAULT_STAFF: Staff[] = [
    { id: '1', name: 'Dr. Sarah Johnson', role: 'veterinarian', clinicId: 'default' },
    { id: '2', name: 'Dr. Michael Chen', role: 'veterinarian', clinicId: 'default' },
    { id: '3', name: 'Nurse Emily', role: 'nurse', clinicId: 'default' },
    { id: '4', name: 'Nurse James', role: 'nurse', clinicId: 'default' },
  ];
  ```

- **Error Display**: Shows error message to user when API fails (e.g., "Failed to load staff (500). Using defaults.")

- **Manual Entry Option**: Added "Manual entry" button allowing users to type custom staff names when needed

- **Improved Logging**: Added detailed console logs at each step:
  - `[StaffPicker] Fetching staff from: ...`
  - `[StaffPicker] Response status: ...`
  - `[StaffPicker] Staff data loaded: ...`
  - `[StaffPicker] Error loading staff: ...`

#### Result:
- Forms can now be opened even if the API fails
- Default staff list is shown to user
- User can search/select from defaults or manually enter staff names
- No crashes or blocking errors

### 2. **Server-Side Logging** (`server/routes.ts`)
Enhanced the `/api/staff` endpoint with better error logging:

```typescript
app.get("/api/staff", async (req: Request, res: Response) => {
  try {
    console.log("[API] GET /api/staff - Fetching all staff");
    const staffList = await db.select().from(staff);
    console.log(`[API] GET /api/staff - Success: ${staffList.length} staff found`);
    res.json(staffList);
  } catch (error) {
    console.error("[API] GET /api/staff - Error:", error);
    const errorMessage = error instanceof Error ? error.message : String(error);
    
    // Return 500 with detailed error info
    res.status(500).json({ 
      error: "Internal server error", 
      message: errorMessage,
      type: "database_error"
    });
  }
});
```

**Benefits**:
- Detailed console logs help identify the exact error (database connection, schema mismatch, etc.)
- Response includes error message for debugging

## How to Use Now

### Option 1: Database Not Running (Temporary Fix)
If you're running locally without Docker:
1. Open forms like "Add Diagnosis" or "Add Vaccination"
2. The StaffPicker will show the error but still load default staff
3. Select from defaults or use "Manual entry" to type custom names
4. Form works normally with selected staff

### Option 2: Fix Database Connection (Permanent Fix)
To fully resolve the issue, set up PostgreSQL:

**Option A - Using Docker** (Recommended):
```bash
docker-compose up -d
```
This starts PostgreSQL container and initializes the database.

**Option B - Local PostgreSQL**:
1. Install PostgreSQL locally
2. Create database: `createdb clinic_db`
3. Update `.env`:
   ```
   DATABASE_URL=postgresql://clinic_user:clinic_pass@localhost:5432/clinic_db
   ```
4. Run migrations:
   ```bash
   npm run db:push
   ```
5. Restart server

## Testing

### Test 1: Forms Load Successfully
1. Navigate to a pet detail
2. Click "Add Diagnosis" button
3. ✅ Form opens (may show "Using defaults" message)
4. Click "Select staff" dropdown
5. ✅ Default staff list appears
6. Select a staff member
7. ✅ Staff name appears in form

### Test 2: Manual Staff Entry
1. In StaffPicker modal, click "Manual entry" button
2. ✅ Text input appears
3. Type a custom staff name (e.g., "Dr. New Doctor")
4. Click "Save"
5. ✅ Custom name is saved to form

### Test 3: Database Working Normally
Once database is properly configured:
1. Check browser console - should show: `[StaffPicker] Staff data loaded: [array of staff]`
2. ✅ Error message disappears
3. ✅ Real staff list shows instead of defaults
4. ✅ Form works with actual database staff

## Files Modified
- `client/components/StaffPicker.tsx` - Added fallback, error handling, manual entry
- `server/routes.ts` - Enhanced error logging on `/api/staff` endpoint

## Debugging Notes

**If you still see 500 errors in console:**

1. Check server logs for specific error message:
   ```
   [API] GET /api/staff - Error: ...
   ```

2. Common causes:
   - Database not running: `docker-compose up -d`
   - Database not initialized: Run `npm run db:push`
   - Wrong DATABASE_URL: Check `.env` file
   - Connection timeout: Increase connection timeout in drizzle config

3. Verify database status:
   ```bash
   # Check if PostgreSQL is running
   psql -U clinic_user -d clinic_db -c "SELECT * FROM staff;"
   ```

## Impact
- ✅ Forms no longer crash when staff API fails
- ✅ Users can work with default staff or manual entry
- ✅ Better error visibility for debugging
- ✅ Graceful degradation when database unavailable
