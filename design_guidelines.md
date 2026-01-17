# Pet Clinic AI Assistant - Design Guidelines

## Brand Identity
**Purpose**: Veterinary clinic management system for doctors and staff to manage patient records, appointments, AI-assisted consultations, and customer interaction analytics.

**Tone**: Professional medical interface with clean, data-driven aesthetic. Emphasizes efficiency, clarity, and trust. Mobile-first, accessible (WCAG 2.1 compliant), optimized for busy veterinarians working in low-bandwidth environments.

**Visual Direction**: Healthcare-style dashboard with emphasis on data visualization, intuitive navigation, and quick actions. Professional blue palette with semantic color coding for status/categories.

## Tech Stack & Styling
- **Framework**: Next.js with App Router
- **Styling**: Tailwind CSS, mobile-first responsive design, dark mode support via class toggle
- **UI Components**: shadcn/ui or Radix UI primitives (accessible, customizable)
- **Charts**: Chart.js with react-chartjs-2 wrapper for metrics visualization
- **Calendar**: FullCalendar library with interactive views
- **Icons**: Lucide React or Heroicons
- **Forms**: React Hook Form + Zod validation

## Navigation Architecture
**Type**: Sidebar + Header layout (protected routes)

**Main Navigation (Sidebar)**:
1. Dashboard (Home)
2. Calendar
3. Patients
4. AI Chat
5. Reports
6. Profile
7. Settings
8. Logout

**Header Elements**:
- Global search bar (pets by name/number/owner)
- Notifications bell (React-Toastify)
- Profile dropdown (doctor name, avatar)

**Authentication**:
- Login page (unauthenticated)
- All other routes protected via middleware
- Token-based auth (JWT stored securely)

## Screen Specifications

### 1. Login Page (`/login`)
**Layout**: Centered card on neutral background
**Components**:
- Email/ID input field
- Password input field
- "Remember Me" checkbox
- Login button (primary action)
- "Forgot Password" link
**API**: POST `/auth/login`

### 2. Dashboard (`/dashboard`)
**Layout**: Grid of stat cards + widgets
**Header**: Global search, notifications bell, profile dropdown
**Components**:
- Today's Appointments widget (calendar summary)
- Upcoming Reminders widget
- Recent Patient Activity (last 5 pets)
- AI Assistant Quick Access button
- Quick Stats: Total Pets, Appointments Today, Open Reminders
- **Customer Interaction Visuals**:
  - Pie chart: Lead categories (hot/warm/cold)
  - Bar chart: Contacts vs. AI responses
  - Line chart: Monthly trends
**Empty States**: "No appointments today", "No reminders", "No recent activity"

### 3. Profile Page (`/profile`)
**Layout**: Form layout with sections
**Components**:
- Profile photo upload (circular avatar with upload overlay)
- Editable fields: Doctor ID, Name, Specialization, Clinic Name, Working Hours, Contact Info
- Save/Cancel buttons
**APIs**: GET/PUT `/doctor/profile`, POST `/doctor/upload-photo`

### 4. Calendar Module (`/calendar`)
**Layout**: Full-width FullCalendar component with controls
**Views**: Monthly/Weekly/Daily toggle
**Features**:
- Color-coded events by species
- Drag-and-drop rescheduling
- Filters (doctor/pet)
- Click event: Modal with appointment details
- "New Appointment" floating action button
**APIs**: GET/POST/PUT/DELETE `/calendar/*`

### 5. Patients List (`/patients`)
**Layout**: Searchable table with pagination
**Columns**: Pet Number, Name, Species/Breed, Owner, Last Visit
**Actions**: "Create New Pet" button (top-right), search/filter bar
**Empty State**: Illustration with "No patients found"
**APIs**: GET `/pets/list`, POST `/pets/create`

### 6. Pet Detail View (`/patients/[petId]`)
**Layout**: Tabbed interface with pet header
**Header**: Pet Number badge, Owner name, Quick Actions dropdown
**Tabs**:
1. **Overview**: Owner details, Medical alerts (red badges)
2. **Checkup History**: Timeline view with date/symptoms/diagnosis, "Add Checkup" button
3. **Doctor Notes & Prescriptions**: Rich text editor, prescriptions list table
4. **Uploads & Medical Files**: File dropzone, thumbnail grid with download links
5. **Chat History**: Chronological messages (read-only), export to PDF button
6. **Reminders**: List with due dates, notification toggles, add/edit/delete actions

**APIs**: GET/PUT/DELETE `/pets/{petId}`, POST `/pets/{petId}/*`

### 7. AI Chat (`/ai-chat`)
**Layout**: Chat interface (full-height)
**Components**:
- Message bubbles (doctor=right/blue, AI=left/gray)
- Typing indicator (animated dots)
- Message input with send button
- Attach file button
- Pet context selector (dropdown)
- Clear chat button
**Streaming**: Via Webhook or polling
**APIs**: POST `/ai/chat`

### 8. Reports Module (`/reports`)
**Layout**: Dashboard grid with charts
**Filters**: Date range, pet type dropdowns
**Charts** (Chart.js):
- Pie chart: Lead distribution (hot/warm/cold)
- Bar chart: Total contacts, AI responses, scheduled appointments
- Line chart: Monthly trends (contacts vs. conversions)
- Metrics cards: Conversion rate, avg response time, returning vs. new customers
**Data**: Fetched from Google Sheets via n8n
**Empty State**: "No data for selected period"

## Color Palette
**Primary**: Blue-600 (#2563eb) - Medical trust, professional
**Accent**: Green-500 (#22c55e) - Positive actions, success states
**Warning**: Orange-500 (#f97316) - Warm leads, caution
**Danger**: Red-500 (#ef4444) - Hot leads, alerts, delete actions
**Neutral**: Gray-50 to Gray-900 - Backgrounds, text hierarchy
**Semantic Colors**:
- Hot Lead: Red-100 background, Red-600 text
- Warm Lead: Orange-100 background, Orange-600 text
- Cold Lead: Blue-100 background, Blue-600 text

## Typography
**Primary Font**: System UI (Inter fallback)
**Scale**:
- Heading 1: 2xl, Bold
- Heading 2: xl, Semibold
- Heading 3: lg, Semibold
- Body: base, Regular
- Caption: sm, Regular
- Badge: xs, Medium

## Assets to Generate
1. **app-icon.png** - Used in: PWA manifest, browser tab
2. **splash-icon.png** - Used in: PWA splash screen
3. **empty-patients.png** - Used in: `/patients` when no pets exist
4. **empty-appointments.png** - Used in: `/calendar` when no events scheduled
5. **empty-reports.png** - Used in: `/reports` when no data available
6. **empty-chat.png** - Used in: `/ai-chat` initial state
7. **doctor-avatar-default.png** - Used in: Profile page, header dropdown (if no photo uploaded)
8. **pet-avatar-dog.png** - Used in: Patient cards (default for dogs)
9. **pet-avatar-cat.png** - Used in: Patient cards (default for cats)

## Mobile & PWA Requirements
- Touch targets minimum 44x44px
- Swipe gestures for navigation (e.g., swipe left on patient card for actions)
- Service Worker for offline caching (read-only data)
- Web Manifest for installability
- Optimized for Capacitor/Cordova wrappers
- Responsive breakpoints: sm (640px), md (768px), lg (1024px), xl (1280px)