import React from 'react';
import { View, StyleSheet } from 'react-native';
import { useTab } from '@/contexts/TabContext';
import { TabBar } from '@/components/TabBar';
import { TabContent } from '@/components/TabContent';

interface TabAwareLayoutProps {
  children: React.ReactNode;
}

/**
 * Layout component that shows tab system when tabs are open
 * while keeping the bottom navigation visible
 */
export function TabAwareLayout({ children }: TabAwareLayoutProps) {
  const { tabs, activeTabId } = useTab();

  const hasActiveTab = tabs.length > 0 && activeTabId;

  const showTabBar = tabs.length > 1;

  return (
    <View style={styles.container}>
      {/* Tab bar at the top (only shown when non-home tabs exist) */}
      {showTabBar && <TabBar />}

      {/* Content area - show tab content if active, otherwise show normal navigation content */}
      <View style={styles.contentArea}>
        {hasActiveTab ? (
          <TabContent />
        ) : (
          children
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  contentArea: {
    flex: 1,
  },
});
