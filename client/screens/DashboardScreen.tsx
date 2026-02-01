import React, { useState, useEffect } from "react";
import { View, FlatList, StyleSheet, RefreshControl, Pressable } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import { useNavigation } from "@react-navigation/native";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";

import { ThemedText } from "@/components/ThemedText";
import { StatCard } from "@/components/StatCard";
import { AppointmentCard } from "@/components/AppointmentCard";
import { ReminderCard } from "@/components/ReminderCard";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius } from "@/constants/theme";
import { storage } from "@/lib/storage";
import { api } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";
import type { Appointment, Reminder, Pet } from "@/types";

export default function DashboardScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const tabBarHeight = useBottomTabBarHeight();
  const { theme } = useTheme();
  const navigation = useNavigation<any>();
  const { authToken } = useAuth();

  const [refreshing, setRefreshing] = useState(false);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [pets, setPets] = useState<Pet[]>([]);

  const loadData = async () => {
    try {
      if (authToken) {
        // Load from postgres via API
        const [aptsFromApi, petsFromApi] = await Promise.all([
          api.getAppointments(authToken),
          api.getPets(authToken),
        ]);
        setAppointments(aptsFromApi);
        setPets(petsFromApi);
        // Save to local storage for offline access
        await Promise.all([
          storage.setAppointments(aptsFromApi),
          storage.setPets(petsFromApi),
        ]);
      } else {
        // Fallback to local storage if no auth token
        const [localApts, localPets] = await Promise.all([
          storage.getAppointments(),
          storage.getPets(),
        ]);
        setAppointments(localApts);
        setPets(localPets);
      }
      // Load reminders from local storage
      const localReminders = await storage.getReminders();
      setReminders(localReminders);
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    }
  };

  useEffect(() => {
    loadData();
  }, [authToken]);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const todayAppointments = appointments.filter(
    (a) => a.date === new Date().toISOString().split("T")[0]
  ).slice(0, 3);

  // Get this week's upcoming appointments for reminders
  const getUpcomingAppointmentsThisWeek = () => {
    const today = new Date();
    const endOfWeek = new Date(today);
    endOfWeek.setDate(endOfWeek.getDate() + 7);
    
    const todayStr = today.toISOString().split("T")[0];
    const endOfWeekStr = endOfWeek.toISOString().split("T")[0];
    
    return appointments.filter((a) => {
      const appointmentDate = a.date || '';
      return appointmentDate >= todayStr && appointmentDate <= endOfWeekStr && appointmentDate !== todayStr;
    }).slice(0, 3);
  };

  const upcomingReminders = getUpcomingAppointmentsThisWeek();

  const sections = [
    { type: "stats" },
    { type: "quickActions" },
    { type: "todayAppointments" },
    { type: "reminders" },
  ];

  const renderSection = ({ item }: { item: { type: string } }) => {
    switch (item.type) {
      case "stats":
        return (
          <View style={styles.statsContainer}>
            <View style={styles.statsRow}>
              <View style={styles.statHalf}>
                <StatCard 
                  title="Total Patients" 
                  value={pets.length} 
                  icon="heart" 
                  color="primary" 
                  onPress={() => navigation.navigate("PatientsTab")}
                />
              </View>
              <View style={styles.statHalf}>
                <StatCard 
                  title="Today's Appointments" 
                  value={todayAppointments.length} 
                  icon="calendar" 
                  color="success" 
                  onPress={() => navigation.navigate("CalendarTab")}
                />
              </View>
            </View>
            <View style={styles.statsRow}>
              <View style={styles.statHalf}>
                <StatCard 
                  title="Open Reminders" 
                  value={upcomingReminders.length} 
                  icon="bell" 
                  color="warning" 
                  onPress={() => navigation.navigate("PatientsTab")}
                />
              </View>
              <View style={styles.statHalf}>
                <StatCard 
                  title="This Week" 
                  value={appointments.length} 
                  icon="activity" 
                  color="danger" 
                  onPress={() => navigation.navigate("CalendarTab")}
                />
              </View>
            </View>
          </View>
        );

      case "quickActions":
        return (
          <View style={styles.sectionContainer}>
            <ThemedText type="body" style={[styles.sectionTitle, { fontWeight: "600" }]}>
              Quick Actions
            </ThemedText>
            <View style={styles.quickActionsRow}>
              <Pressable
                style={[styles.quickAction, { backgroundColor: theme.primaryLight }]}
                onPress={() => navigation.navigate("AddAppointment")}
              >
                <View style={[styles.quickActionIcon, { backgroundColor: theme.primary }]}>
                  <Feather name="calendar" size={18} color="#FFFFFF" />
                </View>
                <ThemedText type="small" style={{ fontWeight: "500", fontSize: 11 }}>
                  New Appointment
                </ThemedText>
              </Pressable>
              <Pressable
                style={[styles.quickAction, { backgroundColor: theme.successLight }]}
                onPress={() => navigation.navigate("AddPet")}
              >
                <View style={[styles.quickActionIcon, { backgroundColor: theme.success }]}>
                  <Feather name="plus" size={18} color="#FFFFFF" />
                </View>
                <ThemedText type="small" style={{ fontWeight: "500", fontSize: 11 }}>
                  New Patient
                </ThemedText>
              </Pressable>
              <Pressable
                style={[styles.quickAction, { backgroundColor: theme.warningLight }]}
                onPress={() => navigation.navigate("EstimateBill")}
              >
                <View style={[styles.quickActionIcon, { backgroundColor: theme.warning }]}>
                  <Feather name="package" size={18} color="#FFFFFF" />
                </View>
                <ThemedText type="small" style={{ fontWeight: "500", fontSize: 11 }}>
                  New Estimate
                </ThemedText>
              </Pressable>
            </View>
          </View>
        );

      case "todayAppointments":
        return (
          <View style={styles.sectionContainer}>
            <View style={styles.sectionHeader}>
              <ThemedText type="h4">Today's Appointments</ThemedText>
              <Pressable onPress={() => navigation.navigate("CalendarTab")}>
                <ThemedText type="link">View All</ThemedText>
              </Pressable>
            </View>
            {todayAppointments.length > 0 ? (
              todayAppointments.map((apt) => (
                <AppointmentCard 
                  key={apt.id} 
                  appointment={apt} 
                  onPress={() => {
                    if (apt.petId) {
                      navigation.navigate("PetDetail", { petId: apt.petId });
                    }
                  }}
                />
              ))
            ) : (
              <View style={[styles.emptyCard, { backgroundColor: theme.backgroundDefault }]}>
                <Feather name="calendar" size={32} color={theme.textSecondary} />
                <ThemedText type="body" style={{ color: theme.textSecondary, marginTop: Spacing.md }}>
                  No appointments today
                </ThemedText>
              </View>
            )}
          </View>
        );

      case "reminders":
        return (
          <View style={styles.sectionContainer}>
            <View style={styles.sectionHeader}>
              <ThemedText type="h4">Upcoming This Week</ThemedText>
            </View>
            {upcomingReminders.length > 0 ? (
              upcomingReminders.map((appointment) => (
                <AppointmentCard 
                  key={appointment.id} 
                  appointment={appointment} 
                  onPress={() => {
                    if (appointment.petId) {
                      navigation.navigate("PetDetail", { petId: appointment.petId });
                    }
                  }}
                />
              ))
            ) : (
              <View style={[styles.emptyCard, { backgroundColor: theme.backgroundDefault }]}>
                <Feather name="calendar" size={32} color={theme.textSecondary} />
                <ThemedText type="body" style={{ color: theme.textSecondary, marginTop: Spacing.md }}>
                  No upcoming appointments this week
                </ThemedText>
              </View>
            )}
          </View>
        );

      default:
        return null;
    }
  };

  return (
    <FlatList
      style={{ flex: 1, backgroundColor: theme.backgroundRoot }}
      contentContainerStyle={{
        paddingTop: headerHeight + Spacing.xl,
        paddingBottom: tabBarHeight + Spacing.xl,
        paddingHorizontal: Spacing.lg,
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
  );
}

const styles = StyleSheet.create({
  statsContainer: {
    marginBottom: Spacing.lg,
  },
  statsRow: {
    flexDirection: "row",
    marginHorizontal: -Spacing.xs,
  },
  statHalf: {
    flex: 1,
    paddingHorizontal: Spacing.xs,
  },
  sectionContainer: {
    marginBottom: Spacing["2xl"],
  },
  sectionTitle: {
    marginBottom: Spacing.lg,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.lg,
  },
  quickActionsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  quickAction: {
    flex: 1,
    alignItems: "center",
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.md,
    marginHorizontal: 3,
  },
  quickActionIcon: {
    width: 36,
    height: 36,
    borderRadius: BorderRadius.sm,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: Spacing.xs,
  },
  emptyCard: {
    alignItems: "center",
    justifyContent: "center",
    padding: Spacing["3xl"],
    borderRadius: BorderRadius.lg,
  },
});
