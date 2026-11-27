import React, { useEffect, useState } from 'react';
import { View, StyleSheet, Pressable, Switch, Alert } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';

import { KeyboardAwareScrollViewCompat } from '@/components/KeyboardAwareScrollViewCompat';
import { ThemedText } from '@/components/ThemedText';
import {
  BorderRadius,
  Spacing,
  THEME_VARIANT_OPTIONS,
  type ThemeVariant,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import { useThemeContext } from '@/contexts/ThemeContext';
import { useAuth } from '@/contexts/AuthContext';
import { getApiUrl } from '@/lib/query-client';

const PERCENT_OPTIONS = Array.from({ length: 11 }, (_, index) => index * 10);

type SettingsTab = 'general' | 'editTheme';
type ThemeEditTab = 'presets' | 'mode' | 'advanced';

type StudioControlProps = {
  title: string;
  subtitle: string;
  icon: keyof typeof Feather.glyphMap;
  value: number;
  onChange: (value: number) => void;
  theme: ReturnType<typeof useTheme>['theme'];
};

function StudioControl({
  title,
  subtitle,
  icon,
  value,
  onChange,
  theme,
}: StudioControlProps) {
  return (
    <View
      style={[
        styles.settingRow,
        { backgroundColor: theme.backgroundDefault, alignItems: 'flex-start' },
      ]}
    >
      <View style={styles.settingLeft}>
        <View style={[styles.fieldIcon, { backgroundColor: theme.primaryLight }]}>
          <Feather name={icon} size={16} color={theme.primary} />
        </View>
        <View>
          <ThemedText type="body">{title}</ThemedText>
          <ThemedText type="small" style={{ color: theme.textSecondary }}>
            {subtitle} ({Math.round(value)}%)
          </ThemedText>
        </View>
      </View>
      <View style={styles.optionsRow}>
        {PERCENT_OPTIONS.map((option) => {
          const selected = option === Math.round(value);
          return (
            <Pressable
              key={`${title}-${option}`}
              onPress={() => onChange(option)}
              style={[
                styles.chip,
                {
                  backgroundColor: selected ? theme.primary : theme.backgroundSecondary,
                  borderColor: selected ? theme.primary : theme.border,
                },
              ]}
            >
              <ThemedText
                type="caption"
                style={{ color: selected ? theme.buttonText : theme.text }}
              >
                {option}%
              </ThemedText>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

export default function SettingsScreen() {
  const navigation = useNavigation();
  const { theme, isDark, variant } = useTheme();
  const {
    themeMode,
    setThemeMode,
    themeVariant,
    setThemeVariant,
    backgroundOpacity,
    setBackgroundOpacity,
    foregroundOpacity,
    setForegroundOpacity,
    textTone,
    setTextTone,
    textOpacity,
    setTextOpacity,
    fieldTone,
    setFieldTone,
    fieldOpacity,
    setFieldOpacity,
    iconTone,
    setIconTone,
    iconOpacity,
    setIconOpacity,
    buttonTone,
    setButtonTone,
    buttonOpacity,
    setButtonOpacity,
    elementTone,
    setElementTone,
    elementOpacity,
    setElementOpacity,
    resetThemeSettings,
    saveThemePreset,
  } = useThemeContext();
  const { doctor } = useAuth();

  const [calendarConnected, setCalendarConnected] = useState(false);
  const [calendarChecking, setCalendarChecking] = useState(false);
  const [settingsTab, setSettingsTab] = useState<SettingsTab>('general');
  const [themeEditTab, setThemeEditTab] = useState<ThemeEditTab>('presets');

  useEffect(() => {
    const loadCalendarStatus = async () => {
      const clinicId = doctor?.clinicId || doctor?.id;
      if (!clinicId) return;
      setCalendarChecking(true);
      try {
        const response = await fetch(
          `${getApiUrl()}/api/google-calendar/status/${clinicId}`,
        );
        if (response.ok) {
          const data = await response.json();
          setCalendarConnected(Boolean(data?.connected));
        }
      } catch (error) {
        console.warn('Failed to load Google Calendar status:', error);
      } finally {
        setCalendarChecking(false);
      }
    };

    loadCalendarStatus();
  }, [doctor?.clinicId, doctor?.id]);

  const handleThemeToggle = () => {
    setThemeMode(isDark ? 'light' : 'dark');
  };

  const handleConnectGoogleCalendar = async () => {
    const clinicId = doctor?.clinicId || doctor?.id;
    if (!clinicId) {
      Alert.alert(
        'Clinic Missing',
        'Please login again so we can determine your clinic ID.',
      );
      return;
    }

    try {
      const authUrl = `${getApiUrl()}/api/google-calendar/auth/${clinicId}`;
      const { Linking } = await import('react-native');
      const canOpen = await Linking.canOpenURL(authUrl);
      if (!canOpen) {
        Alert.alert('Cannot Open', 'Unable to open Google Calendar authorization URL.');
        return;
      }
      await Linking.openURL(authUrl);
    } catch (error) {
      console.error('Failed to open Google Calendar auth:', error);
      Alert.alert('Error', 'Could not start Google Calendar connection.');
    }
  };

  const renderSettingsTabs = () => (
    <View style={styles.tabRow}>
      <Pressable
        onPress={() => setSettingsTab('general')}
        style={[
          styles.tabChip,
          {
            backgroundColor:
              settingsTab === 'general' ? theme.primary : theme.backgroundSecondary,
            borderColor: settingsTab === 'general' ? theme.primary : theme.border,
          },
        ]}
      >
        <ThemedText
          type="small"
          style={{ color: settingsTab === 'general' ? theme.buttonText : theme.text }}
        >
          General
        </ThemedText>
      </Pressable>
      <Pressable
        onPress={() => setSettingsTab('editTheme')}
        style={[
          styles.tabChip,
          {
            backgroundColor:
              settingsTab === 'editTheme' ? theme.primary : theme.backgroundSecondary,
            borderColor: settingsTab === 'editTheme' ? theme.primary : theme.border,
          },
        ]}
      >
        <ThemedText
          type="small"
          style={{ color: settingsTab === 'editTheme' ? theme.buttonText : theme.text }}
        >
          Edit Theme
        </ThemedText>
      </Pressable>
    </View>
  );

  const renderThemeEditTabs = () => (
    <View style={styles.tabRow}>
      {[
        { key: 'presets', label: 'Theme Options' },
        { key: 'mode', label: 'Mode' },
        { key: 'advanced', label: 'All Settings' },
      ].map((tab) => {
        const selected = themeEditTab === tab.key;
        return (
          <Pressable
            key={tab.key}
            onPress={() => setThemeEditTab(tab.key as ThemeEditTab)}
            style={[
              styles.tabChip,
              {
                backgroundColor: selected ? theme.primary : theme.backgroundSecondary,
                borderColor: selected ? theme.primary : theme.border,
              },
            ]}
          >
            <ThemedText
              type="small"
              style={{ color: selected ? theme.buttonText : theme.text }}
            >
              {tab.label}
            </ThemedText>
          </Pressable>
        );
      })}
    </View>
  );

  const renderThemePresets = () => (
    <View
      style={[
        styles.settingRow,
        { backgroundColor: theme.backgroundDefault, alignItems: 'flex-start' },
      ]}
    >
      <View style={styles.settingLeft}>
        <View style={[styles.fieldIcon, { backgroundColor: theme.primaryLight }]}>
          <Feather name="layers" size={16} color={theme.primary} />
        </View>
        <View>
          <ThemedText type="body">4 Theme Options</ThemedText>
          <ThemedText type="small" style={{ color: theme.textSecondary }}>
            Choose one visual style
          </ThemedText>
        </View>
      </View>

      <View style={styles.themeOptionList}>
        {THEME_VARIANT_OPTIONS.map((option) => {
          const selected = option.key === themeVariant;
          return (
            <Pressable
              key={option.key}
              onPress={() => setThemeVariant(option.key as ThemeVariant)}
              style={[
                styles.themeOptionCard,
                {
                  borderColor: selected ? theme.primary : theme.border,
                  backgroundColor: selected
                    ? theme.primaryLight
                    : theme.backgroundSecondary,
                },
              ]}
            >
              <ThemedText
                type="body"
                style={{ color: selected ? theme.primary : theme.text }}
              >
                {option.label}
              </ThemedText>
              <ThemedText
                type="small"
                style={{ color: theme.textSecondary, marginTop: 2 }}
              >
                {option.description}
              </ThemedText>
            </Pressable>
          );
        })}
      </View>
    </View>
  );

  const renderThemeMode = () => (
    <>
      <View style={[styles.settingRow, { backgroundColor: theme.backgroundDefault }]}>
        <View style={styles.settingLeft}>
          <View style={[styles.fieldIcon, { backgroundColor: theme.primaryLight }]}>
            <Feather name={isDark ? 'moon' : 'sun'} size={16} color={theme.primary} />
          </View>
          <View>
            <ThemedText type="body">Dark Mode</ThemedText>
            <ThemedText type="small" style={{ color: theme.textSecondary }}>
              {themeMode === 'dark' ? 'Always dark' : 'Always light'}
            </ThemedText>
          </View>
        </View>
        <Switch
          value={isDark}
          onValueChange={handleThemeToggle}
          trackColor={{ false: theme.backgroundSecondary, true: theme.primary }}
          thumbColor="#FFFFFF"
        />
      </View>
    </>
  );

  const renderThemeActions = () => (
    <View style={[styles.themeActionsRow, { marginTop: Spacing.sm }]}>
      <Pressable
        onPress={() => {
          resetThemeSettings();
          Alert.alert(
            'Theme Reset',
            'Theme settings were reset to Ocean Play Light defaults.',
          );
        }}
        style={[
          styles.themeActionButton,
          {
            backgroundColor: theme.backgroundSecondary,
            borderColor: theme.border,
          },
        ]}
      >
        <ThemedText type="small" style={{ color: theme.text }}>
          Reset
        </ThemedText>
      </Pressable>

      <Pressable
        onPress={async () => {
          await saveThemePreset();
          Alert.alert('Preset Saved', 'Your current theme preset has been saved.');
        }}
        style={[
          styles.themeActionButton,
          {
            backgroundColor: theme.primary,
            borderColor: theme.primary,
          },
        ]}
      >
        <ThemedText type="small" style={{ color: theme.buttonText }}>
          Save Preset
        </ThemedText>
      </Pressable>
    </View>
  );

  const renderThemeAdvanced = () => (
    <>
      <StudioControl
        title="Background Darkness"
        subtitle="0% light â†’ 100% dark"
        icon="sliders"
        value={backgroundOpacity}
        onChange={setBackgroundOpacity}
        theme={theme}
      />

      <StudioControl
        title="Foreground Tone"
        subtitle="0% black â†’ 50% base â†’ 100% white"
        icon="layers"
        value={foregroundOpacity}
        onChange={setForegroundOpacity}
        theme={theme}
      />

      <StudioControl
        title="Font Color Tone"
        subtitle="Adjust text colors"
        icon="type"
        value={textTone}
        onChange={setTextTone}
        theme={theme}
      />

      <StudioControl
        title="Font Opacity"
        subtitle="Text transparency"
        icon="eye"
        value={textOpacity}
        onChange={setTextOpacity}
        theme={theme}
      />

      <StudioControl
        title="Field Color Tone"
        subtitle="Inputs and field backgrounds"
        icon="edit-3"
        value={fieldTone}
        onChange={setFieldTone}
        theme={theme}
      />

      <StudioControl
        title="Field Opacity"
        subtitle="Inputs and field borders"
        icon="square"
        value={fieldOpacity}
        onChange={setFieldOpacity}
        theme={theme}
      />

      <StudioControl
        title="Icon Color Tone"
        subtitle="Sidebar/tab/icon colors"
        icon="star"
        value={iconTone}
        onChange={setIconTone}
        theme={theme}
      />

      <StudioControl
        title="Icon Opacity"
        subtitle="Icon transparency"
        icon="aperture"
        value={iconOpacity}
        onChange={setIconOpacity}
        theme={theme}
      />

      <StudioControl
        title="Button Color Tone"
        subtitle="Primary buttons and accents"
        icon="toggle-right"
        value={buttonTone}
        onChange={setButtonTone}
        theme={theme}
      />

      <StudioControl
        title="Button Opacity"
        subtitle="Button transparency"
        icon="disc"
        value={buttonOpacity}
        onChange={setButtonOpacity}
        theme={theme}
      />

      <StudioControl
        title="Element Color Tone"
        subtitle="Cards, borders, highlight elements"
        icon="layout"
        value={elementTone}
        onChange={setElementTone}
        theme={theme}
      />

      <StudioControl
        title="Element Opacity"
        subtitle="Cards/borders/component transparency"
        icon="grid"
        value={elementOpacity}
        onChange={setElementOpacity}
        theme={theme}
      />
    </>
  );

  const renderGeneral = () => (
    <>
      <View
        style={[
          styles.settingRow,
          { backgroundColor: theme.backgroundDefault, alignItems: 'flex-start' },
        ]}
      >
        <View style={styles.settingLeft}>
          <View style={[styles.fieldIcon, { backgroundColor: theme.primaryLight }]}>
            <Feather name="user" size={16} color={theme.primary} />
          </View>
          <View>
            <ThemedText type="body">Signed in</ThemedText>
            <ThemedText type="small" style={{ color: theme.textSecondary }}>
              {doctor?.name || doctor?.username || 'Unknown'}
              {doctor?.role ? ` · ${doctor.role}` : ''}
              {doctor?.isDemo ? ' · demo' : ''}
            </ThemedText>
          </View>
        </View>
      </View>

      {doctor?.role === 'admin' ? (
        <Pressable
          style={[
            styles.archiveButton,
            { borderColor: theme.border, backgroundColor: theme.backgroundDefault },
          ]}
          onPress={() => navigation.navigate('UsersRoles' as never)}
        >
          <Feather name="users" size={16} color={theme.textSecondary} />
          <ThemedText type="body" style={{ marginLeft: Spacing.sm }}>
            Users &amp; Roles
          </ThemedText>
        </Pressable>
      ) : (
        <ThemedText type="small" style={{ color: theme.textSecondary }}>
          User accounts are managed by the clinic admin.
        </ThemedText>
      )}

      {doctor?.role === 'admin' ? (
        <Pressable
          style={[
            styles.archiveButton,
            { borderColor: theme.border, backgroundColor: theme.backgroundDefault },
          ]}
          onPress={() => navigation.navigate('ImportExport' as never)}
        >
          <Feather name="download" size={16} color={theme.textSecondary} />
          <ThemedText type="body" style={{ marginLeft: Spacing.sm }}>
            Import &amp; Export
          </ThemedText>
        </Pressable>
      ) : null}

      <View
        style={[
          styles.settingRow,
          { backgroundColor: theme.backgroundDefault, alignItems: 'flex-start' },
        ]}
      >
        <View style={styles.settingLeft}>
          <View style={[styles.fieldIcon, { backgroundColor: theme.primaryLight }]}>
            <Feather name="sliders" size={16} color={theme.primary} />
          </View>
          <View>
            <ThemedText type="body">Selected Theme</ThemedText>
            <ThemedText type="small" style={{ color: theme.textSecondary }}>
              {THEME_VARIANT_OPTIONS.find((option) => option.key === variant)?.label ||
                'Midnight Neon'}
            </ThemedText>
          </View>
        </View>
      </View>

      <View style={[styles.settingRow, { backgroundColor: theme.backgroundDefault }]}>
        <View style={styles.settingLeft}>
          <View style={[styles.fieldIcon, { backgroundColor: theme.primaryLight }]}>
            <Feather name="calendar" size={16} color={theme.primary} />
          </View>
          <View>
            <ThemedText type="body">Google Calendar</ThemedText>
            <ThemedText type="small" style={{ color: theme.textSecondary }}>
              {calendarChecking
                ? 'Checking status...'
                : calendarConnected
                  ? 'Connected'
                  : 'Not connected'}
            </ThemedText>
          </View>
        </View>
        <Pressable
          onPress={handleConnectGoogleCalendar}
          style={{
            paddingHorizontal: Spacing.md,
            paddingVertical: Spacing.sm,
            borderRadius: BorderRadius.md,
            backgroundColor: theme.primary,
          }}
        >
          <ThemedText type="small" style={{ color: theme.buttonText }}>
            {calendarConnected ? 'Reconnect' : 'Connect'}
          </ThemedText>
        </Pressable>
      </View>

      <Pressable
        style={[
          styles.archiveButton,
          { borderColor: theme.border, backgroundColor: theme.backgroundDefault },
        ]}
        onPress={() => navigation.navigate('ArchivedItems' as never)}
      >
        <Feather name="archive" size={16} color={theme.textSecondary} />
        <ThemedText type="body" style={{ marginLeft: Spacing.sm }}>
          Archived Items
        </ThemedText>
      </Pressable>
    </>
  );

  return (
    <KeyboardAwareScrollViewCompat
      style={{ flex: 1 }}
      contentContainerStyle={{ padding: Spacing.lg, gap: Spacing.sm }}
      keyboardShouldPersistTaps="handled"
    >
      <ThemedText type="h4" style={{ marginBottom: Spacing.sm }}>
        Settings
      </ThemedText>
      <ThemedText
        type="small"
        style={{ color: theme.textSecondary, marginBottom: Spacing.sm }}
      >
        Choose one of 4 theme options and edit everything inside nested Edit Theme tabs.
      </ThemedText>

      {renderSettingsTabs()}

      {settingsTab === 'general' ? (
        renderGeneral()
      ) : (
        <>
          {renderThemeEditTabs()}
          {renderThemeActions()}
          {themeEditTab === 'presets' && renderThemePresets()}
          {themeEditTab === 'mode' && renderThemeMode()}
          {themeEditTab === 'advanced' && renderThemeAdvanced()}
        </>
      )}
    </KeyboardAwareScrollViewCompat>
  );
}

const styles = StyleSheet.create({
  tabRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    flexWrap: 'wrap',
  },
  tabChip: {
    borderWidth: 1,
    borderRadius: BorderRadius.full,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  fieldIcon: {
    width: 32,
    height: 32,
    borderRadius: BorderRadius.sm,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.sm,
  },
  optionsRow: {
    marginTop: Spacing.md,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-end',
    gap: Spacing.xs,
    maxWidth: 320,
  },
  chip: {
    borderWidth: 1,
    borderRadius: BorderRadius.full,
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    minWidth: 50,
    alignItems: 'center',
  },
  themeOptionList: {
    marginTop: Spacing.md,
    width: '100%',
    gap: Spacing.xs,
  },
  themeOptionCard: {
    borderWidth: 1,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
  },
  archiveButton: {
    marginTop: Spacing.sm,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.md,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  themeActionsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  themeActionButton: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    minWidth: 120,
    alignItems: 'center',
  },
});
