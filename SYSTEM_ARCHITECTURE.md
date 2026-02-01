# 🔄 Print System Architecture & Data Flow

## System Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────────┐
│                         PET DETAIL SCREEN                           │
│                    (PetDetailScreen.tsx)                            │
└─────────────────────────────────────────────────────────────────────┘
                              │
                              │ User clicks Print button
                              ▼
┌─────────────────────────────────────────────────────────────────────┐
│                     PRINT MODAL COMPONENT                           │
│  ┌────────────────────────────────────────────────────────────┐    │
│  │ Date Selector      └─ Fetches available dates              │    │
│  │ Section Toggles    └─ Diagnosis, Procedures, Rx, Vaccines  │    │
│  │ Generate PDF Button                                        │    │
│  └────────────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────────────┘
                              │
                              │ User clicks Generate PDF
                              ▼
┌─────────────────────────────────────────────────────────────────────┐
│                    onConfirmPrint() FUNCTION                        │
│  ┌────────────────────────────────────────────────────────────┐    │
│  │ 1. Get selected date and toggle states                    │    │
│  │ 2. Define date matching function                          │    │
│  │ 3. Fetch from storage (parallel):                         │    │
│  │    • getDiagnoses(petId)                                  │    │
│  │    • getProcedures(petId)                                 │    │
│  │    • getPrescriptions(petId)                              │    │
│  │    • getVaccinations(petId)                               │    │
│  │ 4. Filter by date                                         │    │
│  │ 5. Map to client-safe fields                              │    │
│  │ 6. Build record object:                                   │    │
│  │    {                                                      │    │
│  │      patient: {...},                                      │    │
│  │      diagnosis: [...],                                    │    │
│  │      procedures: [...],                                   │    │
│  │      prescriptions: [...],                                │    │
│  │      vaccinations: [...]                                  │    │
│  │    }                                                      │    │
│  │ 7. Call buildReportHtml(record)                           │    │
│  │ 8. Set reportHtml state                                   │    │
│  │ 9. Show Report Preview Modal                              │    │
│  └────────────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────────┐
│                   buildReportHtml() FUNCTION                        │
│                    (reportBuilder.ts)                               │
│  ┌────────────────────────────────────────────────────────────┐    │
│  │ 1. Import print3Template                                  │    │
│  │ 2. Replace patient profile grid                           │    │
│  │ 3. Replace header meta (ref, date)                        │    │
│  │ 4. For each section:                                      │    │
│  │    • Check if data exists                                 │    │
│  │    • Loop through entries                                 │    │
│  │    • Build HTML for each entry                            │    │
│  │    • Handle nested fields (subjective, objective)         │    │
│  │    • Render arrays (medications, items)                   │    │
│  │    • Format dates                                         │    │
│  │ 5. Remove empty sections                                  │    │
│  │ 6. Return formatted HTML                                  │    │
│  │                                                           │    │
│  │ Output HTML example:                                      │    │
│  │ <div class="profile-grid">                                │    │
│  │   <div>Owner: John Smith</div>                            │    │
│  │   <div>Pet: Maxi (Dog)</div>                              │    │
│  │ </div>                                                    │    │
│  │ <div class="section">                                     │    │
│  │   <div class="section-header">Prescriptions</div>         │    │
│  │   <div class="section-body">                              │    │
│  │     <p><strong>Medications:</strong></p>                  │    │
│  │     <ul>                                                  │    │
│  │       <li>Amoxicillin 500mg — twice daily — 7 days</li>  │    │
│  │       <li>Meloxicam — once daily — 5 days</li>           │    │
│  │     </ul>                                                 │    │
│  │   </div>                                                  │    │
│  │ </div>                                                    │    │
│  └────────────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────────┐
│                  REPORT PREVIEW MODAL                               │
│                (Full-screen scrollable preview)                     │
│  ┌────────────────────────────────────────────────────────────┐    │
│  │ Header: Report Preview                          [Close]   │    │
│  ├────────────────────────────────────────────────────────────┤    │
│  │ [Scrollable Content Area]                                 │    │
│  │ ┌──────────────────────────────────────────────────────┐  │    │
│  │ │ Owner: John Smith              Pet: Maxi (Dog)      │  │    │
│  │ │ Date of Birth: 15 Mar 2019     Weight: 68.5 kg     │  │    │
│  │ │ Microchip: 985112004509880     Allergies: None     │  │    │
│  │ │                                                      │  │    │
│  │ │ ── DIAGNOSIS ──                                      │  │    │
│  │ │ Date: 31 Jan 2026                                   │  │    │
│  │ │ Reason: Limping and reduced weight bearing          │  │    │
│  │ │ Diagnosis: ACL Tear – Right Knee                    │  │    │
│  │ │ Diagnosed By: bisma                                 │  │    │
│  │ │                                                      │  │    │
│  │ │ ── PROCEDURES ──                                     │  │    │
│  │ │ Date: 31 Jan 2026                                   │  │    │
│  │ │ Procedure: Surgical Consultation                    │  │    │
│  │ │ Category: Surgical Planning                         │  │    │
│  │ │                                                      │  │    │
│  │ │ ── PRESCRIPTIONS ──                                  │  │    │
│  │ │ Medications:                                        │  │    │
│  │ │   • Amoxicillin 500mg — Twice daily — 7 days       │  │    │
│  │ │   • Meloxicam oral suspension — Once daily — 5 days│  │    │
│  │ │ Prescribed By: Dr. Johnson                          │  │    │
│  │ │ Status: Active                                      │  │    │
│  │ │                                                      │  │    │
│  │ │ ── VACCINATIONS ──                                   │  │    │
│  │ │ Category: Core                                      │  │    │
│  │ │ Vaccines Administered:                              │  │    │
│  │ │   • Rabies Vaccine2 (Qty: 1, $25.00)                │  │    │
│  │ │   • Rabies Vaccine3 (Qty: 1, $25.00)                │  │    │
│  │ │   • DHPP Vaccine (Qty: 1, $50.00)                   │  │    │
│  │ │ Total Cost: $100.00                                 │  │    │
│  │ │ Administered By: Dr. Smith                          │  │    │
│  │ │ Status: Given                                       │  │    │
│  │ │                                                      │  │    │
│  │ └──────────────────────────────────────────────────────┘  │    │
│  ├────────────────────────────────────────────────────────────┤    │
│  │ Footer:     [Close]              [🖨 Print]              │    │
│  └────────────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────────────┘
                              │
                              │ User clicks Print
                              ▼
┌─────────────────────────────────────────────────────────────────────┐
│                onPrintFromPreview() FUNCTION                        │
│  ┌────────────────────────────────────────────────────────────┐    │
│  │ 1. Call printClientReport({                               │    │
│  │      html: reportHtml                                    │    │
│  │    })                                                     │    │
│  │ 2. Check input type: 'html' in data                       │    │
│  │ 3. Use provided HTML (don't rebuild)                      │    │
│  │ 4. Call Print.printToFileAsync({html})                    │    │
│  │ 5. Return file URI                                        │    │
│  │ 6. Share via expo-sharing (optional)                      │    │
│  │ 7. Show share dialog                                      │    │
│  └────────────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────────┐
│                    PDF GENERATED & SHARED                           │
│  • File saved to device                                             │
│  • Share dialog appears                                             │
│  • User chooses: Save / Email / WhatsApp / etc.                     │
└─────────────────────────────────────────────────────────────────────┘
```

---

## State Management Flow

```
BEFORE Print Click:
┌──────────────────────────┐
│ reportHtml: null         │
│ showReportPreview: false │
│ isGeneratingReport: false│
└──────────────────────────┘

AFTER Print Click:
┌──────────────────────────┐
│ reportHtml: null         │
│ showReportPreview: false │
│ isGeneratingReport: true │ ← Fetching & generating
└──────────────────────────┘

AFTER HTML Generated:
┌──────────────────────────────────────┐
│ reportHtml: "<html>...</html>"        │ ← Full HTML
│ showReportPreview: true              │ ← Show preview
│ isGeneratingReport: false            │
│ debugRecord: {patient:{...}...}      │
└──────────────────────────────────────┘

AFTER Print Click in Preview:
┌──────────────────────────┐
│ isPrinting: true         │ ← Generating PDF
└──────────────────────────┘

AFTER PDF Shared:
┌──────────────────────────────────────┐
│ isPrinting: false                    │
│ showReportPreview: false             │ ← Close preview
│ Report saved/shared                  │
└──────────────────────────────────────┘
```

---

## Data Transformation Flow

```
DATABASE                          COLLECTED                    FORMATTED
(AsyncStorage)                    (Record Object)              (HTML String)

Diagnosis                         diagnosis: [                 <div class="section">
├─ id                              {                             <div class="section-header">
├─ date                              id,                         Diagnosis
├─ diagnosis                         date,                       </div>
├─ issueType                         diagnosis,                  <div class="section-body">
├─ diagnosedBy                       issueType,                  <p><strong>Date:</strong>
├─ visitType (NEW)                   diagnosedBy,                31 Jan 2026</p>
├─ reasonForVisit                    visitType (NEW),            <p><strong>Diagnosis:</strong>
├─ subjective                        reasonForVisit,             ACL Tear...</p>
│  ├─ ownerReported                  subjective,                 </div>
│  ├─ duration                       objective,                  </div>
│  └─ ...                            notes,
├─ objective                         differentials (NEW),
│  ├─ examNotes                      diagnosticCertainty (NEW)
│  ├─ vitals                       }
│  └─ ...                         ]
├─ notes
├─ differentials (NEW)
└─ diagnosticCertainty (NEW)

Prescriptions                     prescriptions: [            <div class="section">
├─ id                              {                             <div class="section-header">
├─ date                              id,                         Prescription
├─ medications (NEW) [               date,                       </div>
│  ├─ name                           medications (NEW) [         <div class="section-body">
│  ├─ dosage                           {                         <p><strong>Medications:</strong>
│  ├─ frequency                        name,                     </p>
│  └─ durationDays                     dosage,                   <ul>
├─ prescribedBy (NEW)                frequency,                  <li>Amoxicillin 500mg —
├─ instructions                       durationDays              twice daily — 7 days
└─ status (NEW)                     }                           </li>
                                   ],                          </ul>
                                   prescribedBy (NEW),         </div>
                                   instructions,               </div>
                                   status (NEW)
                                 }
                               ]

Vaccinations                      vaccinations: [             <div class="section">
├─ id                              {                             <div class="section-header">
├─ date/administeredDate            id,                         Vaccination
├─ items (NEW) [                    date,                       </div>
│  ├─ vaccineName                   items (NEW) [               <div class="section-body">
│  ├─ quantity                        {                         <p><strong>Vaccines:</strong>
│  └─ cost                             vaccineName,             </p>
├─ category (NEW)                     quantity,                 <ul>
├─ injectionSite (NEW)               cost                       <li>Rabies (Qty: 1, $25)
├─ administeredBy (NEW)            }                           </li>
├─ status (NEW)                     ],                          </ul>
├─ cost (NEW)                       category (NEW),             <p><strong>Total:</strong>
└─ total (NEW)                      injectionSite (NEW),        $125</p>
                                    administeredBy (NEW),       </div>
                                    status (NEW),               </div>
                                    cost (NEW),
                                    total (NEW)
                                  }
                                ]
```

---

## Component Communication

```
PetDetailScreen
    │
    ├─ Print Button
    │   └─ onPress: setShowPrintModal(true)
    │
    ├─ Print Modal
    │   ├─ Date Selector Dropdown
    │   ├─ Section Toggles (4)
    │   └─ Generate PDF Button
    │       └─ onPress: onConfirmPrint()
    │
    ├─ onConfirmPrint() ──calls──> buildReportHtml(record)
    │   │
    │   ├─ storage.getDiagnoses()
    │   ├─ storage.getProcedures()
    │   ├─ storage.getPrescriptions()
    │   ├─ storage.getVaccinations()
    │   └─ setReportHtml(html)
    │       setShowReportPreview(true)
    │
    └─ Report Preview Modal
        ├─ Header [X Close]
        ├─ Scrollable Content (formatted HTML)
        ├─ Footer [Close] [Print]
        │   └─ Print Button
        │       └─ onPress: onPrintFromPreview()
        │           └─ printClientReport({html})
        │               └─ Print.printToFileAsync({html})
        │                   └─ Sharing.shareAsync(uri)
        │                       └─ Share Dialog
```

---

## Error Handling Flow

```
Print Process Error Handling:

onConfirmPrint()
    │
    ├─ Try:
    │   ├─ Fetch data
    │   ├─ Build HTML
    │   └─ Show preview
    │
    └─ Catch:
        └─ Alert.alert('Report Error', 'Failed to generate report')
        
onPrintFromPreview()
    │
    ├─ Try:
    │   ├─ Generate PDF
    │   └─ Share
    │
    └─ Catch:
        └─ Alert.alert('Print Error', 'Failed to print report')

buildReportHtml()
    │
    ├─ formatDate() errors
    │   └─ Return fallback: 'N/A'
    │
    ├─ safeReplace() errors
    │   └─ Return original string
    │
    └─ Missing fields
        └─ Render as empty/fallback
```

---

## Summary

The print system works as a **3-phase pipeline**:

1. **Data Collection Phase** (onConfirmPrint)
   - Fetch from storage
   - Filter & map
   - Build record object

2. **Formatting Phase** (buildReportHtml)
   - Transform data to HTML
   - Format sections
   - Render arrays as lists

3. **Print Phase** (onPrintFromPreview)
   - Generate PDF
   - Share/Save
   - Complete

**Key Feature:** Preview before print prevents mistakes!

