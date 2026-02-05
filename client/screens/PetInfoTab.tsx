import React, { useState, useEffect } from 'react';
import { View, Pressable, Image, Alert, Platform, ScrollView } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { ThemedText } from '@/components/ThemedText';
import { Button } from '@/components/Button';
import { ThemedTextInput } from '@/components/ThemedTextInput';
import { Spacing, BorderRadius } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import type { Pet } from '@/types';
import * as ImagePicker from 'expo-image-picker';
import { storage } from '@/lib/storage';
import sync from '@/lib/sync';
import { uriToBase64 } from '@/lib/imageUtils';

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
  const [staff, setStaff] = useState<string[]>([]);

  useEffect(() => {
    const loadStaff = async () => {
      const s = await storage.getStaff();
      const names = Array.isArray(s) ? s.map((x: any) => typeof x === 'string' ? x : x.name) : [];
      setStaff(names.length ? names : ['Dr. Sarah Johnson', 'Dr. Michael Chen']);
    };
    loadStaff();
  }, []);

  if (!editedPet) return null;

  const calculateAgeFromDob = (dob?: string) => {
    if (!dob) return editedPet.age || '—';
    const birth = new Date(dob);
    if (isNaN(birth.getTime())) return editedPet.age || '—';
    const diff = Date.now() - birth.getTime();
    const years = Math.floor(diff / (1000 * 60 * 60 * 24 * 365.25));
    return `${years} yr${years !== 1 ? 's' : ''}`;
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

    if (!result.canceled) {
      const uri = result.assets?.[0]?.uri;
      
      if (!uri) return;
      
      // Convert image to base64 for database storage
      try {
        const base64 = await uriToBase64(uri);
        const updated = { ...editedPet, photoUrl: base64 } as Pet;
        setEditedPet && setEditedPet(updated);
        
        // persist immediately so other lists see it
        try {
          await storage.updatePet(editedPet.id, { photoUrl: base64 });
          try { await sync.enqueueUpdate('pets', editedPet.id, { photoUrl: base64 }); } catch (e) { console.warn('enqueue pet photo update failed', e); }
          Alert.alert('Success', 'Photo uploaded and saved to database');
        } catch (e) {
          console.warn('Failed saving photo', e);
          Alert.alert('Error', 'Failed to save photo to database');
        }
      } catch (error) {
        console.error('Error converting image:', error);
        Alert.alert('Error', 'Failed to process image');
      }
    }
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
          <ThemedTextInput
            value={value}
            onChangeText={(text) => setEditedPet && setEditedPet({ ...editedPet, [field]: text } as Pet)}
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

  const renderToggle = (label: string, value: boolean | undefined, onToggle: () => void) => (
    <View style={{ marginBottom: Spacing.md }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 4 }}>
        <View style={{ width: 28, height: 28, borderRadius: 8, backgroundColor: theme.backgroundSecondary, alignItems: 'center', justifyContent: 'center', marginRight: 8 }}>
          <Feather name="info" size={14} color={theme.textSecondary} />
        </View>
        <ThemedText type="small" style={{ color: theme.textSecondary }}>{label}</ThemedText>
      </View>
      <Pressable onPress={onToggle} style={{ padding: Spacing.sm, borderRadius: BorderRadius.md, backgroundColor: value ? theme.primary : theme.backgroundSecondary, alignItems: 'center' }}>
        <ThemedText type="small" style={{ color: value ? theme.buttonText : theme.text }}>{value ? 'Yes' : 'No'}</ThemedText>
      </Pressable>
    </View>
  );

  return (
    <View style={{ marginTop: Spacing.lg }}>
      {/* PET PROFILE */}
      <View style={{ borderRadius: BorderRadius.lg, padding: Spacing.lg, marginBottom: Spacing.lg, backgroundColor: theme.backgroundDefault }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.md }}>
          <View style={{ marginRight: Spacing.md }}>
            {editedPet.photoUrl ? (
              <Image source={{ uri: editedPet.photoUrl }} style={{ width: 80, height: 80, borderRadius: BorderRadius.lg }} />
            ) : (
              <View style={{ width: 80, height: 80, borderRadius: BorderRadius.lg, backgroundColor: theme.primaryLight, alignItems: 'center', justifyContent: 'center' }}>
                <ThemedText type="h3" style={{ color: theme.primary }}>{editedPet.name ? editedPet.name.charAt(0).toUpperCase() : '—'}</ThemedText>
              </View>
            )}

            <Pressable onPress={handleChangePhoto} style={{ marginTop: Spacing.sm }}>
              <ThemedText type="small" style={{ color: theme.primary }}>Change photo</ThemedText>
            </Pressable>
          </View>

          <View style={{ flex: 1 }}>
            {renderEditableField('Pet Name', editedPet.name, 'name', 'heart', theme.dangerLight, theme.danger)}

            {isEditing ? (
              <View style={{ flexDirection: 'row', gap: Spacing.sm }}>
                <ThemedTextInput value={editedPet.species} onChangeText={(t) => setEditedPet({ ...editedPet, species: t as any } as Pet)} placeholder="Species" placeholderTextColor={theme.textSecondary} style={{ borderWidth: 1, borderColor: theme.border, borderRadius: BorderRadius.md, paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, color: theme.text, flex: 1 }} />
                <ThemedTextInput value={editedPet.breed} onChangeText={(t) => setEditedPet({ ...editedPet, breed: t } as Pet)} placeholder="Breed" placeholderTextColor={theme.textSecondary} style={{ borderWidth: 1, borderColor: theme.border, borderRadius: BorderRadius.md, paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, color: theme.text, flex: 1 }} />
              </View>
            ) : (
              <ThemedText type="small" style={{ color: theme.textSecondary }}>{editedPet.species} • {editedPet.breed}</ThemedText>
            )}

            <View style={{ marginTop: Spacing.sm }}>
              <ThemedText type="small" style={{ color: theme.textSecondary }}>Date of Birth</ThemedText>
              {isEditing ? (
                <ThemedTextInput value={editedPet.dob || ''} onChangeText={(t) => setEditedPet({ ...editedPet, dob: t } as Pet)} placeholder="YYYY-MM-DD" placeholderTextColor={theme.textSecondary} {...(Platform.OS === 'web' && { type: 'date' })} style={{ borderWidth: 1, borderColor: theme.border, borderRadius: BorderRadius.md, paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, color: theme.text }} />
              ) : (
                <ThemedText type="small" style={{ color: theme.textSecondary }}>{editedPet.dob || '—'}</ThemedText>
              )}

              <ThemedText type="small" style={{ marginTop: Spacing.xs, color: theme.textSecondary }}>Age: {calculateAgeFromDob(editedPet.dob)}</ThemedText>
            </View>
          </View>
          <View style={{ marginLeft: Spacing.md }}>
            <Pressable onPress={() => setIsEditing((p) => !p)}>
              <Feather name="edit-2" size={16} color={theme.primary} />
            </Pressable>
          </View>
        </View>

        <View style={{ marginTop: Spacing.md }}>
          {renderEditableField('Color / Markings', editedPet.color, 'color', 'hash', theme.backgroundSecondary, theme.text)}
          {renderEditableField('Microchip ID', editedPet.microchipId, 'microchipId', 'slack', theme.backgroundSecondary, theme.text)}
          {renderToggle('Neutered / Spayed', !!editedPet.neutered, () => setEditedPet({ ...editedPet, neutered: !editedPet.neutered } as Pet))}
          <View style={{ flexDirection: 'row', gap: Spacing.sm }}>
            <View style={{ flex: 1 }}>
              {renderEditableField('Weight', editedPet.weight ? String(editedPet.weight) : undefined, 'weight' as any, 'activity', theme.backgroundSecondary, theme.text)}
            </View>
            <View style={{ width: 110 }}>
              {isEditing ? (
                <ThemedTextInput value={editedPet.weightUnit || 'kg'} onChangeText={(t) => setEditedPet({ ...editedPet, weightUnit: t as any } as Pet)} placeholder="kg" placeholderTextColor={theme.textSecondary} style={{ borderWidth: 1, borderColor: theme.border, borderRadius: BorderRadius.md, paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, color: theme.text }} />
              ) : (
                <ThemedText type="small" style={{ color: theme.textSecondary }}>{editedPet.weight ? `${editedPet.weight} ${editedPet.weightUnit || 'kg'}` : '—'}</ThemedText>
              )}
            </View>
          </View>
          {/* Last Visit removed from Info tab per spec (visit history belongs to Appointments tab) */}
        </View>
      </View>

      {/* OWNER */}
      <View style={{ borderRadius: BorderRadius.lg, padding: Spacing.lg, marginBottom: Spacing.lg, backgroundColor: theme.backgroundDefault }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.md }}>
          <ThemedText type="body" style={{ fontWeight: '600' }}>Owner Information</ThemedText>
        </View>

        {renderEditableField('Owner Name', editedPet.owner, 'owner', 'user', theme.primaryLight, theme.primary)}
        {renderEditableField('Phone', editedPet.ownerPhone, 'ownerPhone', 'phone', theme.successLight, theme.success, 'phone-pad')}
        {renderEditableField('Email', editedPet.ownerEmail, 'ownerEmail', 'mail', theme.warningLight, theme.warning, 'email-address')}
        {/* Structured address - keep backward-compatible ownerAddress string, but prefer structured object */}
        {isEditing ? (
          <>
            <ThemedTextInput value={editedPet.ownerAddressStructured?.street || ''} onChangeText={(t) => setEditedPet({ ...editedPet, ownerAddressStructured: { ...(editedPet.ownerAddressStructured || {}), street: t } } as Pet)} placeholder="Street" placeholderTextColor={theme.textSecondary} style={{ borderWidth: 1, borderColor: theme.border, borderRadius: BorderRadius.md, paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, color: theme.text, marginBottom: Spacing.sm }} />
            <View style={{ flexDirection: 'row', gap: Spacing.sm }}>
              <ThemedTextInput value={editedPet.ownerAddressStructured?.city || ''} onChangeText={(t) => setEditedPet({ ...editedPet, ownerAddressStructured: { ...(editedPet.ownerAddressStructured || {}), city: t } } as Pet)} placeholder="City" placeholderTextColor={theme.textSecondary} style={{ borderWidth: 1, borderColor: theme.border, borderRadius: BorderRadius.md, paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, color: theme.text, flex: 1 }} />
              <ThemedTextInput value={editedPet.ownerAddressStructured?.state || ''} onChangeText={(t) => setEditedPet({ ...editedPet, ownerAddressStructured: { ...(editedPet.ownerAddressStructured || {}), state: t } } as Pet)} placeholder="State" placeholderTextColor={theme.textSecondary} style={{ borderWidth: 1, borderColor: theme.border, borderRadius: BorderRadius.md, paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, color: theme.text, width: 120 }} />
            </View>
            <View style={{ flexDirection: 'row', gap: Spacing.sm, marginTop: Spacing.sm }}>
              <ThemedTextInput value={editedPet.ownerAddressStructured?.postalCode || ''} onChangeText={(t) => setEditedPet({ ...editedPet, ownerAddressStructured: { ...(editedPet.ownerAddressStructured || {}), postalCode: t } } as Pet)} placeholder="Postal code" placeholderTextColor={theme.textSecondary} style={{ borderWidth: 1, borderColor: theme.border, borderRadius: BorderRadius.md, paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, color: theme.text, width: 140 }} />
              <ThemedTextInput value={editedPet.ownerAddressStructured?.country || ''} onChangeText={(t) => setEditedPet({ ...editedPet, ownerAddressStructured: { ...(editedPet.ownerAddressStructured || {}), country: t } } as Pet)} placeholder="Country" placeholderTextColor={theme.textSecondary} style={{ borderWidth: 1, borderColor: theme.border, borderRadius: BorderRadius.md, paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, color: theme.text, flex: 1 }} />
            </View>
          </>
        ) : (
          <ThemedText type="small" style={{ color: theme.textSecondary }}>{(editedPet.ownerAddressStructured && `${editedPet.ownerAddressStructured.street || ''}${editedPet.ownerAddressStructured.city ? ', ' + editedPet.ownerAddressStructured.city : ''}${editedPet.ownerAddressStructured.state ? ', ' + editedPet.ownerAddressStructured.state : ''}${editedPet.ownerAddressStructured.postalCode ? ' ' + editedPet.ownerAddressStructured.postalCode : ''}${editedPet.ownerAddressStructured.country ? ', ' + editedPet.ownerAddressStructured.country : ''}`) || editedPet.ownerAddress || '—'}</ThemedText>
        )}

        <View style={{ marginTop: Spacing.md }}>
          <ThemedText type="small" style={{ color: theme.textSecondary, marginBottom: Spacing.xs }}>Emergency Contact</ThemedText>
          {isEditing ? (
            <>
              <ThemedTextInput value={editedPet.emergencyContact?.name || ''} onChangeText={(t) => setEditedPet({ ...editedPet, emergencyContact: { ...(editedPet.emergencyContact || {}), name: t } } as Pet)} placeholder="Name" placeholderTextColor={theme.textSecondary} style={{ borderWidth: 1, borderColor: theme.border, borderRadius: BorderRadius.md, paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, color: theme.text, marginBottom: Spacing.sm }} />
              <ThemedTextInput value={editedPet.emergencyContact?.phone || ''} onChangeText={(t) => setEditedPet({ ...editedPet, emergencyContact: { ...(editedPet.emergencyContact || {}), phone: t } } as Pet)} placeholder="Phone" placeholderTextColor={theme.textSecondary} style={{ borderWidth: 1, borderColor: theme.border, borderRadius: BorderRadius.md, paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, color: theme.text }} />
            </>
          ) : (
            <ThemedText type="small" style={{ color: theme.textSecondary }}>{editedPet.emergencyContact?.name || '—'} • {editedPet.emergencyContact?.phone || '—'}</ThemedText>
          )}
        </View>
      </View>

      <View style={{ borderRadius: BorderRadius.lg, padding: Spacing.lg, marginBottom: Spacing.lg, backgroundColor: theme.backgroundDefault }}>
        <ThemedText type="body" style={{ fontWeight: '600', marginBottom: Spacing.md }}>Archive</ThemedText>
        <Pressable
          onPress={async () => {
            const isArchived = editedPet.status === 'archived';
            Alert.alert(
              isArchived ? 'Restore Patient' : 'Archive Patient',
              isArchived ? 'Restore this patient to active status?' : 'Archive this patient? They will be hidden from active lists.',
              [
                { text: 'Cancel', style: 'cancel' },
                {
                  text: isArchived ? 'Restore' : 'Archive',
                  style: isArchived ? 'default' : 'destructive',
                  onPress: async () => {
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
                  },
                },
              ],
            );
          }}
          style={{ padding: Spacing.md, borderRadius: BorderRadius.md, backgroundColor: editedPet.status === 'archived' ? theme.backgroundSecondary : theme.dangerLight, alignItems: 'center' }}
        >
          <ThemedText type="body" style={{ color: editedPet.status === 'archived' ? theme.text : theme.danger, fontWeight: '600' }}>
            {editedPet.status === 'archived' ? 'Restore Patient' : 'Archive Patient'}
          </ThemedText>
        </Pressable>
      </View>

      {/* ADMINISTRATIVE METADATA */}
      <View style={{ borderRadius: BorderRadius.lg, padding: Spacing.lg, marginBottom: Spacing.lg, backgroundColor: theme.backgroundDefault }}>
        <ThemedText type="body" style={{ fontWeight: '600' }}>Administrative</ThemedText>
        <View style={{ marginTop: Spacing.sm }}>
          <ThemedText type="small" style={{ color: theme.textSecondary, marginBottom: Spacing.xs }}>Patient ID</ThemedText>
          <ThemedText type="small">{editedPet.number || editedPet.id}</ThemedText>

          <ThemedText type="small" style={{ color: theme.textSecondary, marginTop: Spacing.sm }}>Registration Date</ThemedText>
          {isEditing ? (
            <ThemedTextInput value={editedPet.registrationDate || ''} onChangeText={(t) => setEditedPet({ ...editedPet, registrationDate: t } as Pet)} placeholder="YYYY-MM-DD" placeholderTextColor={theme.textSecondary} {...(Platform.OS === 'web' && { type: 'date' })} style={{ borderWidth: 1, borderColor: theme.border, borderRadius: BorderRadius.md, paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, color: theme.text }} />
          ) : (
            <ThemedText type="small" style={{ color: theme.textSecondary }}>{editedPet.registrationDate || '—'}</ThemedText>
          )}

          <ThemedText type="small" style={{ color: theme.textSecondary, marginTop: Spacing.sm }}>Assigned Clinic / Branch</ThemedText>
          {isEditing ? (
            <ThemedTextInput value={editedPet.clinic || ''} onChangeText={(t) => setEditedPet({ ...editedPet, clinic: t } as Pet)} placeholder="Clinic / Branch" placeholderTextColor={theme.textSecondary} style={{ borderWidth: 1, borderColor: theme.border, borderRadius: BorderRadius.md, paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, color: theme.text }} />
          ) : (
            <ThemedText type="small" style={{ color: theme.textSecondary }}>{editedPet.clinic || '—'}</ThemedText>
          )}

          <ThemedText type="small" style={{ color: theme.textSecondary, marginTop: Spacing.sm }}>Assigned Veterinarian</ThemedText>
          {isEditing ? (
            <>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: Spacing.sm, marginBottom: Spacing.sm }}>
                {staff.map((s) => (
                  <Pressable key={s} onPress={() => setEditedPet({ ...editedPet, assignedVet: { ...(editedPet.assignedVet || {}), name: s } } as Pet)} style={{ paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, borderRadius: BorderRadius.md, marginRight: Spacing.sm, backgroundColor: editedPet.assignedVet?.name === s ? theme.primary : theme.backgroundSecondary }}>
                    <ThemedText type="small" style={{ color: editedPet.assignedVet?.name === s ? theme.buttonText : theme.text }}>{s}</ThemedText>
                  </Pressable>
                ))}
              </ScrollView>
              {editedPet.assignedVet?.name ? <ThemedText type="small" style={{ color: theme.textSecondary, marginTop: 4 }}>Selected: {editedPet.assignedVet.name}</ThemedText> : null}
            </>
          ) : (
            <ThemedText type="small" style={{ color: theme.textSecondary }}>{editedPet.assignedVet?.name || '—'}</ThemedText>
          )}

          <ThemedText type="small" style={{ color: theme.textSecondary, marginTop: Spacing.sm }}>Status</ThemedText>
          {isEditing ? (
            <View style={{ flexDirection: 'row', marginTop: Spacing.xs }}>
              {['active', 'inactive', 'archived', 'deceased'].map((s) => (
                <Pressable key={s} onPress={() => setEditedPet({ ...editedPet, status: s as any } as Pet)} style={{ padding: Spacing.sm, borderRadius: BorderRadius.md, backgroundColor: editedPet.status === s ? theme.primary : theme.backgroundSecondary, marginRight: Spacing.sm }}>
                  <ThemedText type="small" style={{ color: editedPet.status === s ? theme.buttonText : theme.text }}>{s}</ThemedText>
                </Pressable>
              ))}
            </View>
          ) : (
            <ThemedText type="small" style={{ color: theme.textSecondary }}>{editedPet.status || 'active'}</ThemedText>
          )}
        </View>
      </View>

      {/* MEDICAL FLAGS */}
      <View style={{ borderRadius: BorderRadius.lg, padding: Spacing.lg, marginBottom: Spacing.lg, backgroundColor: theme.backgroundDefault }}>
        <ThemedText type="body" style={{ fontWeight: '600', marginBottom: Spacing.md }}>Medical Flags & Alerts</ThemedText>
        
        {/* Allergies, Chronic Conditions, Behavioral Warnings */}
        {isEditing ? (
          <>
            <ThemedTextInput value={(editedPet.allergies || []).join(', ')} onChangeText={(t) => setEditedPet({ ...editedPet, allergies: t.split(',').map(s => s.trim()).filter(Boolean) } as Pet)} placeholder="Allergies (comma separated)" placeholderTextColor={theme.textSecondary} style={{ borderWidth: 1, borderColor: theme.border, borderRadius: BorderRadius.md, paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, color: theme.text, marginBottom: Spacing.sm }} />
            <ThemedTextInput value={(editedPet.chronicConditions || []).join(', ')} onChangeText={(t) => setEditedPet({ ...editedPet, chronicConditions: t.split(',').map(s => s.trim()).filter(Boolean) } as Pet)} placeholder="Chronic conditions" placeholderTextColor={theme.textSecondary} style={{ borderWidth: 1, borderColor: theme.border, borderRadius: BorderRadius.md, paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, color: theme.text, marginBottom: Spacing.sm }} />
            <ThemedTextInput value={(editedPet.behavioralWarnings || []).join(', ')} onChangeText={(t) => setEditedPet({ ...editedPet, behavioralWarnings: t.split(',').map(s => s.trim()).filter(Boolean) } as Pet)} placeholder="Behavioral warnings" placeholderTextColor={theme.textSecondary} style={{ borderWidth: 1, borderColor: theme.border, borderRadius: BorderRadius.md, paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, color: theme.text, marginBottom: Spacing.md }} />
          </>
        ) : (
          <>
            <ThemedText type="small" style={{ color: theme.textSecondary, marginBottom: Spacing.xs }}>Allergies: {(editedPet.allergies || []).join(', ') || '—'}</ThemedText>
            <ThemedText type="small" style={{ color: theme.textSecondary, marginBottom: Spacing.xs }}>Chronic: {(editedPet.chronicConditions || []).join(', ') || '—'}</ThemedText>
            <ThemedText type="small" style={{ color: theme.textSecondary, marginBottom: Spacing.md }}>Behavioral: {(editedPet.behavioralWarnings || []).join(', ') || '—'}</ThemedText>
          </>
        )}

        {/* Vaccination Status */}
        <View style={{ marginBottom: Spacing.md }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.sm }}>
            <Feather name="shield" size={16} color={theme.primary} style={{ marginRight: Spacing.sm }} />
            <ThemedText type="small" style={{ color: theme.textSecondary, fontWeight: '600' }}>Vaccination Status</ThemedText>
          </View>
          {isEditing ? (
            <View style={{ flexDirection: 'row', gap: Spacing.sm }}>
              <Pressable
                onPress={() => setEditedPet({ ...editedPet, vaccinated: true } as Pet)}
                style={{
                  flex: 1,
                  padding: Spacing.sm,
                  borderRadius: BorderRadius.md,
                  backgroundColor: editedPet.vaccinated ? theme.primary : theme.backgroundSecondary,
                  alignItems: 'center',
                }}
              >
                <ThemedText type="small" style={{ color: editedPet.vaccinated ? theme.buttonText : theme.text }}>Vaccinated</ThemedText>
              </Pressable>
              <Pressable
                onPress={() => setEditedPet({ ...editedPet, vaccinated: false } as Pet)}
                style={{
                  flex: 1,
                  padding: Spacing.sm,
                  borderRadius: BorderRadius.md,
                  backgroundColor: editedPet.vaccinated === false ? theme.danger : theme.backgroundSecondary,
                  alignItems: 'center',
                }}
              >
                <ThemedText type="small" style={{ color: editedPet.vaccinated === false ? theme.buttonText : theme.text }}>Non-Vaccinated</ThemedText>
              </Pressable>
            </View>
          ) : (
            <Pressable
              onPress={() => onNavigateToTab?.('vaccinations')}
              style={{
                padding: Spacing.sm,
                borderRadius: BorderRadius.md,
                backgroundColor: editedPet.vaccinated ? theme.successLight : theme.warningLight,
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <ThemedText type="small" style={{ color: editedPet.vaccinated ? theme.success : theme.warning, fontWeight: '600' }}>
                {editedPet.vaccinated ? '✓ Vaccinated' : '⚠ Non-Vaccinated'}
              </ThemedText>
              <Feather name="chevron-right" size={16} color={editedPet.vaccinated ? theme.success : theme.warning} />
            </Pressable>
          )}
          <ThemedText type="small" style={{ color: theme.textSecondary, marginTop: Spacing.xs, fontSize: 11 }}>
            Tap to view vaccination history
          </ThemedText>
        </View>

        {/* Deworming */}
        <View style={{ marginBottom: Spacing.md }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.sm }}>
            <Feather name="alert-circle" size={16} color={theme.warning} style={{ marginRight: Spacing.sm }} />
            <ThemedText type="small" style={{ color: theme.textSecondary, fontWeight: '600' }}>Deworming Status</ThemedText>
          </View>
          <Pressable
            onPress={() => onNavigateToTab?.('vaccinations')}
            style={{
              padding: Spacing.sm,
              borderRadius: BorderRadius.md,
              backgroundColor: theme.backgroundSecondary,
              flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <View style={{ flex: 1 }}>
              <ThemedText type="small" style={{ color: theme.text, fontWeight: '600' }}>
                Last Dewormed: {editedPet.dewormingLastDate || '—'}
              </ThemedText>
              {editedPet.dewormingNotes && (
                <ThemedText type="small" style={{ color: theme.textSecondary, marginTop: Spacing.xs }}>
                  {editedPet.dewormingNotes}
                </ThemedText>
              )}
            </View>
            <Feather name="chevron-right" size={16} color={theme.text} />
          </Pressable>
          <ThemedText type="small" style={{ color: theme.textSecondary, marginTop: Spacing.xs, fontSize: 11 }}>
            Tap to edit deworming details
          </ThemedText>
        </View>
      </View>

      {/* Insurance intentionally omitted from Info tab per spec */}

      {isEditing && (
        <View style={{ marginTop: Spacing.sm }}>
          <Button onPress={handleSave} style={{ marginBottom: Spacing.sm }}>Save Changes</Button>
          <Pressable onPress={handleCancel} style={{ alignItems: 'center', paddingVertical: Spacing.sm }}>
            <ThemedText type="body" style={{ color: theme.textSecondary }}>Cancel</ThemedText>
          </Pressable>
        </View>
      )}
    </View>
  );
}
