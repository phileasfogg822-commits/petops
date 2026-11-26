import React, { useMemo, useState } from 'react';
import { Platform, Pressable, View } from 'react-native';
import DateTimePicker, { DateTimePickerEvent } from '@react-native-community/datetimepicker';
import { ThemedTextInput } from '@/components/ThemedTextInput';
import { ThemedText } from '@/components/ThemedText';
import { useTheme } from '@/hooks/useTheme';
import { BorderRadius, Spacing } from '@/constants/theme';

type DateInputProps = {
  value: string;
  onChangeText: (value: string) => void;
  placeholder?: string;
  style?: any;
  placeholderTextColor?: string;
};

const toIsoDate = (date: Date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const parseIsoDate = (value?: string): Date => {
  if (!value) return new Date();
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return new Date();
  return parsed;
};

export function DateInput({ value, onChangeText, placeholder = 'YYYY-MM-DD', style, placeholderTextColor }: DateInputProps) {
  const { theme } = useTheme();
  const [showPicker, setShowPicker] = useState(false);

  const displayValue = useMemo(() => value || '', [value]);

  if (Platform.OS === 'web') {
    return (
      <ThemedTextInput
        value={displayValue}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={placeholderTextColor ?? theme.textSecondary}
        {...({ type: 'date' } as any)}
        style={style}
      />
    );
  }

  const onNativeChange = (event: DateTimePickerEvent, selectedDate?: Date) => {
    if (event.type === 'dismissed') {
      setShowPicker(false);
      return;
    }

    if (selectedDate) {
      onChangeText(toIsoDate(selectedDate));
    }

    setShowPicker(false);
  };

  return (
    <View>
      <Pressable
        onPress={() => setShowPicker(true)}
        style={[
          {
            borderWidth: 1,
            borderColor: theme.border,
            borderRadius: BorderRadius.md,
            paddingHorizontal: Spacing.md,
            paddingVertical: Spacing.sm,
            backgroundColor: theme.backgroundDefault,
            minHeight: 44,
            justifyContent: 'center',
          },
          style,
        ]}
      >
        <ThemedText type="body" style={{ color: displayValue ? theme.text : (placeholderTextColor ?? theme.textSecondary) }}>
          {displayValue || placeholder}
        </ThemedText>
      </Pressable>

      {showPicker && (
        <DateTimePicker
          value={parseIsoDate(displayValue)}
          mode="date"
          display={Platform.OS === 'ios' ? 'spinner' : 'default'}
          onChange={onNativeChange}
        />
      )}
    </View>
  );
}

export default DateInput;
