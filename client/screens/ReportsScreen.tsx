import React, { useState } from "react";
import { View, ScrollView, StyleSheet, Pressable, Dimensions, TextInput } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import { useNavigation } from "@react-navigation/native";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import Svg, { G, Path, Circle, Rect, Text as SvgText, Line } from "react-native-svg";

import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius } from "@/constants/theme";
import type { Conversation } from "@/types";

const screenWidth = Dimensions.get("window").width;

interface Lead {
  id: string;
  customerName: string;
  petName: string;
  category: "hot_lead" | "warm_lead" | "cold_lead" | "booked" | "new";
  status: "active" | "converted" | "lost";
  lastContact: string;
  totalMessages: number;
  responseRate: number;
  conversations: Conversation[];
}

const mockLeads: Lead[] = [
  {
    id: "lead_001",
    customerName: "Sarah Johnson",
    petName: "Max",
    category: "hot_lead",
    status: "active",
    lastContact: "Today, 10:30 AM",
    totalMessages: 12,
    responseRate: 95,
    conversations: [
      {
        id: "conv_001", customerName: "Sarah Johnson", petName: "Max", status: "completed",
        category: "hot_lead", startTime: "Today 10:30 AM", duration: "5 min", messageCount: 6,
        tags: ["vaccination", "appointment"], sentiment: "positive", lastMessage: "See you Thursday!",
        messages: [
          { role: "customer", content: "Hi, I need to book a vaccination", timestamp: "10:30 AM" },
          { role: "ai", content: "I'd be happy to help! What type?", timestamp: "10:30 AM" },
        ],
      },
    ],
  },
  {
    id: "lead_002",
    customerName: "Mike Chen",
    petName: "Whiskers",
    category: "warm_lead",
    status: "active",
    lastContact: "Yesterday, 3:45 PM",
    totalMessages: 8,
    responseRate: 75,
    conversations: [
      {
        id: "conv_002", customerName: "Mike Chen", petName: "Whiskers", status: "completed",
        category: "warm_lead", startTime: "Yesterday 3:45 PM", duration: "8 min", messageCount: 8,
        tags: ["inquiry"], sentiment: "neutral", lastMessage: "I'll think about it",
        messages: [
          { role: "customer", content: "What are your prices?", timestamp: "3:45 PM" },
          { role: "ai", content: "Our consultation is $50", timestamp: "3:45 PM" },
        ],
      },
    ],
  },
  {
    id: "lead_003",
    customerName: "Emma Wilson",
    petName: "Buddy",
    category: "booked",
    status: "converted",
    lastContact: "Today, 9:00 AM",
    totalMessages: 15,
    responseRate: 100,
    conversations: [
      {
        id: "conv_003", customerName: "Emma Wilson", petName: "Buddy", status: "completed",
        category: "hot_lead", startTime: "Today 9:00 AM", duration: "3 min", messageCount: 4,
        tags: ["booked", "checkup"], sentiment: "positive", lastMessage: "Appointment confirmed!",
        messages: [
          { role: "customer", content: "I'd like to book a checkup", timestamp: "9:00 AM" },
          { role: "ai", content: "Confirmed for Friday at 2 PM!", timestamp: "9:01 AM" },
        ],
      },
    ],
  },
  {
    id: "lead_004",
    customerName: "James Brown",
    petName: "Luna",
    category: "new",
    status: "active",
    lastContact: "Today, 11:15 AM",
    totalMessages: 2,
    responseRate: 50,
    conversations: [
      {
        id: "conv_004", customerName: "James Brown", petName: "Luna", status: "in_progress",
        category: "cold_lead", startTime: "Today 11:15 AM", duration: "1 min", messageCount: 2,
        tags: ["new"], sentiment: "neutral", lastMessage: "Hello?",
        messages: [
          { role: "customer", content: "Hello, is this the clinic?", timestamp: "11:15 AM" },
          { role: "ai", content: "Yes! How can I help?", timestamp: "11:15 AM" },
        ],
      },
    ],
  },
  {
    id: "lead_005",
    customerName: "Lisa Davis",
    petName: "Charlie",
    category: "cold_lead",
    status: "active",
    lastContact: "3 days ago",
    totalMessages: 4,
    responseRate: 25,
    conversations: [
      {
        id: "conv_005", customerName: "Lisa Davis", petName: "Charlie", status: "completed",
        category: "cold_lead", startTime: "3 days ago", duration: "2 min", messageCount: 4,
        tags: ["no_response"], sentiment: "neutral", lastMessage: "Let me know if interested",
        messages: [
          { role: "customer", content: "Just browsing", timestamp: "2:00 PM" },
          { role: "ai", content: "Feel free to ask anything!", timestamp: "2:00 PM" },
        ],
      },
    ],
  },
  {
    id: "lead_006",
    customerName: "Tom Anderson",
    petName: "Milo",
    category: "hot_lead",
    status: "active",
    lastContact: "Today, 8:30 AM",
    totalMessages: 10,
    responseRate: 90,
    conversations: [],
  },
  {
    id: "lead_007",
    customerName: "Amy Taylor",
    petName: "Coco",
    category: "booked",
    status: "converted",
    lastContact: "Yesterday",
    totalMessages: 18,
    responseRate: 100,
    conversations: [],
  },
];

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
};

type FilterType = "all" | "hot_lead" | "warm_lead" | "cold_lead" | "booked" | "new";

export default function ReportsScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const tabBarHeight = useBottomTabBarHeight();
  const { theme } = useTheme();
  const navigation = useNavigation<any>();

  const [leads, setLeads] = useState<Lead[]>(mockLeads);
  const [filter, setFilter] = useState<FilterType>("all");
  const [expandedLead, setExpandedLead] = useState<string | null>(null);
  const [replyText, setReplyText] = useState<{ [key: string]: string }>({});

  const getCategoryColor = (category: string) => {
    switch (category) {
      case "hot_lead":
        return { bg: theme.hotLeadBg, text: theme.hotLead, label: "Hot" };
      case "warm_lead":
        return { bg: theme.warmLeadBg, text: theme.warmLead, label: "Warm" };
      case "cold_lead":
        return { bg: theme.coldLeadBg, text: theme.coldLead, label: "Cold" };
      case "booked":
        return { bg: theme.successLight, text: theme.success, label: "Booked" };
      case "new":
        return { bg: theme.primaryLight, text: theme.primary, label: "New" };
      default:
        return { bg: theme.backgroundSecondary, text: theme.textSecondary, label: "Other" };
    }
  };

  const filteredLeads = filter === "all" ? leads : leads.filter((l) => l.category === filter);

  const handleLeadPress = (leadId: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setExpandedLead(expandedLead === leadId ? null : leadId);
  };

  const handleConvertToPatient = (lead: Lead) => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    navigation.navigate("PatientsTab");
  };

  const handleSendMessage = (leadId: string) => {
    const message = replyText[leadId];
    if (!message?.trim()) return;
    
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setReplyText({ ...replyText, [leadId]: "" });
  };

  const pieData = [
    { label: "Hot", value: reportStats.hotLeads, color: theme.hotLead },
    { label: "Warm", value: reportStats.warmLeads, color: theme.warmLead },
    { label: "Cold", value: reportStats.coldLeads, color: theme.coldLead },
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
    const size = 120;
    const radius = 45;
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
      <View style={styles.chartContainer}>
        <Svg width={size} height={size}>
          <G>{paths}</G>
          <Circle cx={centerX} cy={centerY} r={28} fill={theme.backgroundDefault} />
          <SvgText x={centerX} y={centerY - 3} textAnchor="middle" fontSize={14} fontWeight="bold" fill={theme.text}>
            {total}
          </SvgText>
          <SvgText x={centerX} y={centerY + 10} textAnchor="middle" fontSize={8} fill={theme.textSecondary}>
            Total
          </SvgText>
        </Svg>
        <View style={styles.legendContainer}>
          {pieData.map((item, idx) => (
            <View key={idx} style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: item.color }]} />
              <ThemedText type="small" style={{ color: theme.textSecondary, fontSize: 11 }}>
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
    const chartHeight = 100;
    const chartWidth = screenWidth - Spacing.lg * 4;
    const barWidth = (chartWidth - 40) / barData.length - 6;

    return (
      <View style={styles.barChartContainer}>
        <ThemedText type="small" style={{ color: theme.textSecondary, marginBottom: Spacing.sm, fontSize: 11 }}>
          Weekly Customer Reach
        </ThemedText>
        <Svg width={chartWidth} height={chartHeight + 25}>
          {barData.map((item, idx) => {
            const barHeight = (item.value / maxValue) * chartHeight;
            const x = 20 + idx * (barWidth + 6);
            return (
              <G key={idx}>
                <Rect x={x} y={chartHeight - barHeight} width={barWidth} height={barHeight} rx={3} fill={theme.primary} />
                <SvgText x={x + barWidth / 2} y={chartHeight + 12} textAnchor="middle" fontSize={9} fill={theme.textSecondary}>
                  {item.label}
                </SvgText>
              </G>
            );
          })}
        </Svg>
      </View>
    );
  };

  const filters: { key: FilterType; label: string }[] = [
    { key: "all", label: "All" },
    { key: "new", label: "New" },
    { key: "hot_lead", label: "Hot" },
    { key: "warm_lead", label: "Warm" },
    { key: "cold_lead", label: "Cold" },
    { key: "booked", label: "Booked" },
  ];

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
            <Feather name="users" size={16} color={theme.primary} />
          </View>
          <ThemedText type="h4">{reportStats.totalCustomerReach}</ThemedText>
          <ThemedText type="small" style={{ color: theme.textSecondary, fontSize: 10 }}>Reach</ThemedText>
        </View>
        <View style={[styles.statCard, { backgroundColor: theme.backgroundDefault }]}>
          <View style={[styles.statIcon, { backgroundColor: theme.successLight }]}>
            <Feather name="message-circle" size={16} color={theme.success} />
          </View>
          <ThemedText type="h4">{reportStats.totalResponses}</ThemedText>
          <ThemedText type="small" style={{ color: theme.textSecondary, fontSize: 10 }}>Responses</ThemedText>
        </View>
        <View style={[styles.statCard, { backgroundColor: theme.backgroundDefault }]}>
          <View style={[styles.statIcon, { backgroundColor: theme.warningLight }]}>
            <Feather name="trending-up" size={16} color={theme.warning} />
          </View>
          <ThemedText type="h4">{reportStats.conversionRate}%</ThemedText>
          <ThemedText type="small" style={{ color: theme.textSecondary, fontSize: 10 }}>Convert</ThemedText>
        </View>
      </View>

      <View style={styles.chartsRow}>
        <View style={[styles.chartCard, { backgroundColor: theme.backgroundDefault, flex: 1 }]}>
          {renderPieChart()}
        </View>
      </View>

      <View style={[styles.chartCard, { backgroundColor: theme.backgroundDefault }]}>
        {renderBarChart()}
      </View>

      <View style={styles.quickStats}>
        <View style={[styles.quickStatItem, { backgroundColor: theme.hotLeadBg }]}>
          <ThemedText type="body" style={{ color: theme.hotLead, fontWeight: "600" }}>{reportStats.hotLeads}</ThemedText>
          <ThemedText type="small" style={{ color: theme.hotLead, fontSize: 9 }}>Hot</ThemedText>
        </View>
        <View style={[styles.quickStatItem, { backgroundColor: theme.warmLeadBg }]}>
          <ThemedText type="body" style={{ color: theme.warmLead, fontWeight: "600" }}>{reportStats.warmLeads}</ThemedText>
          <ThemedText type="small" style={{ color: theme.warmLead, fontSize: 9 }}>Warm</ThemedText>
        </View>
        <View style={[styles.quickStatItem, { backgroundColor: theme.coldLeadBg }]}>
          <ThemedText type="body" style={{ color: theme.coldLead, fontWeight: "600" }}>{reportStats.coldLeads}</ThemedText>
          <ThemedText type="small" style={{ color: theme.coldLead, fontSize: 9 }}>Cold</ThemedText>
        </View>
        <View style={[styles.quickStatItem, { backgroundColor: theme.primaryLight }]}>
          <ThemedText type="body" style={{ color: theme.primary, fontWeight: "600" }}>{reportStats.todayNew}</ThemedText>
          <ThemedText type="small" style={{ color: theme.primary, fontSize: 9 }}>Today</ThemedText>
        </View>
        <View style={[styles.quickStatItem, { backgroundColor: theme.successLight }]}>
          <ThemedText type="body" style={{ color: theme.success, fontWeight: "600" }}>{reportStats.booked}</ThemedText>
          <ThemedText type="small" style={{ color: theme.success, fontSize: 9 }}>Booked</ThemedText>
        </View>
      </View>

      <ThemedText type="h4" style={{ marginTop: Spacing.xl, marginBottom: Spacing.md }}>
        Lead Management
      </ThemedText>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterScroll}>
        {filters.map((f) => (
          <Pressable
            key={f.key}
            style={[styles.filterChip, { backgroundColor: filter === f.key ? theme.primary : theme.backgroundDefault }]}
            onPress={() => setFilter(f.key)}
          >
            <ThemedText type="small" style={{ color: filter === f.key ? "#FFFFFF" : theme.text, fontSize: 12 }}>
              {f.label}
            </ThemedText>
          </Pressable>
        ))}
      </ScrollView>

      {filteredLeads.map((lead) => {
        const categoryColor = getCategoryColor(lead.category);
        const isExpanded = expandedLead === lead.id;

        return (
          <Pressable
            key={lead.id}
            style={[styles.leadCard, { backgroundColor: theme.backgroundDefault }]}
            onPress={() => handleLeadPress(lead.id)}
          >
            <View style={styles.leadHeader}>
              <View style={styles.leadInfo}>
                <View style={styles.leadNameRow}>
                  <ThemedText type="body" style={{ fontWeight: "600" }}>{lead.customerName}</ThemedText>
                  <View style={[styles.categoryBadge, { backgroundColor: categoryColor.bg }]}>
                    <ThemedText type="small" style={{ color: categoryColor.text, fontSize: 9 }}>{categoryColor.label}</ThemedText>
                  </View>
                </View>
                <ThemedText type="small" style={{ color: theme.textSecondary }}>Pet: {lead.petName}</ThemedText>
              </View>
              <Feather name={isExpanded ? "chevron-up" : "chevron-down"} size={18} color={theme.textSecondary} />
            </View>

            <View style={styles.leadStats}>
              <View style={styles.leadStat}>
                <Feather name="clock" size={11} color={theme.textSecondary} />
                <ThemedText type="small" style={{ color: theme.textSecondary, marginLeft: 3, fontSize: 11 }}>{lead.lastContact}</ThemedText>
              </View>
              <View style={styles.leadStat}>
                <Feather name="message-circle" size={11} color={theme.textSecondary} />
                <ThemedText type="small" style={{ color: theme.textSecondary, marginLeft: 3, fontSize: 11 }}>{lead.totalMessages}</ThemedText>
              </View>
              <View style={styles.leadStat}>
                <Feather name="percent" size={11} color={theme.textSecondary} />
                <ThemedText type="small" style={{ color: theme.textSecondary, marginLeft: 3, fontSize: 11 }}>{lead.responseRate}%</ThemedText>
              </View>
            </View>

            {isExpanded ? (
              <View style={styles.expandedContent}>
                <View style={[styles.divider, { backgroundColor: theme.border }]} />
                
                <ThemedText type="small" style={{ fontWeight: "600", marginBottom: Spacing.sm }}>Conversation History</ThemedText>
                
                {lead.conversations.length > 0 ? (
                  lead.conversations.map((conv) => (
                    <View key={conv.id} style={[styles.convPreview, { backgroundColor: theme.backgroundSecondary }]}>
                      <View style={styles.convPreviewHeader}>
                        <ThemedText type="small" style={{ fontWeight: "500", fontSize: 11 }}>{conv.startTime}</ThemedText>
                        <ThemedText type="small" style={{ color: theme.textSecondary, fontSize: 10 }}>{conv.messageCount} msgs</ThemedText>
                      </View>
                      <ThemedText type="small" style={{ color: theme.textSecondary, fontSize: 11 }} numberOfLines={2}>{conv.lastMessage}</ThemedText>
                    </View>
                  ))
                ) : (
                  <ThemedText type="small" style={{ color: theme.textSecondary }}>No conversations yet</ThemedText>
                )}

                <View style={styles.replySection}>
                  <TextInput
                    style={[styles.replyInput, { backgroundColor: theme.backgroundSecondary, color: theme.text }]}
                    placeholder="Send a message..."
                    placeholderTextColor={theme.textSecondary}
                    value={replyText[lead.id] || ""}
                    onChangeText={(text) => setReplyText({ ...replyText, [lead.id]: text })}
                  />
                  <Pressable
                    style={[styles.sendButton, { backgroundColor: theme.primary }]}
                    onPress={() => handleSendMessage(lead.id)}
                  >
                    <Feather name="send" size={16} color="#FFFFFF" />
                  </Pressable>
                </View>

                {lead.status === "converted" ? (
                  <Pressable style={[styles.actionButton, { backgroundColor: theme.success }]} onPress={() => handleConvertToPatient(lead)}>
                    <Feather name="check-circle" size={14} color="#FFFFFF" />
                    <ThemedText type="small" style={{ color: "#FFFFFF", marginLeft: Spacing.sm, fontSize: 12 }}>View in Patients</ThemedText>
                  </Pressable>
                ) : (
                  <Pressable style={[styles.actionButton, { backgroundColor: theme.primary }]} onPress={() => handleConvertToPatient(lead)}>
                    <Feather name="user-plus" size={14} color="#FFFFFF" />
                    <ThemedText type="small" style={{ color: "#FFFFFF", marginLeft: Spacing.sm, fontSize: 12 }}>Convert to Patient</ThemedText>
                  </Pressable>
                )}
              </View>
            ) : null}
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  statsGrid: {
    flexDirection: "row",
    marginBottom: Spacing.md,
  },
  statCard: {
    flex: 1,
    padding: Spacing.sm,
    borderRadius: BorderRadius.md,
    marginHorizontal: 3,
    alignItems: "center",
  },
  statIcon: {
    width: 28,
    height: 28,
    borderRadius: BorderRadius.sm,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: Spacing.xs,
  },
  chartsRow: {
    flexDirection: "row",
    marginBottom: Spacing.md,
  },
  chartCard: {
    padding: Spacing.md,
    borderRadius: BorderRadius.lg,
    marginBottom: Spacing.md,
  },
  chartContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
  },
  legendContainer: {
    marginLeft: Spacing.md,
  },
  legendItem: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 4,
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: Spacing.sm,
  },
  barChartContainer: {
    alignItems: "center",
  },
  quickStats: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  quickStatItem: {
    flex: 1,
    alignItems: "center",
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.sm,
    marginHorizontal: 2,
  },
  filterScroll: {
    marginBottom: Spacing.md,
  },
  filterChip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
    marginRight: Spacing.sm,
  },
  leadCard: {
    padding: Spacing.md,
    borderRadius: BorderRadius.lg,
    marginBottom: Spacing.sm,
  },
  leadHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  leadInfo: {
    flex: 1,
  },
  leadNameRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 2,
  },
  categoryBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 1,
    borderRadius: BorderRadius.xs,
    marginLeft: Spacing.sm,
  },
  leadStats: {
    flexDirection: "row",
    marginTop: Spacing.sm,
  },
  leadStat: {
    flexDirection: "row",
    alignItems: "center",
    marginRight: Spacing.md,
  },
  expandedContent: {
    marginTop: Spacing.md,
  },
  divider: {
    height: 1,
    marginBottom: Spacing.md,
  },
  convPreview: {
    padding: Spacing.sm,
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.sm,
  },
  convPreviewHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 2,
  },
  replySection: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  replyInput: {
    flex: 1,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.md,
    fontSize: 14,
  },
  sendButton: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.md,
    alignItems: "center",
    justifyContent: "center",
    marginLeft: Spacing.sm,
  },
  actionButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.md,
    marginTop: Spacing.xs,
  },
});
