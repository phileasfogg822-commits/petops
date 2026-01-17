import React from "react";
import { View, ScrollView, StyleSheet, Dimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import { Feather } from "@expo/vector-icons";
import Svg, { G, Path, Circle, Rect, Text as SvgText, Line } from "react-native-svg";

import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius } from "@/constants/theme";

const screenWidth = Dimensions.get("window").width;

const reportStats = {
  totalCustomerReach: 156,
  totalResponses: 423,
  todayNew: 12,
  hotLeads: 28,
  warmLeads: 45,
  coldLeads: 32,
  booked: 51,
  conversionRate: 32.7,
  avgResponseTime: 2.5,
  totalPatients: 234,
  appointmentsThisMonth: 87,
  revenueThisMonth: 12450,
};

const monthlyData = [
  { month: "Aug", patients: 45, appointments: 62, revenue: 8200 },
  { month: "Sep", patients: 52, appointments: 71, revenue: 9400 },
  { month: "Oct", patients: 48, appointments: 65, revenue: 8800 },
  { month: "Nov", patients: 61, appointments: 78, revenue: 10500 },
  { month: "Dec", patients: 55, appointments: 72, revenue: 9800 },
  { month: "Jan", patients: 73, appointments: 87, revenue: 12450 },
];

export default function ReportsScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const tabBarHeight = useBottomTabBarHeight();
  const { theme } = useTheme();

  const pieData = [
    { label: "Hot Leads", value: reportStats.hotLeads, color: theme.hotLead },
    { label: "Warm Leads", value: reportStats.warmLeads, color: theme.warmLead },
    { label: "Cold Leads", value: reportStats.coldLeads, color: theme.coldLead },
    { label: "Booked", value: reportStats.booked, color: theme.success },
  ];

  const barData = [
    { label: "Mon", value: 18 },
    { label: "Tue", value: 24 },
    { label: "Wed", value: 32 },
    { label: "Thu", value: 28 },
    { label: "Fri", value: 22 },
    { label: "Sat", value: 15 },
    { label: "Sun", value: 8 },
  ];

  const renderPieChart = () => {
    const total = pieData.reduce((sum, d) => sum + d.value, 0);
    const size = 140;
    const radius = 55;
    const centerX = size / 2;
    const centerY = size / 2;

    let currentAngle = -Math.PI / 2;
    const paths = pieData.map((slice, index) => {
      const sliceAngle = (slice.value / total) * 2 * Math.PI;
      const startX = centerX + radius * Math.cos(currentAngle);
      const startY = centerY + radius * Math.sin(currentAngle);
      const endAngle = currentAngle + sliceAngle;
      const endX = centerX + radius * Math.cos(endAngle);
      const endY = centerY + radius * Math.sin(endAngle);
      const largeArc = sliceAngle > Math.PI ? 1 : 0;

      const pathD = `M ${centerX} ${centerY} L ${startX} ${startY} A ${radius} ${radius} 0 ${largeArc} 1 ${endX} ${endY} Z`;
      currentAngle = endAngle;

      return <Path key={index} d={pathD} fill={slice.color} />;
    });

    return (
      <View style={styles.pieChartContainer}>
        <Svg width={size} height={size}>
          <G>{paths}</G>
          <Circle cx={centerX} cy={centerY} r={35} fill={theme.backgroundDefault} />
          <SvgText x={centerX} y={centerY - 5} textAnchor="middle" fontSize={18} fontWeight="bold" fill={theme.text}>
            {total}
          </SvgText>
          <SvgText x={centerX} y={centerY + 12} textAnchor="middle" fontSize={10} fill={theme.textSecondary}>
            Total Leads
          </SvgText>
        </Svg>
        <View style={styles.legendContainer}>
          {pieData.map((item, idx) => (
            <View key={idx} style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: item.color }]} />
              <ThemedText type="small" style={{ color: theme.textSecondary }}>
                {item.label}: {item.value}
              </ThemedText>
            </View>
          ))}
        </View>
      </View>
    );
  };

  const renderBarChart = () => {
    const maxValue = Math.max(...barData.map((d) => d.value));
    const chartHeight = 120;
    const chartWidth = screenWidth - Spacing.lg * 4;
    const barWidth = (chartWidth - 40) / barData.length - 8;

    return (
      <View style={styles.barChartContent}>
        <Svg width={chartWidth} height={chartHeight + 30}>
          {barData.map((item, idx) => {
            const barHeight = (item.value / maxValue) * chartHeight;
            const x = 20 + idx * (barWidth + 8);
            return (
              <G key={idx}>
                <Rect
                  x={x}
                  y={chartHeight - barHeight}
                  width={barWidth}
                  height={barHeight}
                  rx={4}
                  fill={theme.primary}
                />
                <SvgText
                  x={x + barWidth / 2}
                  y={chartHeight + 15}
                  textAnchor="middle"
                  fontSize={10}
                  fill={theme.textSecondary}
                >
                  {item.label}
                </SvgText>
              </G>
            );
          })}
        </Svg>
      </View>
    );
  };

  const renderLineChart = () => {
    const maxValue = Math.max(...monthlyData.map((d) => d.appointments));
    const chartHeight = 100;
    const chartWidth = screenWidth - Spacing.lg * 4;
    const pointSpacing = (chartWidth - 60) / (monthlyData.length - 1);

    const points = monthlyData.map((item, idx) => ({
      x: 30 + idx * pointSpacing,
      y: chartHeight - (item.appointments / maxValue) * (chartHeight - 20),
    }));

    const linePath = points.map((p, i) => (i === 0 ? `M ${p.x} ${p.y}` : `L ${p.x} ${p.y}`)).join(" ");

    return (
      <View style={styles.lineChartContent}>
        <Svg width={chartWidth} height={chartHeight + 30}>
          <Path d={linePath} stroke={theme.primary} strokeWidth={2} fill="none" />
          {points.map((point, idx) => (
            <G key={idx}>
              <Circle cx={point.x} cy={point.y} r={4} fill={theme.primary} />
              <SvgText
                x={point.x}
                y={chartHeight + 15}
                textAnchor="middle"
                fontSize={10}
                fill={theme.textSecondary}
              >
                {monthlyData[idx].month}
              </SvgText>
            </G>
          ))}
        </Svg>
      </View>
    );
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: theme.backgroundRoot }}
      contentContainerStyle={{
        paddingTop: headerHeight + Spacing.lg,
        paddingBottom: tabBarHeight + Spacing.xl,
        paddingHorizontal: Spacing.lg,
      }}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.statsGrid}>
        <View style={[styles.statCard, { backgroundColor: theme.backgroundDefault }]}>
          <View style={[styles.statIcon, { backgroundColor: theme.primaryLight }]}>
            <Feather name="users" size={18} color={theme.primary} />
          </View>
          <ThemedText type="h3">{reportStats.totalPatients}</ThemedText>
          <ThemedText type="small" style={{ color: theme.textSecondary }}>Total Patients</ThemedText>
        </View>
        <View style={[styles.statCard, { backgroundColor: theme.backgroundDefault }]}>
          <View style={[styles.statIcon, { backgroundColor: theme.successLight }]}>
            <Feather name="calendar" size={18} color={theme.success} />
          </View>
          <ThemedText type="h3">{reportStats.appointmentsThisMonth}</ThemedText>
          <ThemedText type="small" style={{ color: theme.textSecondary }}>Appointments</ThemedText>
        </View>
      </View>

      <View style={styles.statsGrid}>
        <View style={[styles.statCard, { backgroundColor: theme.backgroundDefault }]}>
          <View style={[styles.statIcon, { backgroundColor: theme.warningLight }]}>
            <Feather name="trending-up" size={18} color={theme.warning} />
          </View>
          <ThemedText type="h3">{reportStats.conversionRate}%</ThemedText>
          <ThemedText type="small" style={{ color: theme.textSecondary }}>Conversion</ThemedText>
        </View>
        <View style={[styles.statCard, { backgroundColor: theme.backgroundDefault }]}>
          <View style={[styles.statIcon, { backgroundColor: theme.primaryLight }]}>
            <Feather name="message-circle" size={18} color={theme.primary} />
          </View>
          <ThemedText type="h3">{reportStats.totalResponses}</ThemedText>
          <ThemedText type="small" style={{ color: theme.textSecondary }}>AI Responses</ThemedText>
        </View>
      </View>

      <View style={[styles.chartCard, { backgroundColor: theme.backgroundDefault }]}>
        <ThemedText type="h4" style={{ marginBottom: Spacing.lg }}>Lead Distribution</ThemedText>
        {renderPieChart()}
      </View>

      <View style={styles.quickStats}>
        <View style={[styles.quickStatItem, { backgroundColor: theme.hotLeadBg }]}>
          <ThemedText type="h4" style={{ color: theme.hotLead }}>{reportStats.hotLeads}</ThemedText>
          <ThemedText type="small" style={{ color: theme.hotLead }}>Hot</ThemedText>
        </View>
        <View style={[styles.quickStatItem, { backgroundColor: theme.warmLeadBg }]}>
          <ThemedText type="h4" style={{ color: theme.warmLead }}>{reportStats.warmLeads}</ThemedText>
          <ThemedText type="small" style={{ color: theme.warmLead }}>Warm</ThemedText>
        </View>
        <View style={[styles.quickStatItem, { backgroundColor: theme.coldLeadBg }]}>
          <ThemedText type="h4" style={{ color: theme.coldLead }}>{reportStats.coldLeads}</ThemedText>
          <ThemedText type="small" style={{ color: theme.coldLead }}>Cold</ThemedText>
        </View>
        <View style={[styles.quickStatItem, { backgroundColor: theme.successLight }]}>
          <ThemedText type="h4" style={{ color: theme.success }}>{reportStats.booked}</ThemedText>
          <ThemedText type="small" style={{ color: theme.success }}>Booked</ThemedText>
        </View>
      </View>

      <View style={[styles.chartCard, { backgroundColor: theme.backgroundDefault }]}>
        <ThemedText type="h4" style={{ marginBottom: Spacing.lg }}>Weekly Customer Reach</ThemedText>
        {renderBarChart()}
      </View>

      <View style={[styles.chartCard, { backgroundColor: theme.backgroundDefault }]}>
        <ThemedText type="h4" style={{ marginBottom: Spacing.lg }}>Monthly Appointments</ThemedText>
        {renderLineChart()}
      </View>

      <View style={[styles.chartCard, { backgroundColor: theme.backgroundDefault }]}>
        <ThemedText type="h4" style={{ marginBottom: Spacing.lg }}>Performance Summary</ThemedText>
        <View style={styles.summaryRow}>
          <View style={styles.summaryItem}>
            <ThemedText type="small" style={{ color: theme.textSecondary }}>Avg Response Time</ThemedText>
            <ThemedText type="h4">{reportStats.avgResponseTime} min</ThemedText>
          </View>
          <View style={styles.summaryItem}>
            <ThemedText type="small" style={{ color: theme.textSecondary }}>New Today</ThemedText>
            <ThemedText type="h4">{reportStats.todayNew}</ThemedText>
          </View>
        </View>
        <View style={styles.summaryRow}>
          <View style={styles.summaryItem}>
            <ThemedText type="small" style={{ color: theme.textSecondary }}>Customer Reach</ThemedText>
            <ThemedText type="h4">{reportStats.totalCustomerReach}</ThemedText>
          </View>
          <View style={styles.summaryItem}>
            <ThemedText type="small" style={{ color: theme.textSecondary }}>This Month Revenue</ThemedText>
            <ThemedText type="h4">${reportStats.revenueThisMonth.toLocaleString()}</ThemedText>
          </View>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  statsGrid: {
    flexDirection: "row",
    gap: Spacing.md,
    marginBottom: Spacing.md,
  },
  statCard: {
    flex: 1,
    padding: Spacing.lg,
    borderRadius: BorderRadius.lg,
    alignItems: "center",
  },
  statIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: Spacing.sm,
  },
  chartCard: {
    padding: Spacing.lg,
    borderRadius: BorderRadius.lg,
    marginBottom: Spacing.lg,
  },
  pieChartContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
  },
  legendContainer: {
    flex: 1,
    marginLeft: Spacing.lg,
  },
  legendItem: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: Spacing.sm,
  },
  legendDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: Spacing.sm,
  },
  barChartContent: {
    alignItems: "center",
  },
  lineChartContent: {
    alignItems: "center",
  },
  quickStats: {
    flexDirection: "row",
    gap: Spacing.sm,
    marginBottom: Spacing.lg,
  },
  quickStatItem: {
    flex: 1,
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    alignItems: "center",
  },
  summaryRow: {
    flexDirection: "row",
    marginBottom: Spacing.lg,
  },
  summaryItem: {
    flex: 1,
  },
});
