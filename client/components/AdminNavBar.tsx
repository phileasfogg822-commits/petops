import React from 'react';
import { View, StyleSheet, Pressable } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { ThemedText } from '@/components/ThemedText';
import { useTheme } from '@/hooks/useTheme';
import { BorderRadius, Spacing } from '@/constants/theme';
import { AdminStackParamList } from '@/navigation/AdminStackNavigator';

type AdminNavigationProp = NativeStackNavigationProp<AdminStackParamList>;

interface NavItem {
  label: string;
  route: keyof AdminStackParamList;
}

const navItems: NavItem[] = [
  { label: 'Dashboard', route: 'AdminDashboard' },
  { label: 'Clinics', route: 'AdminClinics' },
  { label: 'Patients', route: 'AdminPatients' },
  { label: 'Activity Logs', route: 'AdminActivity' },
];

export default function AdminNavBar() {
  const navigation = useNavigation<AdminNavigationProp>();
  const route = useRoute();
  const currentRoute = route.name;
  const { theme } = useTheme();

  return (
    <View style={[styles.navBar, { backgroundColor: theme.backgroundRoot, borderBottomColor: theme.border }] }>
      {navItems.map((item) => (
        <Pressable
          key={item.route}
          style={({ pressed }) => {
            const isActive = (currentRoute as string) === item.route;
            return [
              styles.navButton,
              {
                backgroundColor: isActive ? theme.primary : theme.backgroundSecondary,
                borderColor: isActive ? theme.primary : theme.border,
                opacity: pressed ? 0.9 : 1,
              },
            ];
          }}
          onPress={() => navigation.navigate(item.route)}
        >
          <ThemedText
            type="small"
            style={{
              color: (currentRoute as string) === item.route ? theme.buttonText : theme.textSecondary,
              fontWeight: '600',
            }}
          >
            {item.label}
          </ThemedText>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  navBar: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    gap: Spacing.sm,
    borderBottomWidth: 1,
    flexWrap: 'wrap',
  },
  navButton: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
  },
});
