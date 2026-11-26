import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ActivityIndicator, Alert, Platform, KeyboardAvoidingView } from 'react-native';
import { BlurView } from 'expo-blur';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AdminStackParamList } from '@/navigation/AdminStackNavigator';
import { getApiUrl } from '@/lib/query-client';
import { useTheme } from '@/hooks/useTheme';
import { BorderRadius, Spacing } from '@/constants/theme';

type AdminLoginScreenNavigationProp = NativeStackNavigationProp<AdminStackParamList, 'AdminLogin'>;

export default function AdminLoginScreen() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const navigation = useNavigation<AdminLoginScreenNavigationProp>();
  const { theme } = useTheme();

  const handleLogin = async () => {
    if (!username || !password) {
      Alert.alert('Error', 'Please enter both username and password');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${getApiUrl()}/api/admin/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ username, password }),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        // Store token
        await AsyncStorage.setItem('adminToken', data.token);
        await AsyncStorage.setItem('adminUsername', data.username);

        // Navigate to dashboard
        navigation.replace('AdminDashboard');
      } else {
        Alert.alert('Login Failed', data.error || 'Invalid credentials');
      }
    } catch (error) {
      console.error('Login error:', error);
      Alert.alert('Error', 'Failed to connect to server');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: theme.backgroundRoot }]}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <View style={[styles.accentTop, { backgroundColor: theme.backgroundAccentStrong }]} />
      <View style={[styles.accentBottom, { backgroundColor: theme.backgroundAccentSoft }]} />

      {Platform.OS === 'ios' ? (
        <BlurView intensity={75} tint={'dark'} style={[styles.card, { borderColor: theme.glassBorder }]}>
          <Text style={[styles.title, { color: theme.text }]}>ThePetOps Admin Login</Text>
          <Text style={[styles.subtitle, { color: theme.textSecondary }]}>Platform Management Console</Text>

          <TextInput
            style={[
              styles.input,
              {
                color: theme.text,
                backgroundColor: theme.inputBackground,
                borderColor: theme.inputBorder,
              },
            ]}
            placeholder="Username"
            placeholderTextColor={theme.textSecondary}
            value={username}
            onChangeText={setUsername}
            autoCapitalize="none"
            editable={!loading}
          />

          <TextInput
            style={[
              styles.input,
              {
                color: theme.text,
                backgroundColor: theme.inputBackground,
                borderColor: theme.inputBorder,
              },
            ]}
            placeholder="Password"
            placeholderTextColor={theme.textSecondary}
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            editable={!loading}
            onSubmitEditing={handleLogin}
          />

          <TouchableOpacity
            style={[styles.button, { backgroundColor: theme.primary }, loading && styles.buttonDisabled]}
            onPress={handleLogin}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color={theme.buttonText} />
            ) : (
              <Text style={[styles.buttonText, { color: theme.buttonText }]}>Login</Text>
            )}
          </TouchableOpacity>

          <Text style={[styles.footer, { color: theme.textSecondary }]}>Authorized Personnel Only</Text>
          <Text style={[styles.accessNote, { color: theme.primary }]}>Access via: yoursite.com/admin</Text>
        </BlurView>
      ) : (
        <View style={[styles.card, { backgroundColor: theme.glassBackground, borderColor: theme.glassBorder }]}>
          <Text style={[styles.title, { color: theme.text }]}>ThePetOps Admin Login</Text>
          <Text style={[styles.subtitle, { color: theme.textSecondary }]}>Platform Management Console</Text>

          <TextInput
            style={[
              styles.input,
              {
                color: theme.text,
                backgroundColor: theme.inputBackground,
                borderColor: theme.inputBorder,
              },
            ]}
            placeholder="Username"
            placeholderTextColor={theme.textSecondary}
            value={username}
            onChangeText={setUsername}
            autoCapitalize="none"
            editable={!loading}
          />

          <TextInput
            style={[
              styles.input,
              {
                color: theme.text,
                backgroundColor: theme.inputBackground,
                borderColor: theme.inputBorder,
              },
            ]}
            placeholder="Password"
            placeholderTextColor={theme.textSecondary}
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            editable={!loading}
            onSubmitEditing={handleLogin}
          />

          <TouchableOpacity
            style={[styles.button, { backgroundColor: theme.primary }, loading && styles.buttonDisabled]}
            onPress={handleLogin}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color={theme.buttonText} />
            ) : (
              <Text style={[styles.buttonText, { color: theme.buttonText }]}>Login</Text>
            )}
          </TouchableOpacity>

          <Text style={[styles.footer, { color: theme.textSecondary }]}>Authorized Personnel Only</Text>
          <Text style={[styles.accessNote, { color: theme.primary }]}>Access via: yoursite.com/admin</Text>
        </View>
      )}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.xl,
  },
  accentTop: {
    position: 'absolute',
    width: 220,
    height: 220,
    borderRadius: BorderRadius.full,
    top: -70,
    right: -70,
    opacity: 0.35,
  },
  accentBottom: {
    position: 'absolute',
    width: 280,
    height: 280,
    borderRadius: BorderRadius.full,
    bottom: -120,
    left: -90,
    opacity: 0.2,
  },
  card: {
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    padding: Spacing['3xl'],
    width: '100%',
    maxWidth: 400,
    overflow: 'hidden',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 14,
    marginBottom: Spacing['2xl'],
    textAlign: 'center',
  },
  input: {
    borderWidth: 1,
    borderRadius: BorderRadius.md,
    padding: 14,
    marginBottom: Spacing.lg,
    fontSize: 16,
  },
  button: {
    borderRadius: BorderRadius.md,
    padding: 16,
    alignItems: 'center',
    marginTop: Spacing.sm,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  footer: {
    marginTop: Spacing.xl,
    textAlign: 'center',
    fontSize: 12,
  },
  accessNote: {
    marginTop: 8,
    textAlign: 'center',
    fontSize: 11,
    fontStyle: 'italic',
  },
});
