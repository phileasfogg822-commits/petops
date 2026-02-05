import React from "react";
import { View, ScrollView, StyleSheet } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useRoute } from "@react-navigation/native";
import { Feather } from "@expo/vector-icons";

import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius } from "@/constants/theme";
import type { Conversation } from "@/types";

export default function ConversationDetailScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const { theme } = useTheme();
  const route = useRoute<any>();
  const { conversation } = route.params as { conversation: Conversation };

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

  const categoryColors = getCategoryColor(conversation.category);

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: theme.backgroundRoot }}
      contentContainerStyle={{
        paddingTop: Math.max(headerHeight, insets.top) + Spacing.xl,
        paddingBottom: insets.bottom + Spacing.xl,
        paddingHorizontal: Spacing.lg,
      }}
    >
      <View style={[styles.headerCard, { backgroundColor: theme.backgroundDefault }]}>
        <View style={styles.customerRow}>
          <View style={[styles.avatar, { backgroundColor: theme.primaryLight }]}>
            <ThemedText type="h4" style={{ color: theme.primary }}>
              {conversation.customerName.charAt(0)}
            </ThemedText>
          </View>
          <View style={styles.customerInfo}>
            <ThemedText type="h4">{conversation.customerName}</ThemedText>
            <ThemedText type="small" style={{ color: theme.textSecondary }}>
              Pet: {conversation.petName}
            </ThemedText>
          </View>
          <View style={[styles.categoryBadge, { backgroundColor: categoryColors.bg }]}>
            <ThemedText type="small" style={{ color: categoryColors.text }}>
              {conversation.category.replace(/_/g, " ").toUpperCase()}
            </ThemedText>
          </View>
        </View>
        
        <View style={[styles.statsRow, { borderTopColor: theme.border }]}>
          <View style={styles.stat}>
            <Feather name="clock" size={16} color={theme.textSecondary} />
            <ThemedText type="small" style={{ color: theme.textSecondary, marginLeft: 4 }}>
              {conversation.duration}
            </ThemedText>
          </View>
          <View style={styles.stat}>
            <Feather name="message-circle" size={16} color={theme.textSecondary} />
            <ThemedText type="small" style={{ color: theme.textSecondary, marginLeft: 4 }}>
              {conversation.messageCount} messages
            </ThemedText>
          </View>
          <View style={styles.stat}>
            <Feather name="calendar" size={16} color={theme.textSecondary} />
            <ThemedText type="small" style={{ color: theme.textSecondary, marginLeft: 4 }}>
              {conversation.startTime}
            </ThemedText>
          </View>
        </View>

        {conversation.tags.length > 0 ? (
          <View style={styles.tagsRow}>
            {conversation.tags.map((tag, index) => (
              <View key={index} style={[styles.tag, { backgroundColor: theme.backgroundSecondary }]}>
                <ThemedText type="small">{tag.replace(/_/g, " ")}</ThemedText>
              </View>
            ))}
          </View>
        ) : null}
      </View>

      <ThemedText type="h4" style={{ marginTop: Spacing.xl, marginBottom: Spacing.lg }}>
        Conversation
      </ThemedText>

      <View style={[styles.messagesContainer, { backgroundColor: theme.backgroundDefault }]}>
        {conversation.messages && conversation.messages.length > 0 ? (
          conversation.messages.map((message, index) => (
            <View
              key={index}
              style={[
                styles.messageBubble,
                message.role === "customer" ? styles.customerMessage : styles.aiMessage,
                { 
                  backgroundColor: message.role === "customer" 
                    ? theme.primary 
                    : theme.backgroundSecondary 
                },
              ]}
            >
              <ThemedText
                type="small"
                style={{
                  color: message.role === "customer" ? "#FFFFFF" : theme.text,
                }}
              >
                {message.content}
              </ThemedText>
              <ThemedText
                type="small"
                style={{
                  color: message.role === "customer" ? "rgba(255,255,255,0.7)" : theme.textSecondary,
                  fontSize: 10,
                  marginTop: Spacing.xs,
                }}
              >
                {message.timestamp}
              </ThemedText>
            </View>
          ))
        ) : (
          <View style={styles.noMessages}>
            <Feather name="message-circle" size={48} color={theme.textSecondary} />
            <ThemedText type="body" style={{ color: theme.textSecondary, marginTop: Spacing.md }}>
              Conversation details not available
            </ThemedText>
            <ThemedText type="small" style={{ color: theme.textSecondary, textAlign: "center" }}>
              Last message: "{conversation.lastMessage}"
            </ThemedText>
          </View>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  headerCard: {
    padding: Spacing.lg,
    borderRadius: BorderRadius.lg,
  },
  customerRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
    marginRight: Spacing.lg,
  },
  customerInfo: {
    flex: 1,
  },
  categoryBadge: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.sm,
  },
  statsRow: {
    flexDirection: "row",
    marginTop: Spacing.lg,
    paddingTop: Spacing.lg,
    borderTopWidth: 1,
  },
  stat: {
    flexDirection: "row",
    alignItems: "center",
    marginRight: Spacing.xl,
  },
  tagsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginTop: Spacing.lg,
  },
  tag: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.sm,
    marginRight: Spacing.sm,
    marginBottom: Spacing.xs,
  },
  messagesContainer: {
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
  },
  messageBubble: {
    maxWidth: "80%",
    padding: Spacing.md,
    borderRadius: BorderRadius.lg,
    marginBottom: Spacing.md,
  },
  customerMessage: {
    alignSelf: "flex-end",
    borderBottomRightRadius: 4,
  },
  aiMessage: {
    alignSelf: "flex-start",
    borderBottomLeftRadius: 4,
  },
  noMessages: {
    alignItems: "center",
    padding: Spacing["2xl"],
  },
});
