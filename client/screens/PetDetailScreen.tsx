import React, { useState, useEffect } from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  Image,
  Pressable,
  TextInput, // 👈 ADD THIS
} from 'react-native';
import { Platform } from 'react-native';
import type { Diagnosis } from '@/types';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useHeaderHeight } from '@react-navigation/elements';
import { useRoute } from '@react-navigation/native';
import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import * as ImagePicker from 'expo-image-picker';
import { Alert } from 'react-native';

import { ThemedText } from '@/components/ThemedText';
import { Button } from '@/components/Button';
import { useTheme } from '@/hooks/useTheme';
import { Spacing, BorderRadius } from '@/constants/theme';
import { storage } from '@/lib/storage';
import type { Pet } from '@/types';

/* ---------------- TYPES ---------------- */

type TabType =
  | 'overview'
  | 'diagnosis'
  | 'rx'
  | 'procedures'
  | 'appointments'
  | 'billing';

/* ---------------- SCREEN ---------------- */

export default function PetDetailScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const { theme } = useTheme();
  const route = useRoute<any>();

  const { petId } = route.params;

  const [pet, setPet] = useState<Pet | null>(null);
  const [editedPet, setEditedPet] = useState<Pet | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [activeTab, setActiveTab] = useState<TabType>('overview');
  const [showPhotoMenu, setShowPhotoMenu] = useState(false);
  const [diagnoses, setDiagnoses] = useState<Diagnosis[]>([]);
  const [showAddDiagnosis, setShowAddDiagnosis] = useState(false);
  const [newDiagnosis, setNewDiagnosis] = useState('');
  const [newNotes, setNewNotes] = useState('');

  /* ---------------- LOAD DATA ---------------- */

  useEffect(() => {
    (async () => {
      const pets = await storage.getPets();
      const found = pets.find((p) => p.id === petId);
      if (found) {
        setPet(found);
        setEditedPet(found);
        const d = await storage.getDiagnoses(found.id);
        setDiagnoses(d);
        // 🔑 THIS WAS MISSING
      }
    })();
  }, [petId]);

  /* ---------------- ACTIONS ---------------- */

  const handleSave = async () => {
    if (!editedPet) return;
    await storage.updatePet(petId, editedPet);
    setPet(editedPet);
    setIsEditing(false);
  };

  const handleCancel = () => {
    setEditedPet(pet);
    setIsEditing(false);
  };

  const updateField = (field: keyof Pet, value: string) => {
    if (!editedPet) return;
    setEditedPet({ ...editedPet, [field]: value });
  };
  const handleChangePhoto = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Permission required', 'Allow access to photos to upload an image.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled && editedPet) {
      const uri = result.assets[0].uri;
      const updated = { ...editedPet, photoUrl: uri };

      setEditedPet(updated);
      setPet(updated);
      await storage.updatePet(petId, updated);
    }
  };

  const handleRemovePhoto = async () => {
    if (!editedPet) return;

    Alert.alert('Remove photo', 'Do you want to remove this pet photo?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove',
        style: 'destructive',
        onPress: async () => {
          const updated = { ...editedPet, photoUrl: undefined };
          setEditedPet(updated);
          setPet(updated);
          await storage.updatePet(petId, updated);
        },
      },
    ]);
  };

  const handleEditPhoto = () => {
    if (Platform.OS === 'web') {
      setShowPhotoMenu(true);
    } else {
      Alert.alert('Pet Photo', 'Choose an option', [
        { text: 'Change Photo', onPress: handleChangePhoto },
        { text: 'Remove Photo', onPress: handleRemovePhoto, style: 'destructive' },
        { text: 'Cancel', style: 'cancel' },
      ]);
    }
  };

  {
    isEditing && (
      <View style={styles.editActions}>
        <Button onPress={handleSave}>Save Changes</Button>

        <Pressable onPress={handleCancel} style={styles.cancelButton}>
          <ThemedText type="body" style={{ color: theme.textSecondary }}>
            Cancel
          </ThemedText>
        </Pressable>
      </View>
    );
  }

  /* ---------------- edit CONTENT ---------------- */
  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase();
  };

  const renderEditableField = (
    label: string,
    value: string | undefined,
    field: keyof Pet,
    icon: keyof typeof Feather.glyphMap,
    iconBg: string,
    iconColor: string,
    keyboardType: 'default' | 'phone-pad' | 'email-address' = 'default',
  ) => {
    return (
      <View style={{ marginBottom: Spacing.md }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 4 }}>
          <View
            style={{
              width: 28,
              height: 28,
              borderRadius: 8,
              backgroundColor: iconBg,
              alignItems: 'center',
              justifyContent: 'center',
              marginRight: 8,
            }}
          >
            <Feather name={icon} size={14} color={iconColor} />
          </View>

          <ThemedText type="small" style={{ color: theme.textSecondary }}>
            {label}
          </ThemedText>
        </View>

        {isEditing ? (
          <TextInput
            value={value}
            onChangeText={(text) =>
              editedPet && setEditedPet({ ...editedPet, [field]: text })
            }
            keyboardType={keyboardType}
            placeholder={label}
            placeholderTextColor={theme.textSecondary}
            style={{
              borderWidth: 1,
              borderColor: theme.border,
              borderRadius: BorderRadius.md,
              paddingHorizontal: Spacing.md,
              paddingVertical: Spacing.sm,
              color: theme.text,
            }}
          />
        ) : (
          <ThemedText type="body">{value || '—'}</ThemedText>
        )}
      </View>
    );
  };

  /* ---------------- TAB CONTENT ---------------- */

  const renderTabContent = () => {
    if (!pet || !editedPet) return null;

    if (activeTab === 'diagnosis') {
      return (
        <View style={styles.tabContent}>
          {/* ADD BUTTON */}
          <Pressable
            onPress={() => setShowAddDiagnosis(true)}
            style={{
              backgroundColor: theme.primary,
              padding: Spacing.md,
              borderRadius: BorderRadius.md,
              alignItems: 'center',
              marginBottom: Spacing.md,
            }}
          >
            <ThemedText type="body" style={{ color: '#fff' }}>
              + Add Diagnosis
            </ThemedText>
          </Pressable>

          {/* ADD FORM */}
          {showAddDiagnosis && (
            <View style={[styles.infoCard, { backgroundColor: theme.backgroundDefault }]}>
              <TextInput
                placeholder="Diagnosis"
                value={newDiagnosis}
                onChangeText={setNewDiagnosis}
                placeholderTextColor={theme.textSecondary}
                style={styles.input}
              />

              <TextInput
                placeholder="Notes (optional)"
                value={newNotes}
                onChangeText={setNewNotes}
                placeholderTextColor={theme.textSecondary}
                style={[styles.input, { height: 80 }]}
                multiline
              />

              <View style={{ flexDirection: 'row', marginTop: Spacing.sm }}>
                <Button
                  onPress={async () => {
                    if (!newDiagnosis.trim()) return;

                    const record: Diagnosis = {
                      id: Date.now().toString(),
                      petId: pet.id,
                      date: new Date().toISOString().split('T')[0],
                      diagnosis: newDiagnosis,
                      notes: newNotes,
                    };

                    await storage.addDiagnosis(record);
                    setDiagnoses((prev) => [...prev, record]);
                    setNewDiagnosis('');
                    setNewNotes('');
                    setShowAddDiagnosis(false);
                  }}
                >
                  Save
                </Button>

                <Pressable
                  onPress={() => setShowAddDiagnosis(false)}
                  style={{ marginLeft: Spacing.md }}
                >
                  <ThemedText type="body" style={{ color: theme.textSecondary }}>
                    Cancel
                  </ThemedText>
                </Pressable>
              </View>
            </View>
          )}

          {/* LIST */}
          {diagnoses.map((d) => (
            <View
              key={d.id}
              style={[styles.infoCard, { backgroundColor: theme.backgroundDefault }]}
            >
              <ThemedText type="small" style={{ color: theme.textSecondary }}>
                {d.date}
              </ThemedText>

              <ThemedText type="body" style={{ fontWeight: '600', marginTop: 4 }}>
                {d.diagnosis}
              </ThemedText>

              {d.notes ? (
                <ThemedText
                  type="small"
                  style={{ color: theme.textSecondary, marginTop: 4 }}
                >
                  {d.notes}
                </ThemedText>
              ) : null}
            </View>
          ))}

          {diagnoses.length === 0 && !showAddDiagnosis && (
            <View style={styles.emptyTab}>
              <ThemedText type="body" style={{ color: theme.textSecondary }}>
                No diagnosis added yet
              </ThemedText>
            </View>
          )}
        </View>
      );
    }

    return (
      <View style={styles.tabContent}>
        {/* OWNER CARD */}
        <View style={[styles.infoCard, { backgroundColor: theme.backgroundDefault }]}>
          <View style={styles.sectionHeader}>
            <ThemedText type="body" style={styles.sectionLabel}>
              Owner Information
            </ThemedText>

            <Pressable onPress={() => setIsEditing((p) => !p)}>
              <Feather name="edit-2" size={16} color={theme.primary} />
            </Pressable>
          </View>

          {renderEditableField(
            'Owner Name',
            editedPet.owner,
            'owner',
            'user',
            theme.primaryLight,
            theme.primary,
          )}

          {renderEditableField(
            'Phone',
            editedPet.ownerPhone,
            'ownerPhone',
            'phone',
            theme.successLight,
            theme.success,
            'phone-pad',
          )}

          {renderEditableField(
            'Email',
            editedPet.ownerEmail,
            'ownerEmail',
            'mail',
            theme.warningLight,
            theme.warning,
            'email-address',
          )}
        </View>

        {/* PET CARD */}
        <View style={[styles.infoCard, { backgroundColor: theme.backgroundDefault }]}>
          <ThemedText type="body" style={styles.sectionLabel}>
            Pet Details
          </ThemedText>

          {renderEditableField(
            'Pet Name',
            editedPet.name,
            'name',
            'heart',
            theme.dangerLight,
            theme.danger,
          )}

          {renderEditableField(
            'Breed',
            editedPet.breed,
            'breed',
            'tag',
            theme.primaryLight,
            theme.primary,
          )}

          {renderEditableField(
            'Age',
            editedPet.age,
            'age',
            'calendar',
            theme.successLight,
            theme.success,
          )}
        </View>

        {/* ACTIONS */}
        {isEditing && (
          <View style={styles.editActions}>
            <Button onPress={handleSave} style={styles.saveButton}>
              Save Changes
            </Button>

            <Pressable onPress={handleCancel} style={styles.cancelButton}>
              <ThemedText type="body" style={{ color: theme.textSecondary }}>
                Cancel
              </ThemedText>
            </Pressable>
          </View>
        )}
      </View>
    );
  };

  /* ---------------- LOADING ---------------- */

  if (!pet) {
    return (
      <View style={styles.loading}>
        <ThemedText>Loading…</ThemedText>
      </View>
    );
  }

  /* ---------------- TABS ---------------- */

  const tabs: { key: TabType; label: string; icon: any }[] = [
    { key: 'overview', label: 'Info', icon: 'info' },
    { key: 'diagnosis', label: 'Diagnosis', icon: 'activity' },
    { key: 'rx', label: 'Rx', icon: 'file-text' },
    { key: 'procedures', label: 'Procedures', icon: 'tool' },
    { key: 'appointments', label: 'Appointments', icon: 'calendar' },
    { key: 'billing', label: 'Billing', icon: 'credit-card' },
  ];

  /* ---------------- UI ---------------- */

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: theme.backgroundRoot }}
      contentContainerStyle={{
        paddingTop: headerHeight + Spacing.lg,
        paddingBottom: insets.bottom + Spacing.lg,
        paddingHorizontal: Spacing.lg,
      }}
    >
      {/* HEADER */}
      <View style={styles.header}>
        <View style={{ marginRight: Spacing.md }}>
          {pet.photoUrl ? (
            <Image source={{ uri: pet.photoUrl }} style={styles.avatar} />
          ) : (
            <View
              style={[
                styles.avatar,
                {
                  backgroundColor: theme.primaryLight,
                  alignItems: 'center',
                  justifyContent: 'center',
                },
              ]}
            >
              <ThemedText type="h3" style={{ color: theme.primary }}>
                {getInitials(pet.name)}
              </ThemedText>
            </View>
          )}

          {/* CAMERA BUTTON */}
          <Pressable
            onPress={handleEditPhoto}
            style={{
              position: 'absolute',
              bottom: 0,
              right: 0,
              width: 26,
              height: 26,
              borderRadius: 13,
              backgroundColor: theme.primary,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Feather name="camera" size={14} color="#fff" />
          </Pressable>
        </View>

        <View>
          <ThemedText type="h3">{pet.name}</ThemedText>
          <ThemedText type="small" style={{ color: theme.textSecondary }}>
            {pet.breed} • {pet.age}
          </ThemedText>
        </View>
      </View>

      {/* PHOTO MENU (WEB ONLY) */}
      {showPhotoMenu && Platform.OS === 'web' && (
        <View
          style={{
            backgroundColor: theme.backgroundDefault,
            borderRadius: BorderRadius.md,
            padding: Spacing.md,
            marginBottom: Spacing.md,
          }}
        >
          <Pressable
            onPress={() => {
              setShowPhotoMenu(false);
              handleChangePhoto();
            }}
            style={{ paddingVertical: Spacing.sm }}
          >
            <ThemedText type="body">Change photo</ThemedText>
          </Pressable>

          <Pressable
            onPress={() => {
              setShowPhotoMenu(false);
              handleRemovePhoto();
            }}
            style={{ paddingVertical: Spacing.sm }}
          >
            <ThemedText type="body" style={{ color: theme.danger }}>
              Remove photo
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

      {/* TABS */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View style={styles.tabs}>
          {tabs.map((tab) => (
            <Pressable
              key={tab.key}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                setActiveTab(tab.key);
              }}
              style={[
                styles.tab,
                activeTab === tab.key && { backgroundColor: theme.primary },
              ]}
            >
              <Feather
                name={tab.icon}
                size={14}
                color={activeTab === tab.key ? '#fff' : theme.textSecondary}
              />
              <ThemedText
                type="small"
                style={{
                  marginLeft: 6,
                  color: activeTab === tab.key ? '#fff' : theme.textSecondary,
                }}
              >
                {tab.label}
              </ThemedText>
            </Pressable>
          ))}
        </View>
      </ScrollView>

      {/* CONTENT */}
      <View style={{ marginTop: Spacing.lg }}>{renderTabContent()}</View>
    </ScrollView>
  );
}

/* ---------------- STYLES ---------------- */

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.xl,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: BorderRadius.lg,
    marginRight: Spacing.md,
  },
  tabs: {
    flexDirection: 'row',
    marginBottom: Spacing.lg,
  },
  tab: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    borderRadius: BorderRadius.md,
    marginRight: Spacing.sm,
    backgroundColor: '#00000010',
  },
  card: {
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    marginBottom: Spacing.lg,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  sectionLabel: {
    fontWeight: '600',
  },
  tabContent: {
    marginTop: Spacing.lg,
  },

  infoCard: {
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    marginBottom: Spacing.lg,
  },

  editActions: {
    marginTop: Spacing.sm,
  },

  saveButton: {
    marginBottom: Spacing.sm,
  },

  cancelButton: {
    alignItems: 'center',
    paddingVertical: Spacing.sm,
  },
  input: {
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    color: '#111827',
    marginBottom: Spacing.sm,
  },
});
