import React from "react";
import { View, StyleSheet, Pressable } from "react-native";
import { Feather } from "@expo/vector-icons";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import * as Haptics from "expo-haptics";

import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius } from "@/constants/theme";
import { formatTimeTo12Hour } from "@/lib/clinicTimings";
import type { Appointment } from "@/types";

interface AppointmentCardProps {
  appointment: Appointment;
  onPress?: () => void;
  onDelete?: () => void;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function AppointmentCard({ appointment, onPress, onDelete }: AppointmentCardProps) {
  const { theme } = useTheme();
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    scale.value = withSpring(0.98);
  };

  const handlePressOut = () => {
    scale.value = withSpring(1);
  };

  const handlePress = () => {
    if (onPress) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      onPress();
    }
  };

  const typeLabel = appointment.type ? appointment.type : "checkup";

  const getTypeColor = () => {
    switch (typeLabel) {
      case "emergency":
        return { bg: theme.dangerLight, text: theme.danger };
      case "surgery":
        return { bg: theme.warningLight, text: theme.warning };
      case "vaccination":
        return { bg: theme.successLight, text: theme.success };
      default:
        return { bg: theme.primaryLight, text: theme.primary };
    }
  };

  const getStatusColor = () => {
    switch (appointment.status) {
      case "completed":
        return theme.success;
      case "cancelled":
        return theme.danger;
      case "in_progress":
        return theme.warning;
      default:
        return theme.primary;
    }
  };

  const typeColor = getTypeColor();
  const statusColor = getStatusColor();

  const getSpeciesIcon = (): keyof typeof Feather.glyphMap => {
    return appointment.petSpecies === "cat" ? "gitlab" : "github";
  };

  return (
    <AnimatedPressable
      onPress={handlePress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      style={[
        styles.card,
        { backgroundColor: theme.backgroundDefault },
        animatedStyle,
      ]}
    >
      <View style={[styles.iconContainer, { backgroundColor: typeColor.bg }]}>
        <Feather name="calendar" size={18} color={typeColor.text} />
      </View>
      <View style={styles.content}>
        {/* Row 1: Pet name + Type badge */}
        <View style={styles.titleRow}>
          <ThemedText type="body" style={styles.petName} numberOfLines={1}>
            {appointment.petName || "Patient"}
          </ThemedText>
          <View style={[styles.typeBadge, { backgroundColor: typeColor.bg }]}>
            <ThemedText type="small" style={{ color: typeColor.text, fontSize: 11 }}>
              {typeLabel.charAt(0).toUpperCase() + typeLabel.slice(1)}
            </ThemedText>
          </View>
        </View>

        {/* Row 2: Time + Staff info inline */}
        <View style={styles.detailsRow}>
          <Feather name="clock" size={11} color={theme.textSecondary} />
          <ThemedText type="small" style={[styles.detailText, { color: theme.textSecondary }]}>
            {formatTimeTo12Hour(appointment.time)}
          </ThemedText>
          <Feather name="user-check" size={11} color={theme.textSecondary} style={{ marginLeft: Spacing.xs }} />
          <ThemedText type="small" style={[styles.detailText, { color: theme.textSecondary }]} numberOfLines={1}>
            {appointment.assignedStaff || "Unassigned"}
          </ThemedText>
        </View>
      </View>
      {onDelete && (
        <Pressable onPress={onDelete} style={{ padding: 6 }}>
          <Feather name="trash-2" size={16} color={theme.danger} />
        </Pressable>
      )}
    </AnimatedPressable>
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
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 2,
    gap: Spacing.sm,
    flexWrap: "nowrap",
  },
  petName: {
    fontWeight: "600",
    fontSize: 13,
    flex: 1,
    minWidth: 0,
  },
  typeBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: BorderRadius.xs,
  },
  detailsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.xs,
    flexWrap: "nowrap",
    minWidth: 0,
  },
  detailText: {
    fontSize: 11,
    lineHeight: 14,
    flexShrink: 1,
    minWidth: 0,
  },
});
