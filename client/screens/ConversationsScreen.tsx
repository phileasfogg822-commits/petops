import React, { useState } from "react";
import { View, ScrollView, StyleSheet, Pressable } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import { useNavigation } from "@react-navigation/native";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";

import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius } from "@/constants/theme";
import type { Conversation } from "@/types";

type ChatType = "all" | "patient" | "inquiry" | "hot_lead" | "warm_lead" | "cold_lead";

const mockConversations: Conversation[] = [
  {
    id: "conv_001",
    customerName: "John Smith",
    petName: "Max",
    status: "completed",
    category: "hot_lead",
    startTime: "2026-01-17 09:30 AM",
    duration: "5 min",
    messageCount: 6,
    tags: ["appointment_booked", "vaccination", "patient"],
    sentiment: "positive",
    lastMessage: "Thank you! See you on Thursday.",
    messages: [],
  },
  {
    id: "conv_002",
    customerName: "Sarah Johnson",
    petName: "Bella",
    status: "in_progress",
    category: "warm_lead",
    startTime: "2026-01-17 10:15 AM",
    duration: "8 min",
    messageCount: 10,
    tags: ["inquiry", "health_concern"],
    sentiment: "neutral",
    lastMessage: "I'll monitor and bring her in if it continues.",
    messages: [],
  },
  {
    id: "conv_003",
    customerName: "Mike Brown",
    petName: "Charlie",
    status: "completed",
    category: "hot_lead",
    startTime: "2026-01-16 11:00 AM",
    duration: "3 min",
    messageCount: 4,
    tags: ["emergency", "urgent", "patient"],
    sentiment: "urgent",
    lastMessage: "We'll be there in 15 minutes!",
    messages: [],
  },
  {
    id: "conv_004",
    customerName: "Emily Davis",
    petName: "Luna",
    status: "completed",
    category: "cold_lead",
    startTime: "2026-01-15 02:30 PM",
    duration: "2 min",
    messageCount: 3,
    tags: ["pricing", "inquiry"],
    sentiment: "neutral",
    lastMessage: "Thanks for the information.",
    messages: [],
  },
  {
    id: "conv_005",
    customerName: "David Wilson",
    petName: "Rocky",
    status: "completed",
    category: "warm_lead",
    startTime: "2026-01-14 04:45 PM",
    duration: "6 min",
    messageCount: 8,
    tags: ["followup", "medication", "patient"],
    sentiment: "positive",
    lastMessage: "The medication is working great!",
    messages: [],
  },
  {
    id: "conv_006",
    customerName: "Lisa Chen",
    petName: "Whiskers",
    status: "in_progress",
    category: "hot_lead",
    startTime: "2026-01-17 11:30 AM",
    duration: "4 min",
    messageCount: 5,
    tags: ["new_patient", "registration"],
    sentiment: "positive",
    lastMessage: "Yes, I'd like to register as a new patient.",
    messages: [],
  },
  {
    id: "conv_007",
    customerName: "Robert Taylor",
    petName: "Buddy",
    status: "completed",
    category: "cold_lead",
    startTime: "2026-01-13 09:00 AM",
    duration: "1 min",
    messageCount: 2,
    tags: ["inquiry", "pricing"],
    sentiment: "neutral",
    lastMessage: "I'll think about it.",
    messages: [],
  },
  {
    id: "conv_008",
    customerName: "Jennifer Martinez",
    petName: "Coco",
    status: "completed",
    category: "warm_lead",
    startTime: "2026-01-12 03:15 PM",
    duration: "7 min",
    messageCount: 9,
    tags: ["patient", "dental", "scheduling"],
    sentiment: "positive",
    lastMessage: "Perfect, dental cleaning booked for next week.",
    messages: [],
  },
];

const filterTabs: { key: ChatType; label: string }[] = [
  { key: "all", label: "All" },
  { key: "hot_lead", label: "Hot" },
  { key: "warm_lead", label: "Warm" },
  { key: "cold_lead", label: "Cold" },
  { key: "patient", label: "Patients" },
  { key: "inquiry", label: "Inquiries" },
];

export default function ConversationsScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const tabBarHeight = useBottomTabBarHeight();
  const { theme } = useTheme();
  const navigation = useNavigation<any>();
  const [conversations] = useState<Conversation[]>(mockConversations);
  const [activeFilter, setActiveFilter] = useState<ChatType>("all");

  const filteredConversations = conversations.filter((conv) => {
    if (activeFilter === "all") return true;
    if (activeFilter === "patient") return conv.tags.includes("patient");
    if (activeFilter === "inquiry") return conv.tags.includes("inquiry");
    return conv.category === activeFilter;
  });

  const getCategoryColor = (category: string) => {
    switch (category) {
      case "hot_lead":
        return { bg: theme.hotLeadBg, text: theme.hotLead };
      case "warm_lead":
        return { bg: theme.warmLeadBg, text: theme.warmLead };
      default:
        return { bg: theme.coldLeadBg, text: theme.coldLead };
    }
  };

  const getCategoryLabel = (category: string) => {
    switch (category) {
      case "hot_lead":
        return "Hot";
      case "warm_lead":
        return "Warm";
      default:
        return "Cold";
    }
  };

  const handleOpenAIChat = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    navigation.navigate("AIChat");
  };

  const handleOpenConversation = (conversation: Conversation) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    navigation.navigate("ConversationDetail", { conversation });
  };

  const handleFilterChange = (filter: ChatType) => {
    Haptics.selectionAsync();
    setActiveFilter(filter);
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: theme.backgroundRoot }}
      contentContainerStyle={{
        paddingTop: Math.max(headerHeight, insets.top) + Spacing.xl,
        paddingBottom: tabBarHeight + Spacing.xl,
        paddingHorizontal: Spacing.lg,
      }}
      scrollIndicatorInsets={{ bottom: insets.bottom }}
    >
      <Pressable
        style={[styles.aiChatCard, { backgroundColor: theme.primary }]}
        onPress={handleOpenAIChat}
      >
        <View style={styles.aiChatIcon}>
          <Feather name="cpu" size={32} color="#FFFFFF" />
        </View>
        <View style={styles.aiChatContent}>
          <ThemedText type="h4" style={{ color: "#FFFFFF" }}>
            AI Assistant
          </ThemedText>
          <ThemedText type="small" style={{ color: "rgba(255,255,255,0.8)" }}>
            Get instant help with diagnoses, treatments, and more
          </ThemedText>
        </View>
        <Feather name="chevron-right" size={24} color="#FFFFFF" />
      </Pressable>

      <View style={styles.sectionHeader}>
        <ThemedText type="h4">Conversations</ThemedText>
        <View style={[styles.countBadge, { backgroundColor: theme.primaryLight }]}>
          <ThemedText type="small" style={{ color: theme.primary }}>
            {filteredConversations.length}
          </ThemedText>
        </View>
      </View>

      <View style={[styles.automatedBadge, { backgroundColor: theme.successLight }]}>
        <Feather name="zap" size={14} color={theme.success} />
        <ThemedText type="small" style={{ color: theme.success, marginLeft: Spacing.xs }}>
          Managed by n8n Auto-Reply
        </ThemedText>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.filterContainer}
        contentContainerStyle={styles.filterContent}
      >
        {filterTabs.map((tab) => (
          <Pressable
            key={tab.key}
            style={[
              styles.filterTab,
              {
                backgroundColor:
                  activeFilter === tab.key ? theme.primary : theme.backgroundDefault,
              },
            ]}
            onPress={() => handleFilterChange(tab.key)}
          >
            <ThemedText
              type="small"
              style={{
                color: activeFilter === tab.key ? "#FFFFFF" : theme.text,
                fontWeight: activeFilter === tab.key ? "600" : "400",
              }}
            >
              {tab.label}
            </ThemedText>
          </Pressable>
        ))}
      </ScrollView>

      {filteredConversations.length === 0 ? (
        <View style={[styles.emptyState, { backgroundColor: theme.backgroundDefault }]}>
          <Feather name="inbox" size={48} color={theme.textSecondary} />
          <ThemedText type="body" style={{ color: theme.textSecondary, marginTop: Spacing.md }}>
            No conversations found
          </ThemedText>
        </View>
      ) : (
        filteredConversations.map((conversation) => {
          const categoryColors = getCategoryColor(conversation.category);
          return (
            <Pressable
              key={conversation.id}
              style={[styles.conversationCard, { backgroundColor: theme.backgroundDefault }]}
              onPress={() => handleOpenConversation(conversation)}
            >
              <View style={styles.conversationHeader}>
                <View style={styles.customerInfo}>
                  <View style={[styles.avatar, { backgroundColor: theme.primaryLight }]}>
                    <ThemedText type="body" style={{ color: theme.primary, fontWeight: "600" }}>
                      {conversation.customerName.charAt(0)}
                    </ThemedText>
                  </View>
                  <View style={styles.customerDetails}>
                    <ThemedText type="body" style={{ fontWeight: "600" }}>
                      {conversation.customerName}
                    </ThemedText>
                    <ThemedText type="small" style={{ color: theme.textSecondary }}>
                      Pet: {conversation.petName}
                    </ThemedText>
                  </View>
                </View>
                <View style={styles.headerRight}>
                  <View style={[styles.categoryBadge, { backgroundColor: categoryColors.bg }]}>
                    <ThemedText type="small" style={{ color: categoryColors.text, fontSize: 10 }}>
                      {getCategoryLabel(conversation.category)}
                    </ThemedText>
                  </View>
                  {conversation.status === "in_progress" ? (
                    <View style={[styles.statusDot, { backgroundColor: theme.success }]} />
                  ) : null}
                </View>
              </View>

              <ThemedText
                type="small"
                style={{ color: theme.textSecondary, marginTop: Spacing.sm }}
                numberOfLines={2}
              >
                {conversation.lastMessage}
              </ThemedText>

              <View style={styles.conversationFooter}>
                <View style={styles.metaInfo}>
                  <Feather name="clock" size={12} color={theme.textSecondary} />
                  <ThemedText type="small" style={{ color: theme.textSecondary, marginLeft: 4 }}>
                    {conversation.startTime}
                  </ThemedText>
                </View>
                <View style={styles.metaInfo}>
                  <Feather name="message-circle" size={12} color={theme.textSecondary} />
                  <ThemedText type="small" style={{ color: theme.textSecondary, marginLeft: 4 }}>
                    {conversation.messageCount} messages
                  </ThemedText>
                </View>
              </View>

              {conversation.tags.length > 0 ? (
                <View style={styles.tagsRow}>
                  {conversation.tags.slice(0, 3).map((tag, index) => (
                    <View
                      key={index}
                      style={[styles.tag, { backgroundColor: theme.backgroundSecondary }]}
                    >
                      <ThemedText type="small" style={{ fontSize: 10 }}>
                        {tag.replace(/_/g, " ")}
                      </ThemedText>
                    </View>
                  ))}
                </View>
              ) : null}
            </Pressable>
          );
        })
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  aiChatCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.xl,
    borderRadius: BorderRadius.lg,
    marginBottom: Spacing["2xl"],
  },
  aiChatIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "rgba(255,255,255,0.2)",
    alignItems: "center",
    justifyContent: "center",
    marginRight: Spacing.lg,
  },
  aiChatContent: {
    flex: 1,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: Spacing.sm,
  },
  countBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: BorderRadius.full,
    marginLeft: Spacing.sm,
  },
  automatedBadge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.sm,
    alignSelf: "flex-start",
    marginBottom: Spacing.lg,
  },
  filterContainer: {
    marginBottom: Spacing.lg,
  },
  filterContent: {
    gap: Spacing.sm,
  },
  filterTab: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
    marginRight: Spacing.sm,
  },
  emptyState: {
    alignItems: "center",
    justifyContent: "center",
    padding: Spacing["3xl"],
    borderRadius: BorderRadius.lg,
  },
  conversationCard: {
    padding: Spacing.lg,
    borderRadius: BorderRadius.lg,
    marginBottom: Spacing.md,
  },
  conversationHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  customerInfo: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    marginRight: Spacing.md,
  },
  customerDetails: {
    flex: 1,
  },
  headerRight: {
    flexDirection: "row",
    alignItems: "center",
  },
  categoryBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: BorderRadius.xs,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginLeft: Spacing.sm,
  },
  conversationFooter: {
    flexDirection: "row",
    marginTop: Spacing.md,
  },
  metaInfo: {
    flexDirection: "row",
    alignItems: "center",
    marginRight: Spacing.lg,
  },
  tagsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginTop: Spacing.sm,
  },
  tag: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: BorderRadius.xs,
    marginRight: Spacing.xs,
    marginBottom: Spacing.xs,
  },
});
