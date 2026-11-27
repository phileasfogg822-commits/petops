import React, { useState } from "react";
import { Alert, Pressable, StyleSheet, TextInput, View } from "react-native";
import { api } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";
import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { Spacing } from "@/constants/theme";

/**
 * Forced password change (Phase B §5): shown when the signed-in user
 * has mustChangePassword (admin-created temporary password, or an
 * admin reset). The user cannot reach the app until they pick their
 * own password. On success the flag is cleared locally and the app
 * continues.
 */
export default function ChangePasswordScreen() {
  const { theme } = useTheme();
  const { authToken, doctor, updateDoctor, logout } = useAuth();
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!authToken) return;
    if (newPassword.length < 6) {
      Alert.alert("Password too short", "Your new password must be at least 6 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      Alert.alert("Passwords do not match", "Please type the same new password twice.");
      return;
    }
    setSaving(true);
    try {
      await api.changePassword(authToken, currentPassword, newPassword);
      await updateDoctor({ mustChangePassword: false });
    } catch (error: any) {
      Alert.alert(
        "Could not change password",
        error?.message || "Please check your current password and try again.",
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={[styles.root, { backgroundColor: theme.backgroundRoot, padding: Spacing.lg }]}>
      <ThemedText type="h3" style={{ marginBottom: Spacing.sm }}>
        Choose a new password
      </ThemedText>
      <ThemedText type="body" style={{ color: theme.textSecondary, marginBottom: Spacing.lg }}>
        {`Signed in as ${doctor?.name || doctor?.username || "user"}. Your admin set a temporary password — please pick your own before continuing.`}
      </ThemedText>

      <ThemedText type="small" style={styles.label}>Current (temporary) password</ThemedText>
      <TextInput
        style={[styles.input, { borderColor: theme.border, color: theme.text, backgroundColor: theme.backgroundDefault }]}
        secureTextEntry
        value={currentPassword}
        onChangeText={setCurrentPassword}
        autoCapitalize="none"
        placeholder="Temporary password"
        placeholderTextColor={theme.textSecondary}
      />

      <ThemedText type="small" style={styles.label}>New password (min 6 characters)</ThemedText>
      <TextInput
        style={[styles.input, { borderColor: theme.border, color: theme.text, backgroundColor: theme.backgroundDefault }]}
        secureTextEntry
        value={newPassword}
        onChangeText={setNewPassword}
        autoCapitalize="none"
        placeholder="New password"
        placeholderTextColor={theme.textSecondary}
      />

      <ThemedText type="small" style={styles.label}>Confirm new password</ThemedText>
      <TextInput
        style={[styles.input, { borderColor: theme.border, color: theme.text, backgroundColor: theme.backgroundDefault }]}
        secureTextEntry
        value={confirmPassword}
        onChangeText={setConfirmPassword}
        autoCapitalize="none"
        placeholder="Repeat new password"
        placeholderTextColor={theme.textSecondary}
      />

      <Pressable
        onPress={handleSave}
        disabled={saving}
        style={[styles.saveButton, { backgroundColor: theme.primary, opacity: saving ? 0.6 : 1 }]}
      >
        <ThemedText type="body" style={{ color: theme.buttonText, fontWeight: "700" }}>
          {saving ? "Saving…" : "Save new password"}
        </ThemedText>
      </Pressable>

      <Pressable onPress={() => logout()} style={styles.signOut}>
        <ThemedText type="small" style={{ color: theme.textSecondary }}>
          Sign out instead
        </ThemedText>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    justifyContent: "center",
  },
  label: {
    marginTop: Spacing.md,
    marginBottom: Spacing.xs,
  },
  input: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    fontSize: 16,
  },
  saveButton: {
    marginTop: Spacing.lg,
    paddingVertical: Spacing.md,
    borderRadius: 10,
    alignItems: "center",
  },
  signOut: {
    marginTop: Spacing.md,
    alignItems: "center",
  },
});
