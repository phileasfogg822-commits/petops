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
  onDelete?: () => void;
  hideActions?: boolean;
}

export function ReminderCard({ reminder, onToggle, onPress, onComplete, onPostpone, onEdit, onArchive, onView, onDelete, hideActions }: ReminderCardProps) {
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
        <Feather name={getTypeIcon()} size={18} color={typeColor.icon} />
      </View>
      <View style={styles.content}>
        <ThemedText type="body" style={styles.title} numberOfLines={1}>
          {reminder.title}
        </ThemedText>
        <View style={styles.dateRow}>
          <Feather name="clock" size={11} color={theme.textSecondary} />
          <ThemedText type="small" style={{ color: theme.textSecondary, marginLeft: 4, fontSize: 11 }}>
            {formatDate(reminder.dueDate)}
          </ThemedText>
          {!hideActions && (
            <>
              {onComplete && (
                <Pressable onPress={onComplete} style={styles.actionIcon}>
                  <Feather name="check-circle" size={15} color={theme.success} />
                </Pressable>
              )}
              {onPostpone && (
                <Pressable onPress={onPostpone} style={styles.actionIcon}>
                  <Feather name="clock" size={15} color={theme.warning} />
                </Pressable>
              )}
              {onArchive && (
                <Pressable onPress={onArchive} style={styles.actionIcon}>
                  <Feather name="archive" size={15} color={theme.textSecondary} />
                </Pressable>
              )}
              {onDelete && (
                <Pressable onPress={onDelete} style={styles.actionIcon}>
                  <Feather name="trash-2" size={15} color={theme.danger} />
                </Pressable>
              )}
            </>
          )}
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.sm,
  },
  iconContainer: {
    width: 32,
    height: 32,
    borderRadius: BorderRadius.sm,
    alignItems: "center",
    justifyContent: "center",
    marginRight: Spacing.sm,
  },
  content: {
    flex: 1,
  },
  title: {
    fontWeight: "500",
    marginBottom: 2,
    fontSize: 13,
  },
  dateRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.xs,
  },
  actionsRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: Spacing.sm,
    gap: Spacing.sm,
  },
  actionIcon: {
    padding: 2,
    marginLeft: 2,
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
