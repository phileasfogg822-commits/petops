# Print Report System - User Guide

## New Report Generation Workflow

### Step 1: Click Print Button
- Navigate to pet detail screen
- Click **Print** button in header (printer icon)

### Step 2: Select Date & Sections
```
┌─────────────────────────────────────────┐
│    Export Client Report                 │
│  (Select a date (only dates with data   │
│   shown))                               │
│                                         │
│  ┌───────────────────┐                 │
│  │  2026-01-31    ▼  │  ← Select date   │
│  └───────────────────┘                 │
│                                         │
│  Include sections                       │
│  ☑ Diagnosis                           │
│  ☑ Procedures                          │
│  ☑ Prescriptions                       │
│  ☑ Vaccinations                        │
│                                         │
│         [Cancel]  [Generate PDF]       │
└─────────────────────────────────────────┘
```

### Step 3: Review Report in Preview
```
┌──────────────────────────────────────────────┐
│  Report Preview                          X   │
├──────────────────────────────────────────────┤
│                                              │
│  [Scrollable Report Content]                 │
│                                              │
│  Owner: John Smith                           │
│  Pet: Maxi (Golden Retriever)                │
│  DOB: 15 Mar 2019                            │
│  Weight: 68.5 kg                             │
│  Microchip: 985112004509880                  │
│                                              │
│  ─────────────────────────────────────────   │
│  DIAGNOSIS                                   │
│  Date: 31 Jan 2026                           │
│  Reason for Visit: 2323                      │
│  Owner Observations: 23wqef                  │
│  Diagnosis: se e ae adsa...                  │
│  Diagnosed By: bisma                         │
│  ─────────────────────────────────────────   │
│                                              │
│  PROCEDURES                                  │
│  Date: 31 Jan 2026                           │
│  Procedure: Suture Kit22, IV Set111          │
│  Description: x d S                          │
│  ─────────────────────────────────────────   │
│                                              │
│  PRESCRIPTIONS                               │
│  Medications:                                │
│    • Amoxicillin 500mg — asdfasdf            │
│    • [more meds...]                          │
│  ─────────────────────────────────────────   │
│                                              │
│  VACCINATIONS                                │
│  Vaccines Administered:                      │
│    • Rabies Vaccine2 (Qty: 1, $25)           │
│    • Rabies Vaccine3 (Qty: 1, $25)           │
│    • [more vaccines...]                      │
│  Total Cost: $125                            │
│                                              │
├──────────────────────────────────────────────┤
│      [Close]                [🖨 Print]       │
└──────────────────────────────────────────────┘
```

### Step 4: Print Report
- Click **Print** button in preview footer
- System generates PDF
- Share/Save dialog appears
- Choose action (Share, Save, Email, etc.)

---

## What Gets Printed

### Patient Information Block
```
Owner: John Smith              Phone: +1 555-0123
Pet: Maxi (Dog)               Breed: Golden Retriever
DOB: 15 Mar 2019              Weight: 68.5 kg
Microchip: 985112004509880    Allergies: None
Insurance: Nationwide (NWI-2024-445892)
```

### Diagnosis Section
- Date of diagnosis
- Reason for visit
- Owner's observations
- Duration of symptoms
- Appetite/Activity level
- Examination notes
- Vitals
- Observable signs
- Diagnosis statement
- Issue type (Chronic/Acute)
- Diagnostic certainty level
- Differential diagnoses (if any)
- Additional notes

### Procedures Section (repeated per procedure)
- Date performed
- Procedure category
- Procedure name
- Description
- Performed by (veterinarian)
- Clinical notes
- Follow-up notes

### Prescriptions Section (repeated per prescription)
- Date prescribed
- Prescribed by (veterinarian)
- **Medications List:**
  - Medication name
  - Dosage
  - Frequency
  - Duration
- Status (active/inactive)
- Veterinary instructions

### Vaccinations Section (repeated per vaccination record)
- Date administered
- Category (Core/Non-core)
- **Vaccines Administered:** (if items array)
  - Vaccine name
  - Quantity
  - Cost per vaccine
- Manufacturer
- Injection site
- Administered by (veterinarian)
- Status (given/scheduled)
- Adverse reactions (if any)
- Total cost

---

## Key Features

### ✅ Silent Data Collection
- No print dialog appears immediately after clicking Generate
- System works in background:
  1. Fetches diagnosis, procedures, prescriptions, vaccinations
  2. Filters by selected date
  3. Maps fields to client-visible data
  4. Formats into HTML

### ✅ Human-Readable Format
- Professional report layout
- Organized sections with clear headers
- Properly formatted dates
- Bullet-pointed lists for medications/vaccines
- Consistent spacing and typography

### ✅ Preview Before Print
- See exactly what will be printed
- Scroll through full report
- Verify all data present and correct
- Can close and re-select different date/sections without printing

### ✅ Complete Data Coverage
All fields from forms are now included:
- Diagnosis: visitType, differentials, diagnosticCertainty
- Procedures: category, performedBy, clinicalNotes, followUpNotes
- Prescriptions: medications array, prescribedBy, status
- Vaccinations: items array, injectionSite, administeredBy, cost

---

## Supported Sections

### If Data Exists
- Diagnosis ✅ (shows all entries for selected date)
- Procedures ✅ (shows all procedures for selected date)
- Prescriptions ✅ (shows all Rx with medications list)
- Vaccinations ✅ (shows all vaccine records with items)

### If No Data
- Section automatically hidden from report
- Only populated sections appear in preview

---

## Date Selection

### "ALL" Option
- Shows all records from entire pet history
- No date filtering applied
- All diagnosis, procedures, prescriptions, vaccinations included

### Specific Date
- Only shows records from that date
- All 4 sections forced to ON (ensures complete report for that date)
- Only records matching that date appear

### Available Dates
- Dropdown shows ONLY dates that have data
- Prevents selecting empty dates
- Sorted by most recent first

---

## Workflow Summary

| Step | Action | Result |
|------|--------|--------|
| 1 | Click Print | Print modal appears with date selector |
| 2 | Select date + sections | Options configured |
| 3 | Click "Generate PDF" | System fetches & formats data silently |
| 4 | Report preview shows | User can review formatted report |
| 5 | Click Print button | PDF generated via expo-print |
| 6 | Share dialog appears | User chooses save/share/email |

---

## Example Report Output (Text Format)

```
────────────────────────────────────────────────────────
                    CLIENT MEDICAL REPORT
────────────────────────────────────────────────────────

PATIENT INFORMATION
Owner: John Smith                 Phone: +1 555-0123
Pet: Maxi (Dog)                  Breed: Golden Retriever
DOB: 15 Mar 2019                 Weight: 68.5 kg
Microchip: 985112004509880       Allergies: None

────────────────────────────────────────────────────────
DIAGNOSIS
────────────────────────────────────────────────────────
Date: 31 Jan 2026
Reason for Visit: Limping and reduced weight bearing
Owner Observations: Symptoms began three days ago
Duration: 3 days
Appetite / Activity: Appetite normal, activity reduced
Exam Notes: Physical examination completed
Vitals: Temperature 38.5°C, Heart rate 85 bpm
Diagnosis: ACL Tear – Right Knee
Issue Type: Chronic
Certainty: medium
Diagnosed By: bisma

────────────────────────────────────────────────────────
PROCEDURES
────────────────────────────────────────────────────────
Date: 31 Jan 2026
Procedure: Surgical Consultation
Category: Surgical Planning
Description: ACL repair consultation and planning
Performed By: Dr. Smith
Clinical Notes: Detailed surgical options discussed

────────────────────────────────────────────────────────
PRESCRIPTIONS
────────────────────────────────────────────────────────
Date: 31 Jan 2026
Prescribed By: Dr. Johnson
Status: Active
Medications:
  • Amoxicillin 500mg — Twice daily — 7 days
  • Meloxicam oral suspension — Once daily — 5 days
Instructions: Administer with food. Complete full course.

────────────────────────────────────────────────────────
VACCINATIONS
────────────────────────────────────────────────────────
Date: 31 Jan 2026
Category: Core
Vaccines Administered:
  • Rabies Vaccine2 (Qty: 1, $25.00)
  • Rabies Vaccine3 (Qty: 1, $25.00)
  • DHPP Vaccine (Qty: 1, $50.00)
Manufacturer: VetVax
Injection Site: Left shoulder
Administered By: usama
Status: Given
Total Cost: $100.00

────────────────────────────────────────────────────────
Report Generated: 31 Jan 2026
────────────────────────────────────────────────────────
```

---

## Tips & Tricks

### For Best Results
1. **Before printing:** Make sure all data is entered in respective tabs (Diagnosis, Procedures, Prescriptions, Vaccinations)
2. **Date consistency:** Ensure all entries you want in report have consistent dates
3. **Complete forms:** Fill all relevant fields for complete reports
4. **Review preview:** Always review the preview before printing - it shows exactly what will print

### Selecting Which Data to Include
- Use the section toggles to include/exclude:
  - Check = Include in report
  - Uncheck = Exclude from report
- When specific date selected, all toggles force ON for complete snapshot of that day

### Multiple Records
- If multiple diagnosis entries on same date, all appear in report
- Same for procedures, prescriptions, vaccinations
- Medications within single prescription appear as list
- Vaccine items within single vaccination record appear as list

