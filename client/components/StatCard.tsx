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
}

export function StatCard({ title, value, icon, color, onPress, blinkIcon }: StatCardProps) {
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
      style={[styles.card, { backgroundColor: theme.backgroundDefault }]}
      disabled={!onPress}
    >
      <View style={styles.content}>
        <ThemedText type="small" style={{ color: theme.textSecondary }}>
          {title}
        </ThemedText>
        <ThemedText type="h3" style={styles.value}>
          {value}
        </ThemedText>
      </View>
      <Animated.View style={[styles.iconContainer, { backgroundColor: colors.bg, opacity }]}> 
        <Feather name={icon} size={24} color={colors.icon} />
      </Animated.View>
    </Pressable>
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
