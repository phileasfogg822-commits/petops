import React, { useMemo } from 'react';
import { View, StyleSheet } from 'react-native';

import { useTab } from '@/contexts/TabContext';
import { PetDetailTabWrapper } from '@/components/PetDetailTabWrapper';
import RootStackNavigator from '@/navigation/RootStackNavigator';

export function TabContent() {
  const { tabs, activeTabId } = useTab();

  // Render all tabs but only show the active one
  // This keeps tab state/data alive when switching between tabs
  const renderedTabs = useMemo(() => {
    return tabs.map((tab) => {
      const isActive = tab.id === activeTabId;
      
      return (
        <View 
          key={tab.id} 
          style={[
            styles.tabContainer,
            { display: isActive ? 'flex' : 'none' }
          ]}
        >
          {tab.type === 'home' && (
            <RootStackNavigator />
          )}
          {tab.type === 'pet' && (
            <PetDetailTabWrapper petId={tab.data.id} />
          )}
          {/* Add other tab types here */}
        </View>
      );
    });
  }, [tabs, activeTabId]);

  return <>{renderedTabs}</>;
}

const styles = StyleSheet.create({
  tabContainer: {
    flex: 1,
  },
});
