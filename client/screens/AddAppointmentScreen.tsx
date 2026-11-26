import React, { useState, useEffect } from "react";
import { View, StyleSheet, Pressable, Alert, Platform, useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useNavigation, useRoute } from "@react-navigation/native";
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
import { formatTimeTo12Hour, generateTimeSlots, validateAndFormatTime, getClinicHoursDisplay } from "@/lib/clinicTimings";
import type { Appointment, Pet } from "@/types";

const appointmentTypes: Appointment["type"][] = ["checkup", "procedure", "vaccination", "deworming"];

export default function AddAppointmentScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const { theme } = useTheme();
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { width } = useWindowDimensions();
  const isWideLayout = width >= 1100;

  const initialDate = route.params?.date || new Date().toISOString().split("T")[0];
  const [appointmentDate, setAppointmentDate] = useState<string>(initialDate);

  const [pets, setPets] = useState<Pet[]>([]);
  const [selectedPetId, setSelectedPetId] = useState<string>("");
  const [patientSearch, setPatientSearch] = useState("");
  const [newPatientName, setNewPatientName] = useState<string>("");
  const [registerNewPatient, setRegisterNewPatient] = useState<boolean>(false);
  const [selectedType, setSelectedType] = useState<Appointment["type"]>("checkup");
  const [selectedTime, setSelectedTime] = useState<string>("");
  const [customTime, setCustomTime] = useState<string>("");
  const [notes, setNotes] = useState("");
  const [staff, setStaff] = useState<string[]>([]);
  const [assignedStaff, setAssignedStaff] = useState<string>("");
  const [clinicHours, setClinicHours] = useState<string | undefined>(undefined);
  const [availableTimeSlots, setAvailableTimeSlots] = useState<string[]>([]);
  const [customTimeError, setCustomTimeError] = useState<string>("");
  const { token } = useAuth();

  useEffect(() => {
    loadPets();
    loadStaff();
    loadClinicHours();
  }, []);

  const loadPets = async () => {
    const storedPets = await storage.getPets();
    setPets(storedPets);
    // Don't pre-select first pet anymore
  };

  const loadStaff = async () => {
    const s = await storage.getStaff();
    const names = Array.isArray(s) ? s.map((x: any) => typeof x === "string" ? x : x.name) : [];
    const list = names.length ? names : ["Dr. Sarah Johnson", "Dr. Michael Chen"];
    setStaff(list);
    setAssignedStaff(list[0] || "");
  };

  const loadClinicHours = async () => {
    const doctor = await storage.getDoctor();
    const hours = doctor?.workingHours;
    setClinicHours(hours);
    
    if (hours) {
      const slots = generateTimeSlots(hours, 30);
      setAvailableTimeSlots(slots);
      // Pre-select first available slot
      if (slots.length > 0 && !selectedTime) {
        setSelectedTime(slots[0]);
      }
    } else {
      // Fallback to default slots if no clinic hours
      const defaultSlots = ["09:00", "09:30", "10:00", "10:30", "11:00", "11:30", "14:00", "14:30", "15:00", "15:30", "16:00", "16:30"];
      setAvailableTimeSlots(defaultSlots);
      if (!selectedTime) {
        setSelectedTime(defaultSlots[0]);
      }
    }
  };

  const handleSave = async () => {
    // Use custom time if entered, otherwise use selected time slot
    let finalTime = customTime.trim() || selectedTime;
    
    // Check if user wants to register a new patient
    let petId = selectedPetId;
    let petName = "";
    let petSpecies = "Unknown";
    let ownerName = "";

    if (registerNewPatient && newPatientName.trim()) {
      // Register new patient
      petName = newPatientName.trim();
      ownerName = "New Owner"; // Default owner name
      petId = `pet-${Date.now()}`; // Generate a temporary ID
    } else if (selectedPetId) {
      // Use existing patient
      const pet = pets.find((p) => p.id === selectedPetId);
      if (pet) {
        petName = pet.name;
        petSpecies = pet.species;
        ownerName = pet.owner;
      }
    }

    if (!petId || !petName || !finalTime) {
      Alert.alert("Missing Information", "Please select or enter a patient name and select a time slot.");
      return;
    }

    // Validate custom time if provided
    if (customTime.trim()) {
      const validation = validateAndFormatTime(customTime.trim(), clinicHours);
      if (validation.error) {
        setCustomTimeError(validation.error);
        return;
      }
      finalTime = validation.time || finalTime;
    }

    if (!token) {
      Alert.alert("Error", "You are not authenticated. Please log in again.");
      return;
    }

    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

    try {
      // Build new appointment object
      const newAppointment: Omit<Appointment, 'id'> & Partial<Pick<Appointment, 'id'>> = {
        petId: petId,
        petName: petName,
        petSpecies: petSpecies,
        ownerName: ownerName,
        date: appointmentDate,
        time: finalTime,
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

  const filteredPets = patientSearch.trim().length >= 2
    ? pets
        .filter((p) => p.name.toLowerCase().includes(patientSearch.trim().toLowerCase()))
        .sort((a, b) => a.name.localeCompare(b.name))
    : [];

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
        <View style={[styles.twoColumnContainer, !isWideLayout && { flexDirection: 'column' }]}>
          {/* LEFT COLUMN: Date, Appointment Type, Assigned Doctor */}
          <View style={[styles.leftColumn, isWideLayout ? { flex: 0.9 } : { minWidth: 0 }]}>
            <View style={styles.section}>
              <ThemedText type="h4" style={styles.sectionTitle}>
                Appointment Details
              </ThemedText>
              
              <DateInput
                value={appointmentDate}
                onChangeText={setAppointmentDate}
                placeholder="Appointment date"
                placeholderTextColor={theme.textSecondary}
                style={[
                  styles.dateInput,
                  {
                    width: '100%',
                    maxWidth: isWideLayout ? 220 : undefined,
                    backgroundColor: theme.backgroundDefault,
                    color: theme.text,
                    borderColor: appointmentDate ? theme.primary : theme.border,
                  },
                ]}
              />
            </View>

            <View style={styles.section}>
              <ThemedText type="h4" style={styles.sectionTitle}>
                Appointment Type
              </ThemedText>
              {renderSelector("Type", appointmentTypes, selectedType, setSelectedType)}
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
          </View>

          {/* RIGHT COLUMN: Patient Selection, Time Slot, Notes */}
          <View style={[styles.rightColumn, isWideLayout ? { flex: 1.1 } : { minWidth: 0 }]}>
            <View style={styles.section}>
              <ThemedText type="h4" style={styles.sectionTitle}>
                Select Patient
              </ThemedText>
              
              <View style={styles.inputGroup}>
                <ThemedText type="small" style={{ color: theme.textSecondary, marginBottom: Spacing.xs }}>
                  Search existing patients or enter new patient name:
                </ThemedText>
                <ThemedTextInput
                  style={[styles.searchInput, { backgroundColor: theme.backgroundDefault, color: theme.text, borderColor: theme.border }]}
                  value={patientSearch}
                  onChangeText={(text) => {
                    setPatientSearch(text);
                    setNewPatientName(text);
                    setRegisterNewPatient(false);
                  }}
                  placeholder="Type patient name..."
                  placeholderTextColor={theme.textSecondary}
                />
              </View>

              {patientSearch.trim().length >= 2 && (
                <View style={styles.petsContainer}>
                  {filteredPets.length > 0 ? (
                    <>
                      <ThemedText type="small" style={{ color: theme.textSecondary, marginBottom: Spacing.sm }}>
                        Found patients:
                      </ThemedText>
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
                            setRegisterNewPatient(false);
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
                    </>
                  ) : null}
                  
                  {filteredPets.length === 0 && (
                    <View style={[styles.emptyCard, { backgroundColor: theme.backgroundDefault }]}>
                      <ThemedText type="body" style={{ color: theme.textSecondary, marginBottom: Spacing.md }}>
                        No existing patients found
                      </ThemedText>
                      <View style={styles.checkboxContainer}>
                        <Pressable
                          style={[
                            styles.checkbox,
                            { borderColor: theme.border, backgroundColor: registerNewPatient ? theme.primary : theme.backgroundDefault },
                          ]}
                          onPress={() => setRegisterNewPatient(!registerNewPatient)}
                        >
                          {registerNewPatient && <ThemedText style={{ color: "#FFFFFF" }}>✓</ThemedText>}
                        </Pressable>
                        <ThemedText type="body" style={{ color: theme.text, marginLeft: Spacing.md }}>
                          Register "{newPatientName}" as new patient
                        </ThemedText>
                      </View>
                    </View>
                  )}
                </View>
              )}

              {selectedPetId && !registerNewPatient && (
                <View style={{ marginTop: Spacing.sm }}>
                  <ThemedText type="small" style={{ color: theme.primary }}>
                    Selected: {pets.find(p => p.id === selectedPetId)?.name}
                  </ThemedText>
                </View>
              )}

              {registerNewPatient && newPatientName.trim() && (
                <View style={{ marginTop: Spacing.sm }}>
                  <ThemedText type="small" style={{ color: theme.primary }}>
                    Will register new patient: {newPatientName.trim()}
                  </ThemedText>
                </View>
              )}
            </View>

            <View style={styles.section}>
              <ThemedText type="h4" style={styles.sectionTitle}>
                Time Slot
              </ThemedText>
              {clinicHours && (
                <View style={{ marginBottom: Spacing.md, paddingHorizontal: Spacing.sm, paddingVertical: Spacing.xs, backgroundColor: theme.backgroundDefault, borderRadius: BorderRadius.sm, borderColor: theme.primary, borderWidth: 1 }}>
                  <ThemedText type="small" style={{ color: theme.primary, fontWeight: "600" }}>
                    Clinic Hours: {getClinicHoursDisplay(clinicHours)}
                  </ThemedText>
                </View>
              )}
              <View style={styles.timeSlotsContainer}>
                {availableTimeSlots.map((time) => (
                  <Pressable
                    key={time}
                    style={[
                      styles.timeSlot,
                      { backgroundColor: theme.backgroundDefault },
                      selectedTime === time && !customTime && { backgroundColor: theme.primary },
                    ]}
                    onPress={() => {
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                      setSelectedTime(time);
                      setCustomTime(""); // Clear custom time when selecting preset
                      setCustomTimeError(""); // Clear error
                    }}
                  >
                    <ThemedText
                      type="body"
                      style={{ color: (selectedTime === time && !customTime) ? "#FFFFFF" : theme.text }}
                    >
                      {formatTimeTo12Hour(time)}
                    </ThemedText>
                  </Pressable>
                ))}
              </View>
              <ThemedText type="small" style={{ color: theme.textSecondary, marginTop: Spacing.md, marginBottom: Spacing.xs }}>
                Or enter custom time:
              </ThemedText>
              <ThemedTextInput
                style={[styles.customTimeInput, { backgroundColor: theme.backgroundDefault, color: theme.text, borderColor: customTimeError ? theme.danger || "#FF6B6B" : customTime ? theme.primary : theme.border }]}
                value={customTime}
                onChangeText={(text) => {
                  setCustomTime(text);
                  setCustomTimeError(""); // Clear error when user starts typing
                  if (text.trim()) {
                    setSelectedTime(""); // Clear preset selection when entering custom time
                  }
                }}
                placeholder="e.g., 3:45 PM or 15:45"
                placeholderTextColor={theme.textSecondary}
              />
              {customTimeError && (
                <ThemedText type="small" style={{ color: theme.danger || "#FF6B6B", marginTop: Spacing.xs }}>
                  {customTimeError}
                </ThemedText>
              )}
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
          </View>
        </View>

        {/* Full Width Button */}
        <Button onPress={handleSave} style={styles.saveButton}>
          Schedule Appointment
        </Button>
      </KeyboardAwareScrollViewCompat>
    </View>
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
  customTimeInput: {
    borderWidth: 1,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
  },
  saveButton: {
    marginTop: Spacing.lg,
  },
  checkboxContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: Spacing.md,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 4,
    borderWidth: 2,
    justifyContent: "center",
    alignItems: "center",
  },
});
