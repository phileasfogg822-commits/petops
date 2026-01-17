import React from "react";
import { View, StyleSheet } from "react-native";
import { Feather } from "@expo/vector-icons";

import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius } from "@/constants/theme";

interface StatCardProps {
  title: string;
  value: string | number;
  icon: keyof typeof Feather.glyphMap;
  color: "primary" | "success" | "warning" | "danger";
}

export function StatCard({ title, value, icon, color }: StatCardProps) {
  const { theme } = useTheme();

  const colorMap = {
    primary: { bg: theme.primaryLight, icon: theme.primary },
    success: { bg: theme.successLight, icon: theme.success },
    warning: { bg: theme.warningLight, icon: theme.warning },
    danger: { bg: theme.dangerLight, icon: theme.danger },
  };

  const colors = colorMap[color];

  return (
    <View style={[styles.card, { backgroundColor: theme.backgroundDefault }]}>
      <View style={styles.content}>
        <ThemedText type="small" style={{ color: theme.textSecondary }}>
          {title}
        </ThemedText>
        <ThemedText type="h3" style={styles.value}>
          {value}
        </ThemedText>
      </View>
      <View style={[styles.iconContainer, { backgroundColor: colors.bg }]}>
        <Feather name={icon} size={24} color={colors.icon} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: Spacing.lg,
    borderRadius: BorderRadius.lg,
    marginBottom: Spacing.md,
  },
  content: {
    flex: 1,
  },
  value: {
    marginTop: Spacing.xs,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: BorderRadius.md,
    alignItems: "center",
    justifyContent: "center",
  },
});
