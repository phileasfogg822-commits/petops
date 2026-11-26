import React from 'react';
import { Pressable, StyleSheet, ViewStyle, StyleProp } from 'react-native';
import { Feather } from '@expo/vector-icons';

import { ThemedText } from '@/components/ThemedText';
import { useTheme } from '@/hooks/useTheme';
import { BorderRadius, Spacing } from '@/constants/theme';

type Tone = 'primary' | 'danger' | 'success' | 'neutral';

interface ActionPillProps {
  label: string;
  icon?: React.ComponentProps<typeof Feather>['name'];
  onPress?: () => void;
  tone?: Tone;
  style?: StyleProp<ViewStyle>;
}

const getToneColors = (tone: Tone, theme: ReturnType<typeof useTheme>['theme']) => {
  switch (tone) {
    case 'danger':
      return {
        backgroundColor: theme.dangerLight,
        borderColor: `${theme.danger}22`,
        textColor: theme.danger,
      };
    case 'success':
      return {
        backgroundColor: theme.successLight,
        borderColor: `${theme.success}22`,
        textColor: theme.success,
      };
    case 'neutral':
      return {
        backgroundColor: theme.backgroundSecondary,
        borderColor: theme.border,
        textColor: theme.text,
      };
    case 'primary':
    default:
      return {
        backgroundColor: theme.primaryLight,
        borderColor: `${theme.primary}22`,
        textColor: theme.primary,
      };
  }
};

export function ActionPill({
  label,
  icon,
  onPress,
  tone = 'primary',
  style,
}: ActionPillProps) {
  const { theme } = useTheme();
  const colors = getToneColors(tone, theme);

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.pill,
        {
          backgroundColor: colors.backgroundColor,
          borderColor: colors.borderColor,
          opacity: pressed ? 0.85 : 1,
        },
        style,
      ]}
    >
      {icon ? <Feather name={icon} size={12} color={colors.textColor} style={styles.icon} /> : null}
      <ThemedText type="small" style={{ color: colors.textColor, fontWeight: '600' }}>
        {label}
      </ThemedText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
  },
  icon: {
    marginRight: 4,
  },
});