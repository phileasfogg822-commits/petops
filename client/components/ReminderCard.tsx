import React from "react";
import { View, StyleSheet, Pressable } from "react-native";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";

import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius } from "@/constants/theme";
import type { Reminder } from "@/types";

interface ReminderCardProps {
  reminder: Reminder;
  onToggle?: () => void;
  onPress?: () => void;
  onComplete?: () => void;
  onPostpone?: () => void;
  onEdit?: () => void;
  onArchive?: () => void;
  onView?: () => void;
}

export function ReminderCard({ reminder, onToggle, onPress, onComplete, onPostpone, onEdit, onArchive, onView }: ReminderCardProps) {
  const { theme } = useTheme();

  const getTypeIcon = (): keyof typeof Feather.glyphMap => {
    switch (reminder.type) {
      case "vaccination":
        return "activity";
      case "medicine":
        return "package";
      case "followup":
        return "calendar";
      case "inventory":
        return "box";
      case "billing":
        return "credit-card";
      case "task":
        return "check-square";
      default:
        return "clipboard";
    }
  };

  const getTypeColor = () => {
    switch (reminder.type) {
      case "vaccination":
        return { bg: theme.successLight, icon: theme.success };
      case "medicine":
        return { bg: theme.warningLight, icon: theme.warning };
      case "followup":
        return { bg: theme.primaryLight, icon: theme.primary };
      case "inventory":
        return { bg: theme.warningLight, icon: theme.warning };
      case "billing":
        return { bg: theme.dangerLight, icon: theme.danger };
      case "task":
        return { bg: theme.primaryLight, icon: theme.primary };
      default:
        return { bg: theme.primaryLight, icon: theme.primary };
    }
  };

  const handleToggle = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onToggle?.();
  };

  const handlePress = () => {
    if (onPress) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      onPress();
    }
  };

  const typeColor = getTypeColor();

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    if (date.toDateString() === today.toDateString()) {
      return "Today";
    }
    if (date.toDateString() === tomorrow.toDateString()) {
      return "Tomorrow";
    }
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  };

  return (
    <Pressable 
      onPress={handlePress}
      style={[styles.card, { backgroundColor: theme.backgroundDefault }]}
      disabled={!onPress}
    >
      <View style={[styles.iconContainer, { backgroundColor: typeColor.bg }]}>
        <Feather name={getTypeIcon()} size={20} color={typeColor.icon} />
      </View>
      <View style={styles.content}>
        <ThemedText type="body" style={styles.title} numberOfLines={2}>
          {reminder.title}
        </ThemedText>
        <View style={styles.dateRow}>
          <Feather name="clock" size={12} color={theme.textSecondary} />
          <ThemedText type="small" style={{ color: theme.textSecondary, marginLeft: 4 }}>
            Due: {formatDate(reminder.dueDate)}
          </ThemedText>
        </View>
        <View style={styles.actionsRow}>
          <Pressable onPress={onComplete} style={styles.actionIcon}>
            <Feather name="check-circle" size={16} color={theme.success} />
          </Pressable>
          <Pressable onPress={onView} style={styles.actionIcon}>
            <Feather name="eye" size={16} color={theme.primary} />
          </Pressable>
          <Pressable onPress={onPostpone} style={styles.actionIcon}>
            <Feather name="clock" size={16} color={theme.warning} />
          </Pressable>
          <Pressable onPress={onEdit} style={styles.actionIcon}>
            <Feather name="edit-2" size={16} color={theme.primary} />
          </Pressable>
          <Pressable onPress={onArchive} style={styles.actionIcon}>
            <Feather name="archive" size={16} color={theme.textSecondary} />
          </Pressable>
        </View>
      </View>
      <Pressable
        onPress={handleToggle}
        style={[
          styles.checkbox,
          {
            backgroundColor: reminder.completed ? theme.success : "transparent",
            borderColor: reminder.completed ? theme.success : theme.border,
          },
        ]}
      >
        {reminder.completed ? <Feather name="check" size={14} color="#FFFFFF" /> : null}
      </Pressable>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.lg,
    borderRadius: BorderRadius.lg,
    marginBottom: Spacing.md,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.sm,
    alignItems: "center",
    justifyContent: "center",
    marginRight: Spacing.md,
  },
  content: {
    flex: 1,
  },
  title: {
    fontWeight: "500",
    marginBottom: Spacing.xs,
  },
  dateRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  actionsRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: Spacing.sm,
    gap: Spacing.sm,
  },
  actionIcon: {
    padding: 4,
    borderRadius: 6,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
  },
});
