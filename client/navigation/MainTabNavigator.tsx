import React, { useState } from 'react';
import {
  BottomTabBarProps,
  createBottomTabNavigator,
} from '@react-navigation/bottom-tabs';
import { Feather } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { Platform, Pressable, StyleSheet, View, Image } from 'react-native';

import DashboardStackNavigator from '@/navigation/DashboardStackNavigator';
import PatientsStackNavigator from '@/navigation/PatientsStackNavigator';
import ContactsStackNavigator from './ContactsStackNavigator';
import CalendarStackNavigator from '@/navigation/CalendarStackNavigator';
import ReportsStackNavigator from '@/navigation/ReportsStackNavigator';
import InventoryStackNavigator from '@/navigation/InventoryStackNavigator';
import ProfileStackNavigator from '@/navigation/ProfileStackNavigator';
import StaffStackNavigator from '@/navigation/StaffStackNavigator';
import { ThemedText } from '@/components/ThemedText';
import { TabBar } from '@/components/TabBar';
import { PetDetailTabWrapper } from '@/components/PetDetailTabWrapper';
import { BorderRadius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import { useTab } from '@/contexts/TabContext';
import { useAuth } from '@/contexts/AuthContext';

export type MainTabParamList = {
  DashboardTab: undefined;
  PatientsTab: undefined;
  ContactsTab: undefined;
  CalendarTab: undefined;
  ReportsTab: undefined;
  InventoryTab: undefined;
  StaffTab: undefined;
  ProfileTab: undefined;
};

const Tab = createBottomTabNavigator<MainTabParamList>();

const SIDEBAR_COLLAPSED_WIDTH = 78;
const SIDEBAR_LABELS = [
  'Overview',
  'Patients',
  'Contacts',
  'Calendar',
  'Analytics',
  'Inventory',
  'Staff',
  'Settings',
];

function getExpandedSidebarWidth() {
  const longestWordLength = SIDEBAR_LABELS.reduce((currentMax, label) => {
    const labelLongestWord = label
      .split(/\s+/)
      .reduce((wordMax, word) => Math.max(wordMax, word.length), 0);

    return Math.max(currentMax, labelLongestWord);
  }, 0);

  const iconAndPaddingWidth = 72;
  const estimatedCharWidth = 8;
  const computed = iconAndPaddingWidth + longestWordLength * estimatedCharWidth;

  return Math.ceil(Math.max(128, computed) * 1.1);
}

const SIDEBAR_EXPANDED_WIDTH = getExpandedSidebarWidth();

// ── Right-column shell: TabBar + pet-detail overlay (Patients tab only) ──
function PatientsTabScreen(props: any) {
  const { tabs, activeTabId } = useTab();
  const activeTab = tabs.find((t) => t.id === activeTabId);
  const isPetTabActive = activeTab?.type === 'pet';
  const showTabBar = tabs.length > 1;
  const petTabs = tabs.filter((t) => t.type === 'pet');

  return (
    <View style={{ flex: 1 }}>
      {showTabBar && <TabBar />}
      <View style={{ flex: 1 }}>
        {/* Patient list – hidden while a pet detail tab is active */}
        <View
          style={[StyleSheet.absoluteFill, { display: isPetTabActive ? 'none' : 'flex' }]}
        >
          <PatientsStackNavigator {...props} />
        </View>
        {/* One PetDetailTabWrapper per open pet tab; toggled with display */}
        {petTabs.map((tab) => (
          <View
            key={tab.id}
            style={[
              StyleSheet.absoluteFill,
              { display: activeTabId === tab.id ? 'flex' : 'none' },
            ]}
          >
            <PetDetailTabWrapper petId={tab.data.id} />
          </View>
        ))}
      </View>
    </View>
  );
}

function getIconName(routeName: keyof MainTabParamList): keyof typeof Feather.glyphMap {
  switch (routeName) {
    case 'DashboardTab':
      return 'home';
    case 'PatientsTab':
      return 'users';
    case 'ContactsTab':
      return 'user';
    case 'CalendarTab':
      return 'calendar';
    case 'ReportsTab':
      return 'pie-chart';
    case 'InventoryTab':
      return 'archive';
    case 'StaffTab':
      return 'user-check';
    case 'ProfileTab':
      return 'sliders';
    default:
      return 'circle';
  }
}

function SideTabBar({
  state,
  descriptors,
  navigation,
  isCollapsed,
  onToggleCollapse,
}: BottomTabBarProps & {
  isCollapsed: boolean;
  onToggleCollapse: () => void;
}) {
  const { theme, isDark } = useTheme();
  const { doctor } = useAuth();
  const width = isCollapsed ? SIDEBAR_COLLAPSED_WIDTH : SIDEBAR_EXPANDED_WIDTH;

  const sidebarInner = (
    <View
      style={[
        styles.sidebar,
        {
          width,
          borderRightColor: theme.glassBorder,
          backgroundColor: Platform.OS === 'ios' ? 'transparent' : theme.glassBackground,
        },
      ]}
    >
      <Pressable
        onPress={onToggleCollapse}
        style={[
          styles.collapseButton,
          {
            borderColor: theme.inputBorder,
            backgroundColor: theme.inputBackground,
          },
        ]}
      >
        <Feather
          name={isCollapsed ? 'chevrons-right' : 'chevrons-left'}
          size={16}
          color={theme.primary}
        />
      </Pressable>

      <View style={styles.menuList}>
        {state.routes.map((route, index) => {
          const descriptor = descriptors[route.key];
          const isFocused = state.index === index;
          const label =
            typeof descriptor.options.title === 'string'
              ? descriptor.options.title
              : route.name;

          return (
            <Pressable
              key={route.key}
              onPress={() => {
                const event = navigation.emit({
                  type: 'tabPress',
                  target: route.key,
                  canPreventDefault: true,
                });

                if (route.name === 'ProfileTab' && !event.defaultPrevented) {
                  navigation.navigate('ProfileTab', { screen: 'Settings' } as never);
                  return;
                }

                if (!isFocused && !event.defaultPrevented) {
                  navigation.navigate(route.name, route.params);
                }
              }}
              style={[
                styles.menuItem,
                {
                  backgroundColor: isFocused ? theme.primary : 'transparent',
                  borderColor: isFocused ? theme.primary : 'transparent',
                },
              ]}
            >
              <Feather
                name={getIconName(route.name as keyof MainTabParamList)}
                size={18}
                color={isFocused ? theme.buttonText : theme.textSecondary}
              />

              {!isCollapsed && (
                <ThemedText
                  type="body"
                  style={{
                    marginLeft: Spacing.sm,
                    color: isFocused ? theme.buttonText : theme.text,
                    fontWeight: isFocused ? '600' : '500',
                  }}
                  numberOfLines={1}
                >
                  {label}
                </ThemedText>
              )}
            </Pressable>
          );
        })}
      </View>

      {/* Clinic identity at the bottom of sidebar */}
      <Pressable
        onPress={() =>
          navigation.navigate('ProfileTab', { screen: 'ProfileDetails' } as never)
        }
        style={[styles.clinicFooter, { borderTopColor: theme.glassBorder }]}
      >
        {doctor?.avatarUrl ? (
          <Image source={{ uri: doctor.avatarUrl }} style={styles.clinicAvatar} />
        ) : (
          <View
            style={[styles.clinicAvatarFallback, { backgroundColor: theme.primaryLight }]}
          >
            <ThemedText
              type="small"
              style={{ color: theme.primary, fontWeight: '700', fontSize: 11 }}
            >
              {(doctor?.name || 'C').charAt(0).toUpperCase()}
            </ThemedText>
          </View>
        )}
        {!isCollapsed && (
          <ThemedText
            type="small"
            numberOfLines={2}
            style={{
              marginLeft: Spacing.sm,
              color: theme.textSecondary,
              fontWeight: '500',
              flex: 1,
              flexShrink: 1,
            }}
          >
            {doctor?.name || 'My Clinic'}
          </ThemedText>
        )}
      </Pressable>
    </View>
  );

  if (Platform.OS === 'ios') {
    return (
      <BlurView intensity={95} tint={isDark ? 'dark' : 'light'} style={{ width }}>
        {sidebarInner}
      </BlurView>
    );
  }

  return sidebarInner;
}

export default function MainTabNavigator() {
  const { theme } = useTheme();
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  return (
    <Tab.Navigator
      initialRouteName="DashboardTab"
      screenOptions={{
        tabBarPosition: 'left',
        tabBarStyle: {
          flexGrow: 0,
          flexShrink: 0,
          width: isSidebarCollapsed ? SIDEBAR_COLLAPSED_WIDTH : SIDEBAR_EXPANDED_WIDTH,
          borderTopWidth: 0,
          borderRightWidth: 0,
          backgroundColor: 'transparent',
        },
        tabBarShowLabel: false,
        headerShown: false,
        sceneStyle: {
          backgroundColor: theme.backgroundRoot,
        },
      }}
      tabBar={(props) => (
        <SideTabBar
          {...props}
          isCollapsed={isSidebarCollapsed}
          onToggleCollapse={() => setIsSidebarCollapsed((current) => !current)}
        />
      )}
    >
      <Tab.Screen
        name="DashboardTab"
        component={DashboardStackNavigator}
        options={{ title: 'Overview' }}
      />
      <Tab.Screen
        name="PatientsTab"
        component={PatientsTabScreen}
        options={{ title: 'Patients' }}
      />
      <Tab.Screen
        name="ContactsTab"
        component={ContactsStackNavigator}
        options={{ title: 'Contacts' }}
      />
      <Tab.Screen
        name="CalendarTab"
        component={CalendarStackNavigator}
        options={{ title: 'Calendar' }}
      />
      <Tab.Screen
        name="ReportsTab"
        component={ReportsStackNavigator}
        options={{ title: 'Analytics' }}
      />
      <Tab.Screen
        name="InventoryTab"
        component={InventoryStackNavigator}
        options={{ title: 'Inventory' }}
      />
      <Tab.Screen
        name="StaffTab"
        component={StaffStackNavigator}
        options={{ title: 'Staff' }}
      />
      <Tab.Screen
        name="ProfileTab"
        component={ProfileStackNavigator}
        options={{ title: 'Settings' }}
      />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  sidebar: {
    height: '100%',
    borderRightWidth: 1,
    paddingHorizontal: Spacing.sm,
    paddingTop: Spacing.lg,
  },
  collapseButton: {
    width: 34,
    height: 34,
    borderRadius: BorderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    borderWidth: 1,
    marginBottom: Spacing.lg,
  },
  menuList: {
    flex: 1,
    gap: Spacing.xs,
  },
  menuItem: {
    minHeight: 46,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-start',
    paddingHorizontal: Spacing.lg,
  },
  clinicFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.md,
    paddingHorizontal: Spacing.xs,
    borderTopWidth: 1,
    marginTop: Spacing.sm,
  },
  clinicAvatar: {
    width: 32,
    height: 32,
    borderRadius: BorderRadius.full,
  },
  clinicAvatarFallback: {
    width: 32,
    height: 32,
    borderRadius: BorderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
