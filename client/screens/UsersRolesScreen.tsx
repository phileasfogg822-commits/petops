import React, { useCallback, useEffect, useState } from "react";
import { Alert, Pressable, ScrollView, StyleSheet, TextInput, View } from "react-native";
import { api } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";
import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { Spacing } from "@/constants/theme";

/**
 * Users & Roles (Phase B §5) — admin-only screen under the Profile tab.
 * Lists the clinic's login users and lets the admin create accounts,
 * change roles, deactivate / reactivate, reset passwords (temporary —
 * the user must pick their own at next login) and delete users.
 * The server enforces admin-only on every one of these calls; this
 * screen is the cosmetic mirror. The last active admin can never be
 * demoted, deactivated or deleted (server refuses with 400).
 */
const ROLES = ["admin", "doctor", "cashier"] as const;

type Role = (typeof ROLES)[number];

export default function UsersRolesScreen() {
  const { theme } = useTheme();
  const { authToken, doctor } = useAuth();
  const [users, setUsers] = useState<any[]>([]);
  const [staffList, setStaffList] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [username, setUsername] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [tempPassword, setTempPassword] = useState("");
  const [role, setRole] = useState<Role>("doctor");
  const [staffId, setStaffId] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);

  const [resetFor, setResetFor] = useState<string | null>(null);
  const [resetPassword, setResetPassword] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);

  const clinicId = doctor?.clinicId || doctor?.id;

  const load = useCallback(async () => {
    if (!authToken) return;
    setLoading(true);
    try {
      const [list, staff] = await Promise.all([
        api.listUsers(authToken),
        clinicId ? api.getStaff(authToken, clinicId).catch(() => []) : Promise.resolve([]),
      ]);
      setUsers(list);
      setStaffList(staff);
    } catch (error: any) {
      Alert.alert("Could not load users", error?.message || "Please try again.");
    } finally {
      setLoading(false);
    }
  }, [authToken, clinicId]);

  useEffect(() => {
    load();
  }, [load]);

  if (doctor?.role !== "admin") {
    return (
      <View style={[styles.root, { backgroundColor: theme.backgroundRoot, padding: Spacing.lg }]}>
        <ThemedText type="h4">Users &amp; Roles</ThemedText>
        <ThemedText type="body" style={{ color: theme.textSecondary, marginTop: Spacing.sm }}>
          Only the clinic admin can manage user accounts. You are signed in as{" "}
          {doctor?.name || "a user"} ({doctor?.role || "unknown role"}).
        </ThemedText>
      </View>
    );
  }

  const handleCreate = async () => {
    if (!authToken) return;
    if (!username.trim() || !displayName.trim() || tempPassword.length < 6) {
      Alert.alert(
        "Missing details",
        "Enter a username, a display name and a temporary password (min 6 characters).",
      );
      return;
    }
    setCreating(true);
    try {
      await api.createUser(authToken, {
        username: username.trim(),
        password: tempPassword,
        displayName: displayName.trim(),
        role,
        staffId,
      });
      setUsername("");
      setDisplayName("");
      setTempPassword("");
      setStaffId(null);
      Alert.alert(
        "Account created",
        "Hand the temporary password to the person directly — they will be asked to pick their own password at first login.",
      );
      await load();
    } catch (error: any) {
      Alert.alert("Could not create user", error?.message || "Please try again.");
    } finally {
      setCreating(false);
    }
  };

  const handleRole = async (user: any, nextRole: Role) => {
    if (!authToken || user.role === nextRole) return;
    setBusyId(user.id);
    try {
      await api.updateUserRole(authToken, user.id, nextRole);
      await load();
    } catch (error: any) {
      Alert.alert("Could not change role", error?.message || "Please try again.");
    } finally {
      setBusyId(null);
    }
  };

  const handleActive = async (user: any) => {
    if (!authToken) return;
    setBusyId(user.id);
    try {
      await api.setUserActive(authToken, user.id, user.isActive === false);
      await load();
    } catch (error: any) {
      Alert.alert("Could not update user", error?.message || "Please try again.");
    } finally {
      setBusyId(null);
    }
  };

  const handleReset = async (user: any) => {
    if (!authToken) return;
    if (resetPassword.length < 6) {
      Alert.alert("Password too short", "The temporary password must be at least 6 characters.");
      return;
    }
    setBusyId(user.id);
    try {
      await api.resetUserPassword(authToken, user.id, resetPassword);
      setResetFor(null);
      setResetPassword("");
      Alert.alert(
        "Password reset",
        "Hand the temporary password to the person directly — they will be asked to pick their own at next login. Their existing sessions were signed out.",
      );
      await load();
    } catch (error: any) {
      Alert.alert("Could not reset password", error?.message || "Please try again.");
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = (user: any) => {
    Alert.alert(
      "Delete user?",
      `Delete ${user.displayName} (${user.username})? They will no longer be able to sign in. Deactivating keeps the record instead.`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            if (!authToken) return;
            setBusyId(user.id);
            try {
              await api.deleteUser(authToken, user.id);
              await load();
            } catch (error: any) {
              Alert.alert("Could not delete user", error?.message || "Please try again.");
            } finally {
              setBusyId(null);
            }
          },
        },
      ],
    );
  };

  const inputStyle = {
    borderColor: theme.border,
    color: theme.text,
    backgroundColor: theme.backgroundDefault,
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: theme.backgroundRoot }}
      contentContainerStyle={{ padding: Spacing.lg, gap: Spacing.md }}
      keyboardShouldPersistTaps="handled"
    >
      <ThemedText type="h4">Users &amp; Roles</ThemedText>
      <ThemedText type="small" style={{ color: theme.textSecondary }}>
        One login per person. Admins manage the clinic, doctors handle medical work, cashiers
        handle billing. New accounts start with a temporary password the person must change at
        first login.
      </ThemedText>

      {/* Create user */}
      <View style={[styles.card, { borderColor: theme.border, backgroundColor: theme.backgroundDefault }]}>
        <ThemedText type="body" style={{ fontWeight: "700" }}>Add a user</ThemedText>
        <TextInput
          style={[styles.input, inputStyle]}
          value={username}
          onChangeText={setUsername}
          autoCapitalize="none"
          placeholder="Username"
          placeholderTextColor={theme.textSecondary}
        />
        <TextInput
          style={[styles.input, inputStyle]}
          value={displayName}
          onChangeText={setDisplayName}
          placeholder="Display name (e.g. Dr Ayesha Khan)"
          placeholderTextColor={theme.textSecondary}
        />
        <TextInput
          style={[styles.input, inputStyle]}
          value={tempPassword}
          onChangeText={setTempPassword}
          autoCapitalize="none"
          secureTextEntry
          placeholder="Temporary password (min 6 characters)"
          placeholderTextColor={theme.textSecondary}
        />
        <View style={styles.chipRow}>
          {ROLES.map((r) => (
            <Pressable
              key={r}
              onPress={() => setRole(r)}
              style={[
                styles.chip,
                {
                  backgroundColor: role === r ? theme.primary : theme.backgroundSecondary,
                  borderColor: theme.border,
                },
              ]}
            >
              <ThemedText type="small" style={{ color: role === r ? theme.buttonText : theme.text }}>
                {r}
              </ThemedText>
            </Pressable>
          ))}
        </View>
        {staffList.length > 0 ? (
          <>
            <ThemedText type="small" style={{ color: theme.textSecondary }}>
              Link to a staff member (optional — so appointments and bills attribute correctly):
            </ThemedText>
            <View style={styles.chipRow}>
              <Pressable
                onPress={() => setStaffId(null)}
                style={[
                  styles.chip,
                  {
                    backgroundColor: staffId === null ? theme.primary : theme.backgroundSecondary,
                    borderColor: theme.border,
                  },
                ]}
              >
                <ThemedText type="small" style={{ color: staffId === null ? theme.buttonText : theme.text }}>
                  None
                </ThemedText>
              </Pressable>
              {staffList.map((s: any) => (
                <Pressable
                  key={s.id}
                  onPress={() => setStaffId(s.id)}
                  style={[
                    styles.chip,
                    {
                      backgroundColor: staffId === s.id ? theme.primary : theme.backgroundSecondary,
                      borderColor: theme.border,
                    },
                  ]}
                >
                  <ThemedText type="small" style={{ color: staffId === s.id ? theme.buttonText : theme.text }}>
                    {s.name}
                  </ThemedText>
                </Pressable>
              ))}
            </View>
          </>
        ) : null}
        <Pressable
          onPress={handleCreate}
          disabled={creating}
          style={[styles.primaryButton, { backgroundColor: theme.primary, opacity: creating ? 0.6 : 1 }]}
        >
          <ThemedText type="body" style={{ color: theme.buttonText, fontWeight: "700" }}>
            {creating ? "Creating…" : "Create user"}
          </ThemedText>
        </Pressable>
      </View>

      {/* User list */}
      {loading ? (
        <ThemedText type="body" style={{ color: theme.textSecondary }}>Loading users…</ThemedText>
      ) : (
        users.map((user: any) => (
          <View
            key={user.id}
            style={[styles.card, { borderColor: theme.border, backgroundColor: theme.backgroundDefault }]}
          >
            <ThemedText type="body" style={{ fontWeight: "700" }}>
              {user.displayName}
            </ThemedText>
            <ThemedText type="small" style={{ color: theme.textSecondary }}>
              @{user.username}
              {user.staffName ? ` · ${user.staffName}` : ""}
              {user.isActive === false ? " · Deactivated" : ""}
              {user.mustChangePassword ? " · Must change password" : ""}
              {user.lastLoginAt ? ` · Last login ${String(user.lastLoginAt).slice(0, 10)}` : " · Never logged in"}
            </ThemedText>

            <View style={styles.chipRow}>
              {ROLES.map((r) => (
                <Pressable
                  key={r}
                  disabled={busyId === user.id}
                  onPress={() => handleRole(user, r)}
                  style={[
                    styles.chip,
                    {
                      backgroundColor: user.role === r ? theme.primary : theme.backgroundSecondary,
                      borderColor: theme.border,
                    },
                  ]}
                >
                  <ThemedText type="small" style={{ color: user.role === r ? theme.buttonText : theme.text }}>
                    {r}
                  </ThemedText>
                </Pressable>
              ))}
            </View>

            <View style={styles.actionRow}>
              <Pressable
                disabled={busyId === user.id}
                onPress={() => handleActive(user)}
                style={[styles.actionButton, { borderColor: theme.border, backgroundColor: theme.backgroundSecondary }]}
              >
                <ThemedText type="small">
                  {user.isActive === false ? "Reactivate" : "Deactivate"}
                </ThemedText>
              </Pressable>
              <Pressable
                disabled={busyId === user.id}
                onPress={() => {
                  setResetFor(resetFor === user.id ? null : user.id);
                  setResetPassword("");
                }}
                style={[styles.actionButton, { borderColor: theme.border, backgroundColor: theme.backgroundSecondary }]}
              >
                <ThemedText type="small">Reset password</ThemedText>
              </Pressable>
              <Pressable
                disabled={busyId === user.id}
                onPress={() => handleDelete(user)}
                style={[styles.actionButton, { borderColor: theme.border, backgroundColor: theme.backgroundSecondary }]}
              >
                <ThemedText type="small" style={{ color: "#B91C1C" }}>Delete</ThemedText>
              </Pressable>
            </View>

            {resetFor === user.id ? (
              <View style={{ gap: Spacing.sm, marginTop: Spacing.sm }}>
                <TextInput
                  style={[styles.input, inputStyle]}
                  value={resetPassword}
                  onChangeText={setResetPassword}
                  autoCapitalize="none"
                  secureTextEntry
                  placeholder="New temporary password (min 6 characters)"
                  placeholderTextColor={theme.textSecondary}
                />
                <Pressable
                  onPress={() => handleReset(user)}
                  disabled={busyId === user.id}
                  style={[styles.primaryButton, { backgroundColor: theme.primary }]}
                >
                  <ThemedText type="small" style={{ color: theme.buttonText, fontWeight: "700" }}>
                    Set temporary password
                  </ThemedText>
                </Pressable>
              </View>
            ) : null}
          </View>
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  card: {
    borderWidth: 1,
    borderRadius: 12,
    padding: Spacing.md,
    gap: Spacing.sm,
  },
  input: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    fontSize: 16,
  },
  chipRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.sm,
  },
  chip: {
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
  },
  primaryButton: {
    paddingVertical: Spacing.sm,
    borderRadius: 10,
    alignItems: "center",
  },
  actionRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.sm,
  },
  actionButton: {
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
  },
});
