# 🔧 FIX GUIDE: Make AddPetScreen POST to Server

## 📍 File: `client/screens/AddPetScreen.tsx`

### STEP 1: Add Missing Imports (Line 1-17)

**CURRENT:**
```typescript
import React, { useState } from "react";
import { View, StyleSheet, TextInput, Pressable, Alert } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useNavigation } from "@react-navigation/native";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";

import { KeyboardAwareScrollViewCompat } from "@/components/KeyboardAwareScrollViewCompat";
import { ThemedText } from "@/components/ThemedText";
import { Button } from "@/components/Button";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius } from "@/constants/theme";
import { storage } from "@/lib/storage";
import type { Pet } from "@/types";
```

**ADD THESE TWO LINES AFTER line 14:**
```typescript
import { api } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";
```

**RESULT:**
```typescript
import React, { useState } from "react";
import { View, StyleSheet, TextInput, Pressable, Alert } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useNavigation } from "@react-navigation/native";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";

import { KeyboardAwareScrollViewCompat } from "@/components/KeyboardAwareScrollViewCompat";
import { ThemedText } from "@/components/ThemedText";
import { Button } from "@/components/Button";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius } from "@/constants/theme";
import { storage } from "@/lib/storage";
import { api } from "@/lib/api";                    // ✅ ADD THIS
import { useAuth } from "@/contexts/AuthContext";  // ✅ ADD THIS
import type { Pet } from "@/types";
```

---

### STEP 2: Add useAuth Hook (Line 24)

**CURRENT:**
```typescript
export default function AddPetScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const { theme } = useTheme();
  const navigation = useNavigation<any>();
```

**CHANGE TO:**
```typescript
export default function AddPetScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const { theme } = useTheme();
  const { token } = useAuth();              // ✅ ADD THIS
  const navigation = useNavigation<any>();
```

---

### STEP 3: Add isLoading State (Line 35)

**CURRENT:**
```typescript
  const [name, setName] = useState("");
  const [species, setSpecies] = useState<Pet["species"]>("dog");
  const [breed, setBreed] = useState("");
  const [age, setAge] = useState("");
  const [gender, setGender] = useState<Pet["gender"]>("male");
  const [ownerName, setOwnerName] = useState("");
  const [ownerPhone, setOwnerPhone] = useState("");
  const [ownerEmail, setOwnerEmail] = useState("");
  const [medicalAlerts, setMedicalAlerts] = useState("");
```

**CHANGE TO:**
```typescript
  const [name, setName] = useState("");
  const [species, setSpecies] = useState<Pet["species"]>("dog");
  const [breed, setBreed] = useState("");
  const [age, setAge] = useState("");
  const [gender, setGender] = useState<Pet["gender"]>("male");
  const [ownerName, setOwnerName] = useState("");
  const [ownerPhone, setOwnerPhone] = useState("");
  const [ownerEmail, setOwnerEmail] = useState("");
  const [medicalAlerts, setMedicalAlerts] = useState("");
  const [isLoading, setIsLoading] = useState(false);  // ✅ ADD THIS
```

---

### STEP 4: Replace handleSave Function (Lines 37-62)

**CURRENT CODE TO DELETE:**
```typescript
  const handleSave = async () => {
    if (!name.trim() || !breed.trim() || !ownerName.trim()) {
      Alert.alert("Missing Information", "Please fill in all required fields.");
      return;
    }

    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

    const pets = await storage.getPets();
    const newPet: Pet = {
      id: Date.now().toString(),
      number: `PET${String(pets.length + 1).padStart(3, "0")}`,
      name: name.trim(),
      species,
      breed: breed.trim(),
      age: age.trim() || "Unknown",
      gender,
      owner: ownerName.trim(),
      ownerPhone: ownerPhone.trim(),
      ownerEmail: ownerEmail.trim(),
      lastVisit: new Date().toISOString().split("T")[0],
      medicalAlerts: medicalAlerts.trim() ? [medicalAlerts.trim()] : [],
    };

    await storage.addPet(newPet);
    navigation.goBack();
  };
```

**REPLACE WITH:**
```typescript
  const handleSave = async () => {
    if (!name.trim() || !breed.trim() || !ownerName.trim()) {
      Alert.alert("Missing Information", "Please fill in all required fields.");
      return;
    }

    if (!token) {
      Alert.alert("Error", "Not authenticated. Please log in again.");
      return;
    }

    setIsLoading(true);
    try {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

      // Create pet object for server
      const newPet = {
        petName: name.trim(),
        species,
        breed: breed.trim(),
        age: age.trim() || "Unknown",
        gender,
        ownerName: ownerName.trim(),
        ownerPhone: ownerPhone.trim(),
        ownerEmail: ownerEmail.trim(),
      };

      // 🔄 POST to server first
      console.log("📤 Sending pet to server...", newPet);
      const savedPet = await api.addPet(token, newPet);
      console.log("✅ Pet saved to server:", savedPet);

      // Then save to local cache
      await storage.addPet(savedPet);
      console.log("✅ Pet cached locally");

      navigation.goBack();
    } catch (error) {
      console.error("❌ Error saving pet:", error);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      Alert.alert("Error", "Failed to save pet. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };
```

---

### STEP 5: Update Save Button (Around Line 180)

Find the Save button and update it to show loading state:

**CURRENT:**
```typescript
        <Button 
          onPress={handleSave}
          disabled={false}
        >
          Save Pet
        </Button>
```

**CHANGE TO:**
```typescript
        <Button 
          onPress={handleSave}
          disabled={isLoading}
        >
          {isLoading ? "Saving..." : "Save Pet"}
        </Button>
```

---

## 🧪 TESTING STEPS

### After Making Changes:

1. **Rebuild web export:**
   ```bash
   npx expo export --platform web
   ```

2. **Rebuild Docker:**
   ```bash
   docker-compose build --no-cache
   docker-compose down && docker-compose up -d
   ```

3. **Test in Browser:**
   - Open: `https://clinic-companion.pawsitivepetclinic.com`
   - Login with: `petville / petville456`
   - Open Browser DevTools → Network tab
   - Click "New Patient" → fill form → click "Save Pet"
   - **Watch Network tab** - you should see:
     - ✅ `POST /api/pets` request
     - ✅ 200 response with pet data

4. **Check Console:**
   - DevTools → Console tab
   - You should see:
     ```
     📤 Sending pet to server... {petName: "Fluffy", ...}
     ✅ Pet saved to server: {id: "xyz", petName: "Fluffy", ...}
     ✅ Pet cached locally
     ```

5. **Verify Cross-Device Sync:**
   - Add pet on Device A
   - Switch to Device B with same account
   - Do manual sync or wait 30 minutes
   - New pet should appear on Device B!

---

## 🔍 HOW IT WORKS NOW

### Before Fix:
```
Add pet → storage.addPet() → [STOP] → only local
```

### After Fix:
```
Add pet → api.addPet(token, pet) → 
  POST /api/pets → Server saves to DB → 
  Returns pet with server ID → 
  storage.addPet(serverResponse) → cached locally → 
  30min sync picks it up → other devices see it!
```

---

## 📋 SAME FIX NEEDED FOR OTHER SCREENS

These screens likely have the SAME problem:

1. ❌ `client/screens/AddAppointmentScreen.tsx`
2. ❌ `client/screens/EstimateBillScreen.tsx`
3. ❌ `client/screens/AddVaccinationScreen.tsx`
4. ❌ `client/screens/AddDewormingScreen.tsx`
5. ❌ Any form that creates data

**All should:**
- Import `useAuth` and `api`
- Call `api.addX(token, data)` instead of just `storage.addX(data)`
- Catch errors and show alerts

---

## ✨ RESULT

After this fix:
- ✅ Data saved to server on creation
- ✅ Cross-device sync works automatically
- ✅ Data persists even if user logs out/in
- ✅ All clinic doctors see updated data
- ✅ Proper multi-tenant isolation maintained
