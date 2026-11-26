import React, { useState, useEffect } from 'react';
import { View, Modal, Pressable, ScrollView, Alert } from 'react-native';
import { ThemedText } from '@/components/ThemedText';
import { Button } from '@/components/Button';
import { useTheme } from '@/hooks/useTheme';
import { Spacing, BorderRadius } from '@/constants/theme';
import { Feather } from '@expo/vector-icons';
import * as Print from 'expo-print';
import { generateProfessionalPrintHTML, ClinicInfo } from '@/lib/professionalPrintTemplate';
import { ThemedTextInput } from '@/components/ThemedTextInput';

// Simple date formatter
function formatDate(date: Date, pattern: string = 'yyyy-MM-dd HH:mm:ss'): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const seconds = String(date.getSeconds()).padStart(2, '0');
  
  if (pattern === 'yyyy-MM-dd HH:mm:ss') {
    return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
  }
  return date.toISOString();
}

export interface ViewRecordModalProps {
  visible: boolean;
  title: string;
  recordType: 'diagnosis' | 'prescription' | 'procedure' | 'vaccination' | 'appointment' | 'bill';
  record: any;
  petDetails: {
    name: string;
    age?: string;
    breed?: string;
    type?: string;
  };
  ownerDetails?: {
    name?: string;
    contact?: string;
  };
  doctorName: string;
  editableFields: {
    label: string;
    key: string;
    type?: 'text' | 'textarea' | 'number' | 'date' | 'time';
  }[];
  printContentGenerator?: (record: any) => string;
  onClose: () => void;
  onUpdate?: (updatedRecord: any) => Promise<void>;
  onPrint?: (record: any) => Promise<void>;
  clinicInfo?: ClinicInfo;
}

export function ViewRecordModal({
  visible,
  title,
  recordType,
  record,
  petDetails,
  ownerDetails,
  doctorName,
  editableFields,
  printContentGenerator,
  onClose,
  onUpdate,
  onPrint,
  clinicInfo,
}: ViewRecordModalProps) {
  const { theme } = useTheme();
  const [isEditing, setIsEditing] = useState(false);
  const [editedRecord, setEditedRecord] = useState(record || {});
  const [timestamps, setTimestamps] = useState<{ [key: string]: string }>({});

  // Update editedRecord when record prop changes
  useEffect(() => {
    if (record) {
      setEditedRecord(record);
    }
  }, [record]);

  const handleFieldChange = (key: string, value: any) => {
    setEditedRecord((prev: any) => ({
      ...prev,
      [key]: value,
    }));
    // Add timestamp for this field update
    setTimestamps((prev) => ({
      ...prev,
      [key]: formatDate(new Date(), 'yyyy-MM-dd HH:mm:ss'),
    }));
  };

  const handleUpdate = async () => {
    try {
      if (onUpdate) {
        // Add timestamps metadata to record
        const recordWithTimestamps = {
          ...editedRecord,
          _lastUpdated: formatDate(new Date(), 'yyyy-MM-dd HH:mm:ss'),
          _fieldTimestamps: timestamps,
        };
        await onUpdate(recordWithTimestamps);
        setIsEditing(false);
        Alert.alert('Success', 'Record updated successfully');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to update record');
      console.error(error);
    }
  };


  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' }}>
        <Pressable style={{ flex: 1 }} onPress={onClose} />
        
        <View
          style={{
            backgroundColor: theme.backgroundRoot,
            borderTopLeftRadius: BorderRadius.lg,
            borderTopRightRadius: BorderRadius.lg,
            maxHeight: '90%',
            paddingBottom: Spacing.lg,
          }}
        >
          {/* Modal Header */}
          <View
            style={{
              paddingHorizontal: Spacing.lg,
              paddingVertical: Spacing.md,
              borderBottomWidth: 1,
              borderBottomColor: theme.border,
              flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <ThemedText type="h3">{title}</ThemedText>
            <Pressable onPress={onClose}>
              <Feather name="x" size={24} color={theme.text} />
            </Pressable>
          </View>

          {/* Content */}
          <ScrollView style={{ flex: 1, paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md }}>
            {/* Pet & Owner Info */}
            <View style={{ backgroundColor: theme.backgroundSecondary, borderRadius: BorderRadius.md, padding: Spacing.md, marginBottom: Spacing.md }}>
              <ThemedText type="body" style={{ fontWeight: '600', marginBottom: Spacing.sm }}>
                Patient & Owner Information
              </ThemedText>
              <View style={{ gap: Spacing.sm }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                  <ThemedText type="small" style={{ color: theme.textSecondary }}>Pet Name:</ThemedText>
                  <ThemedText type="small" style={{ fontWeight: '600' }}>{petDetails.name}</ThemedText>
                </View>
                {petDetails.age && (
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                    <ThemedText type="small" style={{ color: theme.textSecondary }}>Age:</ThemedText>
                    <ThemedText type="small" style={{ fontWeight: '600' }}>{petDetails.age}</ThemedText>
                  </View>
                )}
                {petDetails.type && (
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                    <ThemedText type="small" style={{ color: theme.textSecondary }}>Type:</ThemedText>
                    <ThemedText type="small" style={{ fontWeight: '600' }}>{petDetails.type}</ThemedText>
                  </View>
                )}
                {petDetails.breed && (
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                    <ThemedText type="small" style={{ color: theme.textSecondary }}>Breed:</ThemedText>
                    <ThemedText type="small" style={{ fontWeight: '600' }}>{petDetails.breed}</ThemedText>
                  </View>
                )}
                {ownerDetails?.name && (
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                    <ThemedText type="small" style={{ color: theme.textSecondary }}>Owner:</ThemedText>
                    <ThemedText type="small" style={{ fontWeight: '600' }}>{ownerDetails.name}</ThemedText>
                  </View>
                )}
                {ownerDetails?.contact && (
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                    <ThemedText type="small" style={{ color: theme.textSecondary }}>Contact:</ThemedText>
                    <ThemedText type="small" style={{ fontWeight: '600' }}>{ownerDetails.contact}</ThemedText>
                  </View>
                )}
              </View>
            </View>

            {/* Doctor Info */}
            <View style={{ backgroundColor: theme.backgroundSecondary, borderRadius: BorderRadius.md, padding: Spacing.md, marginBottom: Spacing.md }}>
              <ThemedText type="body" style={{ fontWeight: '600' }}>
                Attending Veterinarian: <ThemedText style={{ color: theme.primary }}>{doctorName}</ThemedText>
              </ThemedText>
            </View>

            {/* Editable Fields */}
            {editableFields && editableFields.length > 0 && editableFields.map((field) => (
              <View key={field.key} style={{ marginBottom: Spacing.md }}>
                <ThemedText type="small" style={{ color: theme.textSecondary, marginBottom: Spacing.xs }}>
                  {field.label}
                  {timestamps[field.key] && (
                    <ThemedText type="small" style={{ color: theme.success, fontStyle: 'italic' }}>
                      {' '}(updated: {timestamps[field.key]})
                    </ThemedText>
                  )}
                </ThemedText>
                {isEditing ? (
                  field.type === 'textarea' ? (
                    <ThemedTextInput
                      style={{
                        borderRadius: BorderRadius.md,
                        padding: Spacing.md,
                        minHeight: 100,
                        textAlignVertical: 'top',
                        fontFamily: 'System',
                      }}
                      multiline
                      numberOfLines={4}
                      placeholder={field.label}
                      placeholderTextColor={theme.textSecondary}
                      value={String(editedRecord[field.key] || '')}
                      onChangeText={(value) => handleFieldChange(field.key, value)}
                    />
                  ) : (
                    <ThemedTextInput
                      style={{
                        borderRadius: BorderRadius.md,
                        padding: Spacing.md,
                      }}
                      placeholder={field.label}
                      placeholderTextColor={theme.textSecondary}
                      value={String(editedRecord[field.key] || '')}
                      onChangeText={(value) => handleFieldChange(field.key, value)}
                      keyboardType={field.type === 'number' ? 'numeric' : 'default'}
                    />
                  )
                ) : (
                  <View
                    style={{
                      borderWidth: 1,
                      borderColor: theme.border,
                      borderRadius: BorderRadius.md,
                      padding: Spacing.md,
                      backgroundColor: theme.backgroundDefault,
                    }}
                  >
                    <ThemedText type="body">
                      {editedRecord && editedRecord[field.key] ? String(editedRecord[field.key]) : '—'}
                    </ThemedText>
                  </View>
                )}
              </View>
            ))}
          </ScrollView>

          {/* Bottom Buttons */}
          <View
            style={{
              flexDirection: 'row',
              gap: Spacing.md,
              paddingHorizontal: Spacing.lg,
              paddingTop: Spacing.md,
              borderTopWidth: 1,
              borderTopColor: theme.border,
            }}
          >
            {!isEditing ? (
              <>
                <Button onPress={() => setIsEditing(true)} style={{ flex: 1 }}>
                  Edit
                </Button>
                <Button onPress={onClose} variant="secondary" style={{ flex: 1 }}>
                  Close
                </Button>
              </>
            ) : (
              <>
                <Pressable
                  onPress={handleUpdate}
                  style={{
                    flex: 1,
                    minHeight: 50,
                    paddingVertical: Spacing.md,
                    borderRadius: BorderRadius.md,
                    backgroundColor: theme.success,
                    borderWidth: 1,
                    borderColor: theme.success,
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <ThemedText type="body" style={{ color: '#fff', fontWeight: '600' }}>
                    Update
                  </ThemedText>
                </Pressable>
                <Button
                  onPress={() => {
                    setIsEditing(false);
                    setEditedRecord(record);
                    setTimestamps({});
                  }}
                  variant="secondary"
                  style={{ flex: 1 }}
                >
                  Cancel
                </Button>
              </>
            )}
          </View>
        </View>
      </View>
    </Modal>
  );
}
