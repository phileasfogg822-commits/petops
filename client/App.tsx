import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Animated, Platform, StyleSheet, View } from 'react-native';
import { NavigationContainer, createNavigationContainerRef } from '@react-navigation/native';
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
import TabSystemRoot from '@/navigation/TabSystemRoot';
import LoginScreen from '@/screens/LoginScreen';
import SetupScreen from '@/screens/SetupScreen';
import ChangePasswordScreen from '@/screens/ChangePasswordScreen';
import { getApiUrl } from '@/lib/query-client';
import BackendStatusScreen from '@/components/BackendStatusScreen';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { ToastProvider } from '@/components/Toast';
import { ThemedText } from '@/components/ThemedText';
import { AuthProvider, useAuth } from '@/contexts/AuthContext';
import { ThemeProvider, useThemeContext } from '@/contexts/ThemeContext';
import { TabProvider } from '@/contexts/TabContext';
import { storage } from '@/lib/storage';
import { startBarcodeScanner } from '@/lib/barcodeScanner';
import { getBillingScanContext } from '@/lib/billingScanContext';
import { publishScanEvent } from '@/lib/scanEvents';

const navigationRef = createNavigationContainerRef<any>();

SplashScreen.preventAutoHideAsync();

function AppSplash() {
  const { isDarkMode } = useThemeContext();
  const scale = useRef(new Animated.Value(0.92)).current;
  const opacity = useRef(new Animated.Value(0.7)).current;
  const useNativeDriver = Platform.OS !== 'web';

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(scale, { toValue: 1, duration: 700, useNativeDriver }),
        Animated.timing(scale, { toValue: 0.92, duration: 700, useNativeDriver }),
      ]),
    );
    const fade = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, { toValue: 1, duration: 700, useNativeDriver }),
        Animated.timing(opacity, { toValue: 0.7, duration: 700, useNativeDriver }),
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
    <View
      style={[
        styles.splashRoot,
        { backgroundColor: isDarkMode ? '#0A1320' : '#F3F7FB' },
      ]}
    >
      <Animated.View style={[styles.pawContainer, { transform: [{ scale }], opacity }]}>
        <View style={styles.pawToes}>
          <View style={[styles.pawToe, { backgroundColor: isDarkMode ? '#33506F' : '#BFD4E8' }]} />
          <View style={[styles.pawToe, { backgroundColor: isDarkMode ? '#33506F' : '#BFD4E8' }]} />
          <View style={[styles.pawToe, { backgroundColor: isDarkMode ? '#33506F' : '#BFD4E8' }]} />
          <View style={[styles.pawToe, { backgroundColor: isDarkMode ? '#33506F' : '#BFD4E8' }]} />
        </View>
        <View style={[styles.pawPad, { backgroundColor: isDarkMode ? '#14B8A6' : '#0F766E' }]} />
      </Animated.View>
      <View style={[styles.splashLabelBar, { backgroundColor: isDarkMode ? '#2B3F59' : '#D3DFEC' }]} />
    </View>
  );
}

function AppContent() {
  const { isAuthenticated, isLoading, isBackendAvailable, backendError, login, doctor } = useAuth();
  const { isDarkMode } = useThemeContext();
  const [appIsReady, setAppIsReady] = useState(false);
  
  // First-run setup: show the Setup screen while no real clinic exists.
  // null = not checked yet; true = setup done (show Login); false = show Setup.
  const [setupDone, setSetupDone] = useState<boolean | null>(null);
  useEffect(() => {
    if (isAuthenticated) return;
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(`${getApiUrl()}/api/auth/setup/status`);
        const data = await res.json();
        if (!cancelled) setSetupDone(data.setupDone === true);
      } catch {
        if (!cancelled) setSetupDone(true); // backend down: fall through to Login, which shows the error
      }
    })();
    return () => { cancelled = true; };
  }, [isAuthenticated]);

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

  useEffect(() => {
    if (!isAuthenticated) return;
    const stop = startBarcodeScanner((code) => {
      const context = getBillingScanContext();
      if (context.active && context.mode === 'invoice') {
        publishScanEvent({ code, target: 'invoice' });
        return;
      }
      if (context.active && context.mode === 'estimate') {
        publishScanEvent({ code, target: 'estimate' });
        return;
      }
      if (navigationRef.isReady()) {
        const currentRoute = navigationRef.getCurrentRoute();
        if (currentRoute?.name === 'EstimateBill') {
          publishScanEvent({ code, target: 'estimate' });
          return;
        }
        navigationRef.navigate('EstimateBill', { scanCode: code });
      }
    });
    return () => {
      stop();
    };
  }, [isAuthenticated]);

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
    // First run: no real clinic yet — show first-run setup instead of login.
    if (setupDone === false) {
      return (
        <GestureHandlerRootView style={styles.root} onLayout={onLayoutRootView}>
          <SetupScreen onSetupSuccess={login} />
          <StatusBar style={isDarkMode ? 'light' : 'dark'} />
        </GestureHandlerRootView>
      );
    }

    // Normal clinic login
    return (
      <GestureHandlerRootView style={styles.root} onLayout={onLayoutRootView}>
        <LoginScreen
          onLoginSuccess={login}
        />
        <StatusBar style={isDarkMode ? 'light' : 'dark'} />
      </GestureHandlerRootView>
    );
  }

  // Phase B (§5): an admin-set temporary password must be replaced
  // before the user can reach the app.
  if (doctor?.mustChangePassword) {
    return (
      <GestureHandlerRootView style={styles.root} onLayout={onLayoutRootView}>
        <ChangePasswordScreen />
        <StatusBar style={isDarkMode ? 'light' : 'dark'} />
      </GestureHandlerRootView>
    );
  }

  return (
    <GestureHandlerRootView style={styles.root} onLayout={onLayoutRootView}>
      <KeyboardProvider>
        {doctor?.isDemo ? (
          <View style={[styles.demoBanner, { backgroundColor: '#B45309' }]}>
            <ThemedText type="small" style={{ color: '#FFFFFF', textAlign: 'center', fontWeight: '700' }}>
              DEMO DATA — fictional animals &amp; owners. Nothing here touches your real clinic records.
            </ThemedText>
          </View>
        ) : null}
        <NavigationContainer ref={navigationRef}>
          <TabSystemRoot />
        </NavigationContainer>
        <StatusBar style={isDarkMode ? 'light' : 'dark'} />
      </KeyboardProvider>
    </GestureHandlerRootView>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <SafeAreaProvider>
          <ThemeProvider>
            <ToastProvider>
              <AuthProvider>
                <TabProvider>
                  <AppContent />
                </TabProvider>
              </AuthProvider>
            </ToastProvider>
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
  demoBanner: {
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  splashRoot: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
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
  },
  pawPad: {
    width: 34,
    height: 26,
    borderRadius: 13,
  },
  splashLabelBar: {
    marginTop: 18,
    width: 72,
    height: 4,
    borderRadius: 2,
  },
});
