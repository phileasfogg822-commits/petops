import React, { useState, useEffect } from "react";
import { View, StyleSheet, Image, Pressable, Alert, Switch, Platform } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import * as ImagePicker from 'expo-image-picker';
import { uriToBase64 } from "@/lib/imageUtils";

import { KeyboardAwareScrollViewCompat } from "@/components/KeyboardAwareScrollViewCompat";
import { ThemedText } from "@/components/ThemedText";
import { Button } from "@/components/Button";
import { ThemedTextInput } from "@/components/ThemedTextInput";
import { useTheme } from "@/hooks/useTheme";
import { useThemeContext } from "@/contexts/ThemeContext";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigation } from '@react-navigation/native';
import { Spacing, BorderRadius } from "@/constants/theme";
import { storage } from "@/lib/storage";
import { getApiUrl } from "@/lib/query-client";
import { NetworkTestModal } from "@/components/NetworkTestModal";
import type { Doctor } from "@/types";

const defaultDoctor: Doctor = {
  id: "DOC001",
  name: "Dr. Emily Carter",
  email: "emily.carter@petclinic.com",
  specialization: "General Veterinary Medicine",
  clinicName: "PetCare  Clinic",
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
  const navigation = useNavigation();

  const [doctor, setDoctor] = useState<Doctor>(defaultDoctor);
  const [isEditing, setIsEditing] = useState(false);
  const [editedDoctor, setEditedDoctor] = useState<Doctor>(defaultDoctor);
  const [showPhotoMenu, setShowPhotoMenu] = useState(false);
  const [showNetworkTest, setShowNetworkTest] = useState(false);

  useEffect(() => {
    loadDoctor();
  }, [authDoctor]);

  const loadDoctor = async () => {
    // First, try to load saved changes from local storage
    const storedDoctor = await storage.getDoctor();
    if (storedDoctor) {
      setDoctor(storedDoctor);
      setEditedDoctor(storedDoctor);
      return;
    }

    // If nothing in storage, use authDoctor from login
    if (authDoctor) {
      const doc: Doctor = {
        id: authDoctor.id,
        name: authDoctor.name,
        email: authDoctor.email || "",
        specialization: authDoctor.specialization || "Veterinary Medicine",
        clinicName: "PetCare Clinic",
        workingHours: "Mon-Fri 8:00 AM - 6:00 PM",
        contactInfo: authDoctor.phone || "",
      };
      setDoctor(doc);
      setEditedDoctor(doc);
      // Save to storage so it persists
      await storage.setDoctor(doc);
    } else {
      // Fallback to default
      await storage.setDoctor(defaultDoctor);
      setDoctor(defaultDoctor);
      setEditedDoctor(defaultDoctor);
    }
  };

  const handleSave = async () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    
    try {
      // Update in local storage
      await storage.setDoctor(editedDoctor);
      
      // Try to update in database via API (optional, don't fail if API isn't ready)
      if (authDoctor?.id) {
        try {
          const response = await fetch(`${getApiUrl()}/api/clinics/${authDoctor.id}`, {
            method: "PUT",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              name: editedDoctor.name,
              email: editedDoctor.email,
              phone: editedDoctor.contactInfo,
              specialization: editedDoctor.specialization,
            }),
          });

          if (response.ok) {
            console.log("✅ Profile saved to database");
          } else {
            console.warn("⚠️ Profile saved locally but API returned:", response.status);
          }
        } catch (apiError) {
          console.warn("⚠️ Could not reach API, but profile saved locally:", apiError);
        }
      }

      setDoctor(editedDoctor);
      setIsEditing(false);
      Alert.alert("Success", "Profile updated successfully!");
    } catch (error) {
      console.error("Error saving profile:", error);
      Alert.alert("Error", "Failed to save profile. Please try again.");
    }
  };

  const handleCancel = () => {
    setEditedDoctor(doctor);
    setIsEditing(false);
  };

  const handleLogout = () => {
    console.log("🔵 Logout button pressed");
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    
    // Use browser confirm on web
    if (window.confirm("Are you sure you want to logout?")) {
      console.log("🔴 Logout confirmed, calling logout function...");
      logout().then(() => {
        console.log("✅ Logout successful!");
      }).catch((error) => {
        console.error("❌ Logout error:", error);
        Alert.alert("Error", "Failed to logout. Please try again.");
      });
    } else {
      console.log("Logout cancelled");
    }
  };

  const handleThemeToggle = (value: boolean) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setThemeMode(value ? "dark" : "light");
  };

  const handleChangeClinicLogo = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Permission required', 'Allow access to photos to upload clinic logo.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      const uri = result.assets[0].uri;
      
      try {
        // Convert image to base64 for database storage
        const base64 = await uriToBase64(uri);
        const updated = { ...editedDoctor, photoUrl: base64 };
        
        setEditedDoctor(updated);
        setDoctor(updated);
        await storage.setDoctor(updated);
        
        // Try to sync with API
        if (authDoctor?.id) {
          try {
            const response = await fetch(`${getApiUrl()}/api/clinics/${authDoctor.id}`, {
              method: "PUT",
              headers: {
                "Content-Type": "application/json",
              },
              body: JSON.stringify({
                photoUrl: base64,
              }),
            });
            if (response.ok) {
              console.log("✅ Clinic logo saved to database");
            } else {
              console.warn("⚠️ Logo saved locally but API returned:", response.status);
            }
          } catch (apiError) {
            console.warn("⚠️ Could not reach API, but logo saved locally:", apiError);
          }
        }
        
        setShowPhotoMenu(false);
        Alert.alert('Success', 'Clinic logo uploaded and saved to database');
      } catch (error) {
        console.error('Error uploading clinic logo:', error);
        Alert.alert('Error', 'Failed to process clinic logo');
      }
    }
  };

  const handleRemoveClinicLogo = async () => {
    Alert.alert('Remove Logo', 'Do you want to remove this clinic logo?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove',
        style: 'destructive',
        onPress: async () => {
          const updated = { ...editedDoctor, photoUrl: undefined };
          setEditedDoctor(updated);
          setDoctor(updated);
          await storage.setDoctor(updated);
          
          // Try to sync with API
          if (authDoctor?.id) {
            try {
              await fetch(`${getApiUrl()}/api/clinics/${authDoctor.id}`, {
                method: "PUT",
                headers: {
                  "Content-Type": "application/json",
                },
                body: JSON.stringify({
                  photoUrl: null,
                }),
              });
            } catch (apiError) {
              console.warn("⚠️ Could not reach API", apiError);
            }
          }
          
          setShowPhotoMenu(false);
          Alert.alert('Success', 'Clinic logo removed');
        },
      },
    ]);
  };

  const handleEditLogo = () => {
    if (Platform.OS === 'web') {
      setShowPhotoMenu(true);
    } else {
      Alert.alert('Clinic Logo', 'Choose an option', [
        { text: 'Change Logo', onPress: handleChangeClinicLogo },
        { text: 'Remove Logo', onPress: handleRemoveClinicLogo, style: 'destructive' },
        { text: 'Cancel', style: 'cancel' },
      ]);
    }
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
            <ThemedTextInput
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
        paddingTop: Math.max(headerHeight, insets.top) + Spacing.xl,
        paddingBottom: tabBarHeight + Spacing.xl,
        paddingHorizontal: Spacing.lg,
      }}
      scrollIndicatorInsets={{ bottom: insets.bottom }}
    >
      <View style={styles.profileHeader}>
        <View style={styles.avatarContainer}>
          {editedDoctor.photoUrl ? (
            <Image
              source={{ uri: editedDoctor.photoUrl }}
              style={styles.avatar}
            />
          ) : (
            <Image
              source={require("../../assets/images/doctor-avatar.png")}
              style={styles.avatar}
            />
          )}
          {isEditing ? (
            <Pressable 
              onPress={handleEditLogo}
              style={[styles.editAvatarButton, { backgroundColor: theme.primary }]}
            >
              <Feather name="camera" size={16} color="#FFFFFF" />
            </Pressable>
          ) : null}
        </View>

        {/* PHOTO MENU (WEB ONLY) */}
        {showPhotoMenu && Platform.OS === 'web' && isEditing && (
          <View
            style={{
              backgroundColor: theme.backgroundDefault,
              borderRadius: BorderRadius.md,
              padding: Spacing.md,
              marginBottom: Spacing.md,
              marginTop: Spacing.md,
            }}
          >
            <Pressable
              onPress={() => {
                setShowPhotoMenu(false);
                handleChangeClinicLogo();
              }}
              style={{ paddingVertical: Spacing.sm }}
            >
              <ThemedText type="body">Change logo</ThemedText>
            </Pressable>

            <Pressable
              onPress={() => {
                setShowPhotoMenu(false);
                handleRemoveClinicLogo();
              }}
              style={{ paddingVertical: Spacing.sm }}
            >
              <ThemedText type="body" style={{ color: theme.danger }}>
                Remove logo
              </ThemedText>
            </Pressable>

            <Pressable
              onPress={() => setShowPhotoMenu(false)}
              style={{ paddingVertical: Spacing.sm }}
            >
              <ThemedText type="body" style={{ color: theme.textSecondary }}>
                Cancel
              </ThemedText>
            </Pressable>
          </View>
        )}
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
            <Button onPress={() => navigation.navigate('Staff' as never)} style={[styles.editButton, { marginBottom: Spacing.md }]}>Manage Staff</Button>
            <Button onPress={() => navigation.navigate('ArchivedItems' as never)} style={[styles.editButton, { marginBottom: Spacing.md }]}>Archived Items</Button>
            <Button onPress={() => setShowNetworkTest(true)} style={[styles.editButton, { marginBottom: Spacing.md, backgroundColor: '#0066cc' }]}>Network Test</Button>
            <Pressable 
              style={({ pressed }) => [
                styles.logoutButton,
                { opacity: pressed ? 0.6 : 1 }
              ]} 
              onPress={handleLogout}
            >
              <Feather name="log-out" size={18} color={theme.danger} />
              <ThemedText type="body" style={{ color: theme.danger, marginLeft: Spacing.sm }}>
                Logout
              </ThemedText>
            </Pressable>
          </>
        )}
      </View>

      <NetworkTestModal visible={showNetworkTest} onClose={() => setShowNetworkTest(false)} />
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
    justifyContent: "center",
    paddingVertical: Spacing.lg,
    paddingHorizontal: Spacing.lg,
    marginTop: Spacing.lg,
  },
});
