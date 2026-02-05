import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Animated, StyleSheet, useColorScheme, View } from 'react-native';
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

function AppSplash() {
  const scale = useRef(new Animated.Value(0.92)).current;
  const opacity = useRef(new Animated.Value(0.7)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(scale, { toValue: 1, duration: 700, useNativeDriver: true }),
        Animated.timing(scale, { toValue: 0.92, duration: 700, useNativeDriver: true }),
      ]),
    );
    const fade = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, { toValue: 1, duration: 700, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 0.7, duration: 700, useNativeDriver: true }),
      ]),
    );
    loop.start();
    fade.start();

    return () => {
      loop.stop();
      fade.stop();
    };
  }, [opacity, scale]);

  return (
    <View style={styles.splashRoot}>
      <Animated.View style={[styles.pawContainer, { transform: [{ scale }], opacity }]}>
        <View style={styles.pawToes}>
          <View style={styles.pawToe} />
          <View style={styles.pawToe} />
          <View style={styles.pawToe} />
          <View style={styles.pawToe} />
        </View>
        <View style={styles.pawPad} />
      </Animated.View>
      <View style={styles.splashLabelBar} />
    </View>
  );
}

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

  const hasHiddenSplash = useRef(false);
  const onLayoutRootView = useCallback(async () => {
    if (!hasHiddenSplash.current) {
      hasHiddenSplash.current = true;
      await SplashScreen.hideAsync();
    }
  }, []);

  if (!appIsReady || isLoading) {
    return (
      <GestureHandlerRootView style={styles.root} onLayout={onLayoutRootView}>
        <AppSplash />
        <StatusBar style={isDarkMode ? 'light' : 'dark'} />
      </GestureHandlerRootView>
    );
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
  splashRoot: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#0F172A',
  },
  pawContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  pawToes: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 6,
  },
  pawToe: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#94A3B8',
  },
  pawPad: {
    width: 34,
    height: 26,
    borderRadius: 13,
    backgroundColor: '#CBD5F5',
  },
  splashLabelBar: {
    marginTop: 18,
    width: 72,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#1E293B',
  },
});
