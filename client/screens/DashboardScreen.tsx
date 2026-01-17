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
import { mockPets, mockAppointments, mockReminders } from "@/lib/mockData";
import type { Appointment, Reminder, Pet } from "@/types";

export default function DashboardScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const tabBarHeight = useBottomTabBarHeight();
  const { theme } = useTheme();
  const navigation = useNavigation<any>();

  const [refreshing, setRefreshing] = useState(false);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [pets, setPets] = useState<Pet[]>([]);

  const loadData = async () => {
    const storedPets = await storage.getPets();
    const storedAppointments = await storage.getAppointments();
    const storedReminders = await storage.getReminders();

    if (storedPets.length === 0) {
      await storage.setPets(mockPets);
      setPets(mockPets);
    } else {
      setPets(storedPets);
    }

    if (storedAppointments.length === 0) {
      await storage.setAppointments(mockAppointments);
      setAppointments(mockAppointments);
    } else {
      setAppointments(storedAppointments);
    }

    if (storedReminders.length === 0) {
      await storage.setReminders(mockReminders);
      setReminders(mockReminders);
    } else {
      setReminders(storedReminders);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const todayAppointments = appointments.filter(
    (a) => a.date === new Date().toISOString().split("T")[0]
  ).slice(0, 3);

  const upcomingReminders = reminders.filter((r) => !r.completed).slice(0, 3);

  const handleQuickAction = (screen: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (screen === "AIChat") {
      navigation.navigate("ChatTab");
    } else if (screen === "Patients") {
      navigation.navigate("PatientsTab");
    } else if (screen === "Calendar") {
      navigation.navigate("CalendarTab");
    }
  };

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
                onPress={() => handleQuickAction("AIChat")}
              >
                <View style={[styles.quickActionIcon, { backgroundColor: theme.primary }]}>
                  <Feather name="message-circle" size={18} color="#FFFFFF" />
                </View>
                <ThemedText type="small" style={{ fontWeight: "500", fontSize: 11 }}>
                  AI Chat
                </ThemedText>
              </Pressable>
              <Pressable
                style={[styles.quickAction, { backgroundColor: theme.successLight }]}
                onPress={() => handleQuickAction("Patients")}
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
                onPress={() => handleQuickAction("Calendar")}
              >
                <View style={[styles.quickActionIcon, { backgroundColor: theme.warning }]}>
                  <Feather name="calendar" size={18} color="#FFFFFF" />
                </View>
                <ThemedText type="small" style={{ fontWeight: "500", fontSize: 11 }}>
                  Schedule
                </ThemedText>
              </Pressable>
              <Pressable
                style={[styles.quickAction, { backgroundColor: theme.dangerLight }]}
                onPress={() => navigation.navigate("ReportsTab")}
              >
                <View style={[styles.quickActionIcon, { backgroundColor: theme.danger }]}>
                  <Feather name="bar-chart-2" size={18} color="#FFFFFF" />
                </View>
                <ThemedText type="small" style={{ fontWeight: "500", fontSize: 11 }}>
                  Reports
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
              <ThemedText type="h4">Upcoming Reminders</ThemedText>
            </View>
            {upcomingReminders.length > 0 ? (
              upcomingReminders.map((reminder) => (
                <ReminderCard 
                  key={reminder.id} 
                  reminder={reminder} 
                  onPress={() => {
                    if (reminder.petId) {
                      navigation.navigate("PetDetail", { petId: reminder.petId });
                    }
                  }}
                />
              ))
            ) : (
              <View style={[styles.emptyCard, { backgroundColor: theme.backgroundDefault }]}>
                <Feather name="bell-off" size={32} color={theme.textSecondary} />
                <ThemedText type="body" style={{ color: theme.textSecondary, marginTop: Spacing.md }}>
                  No pending reminders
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
