import React from 'react';
import { TextInput, type TextInputProps } from 'react-native';
import { useTheme } from '@/hooks/useTheme';
import { BorderRadius, Spacing } from '@/constants/theme';

export function ThemedTextInput(props: TextInputProps) {
  const { theme } = useTheme();
  const baseStyle = {
    color: theme.text,
    backgroundColor: theme.inputBackground,
    borderColor: theme.inputBorder,
    borderWidth: 1.25,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    minHeight: Spacing.inputHeight,
  } as const;

  return (
    <TextInput
      {...props}
      selectionColor={theme.primary}
      placeholderTextColor={props.placeholderTextColor ?? theme.textSecondary}
      style={[baseStyle, props.style]}
    />
  );
}
