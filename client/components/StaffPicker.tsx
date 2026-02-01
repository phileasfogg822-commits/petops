import React, { useEffect, useState } from 'react';
import { View, Modal, Pressable, FlatList, TextInput } from 'react-native';
import { ThemedText } from '@/components/ThemedText';
import { useTheme } from '@/hooks/useTheme';
import { Spacing, BorderRadius } from '@/constants/theme';
import { getApiUrl } from '@/lib/query-client';
import type { Staff } from '@/types';
import { Feather } from '@expo/vector-icons';

type Props = {
  value?: string;
  onChange: (name: string) => void;
  placeholder?: string;
};

const DEFAULT_STAFF: Staff[] = [
  { id: '1', name: 'Dr. Sarah Johnson', role: 'veterinarian', clinicId: 'default' },
  { id: '2', name: 'Dr. Michael Chen', role: 'veterinarian', clinicId: 'default' },
  { id: '3', name: 'Nurse Emily', role: 'nurse', clinicId: 'default' },
  { id: '4', name: 'Nurse James', role: 'nurse', clinicId: 'default' },
];

export default function StaffPicker({ value, onChange, placeholder }: Props) {
  const { theme } = useTheme();
  const [open, setOpen] = useState(false);
  const [staff, setStaff] = useState<Staff[]>([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [useManualInput, setUseManualInput] = useState(false);
  const [manualValue, setManualValue] = useState('');

  useEffect(() => { load(); }, []);
  
  const load = async () => {
    try {
      setLoading(true);
      setError(null);
      console.log('[StaffPicker] Fetching staff from:', `${getApiUrl()}/api/staff`);
      
      const response = await fetch(`${getApiUrl()}/api/staff`, { 
        method: 'GET',
        headers: { 'Content-Type': 'application/json' }
      });
      
      console.log('[StaffPicker] Response status:', response.status);
      
      if (response.ok) {
        const data = await response.json();
        console.log('[StaffPicker] Staff data loaded:', data);
        setStaff(Array.isArray(data) && data.length > 0 ? data : DEFAULT_STAFF);
      } else {
        console.warn(`[StaffPicker] API returned ${response.status}: ${response.statusText}`);
        setError(`Failed to load staff (${response.status}). Using defaults.`);
        setStaff(DEFAULT_STAFF);
      }
    } catch (error) {
      console.error('[StaffPicker] Error loading staff:', error);
      setError('Unable to connect to staff database. Using defaults.');
      setStaff(DEFAULT_STAFF);
    } finally {
      setLoading(false);
    }
  };

  const filtered = useManualInput 
    ? [] 
    : staff.filter(s => (s.name || '').toLowerCase().includes(query.toLowerCase()) || (s.role || '').toLowerCase().includes(query.toLowerCase()));

  const handleSelect = (name: string) => {
    onChange(name);
    setOpen(false);
    setManualValue('');
    setUseManualInput(false);
  };

  const handleManualSave = () => {
    if (manualValue.trim()) {
      handleSelect(manualValue.trim());
    }
  };

  return (
    <>
      <Pressable onPress={() => setOpen(true)} style={{ padding: Spacing.sm, borderRadius: BorderRadius.md, backgroundColor: theme.backgroundSecondary }}>
        <ThemedText type="small" style={{ color: value ? theme.text : theme.textSecondary }}>{value || placeholder || 'Select staff'}</ThemedText>
      </Pressable>

      <Modal visible={open} transparent animationType="slide" onRequestClose={() => { setOpen(false); setUseManualInput(false); setManualValue(''); }}>
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', padding: Spacing.lg }}>
          <View style={{ backgroundColor: theme.backgroundRoot, borderRadius: BorderRadius.lg, maxHeight: '80%', padding: Spacing.md }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <ThemedText type="h3">Select Staff</ThemedText>
              <Pressable onPress={() => { setOpen(false); setUseManualInput(false); setManualValue(''); }}><Feather name="x" size={20} color={theme.text} /></Pressable>
            </View>

            {error && (
              <View style={{ backgroundColor: theme.danger + '20', borderRadius: BorderRadius.md, padding: Spacing.sm, marginTop: Spacing.sm, borderLeftWidth: 3, borderLeftColor: theme.danger }}>
                <ThemedText type="small" style={{ color: theme.danger }}>{error}</ThemedText>
              </View>
            )}

            {useManualInput ? (
              <View style={{ marginTop: Spacing.md }}>
                <ThemedText type="small" style={{ marginBottom: Spacing.sm, color: theme.textSecondary }}>Enter staff name manually:</ThemedText>
                <TextInput 
                  placeholder="e.g., Dr. Name or Nurse Name" 
                  value={manualValue} 
                  onChangeText={setManualValue} 
                  placeholderTextColor={theme.textSecondary} 
                  style={{ borderWidth: 1, borderColor: theme.border, borderRadius: BorderRadius.md, padding: Spacing.md, color: theme.text, marginBottom: Spacing.md }}
                  autoFocus
                />
                <View style={{ flexDirection: 'row', gap: Spacing.sm }}>
                  <Pressable onPress={handleManualSave} style={{ flex: 1, padding: Spacing.md, borderRadius: BorderRadius.md, backgroundColor: theme.primary }}>
                    <ThemedText type="small" style={{ color: theme.buttonText, textAlign: 'center' }}>Save</ThemedText>
                  </Pressable>
                  <Pressable onPress={() => { setUseManualInput(false); setManualValue(''); }} style={{ flex: 1, padding: Spacing.md, borderRadius: BorderRadius.md, backgroundColor: theme.backgroundSecondary }}>
                    <ThemedText type="small" style={{ color: theme.text, textAlign: 'center' }}>Back</ThemedText>
                  </Pressable>
                </View>
              </View>
            ) : (
              <>
                <TextInput 
                  placeholder="Search" 
                  value={query} 
                  onChangeText={setQuery} 
                  placeholderTextColor={theme.textSecondary} 
                  style={{ borderWidth: 1, borderColor: theme.border, borderRadius: BorderRadius.md, padding: Spacing.sm, marginTop: Spacing.sm, color: theme.text }}
                  editable={!loading}
                />

                {loading ? (
                  <View style={{ padding: Spacing.lg, alignItems: 'center' }}>
                    <ThemedText type="small" style={{ color: theme.textSecondary }}>Loading staff...</ThemedText>
                  </View>
                ) : (
                  <FlatList 
                    data={filtered} 
                    keyExtractor={(i) => i.id} 
                    style={{ marginTop: Spacing.sm }} 
                    scrollEnabled={true}
                    nestedScrollEnabled={true}
                    renderItem={({ item }) => (
                      <Pressable onPress={() => handleSelect(item.name)} style={{ padding: Spacing.sm, borderRadius: BorderRadius.md, backgroundColor: theme.backgroundSecondary, marginBottom: Spacing.xs }}>
                        <ThemedText type="body">{item.name}</ThemedText>
                        <ThemedText type="small" style={{ color: theme.textSecondary }}>{item.role || ''}</ThemedText>
                      </Pressable>
                    )} 
                  />
                )}

                <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: Spacing.md }}>
                  <Pressable onPress={() => { onChange(''); setOpen(false); }} style={{ padding: Spacing.sm }}>
                    <ThemedText type="small" style={{ color: theme.textSecondary }}>None</ThemedText>
                  </Pressable>
                  <Pressable onPress={() => setUseManualInput(true)} style={{ padding: Spacing.sm }}>
                    <ThemedText type="small" style={{ color: theme.primary }}>Manual entry</ThemedText>
                  </Pressable>
                </View>
              </>
            )}
          </View>
        </View>
      </Modal>
    </>
  );
}
