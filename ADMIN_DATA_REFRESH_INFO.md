# Admin Dashboard Data Refresh System

## Summary
The Admin Clinics screen now includes both manual and automatic data refresh capabilities to keep clinic activity information up-to-date.

---

## ✅ Features Implemented

### 1. **Manual Refresh Button** 
- **Location**: Top-right of Clinic Management screen, next to Logout button
- **Appearance**: Blue button with 🔄 icon labeled "Refresh"
- **Behavior**: 
  - Click to instantly fetch latest data from database
  - Shows "Refreshing..." while loading
  - Button is disabled during refresh to prevent multiple clicks
  - Updates "Last updated" timestamp after completion

### 2. **Pull-to-Refresh** (Already Exists)
- Pull down on the clinics list to refresh
- Standard mobile/tablet gesture

### 3. **Automatic Background Refresh**
- **Frequency**: Every **30 seconds** (configurable)
- **Status**: Auto-refresh is **ENABLED by default**
- **Behavior**: Silently fetches latest data in background without interrupting user
- **Console Log**: Logs "Auto-refreshing clinic data..." every 30 seconds (visible in developer console)

### 4. **Last Updated Indicator**
- Shows exact time when data was last refreshed
- Format: "Last updated: HH:MM:SS AM/PM"
- Appears below the clinic count in the header
- Updates with every refresh

---

## 📊 Data Fetch Frequency

| **Trigger** | **Frequency** | **User Action Required** |
|------------|---------------|-------------------------|
| Initial Load | Once (on screen mount) | None |
| Auto-Refresh | Every 30 seconds | None |
| Manual Refresh Button | On-demand | Click "🔄 Refresh" button |
| Pull-to-Refresh | On-demand | Pull down gesture |
| Screen Re-focus | Once (when navigating back) | None |

---

## 🔧 Configuration

### Change Auto-Refresh Interval
Edit `client/screens/admin/AdminClinicsScreen.tsx`:

```typescript
// Current: 30 seconds (30000 milliseconds)
const AUTO_REFRESH_INTERVAL = 30000;

// Change to 1 minute
const AUTO_REFRESH_INTERVAL = 60000;

// Change to 10 seconds
const AUTO_REFRESH_INTERVAL = 10000;
```

### Disable Auto-Refresh
By default, auto-refresh is enabled. To disable it initially:

```typescript
const [autoRefreshEnabled, setAutoRefreshEnabled] = useState(false);
```

---

## 📋 What Data Gets Refreshed

Each refresh fetches the latest data for **all clinics**:

### Per-Clinic Metrics:
- ✅ Total Patients
- ✅ **Patients Added Today** (new activity indicator)
- ✅ Total Appointments
- ✅ **Appointments Added Today** (new activity indicator)
- ✅ Total Vaccinations
- ✅ Total Bills
- ✅ **Bills Added Today** (new activity indicator)
- ✅ Total Revenue
- ✅ Active/Inactive Status
- ✅ Last Login Time

### Activity Indicators:
- Shows "**+X today**" in green when activity exists
- Shows "**No activity today**" in gray when count is 0
- Helps identify which clinics have recent updates

---

## 🎯 Use Cases

### Real-Time Monitoring
With 30-second auto-refresh, you can:
- Monitor which clinics are actively using the system
- Track daily patient intake across all locations
- See billing activity in near real-time
- Identify inactive clinics quickly

### Manual Control
Use the refresh button when:
- You need immediate data verification
- Testing clinic data updates
- After making backend changes
- Confirming recent clinic activity

### Performance Considerations
- 30-second interval provides near real-time data
- Minimal network traffic (single API call per refresh)
- Backend query optimized for concurrent clinic access
- No performance impact on user experience

---

## 🗄️ Backend Data Query

The `/api/admin/clinics` endpoint queries:

```sql
-- For each clinic's today's activity (executed per clinic):

-- Patients added today
SELECT count(*) FROM patients 
WHERE DATE(created_at) = CURRENT_DATE

-- Appointments added today  
SELECT count(*) FROM appointments
WHERE DATE(created_at) = CURRENT_DATE

-- Bills added today
SELECT count(*) FROM bills
WHERE DATE(created_at) = CURRENT_DATE 
  AND status != 'cancelled'
```

**Execution**: Runs in parallel for all clinics using `Promise.all()` for optimal performance.

---

## 📱 User Interface Updates

### Header Section
```
Clinic Management                    [🔄 Refresh] [Logout]
10 Clinics
Last updated: 2:35:42 PM
```

### Clinic Card Example
```
┌─────────────────────────────────────┐
│ Clinic 001                  [Active]│
│ @clinic001                          │
│ clinic-001                          │
├─────────────────────────────────────┤
│ Patients: 22                        │
│ No activity today                   │
│                                     │
│ Appointments: 53                    │
│ +3 today  ← Shows in green         │
│                                     │
│ Bills: 38                           │
│ +1 today  ← Shows in green         │
├─────────────────────────────────────┤
│ Total Revenue: ₨ 125,500.00        │
│ Last login: 3/7/2026, 1:23:45 PM   │
└─────────────────────────────────────┘
```

---

## 🚀 Access

- **URL**: http://localhost:5000
- **Login**: Super Admin Dashboard
- **Navigate**: Clinics tab
- **Credentials**: Use your super admin credentials

---

## 💡 Tips

1. **Watch the "Last updated" timestamp** to confirm auto-refresh is working
2. **Use the refresh button** when you need immediate data (don't wait for auto-refresh)
3. **Check browser console** (F12) to see auto-refresh logs every 30 seconds
4. **Activity indicators** help identify dormant vs. active clinics at a glance
5. **Adjust the 30-second interval** lower for more frequent updates, higher to reduce server load

---

## 🔍 Troubleshooting

**Auto-refresh not working?**
- Check browser console for errors
- Verify "Last updated" timestamp is changing
- Look for "Auto-refreshing clinic data..." console logs

**Data seems stale?**
- Click the manual refresh button
- Pull down to refresh
- Check network connectivity

**Performance issues?**
- Increase AUTO_REFRESH_INTERVAL to 60000 (1 minute)
- Reduce number of active clinics being monitored

---

**Last Updated**: March 7, 2026  
**Version**: 1.0  
**Component**: `client/screens/admin/AdminClinicsScreen.tsx`
