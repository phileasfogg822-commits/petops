import React, { useState, useEffect } from "react";
import { View, ScrollView, StyleSheet, Image, Pressable } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useRoute, useNavigation } from "@react-navigation/native";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";

import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius } from "@/constants/theme";
import { storage } from "@/lib/storage";
import type { Pet, Checkup, Prescription, Reminder } from "@/types";

type TabType = "overview" | "history" | "prescriptions" | "reminders";

export default function PetDetailScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const { theme } = useTheme();
  const route = useRoute<any>();
  const navigation = useNavigation<any>();

  const { petId } = route.params;
  const [pet, setPet] = useState<Pet | null>(null);
  const [activeTab, setActiveTab] = useState<TabType>("overview");
  const [checkups, setCheckups] = useState<Checkup[]>([]);
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
  const [reminders, setReminders] = useState<Reminder[]>([]);

  useEffect(() => {
    loadData();
  }, [petId]);

  const loadData = async () => {
    const pets = await storage.getPets();
    const foundPet = pets.find((p) => p.id === petId);
    if (foundPet) {
      setPet(foundPet);
    }

    const storedCheckups = await storage.getCheckups(petId);
    setCheckups(storedCheckups);

    const storedPrescriptions = await storage.getPrescriptions(petId);
    setPrescriptions(storedPrescriptions);

    const storedReminders = await storage.getReminders();
    setReminders(storedReminders.filter((r) => r.petId === petId));
  };

  const handleTabPress = (tab: TabType) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setActiveTab(tab);
  };

  const getSpeciesImage = () => {
    if (pet?.species === "dog") {
      return require("../../assets/images/pet-dog.png");
    }
    return require("../../assets/images/pet-cat.png");
  };

  if (!pet) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: theme.backgroundRoot }]}>
        <ThemedText type="body">Loading...</ThemedText>
      </View>
    );
  }

  const tabs: { key: TabType; label: string; icon: keyof typeof Feather.glyphMap }[] = [
    { key: "overview", label: "Overview", icon: "info" },
    { key: "history", label: "History", icon: "clock" },
    { key: "prescriptions", label: "Rx", icon: "file-text" },
    { key: "reminders", label: "Reminders", icon: "bell" },
  ];

  const renderTabContent = () => {
    switch (activeTab) {
      case "overview":
        return (
          <View style={styles.tabContent}>
            <View style={[styles.infoCard, { backgroundColor: theme.backgroundDefault }]}>
              <View style={styles.infoRow}>
                <View style={[styles.infoIcon, { backgroundColor: theme.primaryLight }]}>
                  <Feather name="user" size={16} color={theme.primary} />
                </View>
                <View style={styles.infoContent}>
                  <ThemedText type="small" style={{ color: theme.textSecondary }}>
                    Owner
                  </ThemedText>
                  <ThemedText type="body">{pet.owner}</ThemedText>
                </View>
              </View>
              <View style={styles.infoRow}>
                <View style={[styles.infoIcon, { backgroundColor: theme.successLight }]}>
                  <Feather name="phone" size={16} color={theme.success} />
                </View>
                <View style={styles.infoContent}>
                  <ThemedText type="small" style={{ color: theme.textSecondary }}>
                    Phone
                  </ThemedText>
                  <ThemedText type="body">{pet.ownerPhone}</ThemedText>
                </View>
              </View>
              <View style={styles.infoRow}>
                <View style={[styles.infoIcon, { backgroundColor: theme.warningLight }]}>
                  <Feather name="mail" size={16} color={theme.warning} />
                </View>
                <View style={styles.infoContent}>
                  <ThemedText type="small" style={{ color: theme.textSecondary }}>
                    Email
                  </ThemedText>
                  <ThemedText type="body">{pet.ownerEmail}</ThemedText>
                </View>
              </View>
            </View>

            {pet.medicalAlerts && pet.medicalAlerts.length > 0 ? (
              <View style={styles.alertsSection}>
                <ThemedText type="body" style={styles.sectionLabel}>
                  Medical Alerts
                </ThemedText>
                {pet.medicalAlerts.map((alert, index) => (
                  <View
                    key={index}
                    style={[styles.alertItem, { backgroundColor: theme.dangerLight }]}
                  >
                    <Feather name="alert-circle" size={16} color={theme.danger} />
                    <ThemedText type="body" style={{ color: theme.danger, marginLeft: Spacing.sm, flex: 1 }}>
                      {alert}
                    </ThemedText>
                  </View>
                ))}
              </View>
            ) : null}

            <View style={[styles.detailsCard, { backgroundColor: theme.backgroundDefault }]}>
              <ThemedText type="body" style={styles.sectionLabel}>
                Details
              </ThemedText>
              <View style={styles.detailsGrid}>
                <View style={styles.detailItem}>
                  <ThemedText type="small" style={{ color: theme.textSecondary }}>
                    Species
                  </ThemedText>
                  <ThemedText type="body" style={styles.detailValue}>
                    {pet.species.charAt(0).toUpperCase() + pet.species.slice(1)}
                  </ThemedText>
                </View>
                <View style={styles.detailItem}>
                  <ThemedText type="small" style={{ color: theme.textSecondary }}>
                    Breed
                  </ThemedText>
                  <ThemedText type="body" style={styles.detailValue}>
                    {pet.breed}
                  </ThemedText>
                </View>
                <View style={styles.detailItem}>
                  <ThemedText type="small" style={{ color: theme.textSecondary }}>
                    Age
                  </ThemedText>
                  <ThemedText type="body" style={styles.detailValue}>
                    {pet.age}
                  </ThemedText>
                </View>
                <View style={styles.detailItem}>
                  <ThemedText type="small" style={{ color: theme.textSecondary }}>
                    Gender
                  </ThemedText>
                  <ThemedText type="body" style={styles.detailValue}>
                    {pet.gender.charAt(0).toUpperCase() + pet.gender.slice(1)}
                  </ThemedText>
                </View>
              </View>
            </View>
          </View>
        );

      case "history":
        return (
          <View style={styles.tabContent}>
            {checkups.length > 0 ? (
              checkups.map((checkup) => (
                <View
                  key={checkup.id}
                  style={[styles.historyCard, { backgroundColor: theme.backgroundDefault }]}
                >
                  <View style={styles.historyHeader}>
                    <ThemedText type="body" style={styles.historyDate}>
                      {checkup.date}
                    </ThemedText>
                  </View>
                  <ThemedText type="small" style={{ color: theme.textSecondary }}>
                    Symptoms: {checkup.symptoms}
                  </ThemedText>
                  <ThemedText type="body" style={{ marginTop: Spacing.sm }}>
                    Diagnosis: {checkup.diagnosis}
                  </ThemedText>
                </View>
              ))
            ) : (
              <View style={[styles.emptyTab, { backgroundColor: theme.backgroundDefault }]}>
                <Feather name="clock" size={48} color={theme.textSecondary} />
                <ThemedText type="body" style={{ color: theme.textSecondary, marginTop: Spacing.lg }}>
                  No checkup history yet
                </ThemedText>
              </View>
            )}
          </View>
        );

      case "prescriptions":
        return (
          <View style={styles.tabContent}>
            {prescriptions.length > 0 ? (
              prescriptions.map((rx) => (
                <View
                  key={rx.id}
                  style={[styles.rxCard, { backgroundColor: theme.backgroundDefault }]}
                >
                  <ThemedText type="body" style={styles.rxName}>
                    {rx.medicine}
                  </ThemedText>
                  <ThemedText type="small" style={{ color: theme.textSecondary }}>
                    {rx.dosage} - {rx.duration}
                  </ThemedText>
                  <ThemedText type="small" style={{ color: theme.textSecondary, marginTop: Spacing.xs }}>
                    {rx.instructions}
                  </ThemedText>
                </View>
              ))
            ) : (
              <View style={[styles.emptyTab, { backgroundColor: theme.backgroundDefault }]}>
                <Feather name="file-text" size={48} color={theme.textSecondary} />
                <ThemedText type="body" style={{ color: theme.textSecondary, marginTop: Spacing.lg }}>
                  No prescriptions yet
                </ThemedText>
              </View>
            )}
          </View>
        );

      case "reminders":
        return (
          <View style={styles.tabContent}>
            {reminders.length > 0 ? (
              reminders.map((reminder) => (
                <View
                  key={reminder.id}
                  style={[styles.reminderCard, { backgroundColor: theme.backgroundDefault }]}
                >
                  <View style={[styles.reminderIcon, { backgroundColor: theme.warningLight }]}>
                    <Feather name="bell" size={18} color={theme.warning} />
                  </View>
                  <View style={styles.reminderContent}>
                    <ThemedText type="body">{reminder.title}</ThemedText>
                    <ThemedText type="small" style={{ color: theme.textSecondary }}>
                      Due: {reminder.dueDate}
                    </ThemedText>
                  </View>
                </View>
              ))
            ) : (
              <View style={[styles.emptyTab, { backgroundColor: theme.backgroundDefault }]}>
                <Feather name="bell-off" size={48} color={theme.textSecondary} />
                <ThemedText type="body" style={{ color: theme.textSecondary, marginTop: Spacing.lg }}>
                  No reminders set
                </ThemedText>
              </View>
            )}
          </View>
        );
    }
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: theme.backgroundRoot }}
      contentContainerStyle={{
        paddingTop: headerHeight + Spacing.xl,
        paddingBottom: insets.bottom + Spacing.xl,
        paddingHorizontal: Spacing.lg,
      }}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <Image source={getSpeciesImage()} style={styles.petImage} />
        <View style={styles.headerInfo}>
          <View style={styles.headerRow}>
            <ThemedText type="h3">{pet.name}</ThemedText>
            <View style={[styles.petBadge, { backgroundColor: theme.primaryLight }]}>
              <ThemedText type="small" style={{ color: theme.primary }}>
                {pet.number}
              </ThemedText>
            </View>
          </View>
          <ThemedText type="body" style={{ color: theme.textSecondary }}>
            {pet.breed} - {pet.age}
          </ThemedText>
          <ThemedText type="small" style={{ color: theme.textSecondary, marginTop: Spacing.xs }}>
            Last visit: {pet.lastVisit}
          </ThemedText>
        </View>
      </View>

      <View style={[styles.tabBar, { backgroundColor: theme.backgroundDefault }]}>
        {tabs.map((tab) => (
          <Pressable
            key={tab.key}
            style={[
              styles.tab,
              activeTab === tab.key && [styles.activeTab, { backgroundColor: theme.primary }],
            ]}
            onPress={() => handleTabPress(tab.key)}
          >
            <Feather
              name={tab.icon}
              size={16}
              color={activeTab === tab.key ? "#FFFFFF" : theme.textSecondary}
            />
            <ThemedText
              type="small"
              style={{
                color: activeTab === tab.key ? "#FFFFFF" : theme.textSecondary,
                marginLeft: 4,
              }}
            >
              {tab.label}
            </ThemedText>
          </Pressable>
        ))}
      </View>

      {renderTabContent()}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  header: {
    flexDirection: "row",
    marginBottom: Spacing["2xl"],
  },
  petImage: {
    width: 100,
    height: 100,
    borderRadius: BorderRadius.lg,
    marginRight: Spacing.lg,
  },
  headerInfo: {
    flex: 1,
    justifyContent: "center",
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: Spacing.xs,
  },
  petBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: BorderRadius.xs,
    marginLeft: Spacing.sm,
  },
  tabBar: {
    flexDirection: "row",
    borderRadius: BorderRadius.lg,
    padding: Spacing.xs,
    marginBottom: Spacing.xl,
  },
  tab: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.md,
  },
  activeTab: {},
  tabContent: {},
  infoCard: {
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    marginBottom: Spacing.lg,
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: Spacing.lg,
  },
  infoIcon: {
    width: 36,
    height: 36,
    borderRadius: BorderRadius.sm,
    alignItems: "center",
    justifyContent: "center",
    marginRight: Spacing.md,
  },
  infoContent: {
    flex: 1,
  },
  alertsSection: {
    marginBottom: Spacing.lg,
  },
  sectionLabel: {
    fontWeight: "600",
    marginBottom: Spacing.md,
  },
  alertItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.sm,
  },
  detailsCard: {
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
  },
  detailsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
  detailItem: {
    width: "50%",
    marginBottom: Spacing.md,
  },
  detailValue: {
    fontWeight: "500",
    marginTop: 2,
  },
  historyCard: {
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
  },
  historyHeader: {
    marginBottom: Spacing.sm,
  },
  historyDate: {
    fontWeight: "600",
  },
  rxCard: {
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
  },
  rxName: {
    fontWeight: "600",
    marginBottom: Spacing.xs,
  },
  reminderCard: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
  },
  reminderIcon: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.sm,
    alignItems: "center",
    justifyContent: "center",
    marginRight: Spacing.md,
  },
  reminderContent: {
    flex: 1,
  },
  emptyTab: {
    alignItems: "center",
    justifyContent: "center",
    padding: Spacing["4xl"],
    borderRadius: BorderRadius.lg,
  },
});
