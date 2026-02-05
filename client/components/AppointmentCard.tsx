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
import type { Appointment } from "@/types";

interface AppointmentCardProps {
  appointment: Appointment;
  onPress?: () => void;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function AppointmentCard({ appointment, onPress }: AppointmentCardProps) {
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
      <View style={[styles.timeContainer, { borderColor: theme.border }]}>
        <ThemedText type="body" style={styles.time}>
          {appointment.time}
        </ThemedText>
      </View>
      <View style={styles.content}>
        <View style={styles.header}>
          <ThemedText type="body" style={styles.petName}>
            {appointment.petName || "Patient"}
          </ThemedText>
          <View style={[styles.typeBadge, { backgroundColor: typeColor.bg }]}>
            <ThemedText type="small" style={{ color: typeColor.text, fontSize: 11 }}>
              {typeLabel.charAt(0).toUpperCase() + typeLabel.slice(1)}
            </ThemedText>
          </View>
        </View>
        <View style={styles.ownerRow}>
          <Feather name="user-check" size={12} color={theme.textSecondary} />
          <ThemedText type="small" style={{ color: theme.textSecondary, marginLeft: 4 }}>
            Staff: {appointment.assignedStaff || "Unassigned"}
          </ThemedText>
        </View>
        {appointment.notes ? (
          <ThemedText type="small" style={{ color: theme.textSecondary, marginTop: 4 }} numberOfLines={1}>
            {appointment.notes}
          </ThemedText>
        ) : null}
      </View>
      <View style={[styles.statusDot, { backgroundColor: statusColor }]} />
    </AnimatedPressable>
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
  timeContainer: {
    paddingRight: Spacing.lg,
    marginRight: Spacing.lg,
    borderRightWidth: 1,
    alignItems: "center",
  },
  time: {
    fontWeight: "600",
  },
  content: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: Spacing.xs,
  },
  petName: {
    fontWeight: "600",
    marginRight: Spacing.sm,
  },
  typeBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: BorderRadius.xs,
  },
  ownerRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  statusDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
});
