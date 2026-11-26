import React from 'react';
import RootStackNavigator from '@/navigation/RootStackNavigator';

/**
 * Root of the authenticated app.
 * The sidebar (left column) and per-screen right-column shells
 * (TabBar + content switching) are managed inside MainTabNavigator.
 */
export default function TabSystemRoot() {
  return <RootStackNavigator />;
}
