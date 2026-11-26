import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Platform, StyleSheet, View } from 'react-native';
import { BorderRadius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import { ThemedText } from '@/components/ThemedText';

type ToastType = 'error' | 'warning' | 'success' | 'info';

type ToastMessage = {
  id: string;
  message: string;
  type: ToastType;
};

type ToastContextValue = {
  showToast: (message: string, type?: ToastType) => void;
};

const ToastContext = createContext<ToastContextValue | undefined>(undefined);

const TOAST_DURATION_MS = 3000;

function getToastColor(type: ToastType, theme: ReturnType<typeof useTheme>['theme']) {
  switch (type) {
    case 'success':
      return theme.success;
    case 'warning':
      return theme.warning;
    case 'info':
      return theme.primary;
    case 'error':
    default:
      return theme.danger;
  }
}

function ToastHost({ toast, onHidden }: { toast: ToastMessage | null; onHidden: () => void }) {
  const { theme } = useTheme();
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(-12)).current;
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!toast) return undefined;

    const useNativeDriver = Platform.OS !== 'web';
    opacity.setValue(0);
    translateY.setValue(-12);

    Animated.parallel([
      Animated.timing(opacity, { toValue: 1, duration: 160, useNativeDriver }),
      Animated.timing(translateY, { toValue: 0, duration: 160, useNativeDriver }),
    ]).start();

    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => {
      Animated.parallel([
        Animated.timing(opacity, { toValue: 0, duration: 160, useNativeDriver }),
        Animated.timing(translateY, { toValue: -12, duration: 160, useNativeDriver }),
      ]).start(({ finished }) => {
        if (finished) onHidden();
      });
    }, TOAST_DURATION_MS);

    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, [toast, onHidden, opacity, translateY]);

  if (!toast) return null;

  const backgroundColor = getToastColor(toast.type, theme);

  return (
    <View pointerEvents="box-none" style={[StyleSheet.absoluteFill, { zIndex: 99999 }]}>
      <Animated.View
        style={[
          styles.toast,
          {
            backgroundColor: theme.backgroundDefault,
            borderLeftColor: backgroundColor,
            borderColor: theme.cardBorder,
            opacity,
            transform: [{ translateY }],
          },
        ]}
      >
        <ThemedText type="small" style={[styles.toastText, { color: theme.text }]}> 
          {toast.message}
        </ThemedText>
      </Animated.View>
    </View>
  );
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const showToast = useCallback((message: string, type: ToastType = 'error') => {
    setToast({
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      message,
      type,
    });
  }, []);

  const value = useMemo(() => ({ showToast }), [showToast]);

  return (
    <ToastContext.Provider value={value}>
      <View style={styles.container}>
        {children}
        <ToastHost toast={toast} onHidden={() => setToast(null)} />
      </View>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  toast: {
    position: 'absolute',
    top: 60,
    left: Spacing.lg,
    right: Spacing.lg,
    borderRadius: BorderRadius.lg,
    borderLeftWidth: 4,
    borderWidth: 1,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    shadowColor: '#020617',
    shadowOpacity: 0.16,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
    zIndex: 99999,
  },
  toastText: {
    fontWeight: '600',
    fontSize: 15,
  },
});
