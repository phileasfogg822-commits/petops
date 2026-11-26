import React from 'react';
import { View, Pressable, Alert, Platform } from 'react-native';
import { ThemedText } from '@/components/ThemedText';
import { ThemedTextInput } from '@/components/ThemedTextInput';
import { Spacing, BorderRadius } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import type { Pet } from '@/types';
import { storage } from '@/lib/storage';
import { DateInput } from '@/components/DateInput';

type Props = {
  editedPet: Pet | null;
  isEditing: boolean;
  setIsEditing: React.Dispatch<React.SetStateAction<boolean>>;
  setEditedPet: (p: Pet | null) => void;
  handleSave: () => void;
  handleCancel: () => void;
  onNavigateToTab?: (tab: 'vaccinations') => void;
};

export default function PetInfoTab({
  editedPet,
  isEditing,
  setIsEditing,
  setEditedPet,
  handleSave,
  handleCancel,
  onNavigateToTab,
}: Props) {
  const { theme } = useTheme();

  const calculateAgeFromDob = (dobValue?: string) => {
    if (!dobValue) return '';
    const birthDate = new Date(dobValue);
    if (Number.isNaN(birthDate.getTime())) return '';

    const today = new Date();
    let years = today.getFullYear() - birthDate.getFullYear();
    let months = today.getMonth() - birthDate.getMonth();

    if (today.getDate() < birthDate.getDate()) {
      months -= 1;
    }
    if (months < 0) {
      years -= 1;
      months += 12;
    }

    if (years < 0) return '';
    if (years === 0) return `${months} month${months === 1 ? '' : 's'}`;
    if (months === 0) return `${years} year${years === 1 ? '' : 's'}`;
    return `${years} year${years === 1 ? '' : 's'} ${months} month${months === 1 ? '' : 's'}`;
  };

  if (!editedPet) return null;

  const confirmArchiveAction = async (isArchived: boolean, onConfirm: () => Promise<void>) => {
    const title = isArchived ? 'Restore Patient' : 'Archive Patient';
    const message = isArchived
      ? 'Restore this patient to active status?'
      : 'Archive this patient? They will be hidden from active lists.';

    if (Platform.OS === 'web' && typeof window !== 'undefined') {
      const ok = window.confirm(`${title}\n\n${message}`);
      if (ok) await onConfirm();
      return;
    }

    Alert.alert(title, message, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: isArchived ? 'Restore' : 'Archive',
        style: isArchived ? 'default' : 'destructive',
        onPress: () => {
          void onConfirm();
        },
      },
    ]);
  };

  return (
    <View>
      {/* 2-COLUMN LAYOUT FOR INFO */}
      <View
        style={{
          flexDirection: 'row',
          gap: Spacing.lg,
          flexWrap: 'wrap',
          marginBottom: Spacing.lg,
        }}
      >
        {/* LEFT COLUMN */}
        <View style={{ flex: 1, minWidth: 280 }}>
          {/* MICROCHIP ID */}
          <View style={{ marginBottom: Spacing.lg, backgroundColor: theme.backgroundDefault, borderRadius: BorderRadius.lg, padding: Spacing.md }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.xs }}>
              <ThemedText type="small" style={{ color: theme.textSecondary, fontWeight: '600' }}>
                Microchip ID{' '}
              </ThemedText>
              <ThemedText type="small" style={{ color: 'red', fontWeight: '700' }}>
                  *
              </ThemedText>
            </View>
            {isEditing ? (
              <ThemedTextInput
                value={editedPet.microchipId || ''}
                onChangeText={(t) => setEditedPet({ ...editedPet, microchipId: t })}
                placeholder="Microchip ID"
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
              <ThemedText type="body">{editedPet.microchipId || '—'}</ThemedText>
            )}
          </View>

          {/* PATIENT ID */}
          <View style={{ marginBottom: Spacing.lg, backgroundColor: theme.backgroundDefault, borderRadius: BorderRadius.lg, padding: Spacing.md }}>
            <ThemedText type="small" style={{ color: theme.textSecondary, marginBottom: Spacing.xs, fontWeight: '600' }}>
              Patient ID
            </ThemedText>
            <ThemedText type="body">{editedPet.number || editedPet.id}</ThemedText>
          </View>

          {/* REGISTRATION DATE */}
          <View style={{ marginBottom: Spacing.lg, backgroundColor: theme.backgroundDefault, borderRadius: BorderRadius.lg, padding: Spacing.md }}>
            <ThemedText type="small" style={{ color: theme.textSecondary, marginBottom: Spacing.xs, fontWeight: '600' }}>
              Registration Date
            </ThemedText>
            {isEditing ? (
              <DateInput
                value={editedPet.registrationDate || ''}
                onChangeText={(t) => setEditedPet({ ...editedPet, registrationDate: t } as Pet)}
                placeholder="YYYY-MM-DD"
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
              <ThemedText type="body">{editedPet.registrationDate || '—'}</ThemedText>
            )}
          </View>

          {/* OWNER NAME */}
          <View style={{ marginBottom: Spacing.lg, backgroundColor: theme.backgroundDefault, borderRadius: BorderRadius.lg, padding: Spacing.md }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.xs }}>
              <ThemedText type="small" style={{ color: theme.textSecondary, fontWeight: '600' }}>
                Owner Name{' '}
              </ThemedText>
              <ThemedText type="small" style={{ color: 'red', fontWeight: '700' }}>
                *
              </ThemedText>
            </View>
            {isEditing ? (
              <ThemedTextInput
                value={editedPet.owner || ''}
                onChangeText={(t) => setEditedPet({ ...editedPet, owner: t })}
                placeholder="Owner Name"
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
              <ThemedText type="body">{editedPet.owner || '—'}</ThemedText>
            )}
          </View>

          {/* OWNER PHONE */}
          <View style={{ marginBottom: Spacing.lg, backgroundColor: theme.backgroundDefault, borderRadius: BorderRadius.lg, padding: Spacing.md }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.xs }}>
              <ThemedText type="small" style={{ color: theme.textSecondary, fontWeight: '600' }}>
                Phone Number{' '}
              </ThemedText>
              <ThemedText type="small" style={{ color: 'red', fontWeight: '700' }}>
                *
              </ThemedText>
            </View>
            {isEditing ? (
              <ThemedTextInput
                value={editedPet.ownerPhone || ''}
                onChangeText={(t) => setEditedPet({ ...editedPet, ownerPhone: t })}
                placeholder="Phone Number"
                placeholderTextColor={theme.textSecondary}
                keyboardType="phone-pad"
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
              <ThemedText type="body">{editedPet.ownerPhone || '—'}</ThemedText>
            )}
          </View>


        </View>

        {/* RIGHT COLUMN */}
        <View style={{ flex: 1, minWidth: 280 }}>
          {/* DOB */}
          <View style={{ marginBottom: Spacing.lg, backgroundColor: theme.backgroundDefault, borderRadius: BorderRadius.lg, padding: Spacing.md }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.xs }}>
              <ThemedText type="small" style={{ color: theme.textSecondary, fontWeight: '600' }}>
                Date of Birth{' '}
              </ThemedText>
              <ThemedText type="small" style={{ color: 'red', fontWeight: '700' }}>
                  *
              </ThemedText>
            </View>
            {isEditing ? (
              <DateInput
                value={editedPet.dob || ''}
                onChangeText={(t) => setEditedPet({ ...editedPet, dob: t, age: calculateAgeFromDob(t) || editedPet.age } as Pet)}
                placeholder="YYYY-MM-DD"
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
              <ThemedText type="body">{editedPet.dob || '—'}</ThemedText>
            )}
          </View>

          {/* OWNER EMAIL */}
          <View style={{ marginBottom: Spacing.lg, backgroundColor: theme.backgroundDefault, borderRadius: BorderRadius.lg, padding: Spacing.md }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.xs }}>
              <ThemedText type="small" style={{ color: theme.textSecondary, fontWeight: '600' }}>
                Owner Email{' '}
              </ThemedText>
              <ThemedText type="small" style={{ color: 'red', fontWeight: '700' }}>
                  *
              </ThemedText>
            </View>
            {isEditing ? (
              <ThemedTextInput
                value={editedPet.ownerEmail || ''}
                onChangeText={(t) => setEditedPet({ ...editedPet, ownerEmail: t } as Pet)}
                placeholder="owner@example.com"
                placeholderTextColor={theme.textSecondary}
                keyboardType="email-address"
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
              <ThemedText type="body">{editedPet.ownerEmail || '—'}</ThemedText>
            )}
          </View>

          {/* OWNER ADDRESS */}
          <View style={{ marginBottom: Spacing.lg, backgroundColor: theme.backgroundDefault, borderRadius: BorderRadius.lg, padding: Spacing.md }}>
            <ThemedText type="small" style={{ color: theme.textSecondary, marginBottom: Spacing.xs, fontWeight: '600' }}>
              Owner Address
            </ThemedText>
            {isEditing ? (
              <>
                <ThemedTextInput
                  value={editedPet.ownerAddressStructured?.street || ''}
                  onChangeText={(t) =>
                    setEditedPet({
                      ...editedPet,
                      ownerAddressStructured: { ...(editedPet.ownerAddressStructured || {}), street: t },
                    } as Pet)
                  }
                  placeholder="Street"
                  placeholderTextColor={theme.textSecondary}
                  style={{
                    borderWidth: 1,
                    borderColor: theme.border,
                    borderRadius: BorderRadius.md,
                    paddingHorizontal: Spacing.md,
                    paddingVertical: Spacing.sm,
                    color: theme.text,
                    marginBottom: Spacing.sm,
                  }}
                />
                <ThemedTextInput
                  value={editedPet.ownerAddressStructured?.city || ''}
                  onChangeText={(t) =>
                    setEditedPet({
                      ...editedPet,
                      ownerAddressStructured: { ...(editedPet.ownerAddressStructured || {}), city: t },
                    } as Pet)
                  }
                  placeholder="City"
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
              </>
            ) : (
              <ThemedText type="body">
                {(editedPet.ownerAddressStructured &&
                  `${editedPet.ownerAddressStructured.street || ''}${
                    editedPet.ownerAddressStructured.city ? ', ' + editedPet.ownerAddressStructured.city : ''
                  }`) ||
                  editedPet.ownerAddress ||
                  '—'}
              </ThemedText>
            )}
          </View>

          {/* NEUTERED STATUS */}
          <View style={{ marginBottom: Spacing.lg, backgroundColor: theme.backgroundDefault, borderRadius: BorderRadius.lg, padding: Spacing.md }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.xs }}>
              <ThemedText type="small" style={{ color: theme.textSecondary, fontWeight: '600' }}>
                Neutered / Spayed{' '}
              </ThemedText>
              <ThemedText type="small" style={{ color: 'red', fontWeight: '700' }}>
                  *
              </ThemedText>
            </View>
            <Pressable
              onPress={() => setEditedPet({ ...editedPet, neutered: !editedPet.neutered } as Pet)}
              style={{
                paddingVertical: Spacing.sm,
                paddingHorizontal: Spacing.md,
                borderRadius: BorderRadius.md,
                backgroundColor: editedPet.neutered ? theme.successLight : theme.backgroundSecondary,
                alignItems: 'center',
              }}
            >
              <ThemedText type="small" style={{ color: editedPet.neutered ? theme.success : theme.text, fontWeight: '600' }}>
                {editedPet.neutered ? '✓ Yes' : 'No'}
              </ThemedText>
            </Pressable>
          </View>

          {/* VACCINATION STATUS */}
          <View style={{ marginBottom: Spacing.lg, backgroundColor: theme.backgroundDefault, borderRadius: BorderRadius.lg, padding: Spacing.md }}>
            <ThemedText type="small" style={{ color: theme.textSecondary, marginBottom: Spacing.xs, fontWeight: '600' }}>
              Vaccination Status
            </ThemedText>
            {isEditing ? (
              <View style={{ flexDirection: 'row', gap: Spacing.sm }}>
                <Pressable
                  onPress={() => setEditedPet({ ...editedPet, vaccinated: true } as Pet)}
                  style={{
                    flex: 1,
                    paddingVertical: Spacing.sm,
                    borderRadius: BorderRadius.md,
                    backgroundColor: editedPet.vaccinated ? theme.successLight : theme.backgroundSecondary,
                    alignItems: 'center',
                  }}
                >
                  <ThemedText type="small" style={{ color: editedPet.vaccinated ? theme.success : theme.text }}>
                    Yes
                  </ThemedText>
                </Pressable>
                <Pressable
                  onPress={() => setEditedPet({ ...editedPet, vaccinated: false } as Pet)}
                  style={{
                    flex: 1,
                    paddingVertical: Spacing.sm,
                    borderRadius: BorderRadius.md,
                    backgroundColor: editedPet.vaccinated === false ? theme.dangerLight : theme.backgroundSecondary,
                    alignItems: 'center',
                  }}
                >
                  <ThemedText type="small" style={{ color: editedPet.vaccinated === false ? theme.danger : theme.text }}>
                    No
                  </ThemedText>
                </Pressable>
              </View>
            ) : (
              <ThemedText type="body">{editedPet.vaccinated ? '✓ Vaccinated' : '⚠ Non-Vaccinated'}</ThemedText>
            )}
          </View>

          {/* WALK-IN CUSTOMER STATUS */}
          <View style={{ marginBottom: Spacing.lg, backgroundColor: theme.backgroundDefault, borderRadius: BorderRadius.lg, padding: Spacing.md }}>
            <ThemedText type="small" style={{ color: theme.textSecondary, marginBottom: Spacing.xs, fontWeight: '600' }}>
              Walk-In Customer
            </ThemedText>
            {isEditing ? (
              <View style={{ flexDirection: 'row', gap: Spacing.sm }}>
                <Pressable
                  onPress={() => setEditedPet({ ...editedPet, isWalkIn: true } as Pet)}
                  style={{
                    flex: 1,
                    paddingVertical: Spacing.sm,
                    borderRadius: BorderRadius.md,
                    backgroundColor: editedPet.isWalkIn ? theme.primaryLight : theme.backgroundSecondary,
                    alignItems: 'center',
                  }}
                >
                  <ThemedText type="small" style={{ color: editedPet.isWalkIn ? theme.primary : theme.text }}>
                    Yes
                  </ThemedText>
                </Pressable>
                <Pressable
                  onPress={() => setEditedPet({ ...editedPet, isWalkIn: false } as Pet)}
                  style={{
                    flex: 1,
                    paddingVertical: Spacing.sm,
                    borderRadius: BorderRadius.md,
                    backgroundColor: !editedPet.isWalkIn ? theme.primaryLight : theme.backgroundSecondary,
                    alignItems: 'center',
                  }}
                >
                  <ThemedText type="small" style={{ color: !editedPet.isWalkIn ? theme.primary : theme.text }}>
                    No
                  </ThemedText>
                </Pressable>
              </View>
            ) : (
              <ThemedText type="body">{editedPet.isWalkIn ? '✓ Walk-In Customer' : 'Registered Patient'}</ThemedText>
            )}
          </View>
        </View>
      </View>

      {/* FULL WIDTH SECTIONS */}

      {/* ARCHIVE */}
      <View style={{ marginBottom: Spacing.lg, backgroundColor: theme.backgroundDefault, borderRadius: BorderRadius.lg, padding: Spacing.md }}>
        <ThemedText type="body" style={{ fontWeight: '600', marginBottom: Spacing.md }}>
          Archive
        </ThemedText>
        <Pressable
          onPress={async () => {
            const isArchived = editedPet.status === 'archived';
            await confirmArchiveAction(isArchived, async () => {
              try {
                if (isArchived) {
                  await storage.restoreArchivedPet(editedPet.id);
                  setEditedPet({ ...editedPet, status: 'active' } as Pet);
                } else {
                  await storage.archivePet(editedPet.id);
                  setEditedPet({ ...editedPet, status: 'archived' } as Pet);
                }
              } catch (error) {
                console.error('Archive/restore failed', error);
                Alert.alert('Error', 'Unable to update archive status. Please try again.');
              }
            });
          }}
          style={{
            paddingVertical: Spacing.sm,
            paddingHorizontal: Spacing.md,
            borderRadius: BorderRadius.md,
            backgroundColor: editedPet.status === 'archived' ? theme.backgroundSecondary : theme.dangerLight,
            alignItems: 'center',
            alignSelf: 'flex-start',
          }}
        >
          <ThemedText type="small" style={{ color: editedPet.status === 'archived' ? theme.text : theme.danger, fontWeight: '600' }}>
            {editedPet.status === 'archived' ? 'Restore Patient' : 'Archive Patient'}
          </ThemedText>
        </Pressable>
      </View>
    </View>
  );
}
