import React, { useState } from "react";
import { View, StyleSheet, Pressable, Alert } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useNavigation } from "@react-navigation/native";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";

import { KeyboardAwareScrollViewCompat } from "@/components/KeyboardAwareScrollViewCompat";
import { ThemedText } from "@/components/ThemedText";
import { Button } from "@/components/Button";
import { ThemedTextInput } from "@/components/ThemedTextInput";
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
  const [gender, setGender] = useState<Pet["gender"]>("male");
  const [ownerName, setOwnerName] = useState("");
  const [ownerPhone, setOwnerPhone] = useState("");
  const [ownerEmail, setOwnerEmail] = useState("");
  const [medicalAlerts, setMedicalAlerts] = useState("");
  const { token } = useAuth();
  const [assignedStaffId, setAssignedStaffId] = useState<string>('');
  const [staffOptions, setStaffOptions] = useState<Array<{ id: string; name: string }>>([]);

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
      const newPet: Omit<Pet, 'id'> & Partial<Pick<Pet, 'id'>> = {
        number: undefined, // let server assign if needed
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
        assignedVet: { id: assignedStaffId },
        assignedStaffId,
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
    keyboardType: "default" | "email-address" | "phone-pad" = "default"
  ) => (
    <View style={styles.inputGroup}>
      <ThemedText type="small" style={{ color: theme.textSecondary, marginBottom: Spacing.xs }}>
        {label} {required ? "*" : ""}
      </ThemedText>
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
    onSelect: (value: any) => void
  ) => (
    <View style={styles.inputGroup}>
      <ThemedText type="small" style={{ color: theme.textSecondary, marginBottom: Spacing.xs }}>
        {label}
      </ThemedText>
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
    <KeyboardAwareScrollViewCompat
      style={{ flex: 1, backgroundColor: theme.backgroundRoot }}
      contentContainerStyle={{
        paddingTop: Math.max(headerHeight, insets.top) + Spacing.xl,
        paddingBottom: insets.bottom + Spacing.xl,
        paddingHorizontal: Spacing.lg,
      }}
    >
      <View style={styles.section}>
        <ThemedText type="h4" style={styles.sectionTitle}>
          Pet Information
        </ThemedText>
        {renderInput("Pet Name", name, setName, "Enter pet name", true)}
        {renderSelector("Species", speciesOptions, species, setSpecies)}
        {renderInput("Breed", breed, setBreed, "Enter breed", true)}
        {renderInput("Age", age, setAge, "e.g., 2 years")}
        {renderSelector("Gender", genderOptions, gender, setGender)}
      </View>

      <View style={styles.section}>
        <ThemedText type="h4" style={styles.sectionTitle}>
          Owner Information
        </ThemedText>
        {renderInput("Owner Name", ownerName, setOwnerName, "Enter owner name", true)}
        {renderInput("Phone", ownerPhone, setOwnerPhone, "Enter phone number", false, "phone-pad")}
        {renderInput("Email", ownerEmail, setOwnerEmail, "Enter email", false, "email-address")}
        {renderStaffSelector()}
      </View>

      <View style={styles.section}>
        <ThemedText type="h4" style={styles.sectionTitle}>
          Medical Information
        </ThemedText>
        {renderInput("Medical Alerts", medicalAlerts, setMedicalAlerts, "e.g., Allergic to penicillin")}
      </View>

      <Button onPress={handleSave} style={styles.saveButton}>
        Add Patient
      </Button>
    </KeyboardAwareScrollViewCompat>
  );
}

const styles = StyleSheet.create({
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
