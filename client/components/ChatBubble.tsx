import React from "react";
import { View, StyleSheet } from "react-native";

import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius } from "@/constants/theme";
import type { ChatMessage } from "@/types";

interface ChatBubbleProps {
  message: ChatMessage;
}

export function ChatBubble({ message }: ChatBubbleProps) {
  const { theme } = useTheme();
  const isUser = message.role === "user";

  return (
    <View
      style={[
        styles.container,
        isUser ? styles.userContainer : styles.assistantContainer,
      ]}
    >
      <View
        style={[
          styles.bubble,
          isUser
            ? [styles.userBubble, { backgroundColor: theme.primary }]
            : [styles.assistantBubble, { backgroundColor: theme.backgroundDefault }],
        ]}
      >
        <ThemedText
          type="body"
          style={[
            styles.text,
            { color: isUser ? "#FFFFFF" : theme.text },
          ]}
        >
          {message.content}
        </ThemedText>
      </View>
      <ThemedText
        type="small"
        style={[
          styles.timestamp,
          { color: theme.textSecondary },
          isUser ? styles.userTimestamp : styles.assistantTimestamp,
        ]}
      >
        {message.timestamp}
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: Spacing.md,
    maxWidth: "85%",
  },
  userContainer: {
    alignSelf: "flex-end",
  },
  assistantContainer: {
    alignSelf: "flex-start",
  },
  bubble: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
  },
  userBubble: {
    borderRadius: BorderRadius.lg,
    borderBottomRightRadius: Spacing.xs,
  },
  assistantBubble: {
    borderRadius: BorderRadius.lg,
    borderBottomLeftRadius: Spacing.xs,
  },
  text: {
    lineHeight: 22,
  },
  timestamp: {
    fontSize: 11,
    marginTop: Spacing.xs,
  },
  userTimestamp: {
    textAlign: "right",
  },
  assistantTimestamp: {
    textAlign: "left",
  },
});
