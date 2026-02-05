import React, { useState, useEffect } from "react";
import { View, StyleSheet, Pressable, Alert, Platform } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useNavigation, useRoute } from "@react-navigation/native";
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
import type { Appointment, Pet } from "@/types";

const appointmentTypes: Appointment["type"][] = ["checkup", "procedure", "vaccination", "deworming"];
const timeSlots = ["09:00", "09:30", "10:00", "10:30", "11:00", "11:30", "14:00", "14:30", "15:00", "15:30", "16:00", "16:30"];

export default function AddAppointmentScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const { theme } = useTheme();
  const navigation = useNavigation<any>();
  const route = useRoute<any>();

  const initialDate = route.params?.date || new Date().toISOString().split("T")[0];
  const [appointmentDate, setAppointmentDate] = useState<string>(initialDate);

  const [pets, setPets] = useState<Pet[]>([]);
  const [selectedPetId, setSelectedPetId] = useState<string>("");
  const [selectedType, setSelectedType] = useState<Appointment["type"]>("checkup");
  const [selectedTime, setSelectedTime] = useState<string>("");
  const [notes, setNotes] = useState("");
  const [patientSearch, setPatientSearch] = useState("");
  const [staff, setStaff] = useState<string[]>([]);
  const [assignedStaff, setAssignedStaff] = useState<string>("");
  const { token } = useAuth();

  useEffect(() => {
    loadPets();
    loadStaff();
  }, []);

  const loadPets = async () => {
    const storedPets = await storage.getPets();
    setPets(storedPets);
    if (storedPets.length > 0) {
      setSelectedPetId(storedPets[0].id);
    }
  };

  const loadStaff = async () => {
    const s = await storage.getStaff();
    const names = Array.isArray(s) ? s.map((x: any) => typeof x === "string" ? x : x.name) : [];
    const list = names.length ? names : ["Dr. Sarah Johnson", "Dr. Michael Chen"];
    setStaff(list);
    setAssignedStaff(list[0] || "");
  };

  const handleSave = async () => {
    if (!selectedPetId || !selectedTime) {
      Alert.alert("Missing Information", "Please select a pet and time slot.");
      return;
    }

    if (!token) {
      Alert.alert("Error", "You are not authenticated. Please log in again.");
      return;
    }

    const pet = pets.find((p) => p.id === selectedPetId);
    if (!pet) return;

    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

    try {
      // Build new appointment object (without id, let server assign)
      const newAppointment: Omit<Appointment, 'id'> & Partial<Pick<Appointment, 'id'>> = {
        petId: selectedPetId,
        petName: pet.name,
        petSpecies: pet.species,
        ownerName: pet.owner,
        date: appointmentDate,
        time: selectedTime,
        type: selectedType,
        status: "scheduled",
        assignedStaff,
        notes: notes.trim(),
      };

      await storage.addAppointment(newAppointment as Appointment);
      navigation.goBack();
    } catch (error: any) {
      console.error("Error saving appointment:", error);
      Alert.alert("Error", error?.message || "Failed to save appointment. Please try again.");
    }
  };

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

  const filteredPets = pets
    .filter((p) => p.name.toLowerCase().includes(patientSearch.trim().toLowerCase()))
    .sort((a, b) => a.name.localeCompare(b.name));

  return (
    <KeyboardAwareScrollViewCompat
      style={{ flex: 1, backgroundColor: theme.backgroundRoot }}
      contentContainerStyle={{
        paddingTop: Math.max(headerHeight, insets.top) + Spacing.xl,
        paddingBottom: insets.bottom + Spacing.xl,
        paddingHorizontal: Spacing.lg,
      }}
    >
      <ThemedTextInput
        value={appointmentDate}
        onChangeText={setAppointmentDate}
        placeholder="Appointment date"
        placeholderTextColor={theme.textSecondary}
        {...(Platform.OS === 'web' ? { type: 'date' as any } : {})}
        style={[styles.dateInput, { backgroundColor: theme.backgroundDefault, color: theme.text, borderColor: appointmentDate ? theme.primary : theme.border }]}
      />

      <View style={styles.section}>
        <ThemedText type="h4" style={styles.sectionTitle}>
          Select Patient
        </ThemedText>
        <ThemedTextInput
          style={[styles.searchInput, { backgroundColor: theme.backgroundDefault, color: theme.text, borderColor: theme.border }]}
          value={patientSearch}
          onChangeText={setPatientSearch}
          placeholder="Search patient by name"
          placeholderTextColor={theme.textSecondary}
        />
        <View style={styles.petsContainer}>
          {filteredPets.map((pet) => (
            <Pressable
              key={pet.id}
              style={[
                styles.petOption,
                { backgroundColor: theme.backgroundDefault },
                selectedPetId === pet.id && { borderColor: theme.primary, borderWidth: 2 },
              ]}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                setSelectedPetId(pet.id);
              }}
            >
              <ThemedText type="body" style={{ fontWeight: "500" }}>
                {pet.name}
              </ThemedText>
              <ThemedText type="small" style={{ color: theme.textSecondary }}>
                {pet.species} - {pet.owner}
              </ThemedText>
            </Pressable>
          ))}
          {filteredPets.length === 0 && (
            <View style={[styles.emptyCard, { backgroundColor: theme.backgroundDefault }]}
            >
              <ThemedText type="body" style={{ color: theme.textSecondary }}>
                No patients found
              </ThemedText>
            </View>
          )}
        </View>
      </View>

      <View style={styles.section}>
        <ThemedText type="h4" style={styles.sectionTitle}>
          Appointment Type
        </ThemedText>
        {renderSelector("Type", appointmentTypes, selectedType, setSelectedType)}
      </View>

      <View style={styles.section}>
        <ThemedText type="h4" style={styles.sectionTitle}>
          Time Slot
        </ThemedText>
        <View style={styles.timeSlotsContainer}>
          {timeSlots.map((time) => (
            <Pressable
              key={time}
              style={[
                styles.timeSlot,
                { backgroundColor: theme.backgroundDefault },
                selectedTime === time && { backgroundColor: theme.primary },
              ]}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                setSelectedTime(time);
              }}
            >
              <ThemedText
                type="body"
                style={{ color: selectedTime === time ? "#FFFFFF" : theme.text }}
              >
                {time}
              </ThemedText>
            </Pressable>
          ))}
        </View>
      </View>

      <View style={styles.section}>
        <ThemedText type="h4" style={styles.sectionTitle}>
          Assigned Doctor
        </ThemedText>
        <View style={styles.selectorContainer}>
          {staff.map((s) => (
            <Pressable
              key={s}
              style={[
                styles.selectorOption,
                { backgroundColor: theme.backgroundDefault },
                assignedStaff === s && { backgroundColor: theme.primary },
              ]}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                setAssignedStaff(s);
              }}
            >
              <ThemedText
                type="small"
                style={{ color: assignedStaff === s ? "#FFFFFF" : theme.text }}
              >
                {s}
              </ThemedText>
            </Pressable>
          ))}
        </View>
      </View>

      <View style={styles.section}>
        <ThemedText type="h4" style={styles.sectionTitle}>
          Notes
        </ThemedText>
        <ThemedTextInput
          style={[
            styles.notesInput,
            { backgroundColor: theme.backgroundDefault, color: theme.text },
          ]}
          value={notes}
          onChangeText={setNotes}
          placeholder="Add any notes for this appointment..."
          placeholderTextColor={theme.textSecondary}
          multiline
          numberOfLines={4}
          textAlignVertical="top"
        />
      </View>

      <Button onPress={handleSave} style={styles.saveButton}>
        Schedule Appointment
      </Button>
    </KeyboardAwareScrollViewCompat>
  );
}

const styles = StyleSheet.create({
  dateCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.lg,
    borderRadius: BorderRadius.lg,
    marginBottom: Spacing["2xl"],
  },
  dateInput: {
    borderWidth: 1,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginBottom: Spacing["2xl"],
  },
  searchInput: {
    borderWidth: 1,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginBottom: Spacing.md,
  },
  emptyCard: {
    padding: Spacing.lg,
    borderRadius: BorderRadius.md,
    alignItems: "center",
  },
  section: {
    marginBottom: Spacing["2xl"],
  },
  sectionTitle: {
    marginBottom: Spacing.lg,
  },
  petsContainer: {},
  petOption: {
    padding: Spacing.lg,
    borderRadius: BorderRadius.lg,
    marginBottom: Spacing.md,
  },
  inputGroup: {
    marginBottom: Spacing.lg,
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
  timeSlotsContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginHorizontal: -Spacing.xs,
  },
  timeSlot: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.lg,
    marginHorizontal: Spacing.xs,
    marginBottom: Spacing.sm,
    minWidth: 70,
    alignItems: "center",
  },
  notesInput: {
    padding: Spacing.lg,
    borderRadius: BorderRadius.lg,
    fontSize: 16,
    minHeight: 100,
  },
  saveButton: {
    marginTop: Spacing.lg,
  },
});
