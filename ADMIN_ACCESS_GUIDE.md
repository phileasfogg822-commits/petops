# 🚀 Admin Interface Access Guide

## Quick Access

### Method 1: Direct URL (If testing with Expo Web)
```
http://localhost:8081/admin/login
```

### Method 2: Add to Login Screen (Recommended for Production)
Add a hidden gesture or button to the clinic login screen that navigates to admin mode.

---

## 🔐 Admin Credentials

```
Username: superadmin
Password: YourSecurePassword123!
```

**⚠️ Important**: Change these credentials in production via `.env` file:
```bash
# .env
SUPER_ADMIN_USERNAME=your_secure_username
SUPER_ADMIN_PASSWORD=your_secure_password
```

---

## 📱 How to Access Admin Interface

### Option 1: Add Admin Button to Clinic Login Screen

1. **Edit LoginScreen.tsx**:
```tsx
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '@/navigation/RootStackNavigator';

type LoginNavigationProp = NativeStackNavigationProp<RootStackParamList>;

// Inside LoginScreen component:
const navigation = useNavigation<LoginNavigationProp>();

// Add this button at the bottom of the screen:
<TouchableOpacity
  style={styles.adminButton}
  onPress={() => navigation.navigate('Admin')}
>
  <Text style={styles.adminButtonText}>Admin Access</Text>
</TouchableOpacity>

// Add to styles:
adminButton: {
  position: 'absolute',
  bottom: 20,
  right: 20,
  padding: 8,
  opacity: 0.3,
},
adminButtonText: {
  fontSize: 12,
  color: '#666',
},
```

### Option 2: Hidden Gesture (More Secure)

Add a tap counter to the logo:

```tsx
// In LoginScreen.tsx
const [tapCount, setTapCount] = useState(0);

// Wrap your logo/title:
<TouchableOpacity
  onPress={() => {
    setTapCount(prev => {
      const newCount = prev + 1;
      if (newCount === 5) {
        navigation.navigate('Admin');
        return 0;
      }
      return newCount;
    });
  }}
>
  <Text style={styles.title}>Clinic Companion</Text>
</TouchableOpacity>
```

Now tapping the title 5 times will open admin mode.

### Option 3: URL Parameter (Web Only)

If using Expo Web, you can access directly via URL:
```
http://localhost:8081/admin
```

---

## 🧪 Testing the Admin Interface

### 1. Start the Backend
```bash
npm run server:build
$env:NODE_ENV="production"; node server_dist/index.js
```

### 2. Start Expo
```bash
npx expo start --web --port 8081
```

### 3. Navigate to Admin
- Click your admin button/gesture
- Or visit: `http://localhost:8081/admin`

### 4. Login
- Username: `superadmin`
- Password: `YourSecurePassword123!`

### 5. Explore
- **Dashboard**: View platform metrics
- **Clinics**: See all 10 clinics with details
- **Activity Logs**: Monitor system activity

---

## 📊 What You Can Do in Admin Interface

### Dashboard
- Total clinics (10)
- Active clinics count
- Total patients across all clinics
- Total appointments
- Total revenue
- Total vaccinations
- Total dewormings

### Clinics Management
- View all clinics
- Search by name, username, or ID
- See active/inactive status
- View per-clinic metrics:
  - Patient count
  - Appointment count
  - Bills count
  - Total revenue
  - Last login time

### Activity Logs
- View platform-wide activity
- Filter by action type:
  - Login
  - Create
  - Update
  - Delete
  - Logout
- Search logs by description, clinic, user
- 7-day activity summary
- Action breakdown (counts per type)

---

## 🔒 Security Best Practices

### Production Deployment

1. **Use Strong Credentials**:
```bash
# .env
SUPER_ADMIN_USERNAME=admin_$(openssl rand -hex 4)
SUPER_ADMIN_PASSWORD=$(openssl rand -base64 32)
```

2. **Hide Admin Access**:
- Don't show admin button in production
- Use gesture or special URL only
- Consider IP whitelisting

3. **Enable HTTPS**:
- Admin interface should ONLY work over HTTPS
- Update nginx config to enforce SSL

4. **Rate Limiting**:
Add to server/adminAuth.ts:
```typescript
const loginAttempts = new Map<string, number>();

// In authenticateSuperAdmin:
const ip = req.ip;
const attempts = loginAttempts.get(ip) || 0;
if (attempts > 5) {
  throw new Error('Too many login attempts');
}
```

5. **Session Timeout**:
Current: 24 hours
Recommended for production: 1-2 hours

Update in server/adminAuth.ts:
```typescript
const SESSION_EXPIRY_MS = 2 * 60 * 60 * 1000; // 2 hours
```

---

## 🐛 Troubleshooting

### "Cannot navigate to Admin"
**Issue**: Navigation not working
**Fix**: Make sure you imported AdminStackNavigator in RootStackNavigator.tsx

### "Admin screens not showing"
**Issue**: Screens not registered
**Fix**: Check that Admin route is added to RootStackNavigator

### "401 Unauthorized"
**Issue**: Token expired or invalid
**Fix**: Login again (tokens last 24 hours)

### "Failed to connect to server"
**Issue**: Backend not running
**Fix**: Ensure backend is running on port 5000:
```bash
$env:NODE_ENV="production"; node server_dist/index.js
```

### "No data showing"
**Issue**: Clinics/activity logs empty
**Fix**: Check that clinics exist in database and backend is connected

---

## 📈 Monitoring Admin Usage

### Track Admin Logins
All admin actions are logged automatically in the `activityLogs` table:

```sql
SELECT * FROM "activityLogs"
WHERE "actionType" = 'admin_login'
ORDER BY timestamp DESC
LIMIT 10;
```

### View Admin Sessions
```sql
SELECT * FROM "AdminSessions"
WHERE "expiresAt" > NOW()
ORDER BY "createdAt" DESC;
```

### Check Dashboard API Calls
```bash
# In server logs, you'll see:
# GET /api/admin/dashboard - 200 OK - 850ms
```

---

## 🎯 Next Steps

### Enhance Admin Interface

1. **Add Clinic Detail Screen**:
   - Create `AdminClinicDetailScreen.tsx`
   - Show full clinic metrics
   - Add management actions (reset password, toggle active)

2. **Add Charts**:
   - Install: `npm install react-native-chart-kit`
   - Add revenue trends
   - Show patient growth over time

3. **Export Functionality**:
   - Export activity logs as CSV
   - Generate clinic reports
   - Email scheduled reports

4. **Real-Time Updates**:
   - Add WebSocket connection
   - Push notifications for critical events
   - Live dashboard updates

5. **Two-Factor Authentication**:
   - Add OTP for admin login
   - Email verification required

---

## 📝 Admin Navigation Flow

```
Clinic Login Screen
    ↓ (tap admin button/gesture or visit /admin)
Admin Login Screen
    ↓ (enter credentials)
Admin Dashboard
    ↓ (navigation bar)
    ├─→  Dashboard (current)
    ├─→  Clinics List
    │       └─→ [Future: Clinic Detail]
    └─→  Activity Logs
         └─→ Filter/Search

Logout
    → Returns to Admin Login
```

---

## 💡 Tips

1. **Mobile Access**: Admin works on mobile app too, not just web
2. **Performance**: Dashboard aggregates all 10 clinics in ~800ms
3. **Refresh**: Pull down on any screen to refresh data
4. **Search**: Search is real-time and case-insensitive
5. **Logout**: Always logout when done (clears token from device)

---

## ✅ Verification Checklist

Before deploying to production:

- [ ] Changed default admin credentials
- [ ] Tested login flow
- [ ] Tested dashboard metrics accuracy
- [ ] Tested clinics list and search
- [ ] Tested activity logs and filters
- [ ] Tested logout functionality
- [ ] Hidden admin access button (production only)
- [ ] HTTPS enforced for admin routes
- [ ] Session timeout configured
- [ ] Rate limiting implemented
- [ ] Admin activity logging verified
- [ ] Mobile app tested (not just web)

---

## 🎉 Summary

**Admin Interface is ready!**

- ✅ 4 Complete screens (Login, Dashboard, Clinics, Activity)
- ✅ Integrated with React Navigation
- ✅ Token-based authentication
- ✅ Pull-to-refresh on all screens
- ✅ Search and filter functionality
- ✅ Beautiful, responsive design
- ✅ Works on web and mobile

**Access it now**: Navigate to Admin from your login screen or visit `/admin` URL!

---

**Need help?** Check the full documentation in `PHASE_4_ADMIN_UI_COMPLETE.md`
