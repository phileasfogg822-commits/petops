import React from "react";
import { View, StyleSheet, Pressable, Image, Dimensions } from "react-native";
import { Feather } from "@expo/vector-icons";

import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius } from "@/constants/theme";
import type { Broadcast } from "@/types";

interface BroadcastCardProps {
  broadcast: Broadcast;
  onPress?: () => void;
}

export function BroadcastCard({ broadcast, onPress }: BroadcastCardProps) {
  const { theme } = useTheme();
  
  // Get left column width (roughly 400px on desktop)
  const { width } = Dimensions.get("window");
  const isSmallScreen = width < 768;
  const cardWidth = isSmallScreen ? width - 2 * Spacing.lg : 400;
  const imageHeight = 100;
  const imageWidth = cardWidth - 2 * Spacing.md;

  const getTypeColor = () => {
    switch (broadcast.type) {
      case "offer":
        return { bg: theme.successLight, icon: theme.success, iconName: "gift" as const };
      case "announcement":
        return { bg: theme.primaryLight, icon: theme.primary, iconName: "megaphone" as const };
      case "news":
        return { bg: theme.primaryLight, icon: theme.primary, iconName: "newspaper" as const };
      case "emergency":
        return { bg: theme.dangerLight, icon: theme.danger, iconName: "alert-triangle" as const };
      default:
        return { bg: theme.warningLight, icon: theme.warning, iconName: "info" as const };
    }
  };

  const typeColor = getTypeColor();

  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.card,
        {
          backgroundColor: theme.backgroundDefault,
          width: cardWidth,
        },
      ]}
    >
      {/* Image (if available) */}
      {broadcast.imageUrl && (
        <Image
          source={{ uri: broadcast.imageUrl }}
          style={[
            styles.image,
            {
              height: imageHeight,
              width: imageWidth,
            },
          ]}
          resizeMode="cover"
        />
      )}

      {/* Content */}
      <View style={styles.content}>
        <View style={styles.headerRow}>
          <View style={[styles.typeIcon, { backgroundColor: typeColor.bg }]}>
            <Feather name={typeColor.iconName} size={16} color={typeColor.icon} />
          </View>
          <ThemedText
            type="body"
            style={[styles.title, { flex: 1 }]}
            numberOfLines={2}
          >
            {broadcast.title}
          </ThemedText>
        </View>

        {broadcast.description && (
          <ThemedText
            type="small"
            style={[styles.description, { color: theme.textSecondary }]}
            numberOfLines={2}
          >
            {broadcast.description}
          </ThemedText>
        )}

        {broadcast.endDate && (
          <View style={styles.dateRow}>
            <Feather name="clock" size={12} color={theme.textSecondary} />
            <ThemedText
              type="small"
              style={[styles.dateText, { color: theme.textSecondary }]}
            >
              Until {new Date(broadcast.endDate).toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
              })}
            </ThemedText>
          </View>
        )}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.md,
    overflow: "hidden",
    backgroundColor: "#FFFFFF",
  },
  image: {
    width: "100%",
  },
  content: {
    padding: Spacing.md,
    gap: Spacing.sm,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: Spacing.sm,
  },
  typeIcon: {
    width: 28,
    height: 28,
    borderRadius: BorderRadius.sm,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 2,
    flexShrink: 0,
  },
  title: {
    fontWeight: "600",
    fontSize: 13,
    lineHeight: 16,
  },
  description: {
    fontSize: 12,
    lineHeight: 14,
    marginLeft: 36,
  },
  dateRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.xs,
    marginLeft: 36,
    marginTop: Spacing.xs,
  },
  dateText: {
    fontSize: 11,
  },
});
