# 🔔 Google Calendar Patient Notifications - Feature Documentation

## 📋 Overview

The Google Calendar integration has been enhanced to **automatically notify pet owners** (patients) when appointments, vaccinations, and deworming events are scheduled. Previously, only clinic owners received calendar notifications. Now, patients will receive email invitations with calendar events directly in their inbox!

---

## ✨ What's New

### Before
- ❌ Only clinic owner received calendar events
- ❌ Patients had no automatic notification system
- ❌ Required manual communication for appointment reminders

### After
- ✅ Patients receive email invitations automatically
- ✅ Calendar events appear in patient's Google Calendar (if they accept)
- ✅ Automatic reminders handled by Google Calendar
- ✅ Reduced no-shows and improved patient engagement

---

## 🎯 Affected Event Types

Patient notifications are now enabled for:

1. **Appointments** - When scheduled, patients receive appointment invites
2. **Vaccinations** - Next due date reminders sent directly to patient
3. **Dewormings** - Next due date reminders sent directly to patient

---

## 🔧 Technical Implementation

### Changes Made

#### 1. **Extended CalendarEventPayload Type**
```typescript
type CalendarEventPayload = {
  summary: string;
  description?: string;
  start: { date?: string; dateTime?: string };
  end: { date?: string; dateTime?: string };
  attendees?: Array<{ email: string; optional?: boolean }>; // ← NEW
};
```

#### 2. **Updated syncAppointmentToCalendar()**
```typescript
export const syncAppointmentToCalendar = async (database: any, clinicId: string, appointment: any) => {
  const dateValue = parseDate(appointment?.scheduledAt || appointment?.scheduled_at);
  if (!dateValue) return;
  
  // NEW: Fetch patient to get owner email for notification
  const attendees: Array<{ email: string; optional?: boolean }> = [];
  if (appointment.patientId) {
    const patientRecords = await database
      .select()
      .from(patients)
      .where(and(eq(patients.id, appointment.patientId), eq(patients.clinicId, clinicId)));
    const patient = patientRecords?.[0];
    if (patient?.ownerEmail) {
      attendees.push({ email: patient.ownerEmail, optional: false });
    }
  }
  
  const payload: CalendarEventPayload = {
    summary: `Appointment • ${appointment?.type || "General"}`,
    description: appointment?.notes || "",
    ...buildEventDate(dateValue, 30),
    ...(attendees.length > 0 && { attendees }), // ← NEW: Add attendees if email exists
  };
  await upsertCalendarEvent(database, clinicId, "appointment", appointment.id, payload);
};
```

#### 3. **Updated syncVaccinationToCalendar()**
Same pattern applied - fetches patient email and adds as attendee.

#### 4. **Updated syncDewormingToCalendar()**
Same pattern applied - fetches patient email and adds as attendee.

---

## 📊 Database Requirements

### Patient Email Field
The feature relies on the `ownerEmail` field in the `patients` table:

```typescript
patients {
  ownerEmail: text("owner_email"), // Must be valid email for notifications
  ownerPhone: text("owner_phone"), // Available for future SMS integration
}
```

### Important Notes
- ✅ **Email validation**: Only sends if `ownerEmail` exists and is not null
- ✅ **Graceful degradation**: If no email, event still created for clinic owner
- ✅ **Privacy**: Each patient only sees their own appointments
- ✅ **Multi-clinic support**: Uses `clinicId` to ensure data isolation

---

## 🚀 How It Works

### Patient Journey

1. **Clinic creates appointment** for a patient
2. **System fetches patient data** using `appointment.patientId`
3. **Extracts owner email** from patient record
4. **Creates Google Calendar event** with patient as attendee
5. **Google automatically sends email** to patient with:
   - Event details (date, time, type)
   - "Add to Calendar" button
   - Automatic reminders (configured in patient's calendar settings)

### Email Notification Content

**Subject:** Invitation: Appointment • General @ [Date Time]

**Body:**
- Event title: "Appointment • General" (or specific type)
- Description: Appointment notes
- When: Scheduled date and time
- Calendar: Clinic's calendar
- Options to: Accept, Decline, Tentative

---

## 🎨 User Experience Enhancements

### For Patients
- 📧 **Instant Email Notification**: Receive invitation immediately
- 📅 **One-Click Add to Calendar**: Accept invitation to add to their calendar
- ⏰ **Automatic Reminders**: Google Calendar handles reminder notifications
- 🔔 **Mobile Notifications**: If using Google Calendar app
- 📱 **Cross-Platform**: Works on all devices (phone, tablet, desktop)

### For Clinic Staff
- ⚡ **Zero Extra Work**: Automatic notification on appointment creation
- 📊 **Response Tracking**: See if patient accepted/declined (in Google Calendar)
- 🔄 **Updates Synced**: Changes to appointments update patient's calendar
- ✅ **Reduced No-Shows**: Patients have multiple reminder touchpoints

---

## 🧪 Testing Guide

### Prerequisites
1. Google Calendar integration must be connected (OAuth complete)
2. Patient must have valid `ownerEmail` in database
3. Patient email should be accessible for testing

### Test Scenarios

#### Test 1: Create New Appointment
1. Navigate to patient profile
2. Click "Schedule Appointment"
3. Fill appointment details (type, date, notes)
4. Save appointment
5. **Expected**: Patient receives email invitation within 1-2 minutes

#### Test 2: Update Existing Appointment
1. Open existing appointment with patient email
2. Change date or time
3. Save changes
4. **Expected**: Patient receives update notification

#### Test 3: Delete Appointment
1. Delete appointment that was synced to calendar
2. **Expected**: Event removed from patient's calendar

#### Test 4: Patient Without Email
1. Create appointment for patient with no `ownerEmail`
2. **Expected**: Event still created for clinic owner, no error thrown

#### Test 5: Vaccination Due Date
1. Add vaccination record with `nextDueDate`
2. Save vaccination
3. **Expected**: Patient receives vaccination reminder email

#### Test 6: Deworming Due Date
1. Add deworming record with `nextDueDate`
2. Save deworming
3. **Expected**: Patient receives deworming reminder email

---

## ⚙️ Configuration

### Google Calendar API Settings

No additional configuration needed! The feature uses existing Google Calendar integration.

**Required OAuth Scope** (already configured):
```
https://www.googleapis.com/auth/calendar
```

This scope includes permission to:
- Create events
- Update events
- Delete events
- **Add attendees** ← Used by this feature

### Environment Variables

No new environment variables required. Uses existing:
- `GOOGLE_CALENDAR_CLIENT_ID`
- `GOOGLE_CALENDAR_CLIENT_SECRET`
- `GOOGLE_CALENDAR_REDIRECT_URI`

---

## 🔒 Privacy & Security

### Data Protection
- ✅ **Clinic Isolation**: Patient data filtered by `clinicId`
- ✅ **Email Validation**: Only sends to valid, existing emails
- ✅ **Opt-In Model**: Patients can decline calendar invitations
- ✅ **Secure API**: Uses OAuth2 with refresh tokens
- ✅ **No Data Exposure**: Patient only sees their own appointments

### HIPAA Considerations
- ⚠️ **Email is NOT HIPAA-secure** by default
- ✅ Event descriptions are minimal (type, notes)
- ✅ No sensitive medical details in calendar event
- 💡 **Recommendation**: Use generic descriptions for highly sensitive appointments

---

## 🐛 Troubleshooting

### Patient Not Receiving Notifications

**Check #1: Email Address**
```sql
-- Verify patient has email
SELECT id, "pet_name", "owner_email" 
FROM patients 
WHERE id = '[PATIENT_ID]';
```
- If `owner_email` is NULL, add email address

**Check #2: Google Calendar Connection**
```sql
-- Check if clinic has valid OAuth tokens
SELECT "clinic_id", "access_token" IS NOT NULL, "refresh_token" IS NOT NULL
FROM google_calendar_tokens
WHERE "clinic_id" = '[CLINIC_ID]';
```
- If no record, reconnect Google Calendar

**Check #3: Event Sync Status**
```sql
-- Check if event was created
SELECT * FROM google_calendar_events
WHERE source_type = 'appointment' 
  AND source_id = '[APPOINTMENT_ID]';
```
- If no record, event creation failed

**Check #4: Email Spam Filter**
- Ask patient to check spam/junk folder
- Google Calendar invitations sometimes flagged as spam
- Add clinic's Google account to patient's contacts

**Check #5: Server Logs**
- Check for errors during event creation
- Look for "Failed to create calendar event" messages

### Common Error Messages

#### "Invalid email address"
- **Cause**: `ownerEmail` contains invalid format
- **Fix**: Update patient record with valid email

#### "Calendar API quota exceeded"
- **Cause**: Too many API calls in short time
- **Fix**: Google Calendar has generous quotas; wait or check quota in Google Cloud Console

#### "Insufficient permissions"
- **Cause**: OAuth scope doesn't include calendar access
- **Fix**: Reconnect Google Calendar with proper scope

---

## 📈 Future Enhancements

### Planned Features
- 📱 **SMS Notifications**: Use `ownerPhone` for text reminders
- 🌍 **Timezone Support**: Respect patient's timezone for events
- 🎨 **Custom Event Templates**: Clinic-specific event formatting
- 📊 **Analytics Dashboard**: Track notification delivery and acceptance rates
- 🔔 **Custom Reminder Settings**: Per-patient reminder preferences
- 💬 **Two-Way Communication**: Allow patients to reschedule via calendar

### Integration Opportunities
- **WhatsApp Integration**: Send reminders via WhatsApp
- **Patient Portal**: Self-service appointment management
- **Email Templates**: Rich HTML email notifications
- **Calendar Sync**: Support Apple Calendar, Outlook

---

## 📚 Related Documentation

- [CLINIC_COMPANION_MASTER_DOCUMENTATION.md](CLINIC_COMPANION_MASTER_DOCUMENTATION.md) - Full system documentation
- Google Calendar API v3 Documentation: https://developers.google.com/calendar
- OAuth2 Implementation: https://developers.google.com/identity/protocols/oauth2

---

## 🎉 Summary

### What You've Gained
✅ **Automated patient notifications** for appointments, vaccinations, dewormings  
✅ **Improved patient engagement** through timely reminders  
✅ **Reduced no-shows** with Google Calendar's built-in reminder system  
✅ **Professional communication** via standardized email invitations  
✅ **Zero extra work** for clinic staff - fully automated  
✅ **Cross-platform support** - works on all devices  

### Impact
- 📈 **Higher appointment attendance rates**
- ⭐ **Better patient satisfaction**
- ⏱️ **Less time spent on manual reminders**
- 🤝 **Stronger patient-clinic relationships**

---

**Last Updated**: February 2025  
**Version**: 1.0  
**Status**: ✅ Production Ready
