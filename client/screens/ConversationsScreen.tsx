import React, { useState, useEffect } from "react";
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
    tags: ["appointment_booked", "vaccination"],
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
    tags: ["emergency", "urgent"],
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
    tags: ["followup", "medication"],
    sentiment: "positive",
    lastMessage: "The medication is working great!",
    messages: [],
  },
];

export default function ConversationsScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const tabBarHeight = useBottomTabBarHeight();
  const { theme } = useTheme();
  const navigation = useNavigation<any>();
  const [conversations, setConversations] = useState<Conversation[]>(mockConversations);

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

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: theme.backgroundRoot }}
      contentContainerStyle={{
        paddingTop: headerHeight + Spacing.xl,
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
        <ThemedText type="h4">Customer Conversations</ThemedText>
        <View style={[styles.countBadge, { backgroundColor: theme.primaryLight }]}>
          <ThemedText type="small" style={{ color: theme.primary }}>
            {conversations.length}
          </ThemedText>
        </View>
      </View>

      {conversations.map((conversation) => {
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
                  <View key={index} style={[styles.tag, { backgroundColor: theme.backgroundSecondary }]}>
                    <ThemedText type="small" style={{ fontSize: 10 }}>
                      {tag.replace(/_/g, " ")}
                    </ThemedText>
                  </View>
                ))}
              </View>
            ) : null}
          </Pressable>
        );
      })}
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
    marginBottom: Spacing.lg,
  },
  countBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: BorderRadius.full,
    marginLeft: Spacing.sm,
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
