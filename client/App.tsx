import React, { useState, useEffect, useCallback } from 'react';
import { StyleSheet, useColorScheme } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { KeyboardProvider } from 'react-native-keyboard-controller';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import * as Font from 'expo-font';
import { Feather, Ionicons, MaterialIcons } from '@expo/vector-icons';

import { QueryClientProvider } from '@tanstack/react-query';
import { queryClient } from '@/lib/query-client';

import RootStackNavigator from '@/navigation/RootStackNavigator';
import LoginScreen from '@/screens/LoginScreen';
import BackendStatusScreen from '@/components/BackendStatusScreen';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { AuthProvider, useAuth } from '@/contexts/AuthContext';
import { ThemeProvider, useThemeContext } from '@/contexts/ThemeContext';
import { storage } from '@/lib/storage';

SplashScreen.preventAutoHideAsync();

function AppContent() {
  const { isAuthenticated, isLoading, isBackendAvailable, backendError, login } = useAuth();
  const { isDarkMode } = useThemeContext();
  const [appIsReady, setAppIsReady] = useState(false);

  useEffect(() => {
    async function prepare() {
      try {
        await Font.loadAsync({
          ...Feather.font,
          ...Ionicons.font,
          ...MaterialIcons.font,
        });
        // Clear stored prescriptions once (one-time run per user request).
        try {
          const already = await storage.isPrescriptionsCleared();
          if (!already) {
            await storage.clearPrescriptions();
            await storage.setPrescriptionsClearedFlag();
          }
        } catch (e) {
          console.warn('Failed to clear prescriptions on startup:', e);
        }
      } catch (e) {
        console.warn('Font loading error:', e);
      } finally {
        setAppIsReady(true);
      }
    }

    prepare();
  }, []);

  const onLayoutRootView = useCallback(async () => {
    if (appIsReady && !isLoading) {
      await SplashScreen.hideAsync();
    }
  }, [appIsReady, isLoading]);

  if (!appIsReady || isLoading) {
    return null;
  }

  // Show backend error if user is logged in but backend is unavailable
  if (isAuthenticated && !isBackendAvailable) {
    return (
      <GestureHandlerRootView style={styles.root} onLayout={onLayoutRootView}>
        <BackendStatusScreen errorMessage={backendError || 'Backend database unavailable'} />
        <StatusBar style={isDarkMode ? 'light' : 'dark'} />
      </GestureHandlerRootView>
    );
  }

  if (!isAuthenticated) {
    return (
      <GestureHandlerRootView style={styles.root} onLayout={onLayoutRootView}>
        <LoginScreen onLoginSuccess={login} />
        <StatusBar style={isDarkMode ? 'light' : 'dark'} />
      </GestureHandlerRootView>
    );
  }

  return (
    <GestureHandlerRootView style={styles.root} onLayout={onLayoutRootView}>
      <KeyboardProvider>
        <NavigationContainer>
          <RootStackNavigator />
        </NavigationContainer>
        <StatusBar style={isDarkMode ? 'light' : 'dark'} />
      </KeyboardProvider>
    </GestureHandlerRootView>
  );
}

export default function App() {
  const rawSystemColorScheme = useColorScheme();
  // coerce to the ThemeProvider expected type: 'light' | 'dark' | null
  const systemColorScheme = (rawSystemColorScheme === 'light' || rawSystemColorScheme === 'dark' ? rawSystemColorScheme : null) as 'light' | 'dark' | null;

  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <SafeAreaProvider>
          <ThemeProvider systemColorScheme={systemColorScheme}>
            <AuthProvider>
              <AppContent />
            </AuthProvider>
          </ThemeProvider>
        </SafeAreaProvider>
      </QueryClientProvider>
    </ErrorBoundary>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
});
