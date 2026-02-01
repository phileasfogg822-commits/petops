import React, { useState, useEffect } from 'react';
import { View, Pressable, Alert } from 'react-native';
import { ThemedText } from '@/components/ThemedText';
import { useTheme } from '@/hooks/useTheme';
import { Spacing, BorderRadius } from '@/constants/theme';
import { Feather } from '@expo/vector-icons';
import { api } from '@/lib/api';

interface BackendStatusScreenProps {
  onRetry?: () => void;
  errorMessage?: string;
}

export default function BackendStatusScreen({ onRetry, errorMessage }: BackendStatusScreenProps) {
  const { theme } = useTheme();
  const [isRetrying, setIsRetrying] = useState(false);

  const handleRetry = async () => {
    setIsRetrying(true);
    try {
      await api.healthCheck();
      if (onRetry) {
        onRetry();
      }
    } catch (error) {
      Alert.alert(
        'Backend Unavailable',
        'The server is still not responding. Please check:\n• Docker is running\n• Backend server is started\n• Network connection is stable',
        [{ text: 'OK' }]
      );
    } finally {
      setIsRetrying(false);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: theme.backgroundRoot, justifyContent: 'center', alignItems: 'center', padding: Spacing.lg }}>
      <View style={{ alignItems: 'center' }}>
        {/* Error Icon */}
        <View style={{ 
          width: 80, 
          height: 80, 
          borderRadius: 40, 
          backgroundColor: theme.dangerLight, 
          justifyContent: 'center', 
          alignItems: 'center',
          marginBottom: Spacing.lg 
        }}>
          <Feather name="wifi-off" size={40} color={theme.danger} />
        </View>

        {/* Title */}
        <ThemedText type="h2" style={{ marginBottom: Spacing.md, textAlign: 'center', color: theme.text }}>
          Backend Unavailable
        </ThemedText>

        {/* Error Message */}
        <ThemedText 
          type="body" 
          style={{ 
            color: theme.textSecondary, 
            textAlign: 'center', 
            marginBottom: Spacing.lg,
            maxWidth: 300
          }}
        >
          {errorMessage || 'The application requires a backend database connection to function. Please ensure:'}
        </ThemedText>

        {/* Checklist */}
        <View style={{ 
          backgroundColor: theme.backgroundSecondary, 
          borderRadius: BorderRadius.lg, 
          padding: Spacing.lg,
          marginBottom: Spacing.lg,
          width: '100%'
        }}>
          <ChecklistItem icon="server" text="Docker container is running" theme={theme} />
          <ChecklistItem icon="activity" text="Backend API server is started" theme={theme} />
          <ChecklistItem icon="database" text="Database connection is active" theme={theme} />
          <ChecklistItem icon="wifi" text="Network connection is stable" theme={theme} />
        </View>

        {/* Retry Button */}
        <Pressable
          onPress={handleRetry}
          disabled={isRetrying}
          style={({ pressed }) => ({
            backgroundColor: isRetrying ? theme.textSecondary : theme.primary,
            paddingVertical: Spacing.lg,
            paddingHorizontal: Spacing.xl,
            borderRadius: BorderRadius.lg,
            width: '100%',
            alignItems: 'center',
            opacity: pressed ? 0.8 : 1,
          })}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}>
            <Feather 
              name={isRetrying ? 'loader' : 'refresh-cw'} 
              size={20} 
              color="#fff" 
              style={{ marginRight: Spacing.sm, animationIterationCount: isRetrying ? 'infinite' : 'initial' }}
            />
            <ThemedText type="body" style={{ color: '#fff', fontWeight: '600' }}>
              {isRetrying ? 'Retrying...' : 'Retry Connection'}
            </ThemedText>
          </View>
        </Pressable>

        {/* Info */}
        <ThemedText 
          type="small" 
          style={{ 
            color: theme.textSecondary, 
            textAlign: 'center', 
            marginTop: Spacing.lg
          }}
        >
          The app will automatically logout and prevent usage without a backend connection.
        </ThemedText>
      </View>
    </View>
  );
}

function ChecklistItem({ icon, text, theme }: { icon: string; text: string; theme: any }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.md }}>
      <Feather name={icon as any} size={18} color={theme.primary} style={{ marginRight: Spacing.md }} />
      <ThemedText type="small" style={{ color: theme.text }}>
        {text}
      </ThemedText>
    </View>
  );
}
