# Native Dependencies Setup

## DateTimePicker for Mobile Platforms

The Pet Vaccinations and Deworming tabs use a native date picker on iOS and Android, while web uses the standard HTML `<input type="date">` element.

### Installation

#### npm:
```bash
npm install @react-native-community/datetimepicker
```

#### yarn:
```bash
yarn add @react-native-community/datetimepicker
```

### iOS Setup (Required for iOS builds)

After installing, run CocoaPods on the `ios` folder:

```bash
cd ios
pod install
cd ..
```

### Platform-Specific Behavior

- **Web**: Uses native HTML `<input type="date">` for date selection
- **iOS/Android**: Uses `@react-native-community/datetimepicker` for a native calendar picker UI
- **Fallback**: If the package is not available on native platforms, the app gracefully falls back to text input

### Implementation Details

In `client/screens/PetVaccinationsTab.tsx`:
- `DateTimePicker` is conditionally imported at the module level
- Only imported on native platforms (`Platform.OS !== 'web'`)
- Used for both Vaccination and Deworming date selection
- Includes validation to prevent selecting past dates

### Development

When developing locally:

```bash
# Install dependencies
npm install

# iOS (if on macOS)
cd ios && pod install && cd ..

# Start Expo
npm run expo:dev

# Or build for production
npm run expo:static:build
```

### Troubleshooting

If you encounter pod installation issues on iOS:

```bash
cd ios
rm -rf Pods Podfile.lock
pod install
cd ..
```

If the package is missing, reinstall:

```bash
npm install @react-native-community/datetimepicker
# Then for iOS:
cd ios && pod install && cd ..
```
