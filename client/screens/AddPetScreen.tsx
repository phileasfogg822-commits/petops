import React, { useState } from "react";
import { View, StyleSheet, Pressable, Alert, ScrollView, Platform } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useNavigation } from "@react-navigation/native";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";

import { KeyboardAwareScrollViewCompat } from "@/components/KeyboardAwareScrollViewCompat";
import { ThemedText } from "@/components/ThemedText";
import { Button } from "@/components/Button";
import { ThemedTextInput } from "@/components/ThemedTextInput";
import { DateInput } from "@/components/DateInput";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius } from "@/constants/theme";
import { storage } from "@/lib/storage";
import { useAuth } from "@/contexts/AuthContext";
import type { Pet } from "@/types";

const speciesOptions: Pet["species"][] = ["dog", "cat", "bird", "rabbit", "other"];
const genderOptions: Pet["gender"][] = ["male", "female"];

export default function AddPetScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const { theme } = useTheme();
  const navigation = useNavigation<any>();

  const [name, setName] = useState("");
  const [species, setSpecies] = useState<Pet["species"]>("dog");
  const [breed, setBreed] = useState("");
  const [age, setAge] = useState("");
  const [dob, setDob] = useState("");
  const [gender, setGender] = useState<Pet["gender"]>("male");
  const [ownerName, setOwnerName] = useState("");
  const [ownerPhone, setOwnerPhone] = useState("");
  const [ownerEmail, setOwnerEmail] = useState("");
  const [ownerAddressStreet, setOwnerAddressStreet] = useState("");
  const [ownerAddressCity, setOwnerAddressCity] = useState("");
  const [microchipId, setMicrochipId] = useState("");
  const [neutered, setNeutered] = useState(false);
  const [vaccinated, setVaccinated] = useState<boolean | undefined>(undefined);
  const [isWalkIn, setIsWalkIn] = useState(false);
  const [allergies, setAllergies] = useState("");
  const [chronicConditions, setChronicConditions] = useState("");
  const [behavioralWarnings, setBehavioralWarnings] = useState("");
  const [medicalAlerts, setMedicalAlerts] = useState("");
  const { token } = useAuth();
  const [assignedStaffId, setAssignedStaffId] = useState<string>('');
  const [staffOptions, setStaffOptions] = useState<Array<{ id: string; name: string }>>([]);

  const calculateAgeFromDob = (dobValue: string) => {
    if (!dobValue) return "";
    const birthDate = new Date(dobValue);
    if (Number.isNaN(birthDate.getTime())) return "";

    const today = new Date();
    let years = today.getFullYear() - birthDate.getFullYear();
    let months = today.getMonth() - birthDate.getMonth();

    if (today.getDate() < birthDate.getDate()) {
      months -= 1;
    }
    if (months < 0) {
      years -= 1;
      months += 12;
    }

    if (years < 0) return "";
    if (years === 0) return `${months} month${months === 1 ? "" : "s"}`;
    if (months === 0) return `${years} year${years === 1 ? "" : "s"}`;
    return `${years} year${years === 1 ? "" : "s"} ${months} month${months === 1 ? "" : "s"}`;
  };

  const handleDobChange = (value: string) => {
    setDob(value);
    setAge(calculateAgeFromDob(value));
  };

  React.useEffect(() => {
    (async () => {
      const staff = await storage.getStaff();
      const options = Array.isArray(staff)
        ? staff
            .map((s: any) => ({ id: s?.id || '', name: s?.name || String(s) }))
            .filter((s) => s.id && s.name)
        : [];
      setStaffOptions(options);
      if (!assignedStaffId && options.length > 0) {
        setAssignedStaffId(options[0].id);
      }
    })();
  }, [assignedStaffId]);

  const handleSave = async () => {
    if (!name.trim() || !breed.trim() || !ownerName.trim()) {
      Alert.alert("Missing Information", "Please fill in all required fields.");
      return;
    }

    if (!assignedStaffId) {
      Alert.alert("Missing Information", "Please select a staff member.");
      return;
    }

    if (!token) {
      Alert.alert("Error", "You are not authenticated. Please log in again.");
      return;
    }

    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

    try {
      // Build new pet object (without id, let server assign)
      const today = new Date().toISOString().split("T")[0];
      const newPet: Omit<Pet, 'id'> & Partial<Pick<Pet, 'id'>> = {
        number: '', // let server assign if needed
        name: name.trim(),
        species,
        breed: breed.trim(),
        age: calculateAgeFromDob(dob.trim()) || "Unknown",
        dob: dob.trim() || undefined,
        gender,
        owner: ownerName.trim(),
        ownerPhone: ownerPhone.trim(),
        ownerEmail: ownerEmail.trim(),
        ownerAddressStructured: {
          street: ownerAddressStreet.trim(),
          city: ownerAddressCity.trim(),
        },
        microchipId: microchipId.trim() || undefined,
        neutered,
        vaccinated,
        lastVisit: today,
        registrationDate: today, // Auto-fill registration date
        allergies: allergies.trim() ? [allergies.trim()] : [],
        chronicConditions: chronicConditions.trim() ? [chronicConditions.trim()] : [],
        behavioralWarnings: behavioralWarnings.trim() ? [behavioralWarnings.trim()] : [],
        medicalAlerts: medicalAlerts.trim() ? [medicalAlerts.trim()] : [],
        assignedVet: { id: assignedStaffId },
        isWalkIn,
      };

      // Server-first: POST to server via storage (adds clinicId)
      await storage.addPet(newPet as Pet);
      navigation.goBack();
    } catch (error: any) {
      console.error("Error saving pet:", error);
      Alert.alert("Error", error?.message || "Failed to save pet. Please try again.");
    }
  };

  const renderInput = (
    label: string,
    value: string,
    onChange: (text: string) => void,
    placeholder: string,
    required = false,
    keyboardType: "default" | "email-address" | "phone-pad" = "default",
    inReport = false
  ) => (
    <View style={styles.inputGroup}>
      <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.xs }}>
        <ThemedText type="small" style={{ color: theme.textSecondary }}>
          {label} {required ? "* " : ""}
        </ThemedText>
        {inReport && (
          <ThemedText type="small" style={{ color: 'red', fontWeight: '700' }}>
                  *
          </ThemedText>
        )}
      </View>
      <ThemedTextInput
        style={[
          styles.input,
          { backgroundColor: theme.backgroundDefault, color: theme.text },
        ]}
        value={value}
        onChangeText={onChange}
        placeholder={placeholder}
        placeholderTextColor={theme.textSecondary}
        keyboardType={keyboardType}
        autoCapitalize={keyboardType === "email-address" ? "none" : "words"}
      />
    </View>
  );

  const renderSelector = (
    label: string,
    options: string[],
    selected: string,
    onSelect: (value: any) => void,
    inReport = false
  ) => (
    <View style={styles.inputGroup}>
      <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.xs }}>
        <ThemedText type="small" style={{ color: theme.textSecondary }}>
          {label}
        </ThemedText>
        {inReport && (
          <ThemedText type="small" style={{ color: 'red', fontWeight: '700' }}>
            {' '}*
          </ThemedText>
        )}
      </View>
      <View style={styles.selectorContainer}>
        {options.map((option) => (
          <Pressable
            key={option}
            style={[
              styles.selectorOption,
              { backgroundColor: theme.backgroundDefault },
              selected === option && { backgroundColor: theme.primary },
            ]}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              onSelect(option);
            }}
          >
            <ThemedText
              type="small"
              style={{ color: selected === option ? "#FFFFFF" : theme.text }}
            >
              {option.charAt(0).toUpperCase() + option.slice(1)}
            </ThemedText>
          </Pressable>
        ))}
      </View>
    </View>
  );

  const renderStaffSelector = () => (
    <View style={styles.inputGroup}>
      <ThemedText type="small" style={{ color: theme.textSecondary, marginBottom: Spacing.xs }}>
        Assigned Staff *
      </ThemedText>
      <View style={styles.selectorContainer}>
        {staffOptions.map((option) => (
          <Pressable
            key={option.id}
            style={[
              styles.selectorOption,
              { backgroundColor: theme.backgroundDefault },
              assignedStaffId === option.id && { backgroundColor: theme.primary },
            ]}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              setAssignedStaffId(option.id);
            }}
          >
            <ThemedText
              type="small"
              style={{ color: assignedStaffId === option.id ? "#FFFFFF" : theme.text }}
            >
              {option.name}
            </ThemedText>
          </Pressable>
        ))}
      </View>
    </View>
  );

  return (
    <View style={{ flex: 1, backgroundColor: theme.backgroundRoot }}>
      <KeyboardAwareScrollViewCompat
        style={{ flex: 1 }}
        contentContainerStyle={{
          paddingTop: Math.max(headerHeight, insets.top) + Spacing.xl,
          paddingBottom: insets.bottom + Spacing.xl,
          paddingHorizontal: Spacing.lg,
          minHeight: '100%',
        }}
      >
        {/* Two Column Layout */}
        <View style={styles.twoColumnContainer}>
          {/* LEFT COLUMN: Pet Information */}
          <View style={styles.leftColumn}>
            <View style={styles.section}>
              <ThemedText type="h4" style={styles.sectionTitle}>
                Pet Information
              </ThemedText>
              {renderInput("Pet Name", name, setName, "Enter pet name", true, "default", true)}
              {renderSelector("Species", speciesOptions, species, setSpecies, true)}
              {renderInput("Breed", breed, setBreed, "Enter breed", true, "default", true)}
              <View style={styles.inputGroup}>
                <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.xs }}>
                  <ThemedText type="small" style={{ color: theme.textSecondary }}>
                    Age
                  </ThemedText>
                </View>
                <ThemedTextInput
                  style={[
                    styles.input,
                    { backgroundColor: theme.backgroundSecondary, color: theme.textSecondary },
                  ]}
                  value={age}
                  editable={false}
                  placeholder="Auto-calculated from DOB"
                  placeholderTextColor={theme.textSecondary}
                />
              </View>

              <View style={styles.inputGroup}>
                <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.xs }}>
                  <ThemedText type="small" style={{ color: theme.textSecondary }}>
                    Date of Birth
                  </ThemedText>
                  <ThemedText type="small" style={{ color: 'red', fontWeight: '700' }}>
                    *
                  </ThemedText>
                </View>
                <DateInput
                  value={dob}
                  onChangeText={handleDobChange}
                  placeholder="YYYY-MM-DD"
                  placeholderTextColor={theme.textSecondary}
                  style={{
                    borderWidth: 1,
                    borderColor: theme.border,
                    borderRadius: BorderRadius.md,
                    padding: Spacing.md,
                    color: theme.text,
                    backgroundColor: theme.backgroundDefault,
                  }}
                />
              </View>
              {renderSelector("Gender", genderOptions, gender, setGender, true)}
              {renderInput("Microchip ID", microchipId, setMicrochipId, "Enter microchip ID", false, "default", true)}
              
              <View style={styles.inputGroup}>
                <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.xs }}>
                  <ThemedText type="small" style={{ color: theme.textSecondary }}>
                    Neutered / Spayed{' '}
                  </ThemedText>
                  <ThemedText type="small" style={{ color: 'red', fontWeight: '700' }}>
                  *
                  </ThemedText>
                </View>
                <View style={styles.selectorContainer}>
                  <Pressable
                    style={[
                      styles.selectorOption,
                      { backgroundColor: theme.backgroundDefault },
                      neutered && { backgroundColor: theme.primary },
                    ]}
                    onPress={() => {
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                      setNeutered(true);
                    }}
                  >
                    <ThemedText type="small" style={{ color: neutered ? "#FFFFFF" : theme.text }}>
                      Yes
                    </ThemedText>
                  </Pressable>
                  <Pressable
                    style={[
                      styles.selectorOption,
                      { backgroundColor: theme.backgroundDefault },
                      !neutered && { backgroundColor: theme.primary },
                    ]}
                    onPress={() => {
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                      setNeutered(false);
                    }}
                  >
                    <ThemedText type="small" style={{ color: !neutered ? "#FFFFFF" : theme.text }}>
                      No
                    </ThemedText>
                  </Pressable>
                </View>
              </View>

              <View style={styles.inputGroup}>
                <ThemedText type="small" style={{ color: theme.textSecondary, marginBottom: Spacing.xs }}>
                  Vaccination Status
                </ThemedText>
                <View style={styles.selectorContainer}>
                  <Pressable
                    style={[
                      styles.selectorOption,
                      { backgroundColor: theme.backgroundDefault },
                      vaccinated === true && { backgroundColor: theme.primary },
                    ]}
                    onPress={() => {
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                      setVaccinated(true);
                    }}
                  >
                    <ThemedText type="small" style={{ color: vaccinated === true ? "#FFFFFF" : theme.text }}>
                      Yes
                    </ThemedText>
                  </Pressable>
                  <Pressable
                    style={[
                      styles.selectorOption,
                      { backgroundColor: theme.backgroundDefault },
                      vaccinated === false && { backgroundColor: theme.primary },
                    ]}
                    onPress={() => {
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                      setVaccinated(false);
                    }}
                  >
                    <ThemedText type="small" style={{ color: vaccinated === false ? "#FFFFFF" : theme.text }}>
                      No
                    </ThemedText>
                  </Pressable>
                </View>
              </View>

              <View style={styles.inputGroup}>
                <ThemedText type="small" style={{ color: theme.textSecondary, marginBottom: Spacing.xs }}>
                  Walk-In Customer
                </ThemedText>
                <View style={styles.selectorContainer}>
                  <Pressable
                    style={[
                      styles.selectorOption,
                      { backgroundColor: theme.backgroundDefault },
                      isWalkIn && { backgroundColor: theme.primary },
                    ]}
                    onPress={() => {
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                      setIsWalkIn(true);
                    }}
                  >
                    <ThemedText type="small" style={{ color: isWalkIn ? "#FFFFFF" : theme.text }}>
                      Yes
                    </ThemedText>
                  </Pressable>
                  <Pressable
                    style={[
                      styles.selectorOption,
                      { backgroundColor: theme.backgroundDefault },
                      !isWalkIn && { backgroundColor: theme.primary },
                    ]}
                    onPress={() => {
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                      setIsWalkIn(false);
                    }}
                  >
                    <ThemedText type="small" style={{ color: !isWalkIn ? "#FFFFFF" : theme.text }}>
                      No
                    </ThemedText>
                  </Pressable>
                </View>
              </View>
            </View>
          </View>

          {/* RIGHT COLUMN: Owner Information & Medical Information */}
          <View style={styles.rightColumn}>
            <View style={styles.section}>
              <ThemedText type="h4" style={styles.sectionTitle}>
                Owner Information
              </ThemedText>
              {renderInput("Owner Name", ownerName, setOwnerName, "Enter owner name", true, "default", true)}
              {renderInput("Phone", ownerPhone, setOwnerPhone, "Enter phone number", false, "phone-pad", true)}
              {renderInput("Email", ownerEmail, setOwnerEmail, "Enter email", false, "email-address", true)}
              {renderInput("Address (Street)", ownerAddressStreet, setOwnerAddressStreet, "Enter street address")}
              {renderInput("Address (City)", ownerAddressCity, setOwnerAddressCity, "Enter city")}
              {renderStaffSelector()}
            </View>

            <View style={styles.section}>
              <ThemedText type="h4" style={styles.sectionTitle}>
                Medical Information
              </ThemedText>
              {renderInput("Allergies", allergies, setAllergies, "e.g., Penicillin, Dust")}
              {renderInput("Chronic Conditions", chronicConditions, setChronicConditions, "e.g., Diabetes, Arthritis")}
              {renderInput("Behavioral Warnings", behavioralWarnings, setBehavioralWarnings, "e.g., Nervous around strangers")}
              {renderInput("Medical Alerts", medicalAlerts, setMedicalAlerts, "Other medical alerts")}
            </View>
          </View>
        </View>

        {/* Full Width Button */}
        <Button onPress={handleSave} style={styles.saveButton}>
          Add Patient
        </Button>
      </KeyboardAwareScrollViewCompat>
    </View>
  );
}

const styles = StyleSheet.create({
  twoColumnContainer: {
    flexDirection: "row",
    gap: Spacing.xl,
    marginBottom: Spacing.xl,
    ...Platform.select({
      web: {
        minHeight: "auto",
      },
      default: {
        minHeight: 200,
      },
    }),
  },
  leftColumn: {
    flex: 1,
    minWidth: 300,
  },
  rightColumn: {
    flex: 1,
    minWidth: 300,
  },
  section: {
    marginBottom: Spacing["2xl"],
  },
  sectionTitle: {
    marginBottom: Spacing.lg,
  },
  inputGroup: {
    marginBottom: Spacing.lg,
  },
  input: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.lg,
    fontSize: 16,
  },
  selectorContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginHorizontal: -Spacing.xs,
  },
  selectorOption: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.lg,
    marginHorizontal: Spacing.xs,
    marginBottom: Spacing.sm,
  },
  saveButton: {
    marginTop: Spacing.lg,
  },
});
