import React, { useState, useEffect, useCallback } from "react";
import { View, FlatList, StyleSheet, RefreshControl, Pressable, Alert, Platform } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import { useNavigation, useFocusEffect } from "@react-navigation/native";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";

import { ThemedText } from "@/components/ThemedText";
import { AppointmentCard } from "@/components/AppointmentCard";
import { EmptyState } from "@/components/EmptyState";
import { useTheme } from "@/hooks/useTheme";
import { useTab } from "@/contexts/TabContext";
import { Spacing, BorderRadius } from "@/constants/theme";
import { storage } from "@/lib/storage";
import type { Appointment, Pet } from "@/types";

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

export default function CalendarScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const tabBarHeight = useBottomTabBarHeight();
  const { theme } = useTheme();
  const navigation = useNavigation<any>();
  const { openTab } = useTab();

  const [refreshing, setRefreshing] = useState(false);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [pets, setPets] = useState<Pet[]>([]);
  const [selectedDate, setSelectedDate] = useState(new Date());

  const loadAppointments = async () => {
    try {
      const [appointmentData, petsData] = await Promise.all([
        storage.getAppointments(),
        storage.getPets(),
      ]);
      setAppointments(appointmentData);
      setPets(petsData || []);
    } catch (error) {
      console.error('Error loading appointments:', error);
      const storedAppointments = await storage.getAppointments();
      setAppointments(storedAppointments);
    }
  };

  useEffect(() => {
    loadAppointments();
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadAppointments();
    }, [])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await loadAppointments();
    setRefreshing(false);
  };

  const getWeekDates = () => {
    const dates = [];
    const startOfWeek = new Date(selectedDate);
    startOfWeek.setDate(startOfWeek.getDate() - startOfWeek.getDay());

    for (let i = 0; i < 7; i++) {
      const date = new Date(startOfWeek);
      date.setDate(date.getDate() + i);
      dates.push(date);
    }
    return dates;
  };

  const weekDates = getWeekDates();

  const formatDateKey = (date: Date) => {
    return date.toISOString().split("T")[0];
  };

  const selectedDateKey = formatDateKey(selectedDate);
  const filteredAppointments = appointments.filter(
    (a) => a.date === selectedDateKey
  );

  const handleDateSelect = (date: Date) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setSelectedDate(date);
  };

  const handleAddAppointment = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    navigation.navigate("AddAppointment", { date: selectedDateKey });
  };

  const handleDeleteAppointment = async (appointmentId: string) => {
    if (Platform.OS === 'web') {
      const confirmed = confirm('Delete Appointment?\n\nThis action cannot be undone.');
      if (!confirmed) return;
      try {
        await storage.deleteAppointment(appointmentId);
        await loadAppointments();
      } catch (error) {
        console.error('Error deleting appointment:', error);
        alert('Failed to delete appointment. Please try again.');
      }
    } else {
      Alert.alert(
        'Delete Appointment',
        'This action cannot be undone. This appointment will be permanently removed.',
        [
          { text: 'Cancel', onPress: () => {} },
          {
            text: 'Delete',
            onPress: async () => {
              try {
                await storage.deleteAppointment(appointmentId);
                await loadAppointments();
              } catch (error) {
                console.error('Error deleting appointment:', error);
                alert('Failed to delete appointment. Please try again.');
              }
            },
            style: 'destructive',
          },
        ]
      );
    }
  };

  const goToPrevWeek = () => {
    const newDate = new Date(selectedDate);
    newDate.setDate(newDate.getDate() - 7);
    setSelectedDate(newDate);
  };

  const goToNextWeek = () => {
    const newDate = new Date(selectedDate);
    newDate.setDate(newDate.getDate() + 7);
    setSelectedDate(newDate);
  };

  const hasAppointments = (date: Date) => {
    const dateKey = formatDateKey(date);
    return appointments.some((a) => a.date === dateKey);
  };

  const isToday = (date: Date) => {
    const today = new Date();
    return formatDateKey(date) === formatDateKey(today);
  };

  const isSelected = (date: Date) => {
    return formatDateKey(date) === selectedDateKey;
  };

  const sections = [
    { type: "calendar" },
    { type: "appointments" },
  ];

  const renderSection = ({ item }: { item: { type: string } }) => {
    switch (item.type) {
      case "calendar":
        return (
          <View style={[styles.calendarContainer, { backgroundColor: theme.backgroundDefault }]}>
            <View style={styles.monthHeader}>
              <Pressable onPress={goToPrevWeek} style={styles.navButton}>
                <Feather name="chevron-left" size={24} color={theme.text} />
              </Pressable>
              <ThemedText type="h4">
                {MONTHS[selectedDate.getMonth()]} {selectedDate.getFullYear()}
              </ThemedText>
              <Pressable onPress={goToNextWeek} style={styles.navButton}>
                <Feather name="chevron-right" size={24} color={theme.text} />
              </Pressable>
            </View>
            <View style={styles.weekContainer}>
              {weekDates.map((date, index) => (
                <Pressable
                  key={index}
                  style={[
                    styles.dayButton,
                    isSelected(date) && [styles.selectedDay, { backgroundColor: theme.primary }],
                    isToday(date) && !isSelected(date) && [styles.todayDay, { borderColor: theme.primary }],
                  ]}
                  onPress={() => handleDateSelect(date)}
                >
                  <ThemedText
                    type="small"
                    style={[
                      styles.dayName,
                      { color: isSelected(date) ? "#FFFFFF" : theme.textSecondary },
                    ]}
                  >
                    {DAYS[date.getDay()]}
                  </ThemedText>
                  <ThemedText
                    type="body"
                    style={[
                      styles.dayNumber,
                      { color: isSelected(date) ? "#FFFFFF" : theme.text },
                    ]}
                  >
                    {date.getDate()}
                  </ThemedText>
                  {hasAppointments(date) ? (
                    <View
                      style={[
                        styles.appointmentDot,
                        { backgroundColor: isSelected(date) ? "#FFFFFF" : theme.primary },
                      ]}
                    />
                  ) : null}
                </Pressable>
              ))}
            </View>
          </View>
        );

      case "appointments":
        return (
          <View style={styles.appointmentsSection}>
            <View style={styles.sectionHeader}>
              <ThemedText type="h4">
                {isToday(selectedDate) ? "Today's Schedule" : formatDateKey(selectedDate)}
              </ThemedText>
              <ThemedText type="small" style={{ color: theme.textSecondary }}>
                {filteredAppointments.length} appointments
              </ThemedText>
            </View>
            {filteredAppointments.length > 0 ? (
              filteredAppointments.map((apt) => {
                const pet = apt.petId ? pets.find(p => p.id === apt.petId) : undefined;
                return (
                  <AppointmentCard 
                    key={apt.id} 
                    appointment={apt} 
                    onPress={() => {
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                      if (pet) {
                        openTab({ type: 'pet', title: pet.name, data: pet });
                      }
                    }}
                    onDelete={() => handleDeleteAppointment(apt.id)}
                  />
                );
              })
            ) : (
              <EmptyState
                image={require("../../assets/images/empty-calendar.png")}
                title="No Appointments"
                description="No appointments scheduled for this day"
                buttonText="Schedule Appointment"
                onButtonPress={handleAddAppointment}
              />
            )}
          </View>
        );

      default:
        return null;
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: theme.backgroundRoot }}>
      <FlatList
        style={{ flex: 1 }}
        contentContainerStyle={{
          paddingTop: Math.max(headerHeight, insets.top) + Spacing.xl,
          paddingBottom: tabBarHeight + Spacing.xl,
          paddingHorizontal: Spacing.lg,
          flexGrow: 1,
        }}
        scrollIndicatorInsets={{ bottom: insets.bottom }}
        data={sections}
        renderItem={renderSection}
        keyExtractor={(item) => item.type}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        showsVerticalScrollIndicator={false}
      />
      <Pressable
        style={[styles.fab, { backgroundColor: theme.primary }]}
        onPress={handleAddAppointment}
      >
        <Feather name="plus" size={24} color="#FFFFFF" />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  calendarContainer: {
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    marginBottom: Spacing["2xl"],
  },
  monthHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.lg,
  },
  navButton: {
    padding: Spacing.sm,
  },
  weekContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  dayButton: {
    alignItems: "center",
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.sm,
    borderRadius: BorderRadius.md,
    minWidth: 44,
  },
  selectedDay: {
    transform: [{ scale: 1.05 }],
  },
  todayDay: {
    borderWidth: 2,
  },
  dayName: {
    fontSize: 11,
    marginBottom: 4,
  },
  dayNumber: {
    fontWeight: "600",
    fontSize: 16,
  },
  appointmentDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginTop: 4,
  },
  appointmentsSection: {
    flex: 1,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.lg,
  },
  fab: {
    position: "absolute",
    right: Spacing.lg,
    bottom: 100,
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
    boxShadow: "0 4px 8px rgba(0, 0, 0, 0.2)",
    elevation: 8,
  },
});
