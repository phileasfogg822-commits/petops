import React from 'react';
import { View, Pressable, ScrollView, StyleSheet } from 'react-native';
import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';

import { ThemedText } from '@/components/ThemedText';
import { useTheme } from '@/hooks/useTheme';
import { useTab } from '@/contexts/TabContext';
import { Spacing, BorderRadius } from '@/constants/theme';

export function TabBar() {
  const { theme } = useTheme();
  const { tabs, activeTabId, setActiveTab, closeTab } = useTab();

  const handleTabPress = (tabId: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setActiveTab(tabId);
  };

  const handleCloseTab = (tabId: string, e: any) => {
    e.stopPropagation();
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    closeTab(tabId);
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.backgroundSecondary, borderBottomColor: theme.border }]}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {tabs.map((tab) => {
          const isActive = tab.id === activeTabId;
          
          return (
            <Pressable
              key={tab.id}
              onPress={() => handleTabPress(tab.id)}
              style={[
                styles.tab,
                {
                  backgroundColor: isActive ? theme.backgroundDefault : theme.backgroundSecondary,
                  borderColor: isActive ? theme.primary : theme.border,
                },
              ]}
            >
              {/* Icon based on tab type */}
              <View style={styles.tabIcon}>
                {tab.type === 'home' && <Feather name="home" size={14} color={isActive ? theme.primary : theme.textSecondary} />}
                {tab.type === 'pet' && <Feather name="heart" size={14} color={isActive ? theme.primary : theme.textSecondary} />}
                {tab.type === 'appointment' && <Feather name="calendar" size={14} color={isActive ? theme.primary : theme.textSecondary} />}
                {tab.type === 'bill' && <Feather name="credit-card" size={14} color={isActive ? theme.primary : theme.textSecondary} />}
              </View>

              {/* Tab title */}
              <ThemedText
                type="small"
                numberOfLines={1}
                style={[
                  styles.tabTitle,
                  {
                    color: isActive ? theme.text : theme.textSecondary,
                    fontWeight: isActive ? '600' : '400',
                  },
                ]}
              >
                {tab.title}
              </ThemedText>

              {/* Close button - only show for non-permanent tabs */}
              {!tab.isPermanent && (
                <Pressable
                  onPress={(e) => handleCloseTab(tab.id, e)}
                  style={styles.closeButton}
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                >
                  <Feather name="x" size={14} color={theme.textSecondary} />
                </Pressable>
              )}
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderBottomWidth: 1,
    paddingVertical: Spacing.xs,
    backgroundColor: 'transparent',
  },
  scrollContent: {
    paddingHorizontal: Spacing.md,
    gap: Spacing.xs,
  },
  tab: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.lg,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    gap: Spacing.xs,
    maxWidth: 200,
    shadowColor: '#020617',
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  tabIcon: {
    flexShrink: 0,
  },
  tabTitle: {
    flex: 1,
  },
  closeButton: {
    flexShrink: 0,
    padding: 2,
  },
});
