# Clinic Companion - Comprehensive Product Documentation

Version: 1.0  
Audience: Clinic owners, reception staff, doctors, operations team, deployment/dev team, trainers, and video creators  
Tone: Practical, joyful, and action-oriented 🎉

---

## Table of Contents

1. [Chapter 1 - Welcome to Clinic Companion](#chapter-1---welcome-to-clinic-companion)
   1. [What this app does](#11-what-this-app-does)
   2. [Who should read this guide](#12-who-should-read-this-guide)
   3. [How to use this document](#13-how-to-use-this-document)
2. [Chapter 2 - Product Vision and Core Value](#chapter-2---product-vision-and-core-value)
   1. [Clinic outcomes this product improves](#21-clinic-outcomes-this-product-improves)
   2. [Core capabilities at a glance](#22-core-capabilities-at-a-glance)
3. [Chapter 3 - System Architecture Overview](#chapter-3---system-architecture-overview)
   1. [Frontend architecture](#31-frontend-architecture)
   2. [Backend architecture](#32-backend-architecture)
   3. [Database and multi-clinic model](#33-database-and-multi-clinic-model)
   4. [Deployment topology](#34-deployment-topology)
4. [Chapter 4 - Navigation Map: Every Page and Entry Path](#chapter-4---navigation-map-every-page-and-entry-path)
   1. [Authentication entry](#41-authentication-entry)
   2. [Main tabs](#42-main-tabs)
   3. [Modal and secondary screens](#43-modal-and-secondary-screens)
5. [Chapter 5 - Login, Session, and Access Behavior](#chapter-5---login-session-and-access-behavior)
6. [Chapter 6 - Dashboard (Home Command Center)](#chapter-6---dashboard-home-command-center)
   1. [Segments on dashboard](#61-segments-on-dashboard)
   2. [Quick Actions behavior](#62-quick-actions-behavior)
7. [Chapter 7 - Patients Module (Complete Clinical Journey)](#chapter-7---patients-module-complete-clinical-journey)
   1. [Patients list page](#71-patients-list-page)
   2. [Add Patient page](#72-add-patient-page)
   3. [Patient Detail workspace](#73-patient-detail-workspace)
   4. [Patient tabs and segments](#74-patient-tabs-and-segments)
8. [Chapter 8 - Appointments and Calendar](#chapter-8---appointments-and-calendar)
9. [Chapter 9 - Billing, Estimates, Invoices, and Barcode Workflows](#chapter-9---billing-estimates-invoices-and-barcode-workflows)
   1. [Reference system](#91-reference-system)
   2. [Patient billing tab](#92-patient-billing-tab)
   3. [Quick Action estimate/invoice screens](#93-quick-action-estimateinvoice-screens)
   4. [Walk-in flows](#94-walk-in-flows)
10. [Chapter 10 - Inventory and Stock Control](#chapter-10---inventory-and-stock-control)
11. [Chapter 11 - Reminders and Follow-up Intelligence](#chapter-11---reminders-and-follow-up-intelligence)
12. [Chapter 12 - Reports and Analytics](#chapter-12---reports-and-analytics)
13. [Chapter 13 - Profile, Staff, and Clinic Preferences](#chapter-13---profile-staff-and-clinic-preferences)
14. [Chapter 14 - Chat and Conversation Surfaces](#chapter-14---chat-and-conversation-surfaces)
15. [Chapter 15 - Setup Guide (Local, Staging, Production)](#chapter-15---setup-guide-local-staging-production)
   1. [Prerequisites](#151-prerequisites)
   2. [Local setup](#152-local-setup)
   3. [Docker setup](#153-docker-setup)
   4. [Production VPS setup](#154-production-vps-setup)
   5. [Nginx + SSL setup](#155-nginx--ssl-setup)
16. [Chapter 16 - Data Model and API Domains](#chapter-16---data-model-and-api-domains)
17. [Chapter 17 - Known Issues, Edge Cases, and Fix Playbook](#chapter-17---known-issues-edge-cases-and-fix-playbook)
18. [Chapter 18 - Customer Training Script (Video-Ready)](#chapter-18---customer-training-script-video-ready)
19. [Chapter 19 - UAT Checklist and Go-Live Checklist](#chapter-19---uat-checklist-and-go-live-checklist)
20. [Chapter 20 - FAQ](#chapter-20---faq)
21. [Appendix A - Key File Map](#appendix-a---key-file-map)
22. [Appendix B - Documentation Cross-References](#appendix-b---documentation-cross-references)

---

## Chapter 1 - Welcome to Clinic Companion

Clinic Companion is a veterinary clinic operating system that connects daily workflow in one place: patients, appointments, diagnosis, procedures, prescriptions, vaccinations/deworming, billing, inventory, reminders, reports, and staff management.

### 1.1 What this app does

- Helps clinics run smoother with fewer missed follow-ups and cleaner billing.
- Reduces manual paperwork through structured digital records.
- Improves accuracy with barcode-assisted billing and inventory alignment.
- Supports multi-clinic architecture and tenant-aware backend behavior.

### 1.2 Who should read this guide

- **Clinic owner/admin**: for system setup, access control, performance checks.
- **Doctor**: for diagnosis/procedure/Rx/vaccination documentation flow.
- **Reception/front desk**: for appointments, billing, reminders, walk-in invoices.
- **Operations/deployment team**: for Docker, Nginx, SSL, and health checks.
- **Trainer/content creator**: for chapter-wise script-ready explanations.

### 1.3 How to use this document

- Read Chapters 1-4 for orientation.
- Read Chapters 5-14 for page-by-page understanding.
- Read Chapters 15-17 for setup and issue handling.
- Use Chapter 18 as a direct video voiceover skeleton.

---

## Chapter 2 - Product Vision and Core Value

### 2.1 Clinic outcomes this product improves

1. Faster patient registration and retrieval.
2. Better clinical continuity through timeline-style records.
3. Cleaner revenue tracking via references and payment states.
4. Better stock discipline with low-stock awareness and bulk import.
5. Proactive care with reminders for follow-up, vaccine, deworming, unpaid dues.

### 2.2 Core capabilities at a glance

- Login + backend connectivity assurance
- Dashboard with KPIs and quick actions
- Patient master list + detailed patient workspace
- Calendar and appointment lifecycle
- Estimate/Invoice generation with searchable references
- Walk-in invoice/estimate support
- Barcode-driven item lookup and add-to-bill flow
- Inventory CRUD + bulk upload + archived items
- Reminder lifecycle management (active, tomorrow, done, overdue)
- Reports and chart visualizations
- Staff and clinic profile controls

---

## Chapter 3 - System Architecture Overview

### 3.1 Frontend architecture

- Stack: React Native + Expo + TypeScript + React Navigation.
- UI shell and startup logic: [client/App.tsx](client/App.tsx)
- Main navigation layers:
  - [client/navigation/RootStackNavigator.tsx](client/navigation/RootStackNavigator.tsx)
  - [client/navigation/MainTabNavigator.tsx](client/navigation/MainTabNavigator.tsx)
  - [client/navigation/TabSystemRoot.tsx](client/navigation/TabSystemRoot.tsx)
- State domains:
  - Auth: [client/contexts/AuthContext.tsx](client/contexts/AuthContext.tsx)
  - Theme: [client/contexts/ThemeContext.tsx](client/contexts/ThemeContext.tsx)
  - Dynamic tabs: [client/contexts/TabContext.tsx](client/contexts/TabContext.tsx)

### 3.2 Backend architecture

- Stack: Express + TypeScript + Drizzle ORM.
- Server bootstrap: [server/index.ts](server/index.ts)
- Route registration: [server/routes.ts](server/routes.ts)
- Domains include auth, appointments, conversations, Google Calendar, billing, reminders, inventory, and tenant DB management.

### 3.3 Database and multi-clinic model

- Uses tenant-aware logic (`clinicId`) in middleware to resolve clinic DB context.
- Supports core entities: patients, appointments, diagnoses, procedures, prescriptions, vaccinations, dewormings, bills/estimates, reminders, inventory, staff, archive tables.
- Shared schema references in [shared/schema.ts](shared/schema.ts) (entity source of truth).

### 3.4 Deployment topology

- Containers typically include app, postgres, nginx, certbot.
- Compose baseline: [docker-compose.yml](docker-compose.yml)
- Nginx reverse proxy uses 80/443 and routes to app service.
- SSL handled with Let’s Encrypt certificate mounting.

---

## Chapter 4 - Navigation Map: Every Page and Entry Path

### 4.1 Authentication entry

- Login screen: [client/screens/LoginScreen.tsx](client/screens/LoginScreen.tsx)
- Backend health dependency and fail-safe handling occur before normal app usage.

### 4.2 Main tabs

From [client/navigation/MainTabNavigator.tsx](client/navigation/MainTabNavigator.tsx):

1. Dashboard
2. Patients
3. Calendar
4. Reports
5. Inventory
6. Profile

### 4.3 Modal and secondary screens

From [client/navigation/RootStackNavigator.tsx](client/navigation/RootStackNavigator.tsx):

- Add Patient
- Add Appointment
- Reports detail route
- Inventory route
- Estimate (quick action)
- Walk-in invoice
- Reminders
- Archived items
- Patient detail workspace

---

## Chapter 5 - Login, Session, and Access Behavior

### User-visible flow

1. App starts and initializes fonts/splash.
2. Auth context verifies session token state.
3. Backend status is checked (`/api/health`).
4. If backend unavailable, user sees backend status troubleshooting view.
5. On login success, main navigation is unlocked.

### Important operational behavior

- Session health checks protect against silent backend outage.
- If backend drops during active session, app can force safe fallback behavior.
- This prevents stale writes and partial operations.

---

## Chapter 6 - Dashboard (Home Command Center)

Primary page: [client/screens/DashboardScreen.tsx](client/screens/DashboardScreen.tsx)

### 6.1 Segments on dashboard

1. **KPI cards and summary stats**
2. **Today’s appointments snapshot**
3. **Reminder intelligence panel**
4. **Quick Actions block** (high-speed workflow launch)
5. **Alerts for low stock / pending actions**

### 6.2 Quick Actions behavior

Typical quick actions route users into:

- Add patient
- Add appointment
- New estimate
- New invoice
- Reminders
- Inventory actions

Customer value: reduces click depth and supports front-desk speed.

---

## Chapter 7 - Patients Module (Complete Clinical Journey)

### 7.1 Patients list page

Screen: [client/screens/PatientsScreen.tsx](client/screens/PatientsScreen.tsx)

Core segments:

- Search and browse patient cards
- Patient quick metadata (owner, species, contact, etc.)
- Open patient detail workspace
- Estimate lookup and fast billing transitions

### 7.2 Add Patient page

Screen: [client/screens/AddPetScreen.tsx](client/screens/AddPetScreen.tsx)

Core segments:

1. Patient identity information
2. Owner and contact information
3. Medical baseline details (age/species/breed/gender/weight style fields)
4. Validation and save flow

### 7.3 Patient Detail workspace

Screen: [client/screens/PetDetailScreen.tsx](client/screens/PetDetailScreen.tsx)

This is the clinical “single source of truth” per patient.

### 7.4 Patient tabs and segments

Patient workspace includes nested tabs/modules such as:

- Info tab: [client/screens/PetInfoTab.tsx](client/screens/PetInfoTab.tsx)
- Diagnosis tab: [client/screens/PetDiagnosisTab.tsx](client/screens/PetDiagnosisTab.tsx)
- Procedures tab: [client/screens/PetProceduresTab.tsx](client/screens/PetProceduresTab.tsx)
- Rx tab: [client/screens/PetRxTab.tsx](client/screens/PetRxTab.tsx)
- Vaccination/Deworming tab: [client/screens/PetVaccinationsTab.tsx](client/screens/PetVaccinationsTab.tsx)
- Appointments tab: [client/screens/PetAppointmentsTab.tsx](client/screens/PetAppointmentsTab.tsx)
- Billing tab: [client/screens/PetBillingTab.tsx](client/screens/PetBillingTab.tsx)

Each clinical tab generally includes:

1. Add/Edit modal form
2. History timeline/list
3. Detail view/preview
4. Delete/archive confirmation flow

---

## Chapter 8 - Appointments and Calendar

Screens:

- Calendar view: [client/screens/CalendarScreen.tsx](client/screens/CalendarScreen.tsx)
- Add appointment: [client/screens/AddAppointmentScreen.tsx](client/screens/AddAppointmentScreen.tsx)

Major segments:

1. Date-driven appointment listing
2. Appointment creation/edit flow
3. Status lifecycle (scheduled/completed/cancelled/no-show)
4. Optional Google Calendar synchronization paths (backend integration)

Small but important behavior:

- Upcoming events are reflected on dashboard reminder intelligence.
- Appointment status changes can affect reminder and follow-up visibility.

---

## Chapter 9 - Billing, Estimates, Invoices, and Barcode Workflows

### 9.1 Reference system

Reference format follows structured pattern like: `CLINIC-MONTH-TYPE-SEQUENCE`.

- Estimate uses `EST`
- Invoice uses `INV`
- Sequence is monthly and type-specific

Reference docs:

- [README_BILLING_SYSTEM.md](README_BILLING_SYSTEM.md)
- [BILLING_REFERENCE_SYSTEM.md](BILLING_REFERENCE_SYSTEM.md)

### 9.2 Patient billing tab

Screen component: [client/screens/tabs/BillingTab.tsx](client/screens/tabs/BillingTab.tsx)

Segments:

1. Create/convert estimate and invoice
2. Search by reference
3. Open bill detail modal
4. Itemized amount breakdown (line discount, form discount, tax, total)
5. Payment status visibility (including balance states)

### 9.3 Quick Action estimate/invoice screens

- Estimate quick action: [client/screens/EstimateBillScreen.tsx](client/screens/EstimateBillScreen.tsx)
- Walk-in invoice quick action: [client/screens/WalkinInvoiceScreen.tsx](client/screens/WalkinInvoiceScreen.tsx)

Segments in both screens:

1. Search/select patient (or walk-in path)
2. Billing form mount
3. Barcode scan event subscription
4. Auto-lookup inventory item from barcode
5. Auto-add item into form when valid barcode exists

### 9.4 Walk-in flows

Walk-in flow allows invoicing/estimation without pre-existing full patient file.

Use cases:

- Fast counter billing
- Emergency first-contact workflow
- Optional later conversion into full patient context

---

## Chapter 10 - Inventory and Stock Control

Primary screen: [client/screens/InventoryScreen.tsx](client/screens/InventoryScreen.tsx)

Core segments:

1. Inventory list by type/category
2. New item / edit item modal
3. Minimum stock and low-stock awareness
4. Bulk upload workflow (CSV)
5. Archive/delete handling

Related screen:

- Archived items: [client/screens/ArchivedItemsScreen.tsx](client/screens/ArchivedItemsScreen.tsx)

Inventory value in operations:

- Improves billing accuracy (source for chargeable items)
- Enables barcode scanning workflows
- Supports stock hygiene and reorder planning

---

## Chapter 11 - Reminders and Follow-up Intelligence

Primary screen: [client/screens/RemindersScreen.tsx](client/screens/RemindersScreen.tsx)

Segments:

1. Active reminders
2. Tomorrow reminders
3. Done reminders
4. Overdue reminders
5. Add reminder form
6. Reminder detail view/edit/complete actions

Dashboard reminder logic can aggregate reminders from multiple modules:

- Appointment timing
- Vaccination/deworming due states
- Unpaid billing signals
- Inventory low stock signals

---

## Chapter 12 - Reports and Analytics

Primary screen: [client/screens/ReportsScreen.tsx](client/screens/ReportsScreen.tsx)

Typical report segments:

1. KPIs and summary cards
2. Filter controls and date windows
3. Charts (appointments, pet types, doctor breakdown, trends)
4. Export/print supporting paths

Related components under reports module:

- [client/screens/components/KpiSection.tsx](client/screens/components/KpiSection.tsx)
- [client/screens/components/FiltersRow.tsx](client/screens/components/FiltersRow.tsx)
- [client/screens/components/AppointmentsLineChart.tsx](client/screens/components/AppointmentsLineChart.tsx)

---

## Chapter 13 - Profile, Staff, and Clinic Preferences

Screens:

- Profile: [client/screens/ProfileScreen.tsx](client/screens/ProfileScreen.tsx)
- Staff: [client/screens/StaffScreen.tsx](client/screens/StaffScreen.tsx)

Profile segments:

1. Clinic profile identity
2. Visual/theme settings
3. Settings section and support actions

Staff segments:

1. Staff list
2. New staff / edit staff
3. Delete staff confirmation and update logic

---

## Chapter 14 - Chat and Conversation Surfaces

Screens:

- [client/screens/ChatScreen.tsx](client/screens/ChatScreen.tsx)
- [client/screens/ConversationsScreen.tsx](client/screens/ConversationsScreen.tsx)
- [client/screens/ConversationDetailScreen.tsx](client/screens/ConversationDetailScreen.tsx)

Notes:

- Main tab chat visibility may vary by current navigator configuration.
- Conversation modules still exist and can be enabled/extended through navigation settings.

---

## Chapter 15 - Setup Guide (Local, Staging, Production)

### 15.1 Prerequisites

- Node.js (LTS)
- npm
- Docker + Docker Compose
- PostgreSQL (if running non-containerized DB)
- Expo CLI tools via project scripts

### 15.2 Local setup

1. Clone repository.
2. Create/update `.env` with safe local values.
3. Install dependencies: `npm install`
4. Run backend: `npm run server:dev`
5. Run frontend (Expo): `npm run expo:dev` or static export pipeline as required.
6. Validate health: `GET /api/health`

### 15.3 Docker setup

1. Confirm compose file is aligned with your target profile.
2. Start services: `docker compose up -d`
3. Confirm containers healthy: `docker ps`
4. Verify app endpoint and API health.

### 15.4 Production VPS setup

High-level recommended pattern:

1. Upload source/build artifacts.
2. Build app image and run compose services.
3. Keep application behind Nginx reverse proxy.
4. Expose only 80/443 publicly.
5. Validate domain and SSL.

Deployment references:

- [DEPLOYMENT_GUIDE.md](DEPLOYMENT_GUIDE.md)
- [DEPLOYMENT_QUICK_START.md](DEPLOYMENT_QUICK_START.md)
- [VPS_DEPLOYMENT_GUIDE.md](VPS_DEPLOYMENT_GUIDE.md)

### 15.5 Nginx + SSL setup

Checklist:

1. Port 80 and 443 published from Nginx container/service.
2. Certificate mount path exists and includes fullchain + private key.
3. HTTP route works (`curl -I http://domain`).
4. HTTPS route works (`curl -I https://domain`).
5. Redirect HTTP to HTTPS.

Critical note from production experience:

- Avoid recursive SPA fallback rewrites that can trigger redirection loops.
- Prefer simple, deterministic proxy pass with clear API/static route handling.

---

## Chapter 16 - Data Model and API Domains

### Core entity domains

1. Clinics + staff
2. Patients + archived patients
3. Appointments + archived appointments
4. Diagnoses/procedures/prescriptions + archive sets
5. Vaccinations/dewormings + archive sets
6. Bills/estimates and line items + archive sets
7. Walk-in estimates/invoices + line items
8. Inventory items
9. Reminders
10. Google calendar token state

### API pattern notes

- `/api/auth/*` for authentication
- `/api/health` for liveness
- `/api/google-calendar/*` for calendar linking and sync
- Domain routes under `/api/*` with tenant-aware clinic context

---

## Chapter 17 - Known Issues, Edge Cases, and Fix Playbook

This chapter captures practical, real-world issues observed across usage and deployment.

### 17.1 Typical app-level issues

1. **Backend unavailable on login**
   - Symptom: backend status screen appears.
   - Fix: verify app container, DB container, `/api/health`.

2. **Barcode scan not adding item**
   - Symptom: scanner reads but form doesn’t update.
   - Fix path:
     - confirm scan context active on target screen,
     - confirm inventory loaded,
     - confirm barcode exists on inventory record,
     - verify event subscription lifecycle.

3. **Delete action appears in UI but item returns**
   - Symptom: after refresh item reappears.
   - Fix: ensure persistent storage mutation + post-delete reload + state sync.

### 17.2 Typical deployment issues

1. **Nginx returns 500 due to redirect cycle**
2. **Nginx cannot reach backend due to wrong upstream address**
3. **HTTPS unavailable because 443 not exposed or cert mount missing**
4. **Permission denied while updating config files**
5. **Service name mismatch between container name and compose service name**

### 17.3 Troubleshooting command toolbox

- `docker ps`
- `docker compose config --services`
- `docker logs <container> --tail 100`
- `docker exec <nginx-container> nginx -t`
- `curl -I http://domain`
- `curl -I https://domain`
- `curl -Ik --resolve domain:443:127.0.0.1 https://domain/`

---

## Chapter 18 - Customer Training Script (Video-Ready)

Use this as a narration base. Replace bracketed placeholders with your clinic branding.

### Episode 1 - Welcome (1-2 min)

**Voiceover:**
“Welcome to [Clinic Name] on Clinic Companion. In this platform, your full patient journey, billing, inventory, and reminders come together beautifully in one place.”

**Show on screen:** Login → Dashboard overview.

### Episode 2 - Daily Front Desk Flow (3-5 min)

**Voiceover:**
“Start from Dashboard Quick Actions. Register a new patient, book an appointment, or instantly open estimate/invoice workflows. This keeps your reception fast and consistent, even during busy hours.”

**Show on screen:** Dashboard quick actions → Add Patient → Add Appointment.

### Episode 3 - Doctor Clinical Flow (6-8 min)

**Voiceover:**
“Open any patient and capture diagnosis, procedures, prescription, vaccinations, and deworming in a structured timeline. Everything stays easy to review and ready for follow-up.”

**Show on screen:** Patient detail tabs one by one.

### Episode 4 - Billing Excellence (5-7 min)

**Voiceover:**
“Create estimates and invoices with automatic references, transparent item breakdowns, and status visibility. Need speed? Use barcode-assisted billing to add items instantly.”

**Show on screen:** Billing tab search/view → Estimate screen → Walk-in invoice scan flow.

### Episode 5 - Inventory and Reminders (4-6 min)

**Voiceover:**
“Keep your stock under control and your follow-ups on time. Clinic Companion surfaces low stock, due reminders, and payment signals so your team acts early.”

**Show on screen:** Inventory screen → Reminders columns → Dashboard reminder cards.

### Episode 6 - Reports and Wrap-up (2-3 min)

**Voiceover:**
“Measure what matters. Reports turn clinic activity into clear trends and actionable decisions. This is your growth dashboard, not just a data screen.”

**Show on screen:** Reports charts and filter interactions.

---

## Chapter 19 - UAT Checklist and Go-Live Checklist

### 19.1 UAT checklist (functional)

- Login success and failed login behavior
- Patient create/edit/open detail
- Appointment create/reschedule/status update
- Diagnosis/procedure/Rx/vaccination/deworming create/edit/delete
- Estimate + invoice create/search/view
- Walk-in estimate/invoice flows
- Barcode scan add-to-bill on supported screens
- Inventory CRUD + bulk import
- Reminders add/complete/move across statuses
- Reports render with expected data

### 19.2 Go-live checklist (operations)

- Backup confirmed before release
- Migrations applied and validated
- Container images updated
- Nginx config tested (`nginx -t`)
- SSL valid and renewed policy set
- Domain HTTP and HTTPS checks pass
- API health check pass
- Smoke test on all key pages complete

---

## Chapter 20 - FAQ

### Q1. Can we use the app if backend is down?
No. The application is designed to surface backend availability and protect data consistency.

### Q2. Do walk-in invoices support barcode scanning?
Yes. Quick Action billing screens support scan event routing and inventory barcode lookup.

### Q3. Can we search bills by reference quickly?
Yes. Billing supports instant reference-based filtering.

### Q4. Is multi-clinic data isolated?
Yes. Tenant DB resolution uses clinic-aware context at API layer.

### Q5. Where should deployment troubleshooting begin?
Start with `docker ps`, Nginx syntax test, health endpoint, and HTTPS checks.

---

## Appendix A - Key File Map

- App shell: [client/App.tsx](client/App.tsx)
- Root navigation: [client/navigation/RootStackNavigator.tsx](client/navigation/RootStackNavigator.tsx)
- Tab navigation: [client/navigation/MainTabNavigator.tsx](client/navigation/MainTabNavigator.tsx)
- Dashboard: [client/screens/DashboardScreen.tsx](client/screens/DashboardScreen.tsx)
- Patients list: [client/screens/PatientsScreen.tsx](client/screens/PatientsScreen.tsx)
- Patient detail: [client/screens/PetDetailScreen.tsx](client/screens/PetDetailScreen.tsx)
- Billing tab: [client/screens/tabs/BillingTab.tsx](client/screens/tabs/BillingTab.tsx)
- Quick estimate: [client/screens/EstimateBillScreen.tsx](client/screens/EstimateBillScreen.tsx)
- Walk-in invoice: [client/screens/WalkinInvoiceScreen.tsx](client/screens/WalkinInvoiceScreen.tsx)
- Inventory: [client/screens/InventoryScreen.tsx](client/screens/InventoryScreen.tsx)
- Reminders: [client/screens/RemindersScreen.tsx](client/screens/RemindersScreen.tsx)
- Reports: [client/screens/ReportsScreen.tsx](client/screens/ReportsScreen.tsx)
- Profile: [client/screens/ProfileScreen.tsx](client/screens/ProfileScreen.tsx)
- Staff: [client/screens/StaffScreen.tsx](client/screens/StaffScreen.tsx)
- Backend bootstrap: [server/index.ts](server/index.ts)
- API routes: [server/routes.ts](server/routes.ts)
- Compose baseline: [docker-compose.yml](docker-compose.yml)

---

## Appendix B - Documentation Cross-References

Use these focused docs for deep dives:

- Billing: [BILLING_QUICK_START.md](BILLING_QUICK_START.md), [BILLING_REFERENCE_SYSTEM.md](BILLING_REFERENCE_SYSTEM.md)
- Estimate lookup: [ESTIMATE_BILL_LOOKUP_USER_GUIDE.md](ESTIMATE_BILL_LOOKUP_USER_GUIDE.md)
- Category inventory: [CATEGORY_ITEMS_QUICK_GUIDE.md](CATEGORY_ITEMS_QUICK_GUIDE.md)
- Deployment: [DEPLOYMENT_GUIDE.md](DEPLOYMENT_GUIDE.md), [VPS_DEPLOYMENT_GUIDE.md](VPS_DEPLOYMENT_GUIDE.md)
- Multi-clinic: [CLINIC_DATA_ISOLATION.md](CLINIC_DATA_ISOLATION.md), [MULTI_CLINIC_DB_SETUP.md](MULTI_CLINIC_DB_SETUP.md)
- Reports: [REPORT_USER_GUIDE.md](REPORT_USER_GUIDE.md)
- Print/exports: [PRINT_QUICK_START.md](PRINT_QUICK_START.md), [SYSTEM_ARCHITECTURE.md](SYSTEM_ARCHITECTURE.md)

---

## Final Note

Clinic Companion shines brightest when front desk, doctors, and operations teams all use the same structured workflows. This guide is designed to help every role move confidently, reduce friction, and deliver a joyful clinic experience—every day. 🚀
