import React from "react";
import { View, FlatList, StyleSheet } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import { Feather } from "@expo/vector-icons";

import { ThemedText } from "@/components/ThemedText";
import { StatCard } from "@/components/StatCard";
import { BarChart } from "@/components/BarChart";
import { PieChart } from "@/components/PieChart";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius } from "@/constants/theme";
import { mockReportsData } from "@/lib/mockData";

export default function ReportsScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const tabBarHeight = useBottomTabBarHeight();
  const { theme } = useTheme();

  const data = mockReportsData;

  const leadDistribution = [
    { label: "Hot", value: data.hotLeads, color: theme.hotLead },
    { label: "Warm", value: data.warmLeads, color: theme.warmLead },
    { label: "Cold", value: data.coldLeads, color: theme.coldLead },
  ];

  const customerMetrics = [
    { label: "New", value: data.newCustomers, color: theme.success },
    { label: "Return", value: data.returningCustomers, color: theme.primary },
    { label: "Lost", value: data.lostLeads, color: theme.danger },
  ];

  const monthlyData = data.monthlyTrends.map((m) => ({
    label: m.month,
    value: m.contacts,
    color: theme.primary,
  }));

  const sections = [
    { type: "overview" },
    { type: "leads" },
    { type: "customers" },
    { type: "trends" },
  ];

  const renderSection = ({ item }: { item: { type: string } }) => {
    switch (item.type) {
      case "overview":
        return (
          <View style={styles.overviewSection}>
            <ThemedText type="h4" style={styles.sectionTitle}>
              Overview
            </ThemedText>
            <View style={styles.statsRow}>
              <View style={styles.statHalf}>
                <StatCard title="Total Contacts" value={data.totalContacts} icon="users" color="primary" />
              </View>
              <View style={styles.statHalf}>
                <StatCard title="AI Responses" value={data.aiResponses} icon="cpu" color="success" />
              </View>
            </View>
            <View style={styles.statsRow}>
              <View style={styles.statHalf}>
                <StatCard title="Appointments" value={data.scheduledAppointments} icon="calendar" color="warning" />
              </View>
              <View style={styles.statHalf}>
                <StatCard title="Conversion" value={`${data.conversionRate}%`} icon="trending-up" color="danger" />
              </View>
            </View>
            <View style={[styles.avgTimeCard, { backgroundColor: theme.backgroundDefault }]}>
              <View style={styles.avgTimeContent}>
                <View style={[styles.avgTimeIcon, { backgroundColor: theme.primaryLight }]}>
                  <Feather name="clock" size={24} color={theme.primary} />
                </View>
                <View>
                  <ThemedText type="small" style={{ color: theme.textSecondary }}>
                    Average Response Time
                  </ThemedText>
                  <ThemedText type="h3">{data.avgResponseTime} min</ThemedText>
                </View>
              </View>
            </View>
          </View>
        );

      case "leads":
        return (
          <View style={styles.sectionContainer}>
            <ThemedText type="h4" style={styles.sectionTitle}>
              Lead Distribution
            </ThemedText>
            <PieChart data={leadDistribution} />
            <View style={styles.legendContainer}>
              <View style={[styles.legendItem, { backgroundColor: theme.hotLeadBg }]}>
                <View style={[styles.legendDot, { backgroundColor: theme.hotLead }]} />
                <ThemedText type="small">Hot Leads</ThemedText>
                <ThemedText type="body" style={styles.legendValue}>
                  {data.hotLeads}
                </ThemedText>
              </View>
              <View style={[styles.legendItem, { backgroundColor: theme.warmLeadBg }]}>
                <View style={[styles.legendDot, { backgroundColor: theme.warmLead }]} />
                <ThemedText type="small">Warm Leads</ThemedText>
                <ThemedText type="body" style={styles.legendValue}>
                  {data.warmLeads}
                </ThemedText>
              </View>
              <View style={[styles.legendItem, { backgroundColor: theme.coldLeadBg }]}>
                <View style={[styles.legendDot, { backgroundColor: theme.coldLead }]} />
                <ThemedText type="small">Cold Leads</ThemedText>
                <ThemedText type="body" style={styles.legendValue}>
                  {data.coldLeads}
                </ThemedText>
              </View>
            </View>
          </View>
        );

      case "customers":
        return (
          <View style={styles.sectionContainer}>
            <ThemedText type="h4" style={styles.sectionTitle}>
              Customer Breakdown
            </ThemedText>
            <BarChart data={customerMetrics} />
          </View>
        );

      case "trends":
        return (
          <View style={styles.sectionContainer}>
            <ThemedText type="h4" style={styles.sectionTitle}>
              Monthly Trends
            </ThemedText>
            <BarChart data={monthlyData} title="Contacts per Month" />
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
      showsVerticalScrollIndicator={false}
    />
  );
}

const styles = StyleSheet.create({
  overviewSection: {
    marginBottom: Spacing["2xl"],
  },
  sectionContainer: {
    marginBottom: Spacing["2xl"],
  },
  sectionTitle: {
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
  avgTimeCard: {
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    marginTop: Spacing.xs,
  },
  avgTimeContent: {
    flexDirection: "row",
    alignItems: "center",
  },
  avgTimeIcon: {
    width: 48,
    height: 48,
    borderRadius: BorderRadius.md,
    alignItems: "center",
    justifyContent: "center",
    marginRight: Spacing.lg,
  },
  legendContainer: {
    marginTop: Spacing.lg,
  },
  legendItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.sm,
  },
  legendDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: Spacing.md,
  },
  legendValue: {
    fontWeight: "600",
    marginLeft: "auto",
  },
});
