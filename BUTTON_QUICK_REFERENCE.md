# Button Standard Quick Reference

## 🎯 At a Glance

**All buttons in the Clinic Companion app now follow these specs:**

| Property | Value |
|----------|-------|
| **Height** | 52px |
| **Padding** | 24px (H), 12px (V) |
| **Min Width** | 120px |
| **Border Radius** | 12px |
| **Font Weight** | 600 |
| **Font Size** | 16px |

---

## 📦 Import & Use

```tsx
import { Button } from '@/components/Button';

// Default (Primary)
<Button onPress={handleSave}>Save</Button>

// Secondary
<Button variant="secondary" onPress={handleCancel}>Cancel</Button>

// Danger
<Button variant="danger" onPress={handleDelete}>Delete</Button>
```

---

## 🎨 Variants

| Variant | Background | Text | Use For |
|---------|------------|------|---------|
| `primary` (default) | Blue (#2563EB) | White | Save, Submit, Next, Confirm |
| `secondary` | Light Gray | Auto | Cancel, Back, Dismiss, Alternative |
| `danger` | Red (#EF4444) | White | Delete, Remove, Destructive |

---

## 💡 Common Patterns

### Save/Cancel Form
```tsx
<View style={{ gap: 12 }}>
  <Button onPress={handleSave}>Save Changes</Button>
  <Button variant="secondary" onPress={handleCancel}>Cancel</Button>
</View>
```

### Action Row
```tsx
<View style={{ flexDirection: 'row', gap: 8 }}>
  <Button style={{ flex: 1 }} onPress={handleEdit}>Edit</Button>
  <Button style={{ flex: 1 }} variant="danger" onPress={handleDelete}>Delete</Button>
</View>
```

### With Icon
```tsx
<Button onPress={handleAdd}>
  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
    <Feather name="plus" size={16} color={theme.buttonText} style={{ marginRight: 8 }} />
    <ThemedText style={{ color: theme.buttonText }}>Add Item</ThemedText>
  </View>
</Button>
```

### Disabled State
```tsx
<Button disabled={isLoading} onPress={handleSubmit}>
  {isLoading ? 'Submitting...' : 'Submit'}
</Button>
```

---

## ✅ Checklist Before Commit

- [ ] Used `<Button>` component (not custom Pressable)
- [ ] Selected appropriate variant
- [ ] Button label is clear and concise
- [ ] Spacing between buttons is 8-12px
- [ ] No custom padding/height overrides
- [ ] Tested on mobile and desktop
- [ ] Verified disabled state appears correctly

---

## 🚫 DON'Ts

```tsx
// ❌ DON'T - Custom button styling
<Pressable style={{ padding: 10, backgroundColor: blue, borderRadius: 4 }}>
  <Text>Click</Text>
</Pressable>

// ✅ DO - Use Button component
<Button onPress={handleClick}>Click</Button>


// ❌ DON'T - Override height/padding
<Button style={{ padding: 20, height: 40 }} onPress={handleClick}>Click</Button>

// ✅ DO - Use defaults or minimal customization
<Button onPress={handleClick}>Click</Button>


// ❌ DON'T - Inconsistent sizing
<Button style={{ height: 48 }}>Small</Button>
<Button>Normal</Button>
<Button style={{ height: 64 }}>Large</Button>

// ✅ DO - Keep all buttons same height
<Button>Small Label</Button>
<Button>Normal Label</Button>
<Button>Longer Label Here</Button>
```

---

## 📍 Location of Standards

- **Constants**: `client/constants/theme.ts` → `ButtonStandard` object
- **Component**: `client/components/Button.tsx`
- **Documentation**: `BUTTON_STANDARD.md` (detailed guide)
- **Checklist**: `BUTTON_IMPLEMENTATION_CHECKLIST.md` (implementation guide)

---

## 🔧 ButtonStandard Object

Located in `client/constants/theme.ts`:

```typescript
export const ButtonStandard = {
  height: 52,
  paddingHorizontal: 24,
  paddingVertical: 12,
  minWidth: 120,
  borderRadius: 12,
  fontWeight: "600",
  fontSize: 16,
  lineHeight: 24,
};
```

---

## 🎬 Animation

All buttons have smooth spring-based press animation:
- On Press: Scale down to 0.98
- Release: Scale back to 1.0
- Spring Physics: Natural, responsive feel

---

## ♿ Accessibility

✅ **Meets WCAG Standards**
- Touch target: 52px > 44x44px minimum
- Color contrast: Sufficient for all variants
- Text is clear and descriptive
- Disabled state is visually distinct

---

## 🌙 Theme Support

Buttons automatically adapt to:
- ✅ Light mode
- ✅ Dark mode
- ✅ All color themes

---

## 📱 Platform Support

Tested & working on:
- ✅ Web (Chrome, Firefox, Safari)
- ✅ iOS
- ✅ Android

---

## ❓ FAQ

**Q: Can I change the button height?**
A: No. All buttons must be 52px for consistency.

**Q: What if the label is very short (e.g., "OK")?**
A: The minWidth (120px) ensures it still respects padding.

**Q: Can I add my own styling?**
A: Minimal styling is OK (like flex: 1 for full-width), but don't override padding/height.

**Q: How do I make a small button?**
A: All buttons are the same size. Use secondary variant if you need visual de-emphasis.

**Q: Can I add a loading spinner?**
A: Not yet, but it's on the roadmap. For now, use `disabled={true}` and update the label.

---

## 🔗 Related

- Theme constants: `client/constants/theme.ts`
- ThemedText component: `client/components/ThemedText.tsx`
- Input standard: (forthcoming)

---

*Quick Reference | Button Standard v1.0 | Updated: Jan 27, 2026*
