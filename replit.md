# PetClinic AI

## Overview

PetClinic AI is a veterinary clinic management mobile application designed for doctors and staff to manage patient records, appointments, AI-assisted consultations, and customer interaction analytics. Built with React Native/Expo for cross-platform mobile development and Express.js for the backend API.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React Native with Expo SDK 54 (new architecture enabled)
- **Navigation**: React Navigation v7 with native stack navigators and bottom tabs
- **State Management**: TanStack React Query for server state, local component state with hooks
- **Styling**: StyleSheet API with a centralized theme system supporting light/dark modes
- **Animations**: React Native Reanimated for smooth UI transitions
- **UI Components**: Custom component library including ThemedText, ThemedView, Card, Button, and domain-specific components (PetCard, AppointmentCard, ChatBubble)

### Backend Architecture
- **Server**: Express.js with TypeScript
- **API Pattern**: RESTful routes prefixed with `/api`
- **Database ORM**: Drizzle ORM with PostgreSQL dialect
- **Schema Validation**: Zod with drizzle-zod integration
- **Storage Abstraction**: Interface-based storage pattern (IStorage) with in-memory implementation for development

### Project Structure
- `/client` - React Native mobile app (screens, components, navigation, hooks)
- `/server` - Express.js API server
- `/shared` - Shared TypeScript types and database schema
- `/scripts` - Build and deployment scripts
- `/migrations` - Database migration files

### Key Design Patterns
- **Path Aliases**: `@/` maps to `./client`, `@shared/` maps to `./shared`
- **Navigation Structure**: Root stack navigator wraps tab navigator with modals for add/edit flows
- **Theme System**: Centralized Colors, Typography, Spacing, and BorderRadius constants
- **Error Handling**: ErrorBoundary component with development-friendly error display

### Data Flow
- Local storage via AsyncStorage for offline-first capability
- Mock data seeding for development when storage is empty
- API requests through centralized `apiRequest` utility with automatic error handling

## Recent Changes (January 2026)

### Authentication & Remote Configuration (Latest)
- **Doctor Login System**: Secure authentication with username/password
  - Demo credentials: doctor / petclinic123
  - JWT-style tokens stored in AsyncStorage
  - AuthContext provider for global auth state
- **Dark Mode Support**: Toggle in Profile settings
  - Three modes: light, dark, system (follows device)
  - Persists preference to AsyncStorage
  - ThemeContext provider for global theme state
- **PostgreSQL Database**: Production-ready data storage
  - Tables: doctors, app_config, home_announcements, pets, appointments, checkups, prescriptions
  - Multi-tenant support with clinic_id on all tables
- **Remote App Configuration**: Seller can control app via backend
  - App name, icon URL, primary color, features
  - Home announcements for offers/promotions
- **Webhook API**: External systems can sync data
  - POST /api/webhook/:clinicId - sync pets, appointments, update config
  - Configurable webhook secret for authentication

### Interactive Navigation
- **Dashboard Clickable Elements**: All stats cards, appointments, and reminders are now clickable
  - Stats cards navigate to relevant tabs (Patients, Calendar)
  - Appointments navigate directly to patient details (single click)
  - Reminders navigate directly to patient details (single click)
- **Calendar Clickable Appointments**: Appointments in calendar view navigate directly to patient details
- **Bottom Tab Bar Always Visible**: PetDetail screen is nested in each tab's stack navigator to keep the bottom navigation visible on all screens

### Medical Records Management (Latest)
- **History Tab Enhancements**:
  - "Add History Entry" button to create new checkup records
  - Form with fields: Symptoms, Diagnosis, Notes (optional)
  - Entries persist to AsyncStorage and display chronologically
- **Prescriptions Tab with Full CRUD**:
  - "Add Prescription" button with comprehensive form
  - Fields: Medicine Name, Dosage, Duration, Instructions
  - **Media Upload Support**: Attach images, videos, X-rays, and documents
  - **Editable Table Format**: View prescriptions in table with inline editing
  - Edit/Delete actions for each prescription
  - Attachment badges showing file types

### Patient Detail Screen Enhancements
- **Editable Patient Data**: All patient information is now editable directly from the detail screen
  - Pet details: name, breed, age, species, gender
  - Owner information: name, phone, email
  - Edit mode activated via pencil icon, with save/cancel options
  - Changes persist to AsyncStorage

### Conversations Tab
- **New "Chats" tab** added to patient detail screen showing conversation history
  - Displays previous customer interactions with timestamp and duration
  - Lead category badges (hot/warm/cold) with semantic colors
  - Message previews from both customer and AI assistant
  - Tags and message count indicators
  - Currently uses mock data, ready for API integration

### App Features Summary
1. **Dashboard**: Stats overview (clickable), quick actions, today's appointments (clickable), reminders (clickable)
2. **Patients**: Searchable list, add new patients, detailed patient profiles
3. **Calendar**: Week view, appointment scheduling (clickable appointments), day selection
4. **AI Chat**: Conversational AI assistant with suggested prompts
5. **Profile**: Doctor profile with editable information
6. **Reports**: Analytics with pie charts, bar charts, lead distribution

## External Dependencies

### Database
- **PostgreSQL**: Primary database via Drizzle ORM
- **Connection**: Requires `DATABASE_URL` environment variable

### Mobile Platform Services
- **Expo**: Managed workflow with splash screen, fonts, haptics, image handling
- **AsyncStorage**: Local persistence for offline data

### Third-Party Libraries
- **TanStack React Query**: Data fetching and caching
- **React Native Reanimated**: Animation engine
- **Expo Haptics**: Tactile feedback
- **React Native SVG**: Chart rendering

### Environment Configuration
- `EXPO_PUBLIC_DOMAIN`: API server domain for mobile app
- `DATABASE_URL`: PostgreSQL connection string
- `REPLIT_DEV_DOMAIN`: Development domain for Expo bundler proxy