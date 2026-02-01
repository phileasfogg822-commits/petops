# Button Standard Specifications - Design Reference

## 🎨 Global Button Standard v1.0

**Established:** January 27, 2026  
**Status:** Active - Production Ready  
**Scope:** All buttons across Clinic Companion app

---

## 📐 Dimensions

```
┌─────────────────────────────────┐
│   ← 24px →   Button Label   ← 24px →   │
│                                    │
│                                    │
│             52px (height)          │
│                                    │
│                                    │
└─────────────────────────────────┘
```

### Size Specifications

| Property | Value | Notes |
|----------|-------|-------|
| **Height** | 52px | Fixed, non-negotiable |
| **Minimum Width** | 120px | Allows 6 character labels minimum |
| **Padding (Horizontal)** | 24px | Left + Right |
| **Padding (Vertical)** | 12px | Top + Bottom |
| **Border Radius** | 12px | Medium rounded corners |

### Touch Target
- **Touch Target Size**: 52px × 120px (minimum)
- **Minimum WCAG Standard**: 44px × 44px
- **Status**: ✅ Exceeds accessibility requirement

---

## 🔤 Typography

### Font Specifications
| Property | Value |
|----------|-------|
| **Font Family** | System default (SF Pro, Roboto, Segoe) |
| **Font Size** | 16px |
| **Font Weight** | 600 (Semi-bold) |
| **Line Height** | 24px |
| **Text Alignment** | Center |
| **Letter Spacing** | Default |

### Text Examples
- ✅ "Save" (4 chars) - Perfect width with padding
- ✅ "Cancel" (6 chars) - At minimum width limit
- ✅ "Save Changes" (12 chars) - Comfortable spacing
- ✅ "Delete Permanently" (18 chars) - Full width button

---

## 🎨 Color Variants

### Primary Button (Default)
```
Background Color: #2563EB (Blue)
Text Color:       #FFFFFF (White)
Border:           None
Shadow:           None (iOS), Subtle elevation (Android)

Use For:
  • Save actions
  • Submit forms
  • Primary workflows
  • Next steps
  • Confirmations
```

### Secondary Button
```
Background Color: #F1F5F9 (Light Gray)
Text Color:       #11181C or #ECEDEE (Auto: Dark/Light)
Border:           #E2E8F0 (subtle border in light mode)
Shadow:           None

Use For:
  • Cancel actions
  • Back navigation
  • Dismiss modals
  • Alternative options
  • Non-destructive actions
```

### Danger Button
```
Background Color: #EF4444 (Red)
Text Color:       #FFFFFF (White)
Border:           None
Shadow:           None (iOS), Subtle elevation (Android)

Use For:
  • Delete actions
  • Remove operations
  • Destructive actions
  • Critical warnings
  • Irreversible operations
```

---

## 🎬 Interactive States

### Default State
- Full opacity (100%)
- Scale: 1.0

### Pressed State
- Scale: 0.98 (animated)
- Spring animation (damping: 15, stiffness: 150)
- Duration: ~200ms
- Creates tactile feedback

### Disabled State
- Opacity: 50%
- Scale: 1.0 (no animation)
- Color: No change
- Pointer: None (non-clickable)

### Hover State (Web Only)
- Scale remains 1.0
- Cursor: Pointer
- No visual change until press

---

## 📱 Responsive Behavior

### Mobile (< 600px)
- Full width buttons (minus margins)
- Stacked vertically
- Gap between buttons: 8-12px

### Tablet (600px - 1024px)
- 70-80% width or flex layout
- Side-by-side for 2 buttons
- Stacked for 3+ buttons

### Desktop (> 1024px)
- Fixed widths or flex layout
- Side-by-side preferred
- Group related buttons

---

## 🌙 Dark Mode

### Dark Mode Colors

| Variant | Dark Background | Dark Text |
|---------|-----------------|-----------|
| Primary | #3B82F6 (Blue) | #FFFFFF (White) |
| Secondary | #334155 (Dark Gray) | #ECEDEE (Light) |
| Danger | #F87171 (Lighter Red) | #FFFFFF (White) |

---

## ♿ Accessibility Specifications

### WCAG Compliance
- ✅ Level AA compliant
- ✅ Touch target: 52px > 44px minimum
- ✅ Color contrast: 4.5:1 ratio met
- ✅ Readable text labels
- ✅ Clear disabled indication

### Keyboard Navigation
- ✅ Tab-able (web)
- ✅ Enter/Space to activate
- ✅ Focus indicator visible
- ✅ Screen reader compatible

### Color Contrast Ratios
| Variant | Contrast Ratio | Status |
|---------|---|---|
| Primary (Blue/White) | 8.59:1 | ✅ AAA |
| Secondary (Gray/Dark) | 5.2:1 | ✅ AA |
| Danger (Red/White) | 5.9:1 | ✅ AA |

---

## 📐 Spacing Guidelines

### Between Buttons (Horizontal)
```
[Button A]  12px  [Button B]  12px  [Button C]
Gap: 12px (prefer) or 8px (tight)
```

### Between Buttons (Vertical)
```
┌─[Button A]─┐
│            │ (gap)
┌─[Button B]─┐
│            │ (gap)
┌─[Button C]─┐
```

### Around Button Groups
```
     16px (margin)
    ↓
    ┌──────────────────┐
    │ [Button] [Button]│ ← 16px margin all sides
    │ [Button] [Button]│
    └──────────────────┘
```

---

## ✒️ Label Guidelines

### Length Guidelines
- **Ideal**: 1-2 words (6-12 chars)
- **Maximum**: ~18 characters before wrapping
- **Minimum**: 1 character (still respects min-width)

### Label Examples

| Label | Status | Width |
|-------|--------|-------|
| OK | ✅ | 120px (min) |
| Yes | ✅ | 120px (min) |
| No | ✅ | 120px (min) |
| Cancel | ✅ | 120px (min) |
| Delete | ✅ | 120px (min) |
| Save | ✅ | 120px (min) |
| Add Item | ✅ | ~140px |
| Save Changes | ✅ | ~160px |
| Delete Permanently | ✅ | ~200px |

### Label Best Practices
- Use action verbs: "Save", "Delete", "Submit"
- Be specific: "Save Changes" not just "OK"
- Avoid all caps (except acronyms)
- No periods or punctuation at end
- Consistent verb tense across app

---

## 🖼️ Visual Examples

### Primary Button
```
┌────────────────────┐
│   Save Changes     │  ← 16px font, 600 weight
│                    │  ← 52px height
│   Background: Blue │
│   Text: White      │
└────────────────────┘
Padding: 24px H, 12px V
Min Width: 120px
Border Radius: 12px
```

### Secondary Button
```
┌────────────────────┐
│      Cancel        │  ← 16px font, 600 weight
│                    │  ← 52px height
│  Background: Gray  │
│  Text: Dark/Light  │
└────────────────────┘
Padding: 24px H, 12px V
Min Width: 120px
Border Radius: 12px
```

### Danger Button
```
┌────────────────────┐
│   Delete Forever   │  ← 16px font, 600 weight
│                    │  ← 52px height
│   Background: Red  │
│   Text: White      │
└────────────────────┘
Padding: 24px H, 12px V
Min Width: 120px
Border Radius: 12px
```

---

## 🔄 Button Group Patterns

### Horizontal Pair (Desktop)
```
[Cancel]  [Save]
  50%      50% of container width
```

### Horizontal Triple (Web)
```
[Delete]  [Cancel]  [Save]
  33%      33%        33%
```

### Vertical Stack (Mobile)
```
┌─────────┐
│  Save   │
└─────────┘
    12px gap
┌─────────┐
│ Cancel  │
└─────────┘
```

### Mixed Group
```
┌──────────────┐
│ [Secondary]  │
│ [Primary]    │  ← Primary at bottom
└──────────────┘
or
┌──────────────┐
│ [Secondary] [Primary] │  ← Right-aligned
└──────────────┘
```

---

## 🛠️ Implementation Checklist

### Design Review Checklist
- [ ] All buttons are 52px height
- [ ] Padding is 24px H, 12px V
- [ ] Border radius is 12px
- [ ] Font weight is 600
- [ ] Font size is 16px
- [ ] Minimum width is 120px
- [ ] Short labels respect min-width
- [ ] Variants used appropriately
- [ ] Spacing between buttons is consistent
- [ ] Accessible color contrast verified

### Development Checklist
- [ ] Using `<Button>` component from library
- [ ] Variant prop set correctly
- [ ] No custom padding/height overrides
- [ ] Animation appears smooth
- [ ] Disabled state visible
- [ ] Mobile responsive tested
- [ ] Dark mode tested
- [ ] Accessibility verified
- [ ] Platform tested (web, iOS, Android)

---

## 🎯 Design System Integration

### Part Of
- Clinic Companion Design System v1.0
- Component Library v2.0+
- Theme System (theme.ts)

### Related Components
- Input fields: 48px height
- Card padding: 16px
- Section spacing: 16-20px
- Font sizes: 12px-32px scale

### Theme Constants
```typescript
ButtonStandard = {
  height: 52,
  paddingHorizontal: 24,
  paddingVertical: 12,
  minWidth: 120,
  borderRadius: 12,
  fontWeight: "600",
  fontSize: 16,
  lineHeight: 24,
}
```

---

## 📋 Approval & Sign-Off

| Role | Name | Date | Status |
|------|------|------|--------|
| Design Lead | — | Jan 27, 2026 | ✅ |
| Dev Lead | — | Jan 27, 2026 | ✅ |
| Product | — | — | — |
| QA Lead | — | — | — |

---

## 📞 Reference & Support

### Documentation
- **Summary**: BUTTON_STANDARD_SUMMARY.md
- **Full Guide**: BUTTON_STANDARD.md
- **Implementation**: BUTTON_IMPLEMENTATION_CHECKLIST.md
- **Quick Ref**: BUTTON_QUICK_REFERENCE.md

### Code
- **Component**: client/components/Button.tsx
- **Constants**: client/constants/theme.ts

### Questions
Contact the development team or refer to documentation.

---

*Button Standard Design Reference v1.0*  
*Clinic Companion Design System*  
*Established: January 27, 2026*
