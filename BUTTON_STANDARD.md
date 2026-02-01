# Global Button Standard - Clinic Companion

## Overview
All buttons across the Clinic Companion app must follow this unified standard to ensure consistency, professionalism, and production-readiness.

## Button Standard Specifications

### Dimensions & Spacing
- **Height**: 52px (fixed across all buttons)
- **Horizontal Padding**: 24px (left + right - prevents text from reaching edges)
- **Vertical Padding**: 12px (top + bottom)
- **Minimum Width**: 120px (ensures short labels like "OK", "Yes" still respect padding)
- **Border Radius**: 12px (medium rounded corners)

### Typography
- **Font Size**: 16px (body size)
- **Font Weight**: 600 (semi-bold for visibility)
- **Line Height**: 24px
- **Text Color**: Determined by variant (see below)

### Button Variants

#### Primary Button (Default)
```tsx
<Button variant="primary" onPress={handlePress}>
  Save Changes
</Button>
```
- **Background**: `theme.primary` (#2563EB)
- **Text Color**: `theme.buttonText` (white)
- **Use Case**: Main actions, form submissions, critical workflows

#### Secondary Button
```tsx
<Button variant="secondary" onPress={handleCancel}>
  Cancel
</Button>
```
- **Background**: `theme.backgroundSecondary` (light gray)
- **Text Color**: `theme.text` (dark/light depending on theme)
- **Use Case**: Cancel, back, dismiss, non-destructive actions

#### Danger Button
```tsx
<Button variant="danger" onPress={handleDelete}>
  Delete
</Button>
```
- **Background**: `theme.danger` (red #EF4444)
- **Text Color**: `theme.buttonText` (white)
- **Use Case**: Destructive actions, delete, remove

### Disabled State
- **Opacity**: 50% when disabled
- **Pointer Events**: Disabled (non-clickable)
- **Use**: Set `disabled={true}` on component

### Animation
- All buttons have a spring-based press animation (scale: 0.98 on press)
- Smooth spring physics for natural feel
- Animation disabled when button is disabled

## Implementation Guidelines

### Using the Button Component

#### Basic Usage
```tsx
import { Button } from '@/components/Button';

<Button onPress={() => handleSave()}>
  Save
</Button>
```

#### With Variants
```tsx
<View style={{ flexDirection: 'row', gap: 12 }}>
  <Button variant="secondary" onPress={handleCancel}>
    Cancel
  </Button>
  <Button variant="primary" onPress={handleSave}>
    Save Changes
  </Button>
</View>
```

#### With Icons
```tsx
<Button onPress={handleAdd}>
  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
    <Feather name="plus" size={16} color={theme.buttonText} style={{ marginRight: 8 }} />
    <ThemedText style={{ color: theme.buttonText }}>Add Item</ThemedText>
  </View>
</Button>
```

#### Disabled State
```tsx
<Button disabled={isLoading} onPress={handleSubmit}>
  Submit Form
</Button>
```

### Do's and Don'ts

✅ **DO:**
- Use standard Button component for all interactive elements
- Keep button labels concise (1-3 words typically)
- Use appropriate variant for action context
- Stack buttons vertically on small screens
- Use consistent spacing between buttons (gap: 8-12px)

❌ **DON'T:**
- Override padding or height (use style prop sparingly)
- Create custom button styles without ButtonStandard
- Use mismatched button sizes in the same context
- Add padding inside button children manually
- Use inconsistent border radius

## Spacing When Using Buttons

### Button Groups
```tsx
// Horizontal (desktop/large screens)
<View style={{ flexDirection: 'row', gap: Spacing.sm }}>
  <Button variant="secondary">Cancel</Button>
  <Button>Save</Button>
</View>

// Vertical (mobile/small screens)
<View style={{ gap: Spacing.sm }}>
  <Button>Save</Button>
  <Button variant="secondary">Cancel</Button>
</View>
```

### Buttons in Forms
```tsx
<View style={{ marginTop: Spacing.lg }}>
  <Button onPress={handleSave}>Submit</Button>
  <Pressable onPress={handleCancel} style={{ alignItems: 'center', paddingVertical: Spacing.md }}>
    <ThemedText type="body" style={{ color: theme.textSecondary }}>Cancel</ThemedText>
  </Pressable>
</View>
```

## Applying to Existing Code

### Before (Inconsistent)
```tsx
<Pressable style={{ padding: 12, backgroundColor: theme.primary, borderRadius: 8 }}>
  <Text style={{ color: 'white', fontSize: 14 }}>Click Me</Text>
</Pressable>
```

### After (Standardized)
```tsx
<Button onPress={handleClick}>
  Click Me
</Button>
```

## Button Constants Location
- **Theme Constants**: `client/constants/theme.ts` → `ButtonStandard` object
- **Button Component**: `client/components/Button.tsx`

## ButtonStandard Object Reference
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

## Browser/Platform Compatibility
- ✅ Web
- ✅ iOS
- ✅ Android
- ✅ Light & Dark themes

## Accessibility Considerations
- Minimum 44x44 point touch target (52px height meets this)
- Sufficient color contrast between text and background
- Button text clearly describes action
- Disabled state is visually distinct

## Future Enhancement Areas
- Size variants (small, medium, large) if needed
- Loading state with spinner
- Button groups with shared styling
- Icon-only buttons with consistent sizing
- Split buttons for secondary actions

## Questions & Support
For questions about button implementation, refer to this standard or contact the development team.
