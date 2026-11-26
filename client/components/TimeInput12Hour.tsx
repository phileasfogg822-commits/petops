import React, { useState, useEffect } from 'react';
import { View, Pressable, Platform } from 'react-native';
import { ThemedText } from './ThemedText';
import { ThemedTextInput } from './ThemedTextInput';
import { useTheme } from '@/hooks/useTheme';
import { BorderRadius, Spacing } from '@/constants/theme';
import { parse24To12, convert12To24 } from '@/lib/timeFormat';

type Props = {
  value: string; // 24-hour format (HH:MM)
  onChange: (value: string) => void; // Returns 24-hour format
  placeholder?: string;
};

export function TimeInput12Hour({ value, onChange, placeholder = 'HH:MM' }: Props) {
  const { theme } = useTheme();
  const parsed = parse24To12(value);
  
  const [hour, setHour] = useState(String(parsed.hour));
  const [minute, setMinute] = useState(String(parsed.minute).padStart(2, '0'));
  const [period, setPeriod] = useState<'AM' | 'PM'>(parsed.period);

  // Update internal state when external value changes
  useEffect(() => {
    const newParsed = parse24To12(value);
    setHour(String(newParsed.hour));
    setMinute(String(newParsed.minute).padStart(2, '0'));
    setPeriod(newParsed.period);
  }, [value]);

  const handleHourChange = (text: string) => {
    // Allow only numbers
    const cleaned = text.replace(/[^0-9]/g, '');
    if (cleaned === '') {
      setHour('');
      return;
    }
    
    let h = parseInt(cleaned, 10);
    if (h < 1) h = 1;
    if (h > 12) h = 12;
    
    setHour(String(h));
    
    // Update parent with 24-hour format
    const m = parseInt(minute || '0', 10);
    onChange(convert12To24(h, m, period));
  };

  const handleMinuteChange = (text: string) => {
    // Allow only numbers
    const cleaned = text.replace(/[^0-9]/g, '');
    if (cleaned === '') {
      setMinute('');
      return;
    }
    
    let m = parseInt(cleaned, 10);
    if (m < 0) m = 0;
    if (m > 59) m = 59;
    
    const formatted = String(m).padStart(2, '0');
    setMinute(formatted);
    
    // Update parent with 24-hour format
    const h = parseInt(hour || '12', 10);
    onChange(convert12To24(h, m, period));
  };

  const handlePeriodToggle = () => {
    const newPeriod = period === 'AM' ? 'PM' : 'AM';
    setPeriod(newPeriod);
    
    // Update parent with 24-hour format
    const h = parseInt(hour || '12', 10);
    const m = parseInt(minute || '0', 10);
    onChange(convert12To24(h, m, newPeriod));
  };

  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, width: '100%' }}>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          borderWidth: 1,
          borderColor: theme.border,
          backgroundColor: theme.backgroundDefault,
          borderRadius: BorderRadius.md,
          paddingHorizontal: Spacing.md,
          minHeight: 48,
        }}
      >
        <ThemedTextInput
          value={hour}
          onChangeText={handleHourChange}
          placeholder={placeholder.split(':')[0] || '12'}
          placeholderTextColor={theme.textSecondary}
          keyboardType="numeric"
          maxLength={2}
          style={{
            width: 50,
            textAlign: 'center',
            paddingVertical: Spacing.sm,
            color: theme.text,
            fontSize: 16,
          }}
        />
        <ThemedText style={{ color: theme.text, fontSize: 16, fontWeight: '600' }}>:</ThemedText>
        <ThemedTextInput
          value={minute}
          onChangeText={handleMinuteChange}
          placeholder={placeholder.split(':')[1] || '00'}
          placeholderTextColor={theme.textSecondary}
          keyboardType="numeric"
          maxLength={2}
          style={{
            width: 50,
            textAlign: 'center',
            paddingVertical: Spacing.sm,
            color: theme.text,
            fontSize: 16,
          }}
        />
      </View>

      <View style={{ flexDirection: 'row', gap: Spacing.xs }}>
        <Pressable
          onPress={() => {
            setPeriod('AM');
            const h = parseInt(hour || '12', 10);
            const m = parseInt(minute || '0', 10);
            onChange(convert12To24(h, m, 'AM'));
          }}
          style={{
            minWidth: 56,
            paddingHorizontal: Spacing.md,
            paddingVertical: Spacing.xs,
            borderRadius: BorderRadius.sm,
            backgroundColor: period === 'AM' ? theme.primary : theme.backgroundSecondary,
            borderWidth: 1,
            borderColor: period === 'AM' ? theme.primary : theme.border,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <ThemedText
            type="small"
            style={{
              color: period === 'AM' ? theme.buttonText : theme.text,
              fontWeight: period === 'AM' ? '600' : '500',
              fontSize: 13,
              lineHeight: 16,
            }}
          >
            AM
          </ThemedText>
        </Pressable>

        <Pressable
          onPress={() => {
            setPeriod('PM');
            const h = parseInt(hour || '12', 10);
            const m = parseInt(minute || '0', 10);
            onChange(convert12To24(h, m, 'PM'));
          }}
          style={{
            minWidth: 56,
            paddingHorizontal: Spacing.md,
            paddingVertical: Spacing.xs,
            borderRadius: BorderRadius.sm,
            backgroundColor: period === 'PM' ? theme.primary : theme.backgroundSecondary,
            borderWidth: 1,
            borderColor: period === 'PM' ? theme.primary : theme.border,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <ThemedText
            type="small"
            style={{
              color: period === 'PM' ? theme.buttonText : theme.text,
              fontWeight: period === 'PM' ? '600' : '500',
              fontSize: 13,
              lineHeight: 16,
            }}
          >
            PM
          </ThemedText>
        </Pressable>
      </View>
    </View>
  );
}
