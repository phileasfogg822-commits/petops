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
import { useAuth } from "@/contexts/AuthContext";
import type { Appointment, Reminder, Pet, Bill } from "@/types";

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
  const [inventory, setInventory] = useState<any[]>([]);
  const [bills, setBills] = useState<Bill[]>([]);

  const loadData = async () => {
    try {
      const [localApts, localPets] = await Promise.all([
        storage.getAppointments(),
        storage.getPets(),
      ]);
      setAppointments(localApts);
      setPets(localPets);
      const [inv, billData] = await Promise.all([
        storage.getInventory(),
        storage.getBills(),
      ]);
      setInventory(Array.isArray(inv) ? inv : []);
      setBills(Array.isArray(billData) ? billData : []);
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
  const getUpcomingRemindersThisWeek = () => {
    const today = new Date();
    const endOfWeek = new Date(today);
    endOfWeek.setDate(endOfWeek.getDate() + 7);
    const todayStr = today.toISOString().split("T")[0];
    const endOfWeekStr = endOfWeek.toISOString().split("T")[0];
    const petIndex = new Map(pets.map((p) => [p.id, p]));

    const dbReminders = reminders
      .filter((r) => {
        const dueDate = r.dueDate || '';
        return dueDate >= todayStr && dueDate <= endOfWeekStr;
      })
      .map((r) => {
        const petId = (r as any).petId || (r as any).patientId;
        const pet = petId ? petIndex.get(petId) : undefined;
        const petName = pet?.name || 'Patient';
        const typeLabel = r.type ? r.type.charAt(0).toUpperCase() + r.type.slice(1) : 'Reminder';
        return { ...r, title: `${petName} • ${typeLabel}` } as Reminder;
      });

    const lowStock = inventory
      .filter((i: any) => (i?.stockQty ?? i?.stock ?? 0) < 10)
      .map((i: any) => ({
        id: `inv_${i.id}`,
        petId: 'general',
        type: 'inventory' as const,
        title: `${i.name} • Low stock (${i.stockQty ?? i.stock ?? 0})`,
        dueDate: todayStr,
        completed: false,
        notificationsEnabled: true,
      }));

    const unpaid = bills
      .filter((b) => (b.paymentStatus && b.paymentStatus !== 'paid') || (typeof b.balanceAmount === 'number' && b.balanceAmount > 0))
      .map((b) => ({
        id: `bill_${b.id}`,
        petId: b.petId || 'general',
        type: 'billing' as const,
        title: `Invoice due • ${b.petId ? (petIndex.get(b.petId)?.name || 'Patient') : 'Clinic'}`,
        dueDate: b.date || todayStr,
        completed: false,
        notificationsEnabled: true,
      }));

    return [...dbReminders, ...lowStock, ...unpaid].slice(0, 5);
  };

  const upcomingReminders = getUpcomingRemindersThisWeek();
  const hasPendingReminders = upcomingReminders.some((r) => !r.completed);

  const sections = [
    { type: "stats" },
    { type: "quickActions" },
    { type: "reminders" },
    { type: "todayAppointments" },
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
              <View style={[styles.statHalf]}>
                <StatCard 
                  title="Open Reminders" 
                  value={upcomingReminders.length} 
                  icon="bell" 
                  color="warning" 
                  onPress={() => navigation.navigate("Reminders")}
                  blinkIcon={hasPendingReminders}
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
              <ThemedText type="h4">Reminders</ThemedText>
              <View style={{ flexDirection: "row", gap: Spacing.sm }}>
                <Pressable onPress={() => navigation.navigate("Reminders")}>
                  <ThemedText type="link">View All</ThemedText>
                </Pressable>
                <Pressable
                  onPress={() => navigation.navigate("Reminders")}>
                  <Feather name="plus" size={16} color={theme.primary} />
                </Pressable>
              </View>
            </View>
            {upcomingReminders.length > 0 ? (
              upcomingReminders.map((reminder) => (
                <ReminderCard
                  key={reminder.id}
                  reminder={reminder}
                  onPress={() => {
                    const petId = (reminder as any).petId || (reminder as any).patientId;
                    if (petId && petId !== 'general') {
                      navigation.navigate("PetDetail", { petId });
                    }
                  }}
                />
              ))
            ) : (
              <View style={[styles.emptyCard, { backgroundColor: theme.backgroundDefault }]}>
                <Feather name="calendar" size={32} color={theme.textSecondary} />
                <ThemedText type="body" style={{ color: theme.textSecondary, marginTop: Spacing.md }}>
                  No reminders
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
        paddingTop: Math.max(headerHeight, insets.top) + Spacing.xl,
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
