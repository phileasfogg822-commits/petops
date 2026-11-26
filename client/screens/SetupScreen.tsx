/**
 * First-run setup (PetOps Desktop, Phase A).
 * Shown instead of the login screen while no real clinic exists.
 * Creates the owner's clinic account — no default credentials ship.
 * The demo clinic is separate and is never created here.
 */
import React, { useState } from "react";
import { View, StyleSheet, Pressable, Image, KeyboardAvoidingView, Platform, Alert, useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ThemedText } from "@/components/ThemedText";
import { ThemedTextInput } from "@/components/ThemedTextInput";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius } from "@/constants/theme";
import { getApiUrl } from "@/lib/query-client";

interface SetupScreenProps {
  onSetupSuccess: (doctor: any, token: string) => void;
}

export default function SetupScreen({ onSetupSuccess }: SetupScreenProps) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const { theme } = useTheme();
  const [clinicName, setClinicName] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const isWideScreen = width >= 1024;
  const formWidth = isWideScreen ? Math.min(440, width * 0.28) : Math.min(420, Math.max(300, width - Spacing["3xl"]));

  const handleSetup = async () => {
    if (!clinicName.trim() || !username.trim() || !password.trim()) {
      Alert.alert("Required", "Please fill in all fields");
      return;
    }
    if (password.length < 6) {
      Alert.alert("Password too short", "Password must be at least 6 characters");
      return;
    }
    if (password !== confirmPassword) {
      Alert.alert("Passwords do not match", "Please re-enter the same password");
      return;
    }
    setIsLoading(true);
    try {
      const response = await fetch(`${getApiUrl()}/api/auth/setup`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ clinicName: clinicName.trim(), username: username.trim(), password }),
      });
      const data = await response.json();
      if (!response.ok) {
        Alert.alert("Setup failed", data.error || "Could not create the clinic account");
        return;
      }
      onSetupSuccess(data.doctor, data.token);
    } catch (error) {
      console.error("Setup error:", error);
      Alert.alert("Error", "Could not connect to server. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: theme.backgroundRoot }]}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <View style={[styles.content, { paddingTop: insets.top + Spacing["4xl"], paddingBottom: insets.bottom + Spacing["2xl"] }]}>
        <View style={[styles.formContainer, isWideScreen && styles.formContainerRight]}>
          <View style={[styles.form, styles.glassCard, { width: formWidth, backgroundColor: theme.glassBackground, borderColor: theme.glassBorder }]}>
            <View style={styles.header}>
              <View style={[styles.logoContainer, { backgroundColor: theme.primaryLight }]}>
                <Image source={require("../../assets/images/icon.png")} style={styles.logo} resizeMode="contain" />
              </View>
              <ThemedText type="h2" style={styles.title}>Welcome to ThePetOps</ThemedText>
              <ThemedText type="body" style={{ color: theme.textSecondary, textAlign: "center" }}>
                Set up your clinic — create the owner account for this computer.
              </ThemedText>
            </View>

            <View style={styles.inputGroup}>
              <ThemedText type="small" style={{ color: theme.textSecondary, marginBottom: Spacing.xs }}>Clinic name</ThemedText>
              <ThemedTextInput style={[styles.input, { backgroundColor: theme.inputBackground, borderColor: theme.inputBorder, color: theme.text }]} placeholder="e.g. City Vet Clinic" placeholderTextColor={theme.textSecondary} value={clinicName} onChangeText={setClinicName} testID="input-clinic-name" />
            </View>
            <View style={styles.inputGroup}>
              <ThemedText type="small" style={{ color: theme.textSecondary, marginBottom: Spacing.xs }}>Owner username</ThemedText>
              <ThemedTextInput style={[styles.input, { backgroundColor: theme.inputBackground, borderColor: theme.inputBorder, color: theme.text }]} placeholder="Choose a username" placeholderTextColor={theme.textSecondary} value={username} onChangeText={setUsername} autoCapitalize="none" autoCorrect={false} testID="input-username" />
            </View>
            <View style={styles.inputGroup}>
              <ThemedText type="small" style={{ color: theme.textSecondary, marginBottom: Spacing.xs }}>Password</ThemedText>
              <ThemedTextInput style={[styles.input, { backgroundColor: theme.inputBackground, borderColor: theme.inputBorder, color: theme.text }]} placeholder="At least 6 characters" placeholderTextColor={theme.textSecondary} value={password} onChangeText={setPassword} secureTextEntry testID="input-password" />
            </View>
            <View style={styles.inputGroup}>
              <ThemedText type="small" style={{ color: theme.textSecondary, marginBottom: Spacing.xs }}>Confirm password</ThemedText>
              <ThemedTextInput style={[styles.input, { backgroundColor: theme.inputBackground, borderColor: theme.inputBorder, color: theme.text }]} placeholder="Re-enter your password" placeholderTextColor={theme.textSecondary} value={confirmPassword} onChangeText={setConfirmPassword} secureTextEntry testID="input-confirm-password" />
            </View>

            <Pressable
              style={[styles.setupButton, { backgroundColor: theme.primary }, isLoading && { opacity: 0.7 }]}
              onPress={handleSetup}
              disabled={isLoading}
              testID="button-setup"
            >
              <ThemedText type="button" style={{ color: theme.buttonText }}>
                {isLoading ? "Creating..." : "Create clinic account"}
              </ThemedText>
            </Pressable>
            <ThemedText type="small" style={{ color: theme.textSecondary, textAlign: "center", marginTop: Spacing.md }}>
              This account lives only on this computer. You can still try the demo from the login screen after setup.
            </ThemedText>
          </View>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { flex: 1, paddingHorizontal: Spacing.xl, justifyContent: "space-between" },
  header: { alignItems: "center", marginBottom: Spacing["2xl"] },
  logoContainer: { width: 100, height: 100, borderRadius: 24, alignItems: "center", justifyContent: "center", marginBottom: Spacing.xl },
  logo: { width: 70, height: 70 },
  title: { marginBottom: Spacing.md, textAlign: "center" },
  form: { justifyContent: "center", paddingVertical: Spacing["2xl"], paddingHorizontal: Spacing.xl },
  glassCard: { borderWidth: 1, borderRadius: BorderRadius.lg, overflow: "hidden" },
  formContainer: { flex: 1, justifyContent: "center", alignItems: "center" },
  formContainerRight: { alignItems: "flex-end" },
  inputGroup: { marginBottom: Spacing.lg },
  input: { height: 52, borderRadius: BorderRadius.md, borderWidth: 1, paddingHorizontal: Spacing.lg, fontSize: 16 },
  setupButton: { height: 52, borderRadius: BorderRadius.md, alignItems: "center", justifyContent: "center", marginTop: Spacing.lg },
});
