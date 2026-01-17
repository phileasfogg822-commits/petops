import React, { useState, useEffect } from "react";
import { View, StyleSheet, Image, TextInput, Pressable, Alert, Switch } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";

import { KeyboardAwareScrollViewCompat } from "@/components/KeyboardAwareScrollViewCompat";
import { ThemedText } from "@/components/ThemedText";
import { Button } from "@/components/Button";
import { useTheme } from "@/hooks/useTheme";
import { useThemeContext } from "@/contexts/ThemeContext";
import { useAuth } from "@/contexts/AuthContext";
import { Spacing, BorderRadius } from "@/constants/theme";
import { storage } from "@/lib/storage";
import type { Doctor } from "@/types";

const defaultDoctor: Doctor = {
  id: "DOC001",
  name: "Dr. Emily Carter",
  email: "emily.carter@petclinic.com",
  specialization: "General Veterinary Medicine",
  clinicName: "PetCare Veterinary Clinic",
  workingHours: "Mon-Fri 8:00 AM - 6:00 PM",
  contactInfo: "+1 555-0100",
};

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const tabBarHeight = useBottomTabBarHeight();
  const { theme, isDark } = useTheme();
  const { themeMode, setThemeMode } = useThemeContext();
  const { logout, doctor: authDoctor } = useAuth();

  const [doctor, setDoctor] = useState<Doctor>(defaultDoctor);
  const [isEditing, setIsEditing] = useState(false);
  const [editedDoctor, setEditedDoctor] = useState<Doctor>(defaultDoctor);

  useEffect(() => {
    loadDoctor();
  }, [authDoctor]);

  const loadDoctor = async () => {
    if (authDoctor) {
      const doc: Doctor = {
        id: authDoctor.id,
        name: authDoctor.name,
        email: authDoctor.email || "",
        specialization: authDoctor.specialization || "General Veterinary Medicine",
        clinicName: "PetCare Veterinary Clinic",
        workingHours: "Mon-Fri 8:00 AM - 6:00 PM",
        contactInfo: authDoctor.phone || "",
      };
      setDoctor(doc);
      setEditedDoctor(doc);
    } else {
      const storedDoctor = await storage.getDoctor();
      if (storedDoctor) {
        setDoctor(storedDoctor);
        setEditedDoctor(storedDoctor);
      } else {
        await storage.setDoctor(defaultDoctor);
      }
    }
  };

  const handleSave = async () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    await storage.setDoctor(editedDoctor);
    setDoctor(editedDoctor);
    setIsEditing(false);
  };

  const handleCancel = () => {
    setEditedDoctor(doctor);
    setIsEditing(false);
  };

  const handleLogout = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    Alert.alert(
      "Logout",
      "Are you sure you want to logout?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Logout",
          style: "destructive",
          onPress: () => {
            logout();
          },
        },
      ]
    );
  };

  const handleThemeToggle = (value: boolean) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setThemeMode(value ? "dark" : "light");
  };

  const renderField = (label: string, value: string, key: keyof Doctor, icon: keyof typeof Feather.glyphMap) => (
    <View style={[styles.fieldContainer, { backgroundColor: theme.backgroundDefault }]}>
      <View style={[styles.fieldIcon, { backgroundColor: theme.primaryLight }]}>
        <Feather name={icon} size={18} color={theme.primary} />
      </View>
      <View style={styles.fieldContent}>
        <ThemedText type="small" style={{ color: theme.textSecondary }}>
          {label}
        </ThemedText>
        {isEditing ? (
          <TextInput
            style={[styles.input, { color: theme.text }]}
            value={editedDoctor[key] as string}
            onChangeText={(text) => setEditedDoctor({ ...editedDoctor, [key]: text })}
            placeholder={label}
            placeholderTextColor={theme.textSecondary}
          />
        ) : (
          <ThemedText type="body" style={styles.fieldValue}>
            {value}
          </ThemedText>
        )}
      </View>
    </View>
  );

  return (
    <KeyboardAwareScrollViewCompat
      style={{ flex: 1, backgroundColor: theme.backgroundRoot }}
      contentContainerStyle={{
        paddingTop: headerHeight + Spacing.xl,
        paddingBottom: tabBarHeight + Spacing.xl,
        paddingHorizontal: Spacing.lg,
      }}
      scrollIndicatorInsets={{ bottom: insets.bottom }}
    >
      <View style={styles.profileHeader}>
        <View style={styles.avatarContainer}>
          <Image
            source={require("../../assets/images/doctor-avatar.png")}
            style={styles.avatar}
          />
          {isEditing ? (
            <Pressable style={[styles.editAvatarButton, { backgroundColor: theme.primary }]}>
              <Feather name="camera" size={16} color="#FFFFFF" />
            </Pressable>
          ) : null}
        </View>
        <ThemedText type="h3" style={styles.doctorName}>
          {doctor.name}
        </ThemedText>
        <View style={[styles.idBadge, { backgroundColor: theme.primaryLight }]}>
          <ThemedText type="small" style={{ color: theme.primary }}>
            {doctor.id}
          </ThemedText>
        </View>
      </View>

      <View style={styles.fieldsContainer}>
        {renderField("Full Name", doctor.name, "name", "user")}
        {renderField("Email", doctor.email, "email", "mail")}
        {renderField("Specialization", doctor.specialization, "specialization", "award")}
        {renderField("Clinic Name", doctor.clinicName, "clinicName", "home")}
        {renderField("Working Hours", doctor.workingHours, "workingHours", "clock")}
        {renderField("Contact", doctor.contactInfo, "contactInfo", "phone")}
      </View>

      <View style={styles.settingsSection}>
        <ThemedText type="h4" style={{ marginBottom: Spacing.lg }}>Settings</ThemedText>
        
        <View style={[styles.settingRow, { backgroundColor: theme.backgroundDefault }]}>
          <View style={styles.settingLeft}>
            <View style={[styles.fieldIcon, { backgroundColor: theme.primaryLight }]}>
              <Feather name={isDark ? "moon" : "sun"} size={18} color={theme.primary} />
            </View>
            <View>
              <ThemedText type="body">Dark Mode</ThemedText>
              <ThemedText type="small" style={{ color: theme.textSecondary }}>
                {themeMode === "system" ? "Following system" : themeMode === "dark" ? "Always dark" : "Always light"}
              </ThemedText>
            </View>
          </View>
          <Switch
            value={isDark}
            onValueChange={handleThemeToggle}
            trackColor={{ false: theme.backgroundSecondary, true: theme.primary }}
            thumbColor="#FFFFFF"
          />
        </View>
      </View>

      <View style={styles.actionsContainer}>
        {isEditing ? (
          <>
            <Button onPress={handleSave} style={styles.saveButton}>
              Save Changes
            </Button>
            <Pressable style={styles.cancelButton} onPress={handleCancel}>
              <ThemedText type="body" style={{ color: theme.textSecondary }}>
                Cancel
              </ThemedText>
            </Pressable>
          </>
        ) : (
          <>
            <Button onPress={() => setIsEditing(true)} style={styles.editButton}>
              Edit Profile
            </Button>
            <Pressable style={styles.logoutButton} onPress={handleLogout}>
              <Feather name="log-out" size={18} color={theme.danger} />
              <ThemedText type="body" style={{ color: theme.danger, marginLeft: Spacing.sm }}>
                Logout
              </ThemedText>
            </Pressable>
          </>
        )}
      </View>
    </KeyboardAwareScrollViewCompat>
  );
}

const styles = StyleSheet.create({
  profileHeader: {
    alignItems: "center",
    marginBottom: Spacing["3xl"],
  },
  avatarContainer: {
    position: "relative",
    marginBottom: Spacing.lg,
  },
  avatar: {
    width: 120,
    height: 120,
    borderRadius: 60,
  },
  editAvatarButton: {
    position: "absolute",
    right: 0,
    bottom: 0,
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  doctorName: {
    marginBottom: Spacing.sm,
  },
  idBadge: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
  },
  fieldsContainer: {
    marginBottom: Spacing["2xl"],
  },
  fieldContainer: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.lg,
    borderRadius: BorderRadius.lg,
    marginBottom: Spacing.md,
  },
  fieldIcon: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.md,
    alignItems: "center",
    justifyContent: "center",
    marginRight: Spacing.lg,
  },
  fieldContent: {
    flex: 1,
  },
  fieldValue: {
    marginTop: 2,
  },
  input: {
    fontSize: 16,
    paddingVertical: 2,
    marginTop: 2,
  },
  settingsSection: {
    marginBottom: Spacing["2xl"],
  },
  settingRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: Spacing.lg,
    borderRadius: BorderRadius.lg,
  },
  settingLeft: {
    flexDirection: "row",
    alignItems: "center",
  },
  actionsContainer: {
    alignItems: "center",
  },
  saveButton: {
    width: "100%",
    marginBottom: Spacing.md,
  },
  cancelButton: {
    paddingVertical: Spacing.md,
  },
  editButton: {
    width: "100%",
    marginBottom: Spacing.lg,
  },
  logoutButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: Spacing.md,
  },
});
