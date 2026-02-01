# Print Button - Quick Start & Troubleshooting

## ✅ What Was Fixed

| Component | Issue | Fix |
|-----------|-------|-----|
| **printClientReport.ts** | Incomplete - missing PDF generation code | ✅ Complete rewrite with proper try-catch and Print API calls |
| **vaccination_form_empty.html** | Syntax errors - duplicate code blocks | ✅ Cleaned up |
| **reportBuilder.ts** | None - was correct | ✅ No changes needed |

## 🎯 How It Works Now

```
Print Button Click
    ↓
Select date & sections → Generate Preview
    ↓
reportHtml state contains beautiful HTML
    ↓
Click Print button in preview footer
    ↓
onPrintFromPreview() runs:
  1. Calls printClientReport({ html: reportHtml })
  2. PDF.printToFileAsync() generates PDF file
  3. Share.shareAsync() shows save/share dialog
  4. User saves/emails/shares PDF
    ↓
✅ Report successfully generated and shared
```

## 🧪 Test Steps

1. **Open app** → Navigate to pet detail
2. **Click Print** icon in header
3. **Select date** (e.g., Jan 31, 2026) from dropdown
4. **Click "Generate PDF"** 
5. **Wait 1-2 seconds** for preview to load
6. **Verify report shows** with all data (diagnosis, procedures, prescriptions, vaccinations)
7. **Click Print button** in preview footer (bottom right)
8. **Share dialog appears** with save options
9. **Select save location** or app to share with

## 🔧 If Print Button Doesn't Work

### Check 1: Console for Errors
```
Open browser DevTools (F12)
→ Console tab
→ Look for red error messages
→ Check if: "Print/Share failed" appears
```

**Common Errors:**
| Error | Cause | Solution |
|-------|-------|----------|
| `Cannot read property 'printToFileAsync'` | expo-print not installed | Run: `npm install expo-print` |
| `reportHtml is null` | Preview didn't generate | Go back, click "Generate PDF" again |
| `Sharing is null` | expo-sharing not installed | Run: `npm install expo-sharing` |

### Check 2: Verify Report Preview Shows

**Before clicking Print button:**
- [ ] Preview modal is visible
- [ ] "Report Preview" title shows in header
- [ ] Content area has formatted text (not blank)
- [ ] Close button (X) in top right works
- [ ] Can scroll through preview

If preview doesn't show:
1. Click print icon again
2. Select date
3. Click "Generate PDF"
4. Wait 2-3 seconds for loading spinner to finish
5. Preview should appear

### Check 3: Verify Button State

The Print button should:
- [ ] Show printer icon + "Print" text (normal state)
- [ ] Show loading spinner (while printing)
- [ ] Be disabled during printing (opacity 0.6)
- [ ] Return to normal after PDF generated

If button doesn't respond:
1. Check if disabled state is stuck
2. Try clicking Close button and re-opening
3. Check console for JavaScript errors

### Check 4: Verify File Was Generated

After share dialog appears:
1. On mobile: Check Downloads folder
2. On web: Check browser Downloads
3. File should be named like `medical_report_[date].pdf`

If file not found:
- Share dialog might have closed too quickly
- Try printing again, check all share options
- File might have been saved to email app

## 📋 Code Reference

### The Fix (printClientReport.ts)

```typescript
export async function printClientReport(data, opts) {
  let html = '';
  
  // Get HTML (either pre-built or build from data)
  if (data && typeof data === 'object' && 'html' in data) {
    html = data.html;  // ← From preview (fast)
  } else {
    html = buildReportHtml(data);  // ← From data object (slower)
  }

  try {
    // 1. Generate PDF file
    const { uri } = await Print.printToFileAsync({ html });
    
    // 2. Share it
    if (opts?.share && Sharing?.isAvailableAsync?.()) {
      await Sharing.shareAsync(uri, { mimeType: 'application/pdf' });
    }
    
    // 3. Return file location
    return { uri };
  } catch (e) {
    console.error('Print failed:', e);
    throw e;  // ← Caller catches this
  }
}
```

### The Caller (PetDetailScreen.tsx)

```typescript
const onPrintFromPreview = async () => {
  if (!reportHtml) return;  // ← Check HTML exists
  setIsPrinting(true);       // ← Show loading
  
  try {
    const { printClientReport } = require('@/lib/printClientReport');
    await printClientReport(
      { html: reportHtml },   // ← Pass HTML string
      { share: true }         // ← Enable sharing
    );
    setShowReportPreview(false);  // ← Close preview
    Alert.alert('Success', 'Report printed successfully');
  } catch (error) {
    Alert.alert('Print Error', 'Failed to print report');
  } finally {
    setIsPrinting(false);     // ← Hide loading
  }
};
```

## 🎨 HTML Styling (From print3.html)

The report uses professional A4 formatting:

```css
/* Always print on white background */
@media print { body { background: #fff; } }

/* Fix page size and margins */
@page { size: A4; margin: 14mm; }

/* Repeating header/footer on each page */
.print-header { position: fixed; top: 0; }
.print-footer { position: fixed; bottom: 0; }

/* Professional colors */
--ink: #0f172a;      /* Dark blue for text */
--muted: #64748b;    /* Gray for labels */
--line: #e5e7eb;     /* Light gray for borders */
--soft: #f8fafc;     /* Almost white for backgrounds */

/* Prevent page breaks in sections */
.section { break-inside: avoid; }
```

**Result:** Beautiful A4 PDF with:
- ✅ Proper page breaks
- ✅ Repeating headers/footers
- ✅ Professional color scheme
- ✅ 3-column patient profile grid
- ✅ Organized sections (Diagnosis, Procedures, Prescriptions, Vaccinations)

## 📞 Still Having Issues?

**Step-by-step debugging:**

1. **Is reportBuilder.ts working?**
   ```javascript
   // In browser console, test:
   console.log(reportHtml);  // Should be long HTML string, not null
   ```

2. **Is printClientReport imported?**
   ```javascript
   // In PetDetailScreen.tsx, add:
   console.log('printClientReport:', typeof printClientReport);  // Should be 'function'
   ```

3. **Is Print API available?**
   ```javascript
   // In browser console:
   console.log('Print:', typeof Print);  // Should be 'object'
   ```

4. **Does share work independently?**
   ```javascript
   // Try sharing a test file first
   // This verifies expo-sharing is installed
   ```

## ✨ Success Indicators

When everything works:
1. ✅ Click Print button
2. ✅ Modal closes, loading spinner shows
3. ✅ 1-2 seconds pass
4. ✅ Report preview appears with formatted content
5. ✅ Click Print button in footer
6. ✅ Slight delay (generating PDF)
7. ✅ Share dialog appears
8. ✅ Choose save location
9. ✅ PDF saved successfully

**All these should complete without errors!**

---

## Version Info

- **reportBuilder.ts**: v3 (Complete rewrite with HTML generation)
- **printClientReport.ts**: v2 (Fixed - was v1-broken)
- **PetDetailScreen.tsx**: Updated to use fixed printClientReport
- **print3.html**: Used as styling template (embedded in embeddedTemplates.ts)

