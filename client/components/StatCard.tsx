import React, { useEffect, useRef } from "react";
import { View, StyleSheet, Pressable, Animated } from "react-native";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";

import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius } from "@/constants/theme";

interface StatCardProps {
  title: string;
  value: string | number;
  icon: keyof typeof Feather.glyphMap;
  color: "primary" | "success" | "warning" | "danger";
  onPress?: () => void;
  blinkIcon?: boolean;
  compact?: boolean;
}

export function StatCard({ title, value, icon, color, onPress, blinkIcon, compact }: StatCardProps) {
  const { theme } = useTheme();
  const opacity = useRef(new Animated.Value(1)).current;
  const animation = useRef<Animated.CompositeAnimation | null>(null);
  useEffect(() => {
    if (blinkIcon) {
      animation.current = Animated.loop(
        Animated.sequence([
          Animated.timing(opacity, { toValue: 0.3, duration: 600, useNativeDriver: true }),
          Animated.timing(opacity, { toValue: 1, duration: 600, useNativeDriver: true }),
        ]),
      );
      animation.current.start();
    } else {
      animation.current?.stop();
      opacity.setValue(1);
    }
    return () => {
      animation.current?.stop();
    };
  }, [blinkIcon, opacity]);

  const colorMap = {
    primary: { bg: theme.primaryLight, icon: theme.primary },
    success: { bg: theme.successLight, icon: theme.success },
    warning: { bg: theme.warningLight, icon: theme.warning },
    danger: { bg: theme.dangerLight, icon: theme.danger },
  };

  const colors = colorMap[color];

  const handlePress = () => {
    if (onPress) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      onPress();
    }
  };

  return (
    <Pressable 
      onPress={handlePress} 
      style={[
        compact ? styles.cardCompact : styles.card,
        { backgroundColor: theme.backgroundDefault }
      ]}
      disabled={!onPress}
    >
      <ThemedText 
        type={compact ? "caption" : "small"} 
        style={{ color: theme.textSecondary }} 
        numberOfLines={1}
      >
        {title}
      </ThemedText>
      <View style={styles.valueRow}>
        <ThemedText type={compact ? "h4" : "h3"}>
          {value}
        </ThemedText>
        <Animated.View 
          style={[
            compact ? styles.iconContainerCompact : styles.iconContainer,
            { backgroundColor: colors.bg, opacity }
          ]}
        > 
          <Feather name={icon} size={compact ? 18 : 24} color={colors.icon} />
        </Animated.View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: Spacing.lg,
    borderRadius: BorderRadius.lg,
    marginBottom: Spacing.md,
    minHeight: 100,
  },
  cardCompact: {
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.sm,
    minHeight: 70,
  },
  valueRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: Spacing.sm,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: BorderRadius.md,
    alignItems: "center",
    justifyContent: "center",
  },
  iconContainerCompact: {
    width: 36,
    height: 36,
    borderRadius: BorderRadius.sm,
    alignItems: "center",
    justifyContent: "center",
  },
});
