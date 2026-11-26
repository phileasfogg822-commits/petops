import React from 'react';
import { View, StyleSheet } from 'react-native';

import PetDetailScreen from '@/screens/PetDetailScreen';

interface PetDetailTabWrapperProps {
  petId: string;
}

/**
 * Wrapper that renders PetDetailScreen in a tab with direct props
 * Provides header height as 0 since tabs don't have headers
 */
export function PetDetailTabWrapper({ petId }: PetDetailTabWrapperProps) {
  return (
    <View style={styles.container}>
      <PetDetailScreen petId={petId} headerHeight={0} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
