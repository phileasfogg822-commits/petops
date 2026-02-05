import React from 'react';
import { TextInput, type TextInputProps } from 'react-native';
import { useTheme } from '@/hooks/useTheme';

export function ThemedTextInput(props: TextInputProps) {
  const { theme } = useTheme();
  const baseStyle = {
    color: theme.text,
    backgroundColor: theme.backgroundDefault,
    borderColor: theme.border,
  } as const;

  return (
    <TextInput
      {...props}
      placeholderTextColor={props.placeholderTextColor ?? theme.textSecondary}
      style={[baseStyle, props.style]}
    />
  );
}
