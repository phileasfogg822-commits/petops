import React, { useEffect, useState } from 'react';
import { View, Modal, Alert, Pressable, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useHeaderHeight } from '@react-navigation/elements';
import { ThemedText } from '@/components/ThemedText';
import { Button } from '@/components/Button';
import { useTheme } from '@/hooks/useTheme';
import { Spacing, BorderRadius } from '@/constants/theme';
import { ThemedTextInput } from '@/components/ThemedTextInput';
import { storage } from '@/lib/storage';
import sync from '@/lib/sync';
import { api } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import type { Staff } from '@/types';
import { Feather } from '@expo/vector-icons';

export default function StaffScreen() {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const { authToken, doctor } = useAuth();
  const clinicId = doctor?.clinicId || doctor?.id;
  const [staff, setStaff] = useState<Staff[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editing, setEditing] = useState<Staff | null>(null);
  const [name, setName] = useState('');
  const [role, setRole] = useState<'doctor' | 'veterinarian' | 'nurse' | 'attendant' | 'surgeon' | 'admin' | string>('doctor');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);

  useEffect(() => { load(); }, [authToken]);

  const load = async () => {
    setLoading(true);
    try {
      if (authToken) {
        // Load from postgres via API
        const staffData = await api.getStaff(authToken, clinicId);
        setStaff(staffData as Staff[]);
        // Also save to local storage for offline access
        await storage.setStaff(staffData);
      } else {
        // Fallback to local storage if no auth token
        const localStaff = await storage.getStaff();
        setStaff(localStaff as Staff[]);
      }
    } catch (error) {
      console.error('Error loading staff:', error);
      Alert.alert('Error', 'Failed to load staff data');
    } finally {
      setLoading(false);
    }
  };

  const openNew = () => { setEditing(null); setName(''); setRole('doctor'); setEmail(''); setPhone(''); setModalVisible(true); };
  const openEdit = (s: Staff) => { setEditing(s); setName(s.name||''); setRole(s.role||'doctor'); setEmail(s.email||''); setPhone(s.phone||''); setModalVisible(true); };

  const save = async () => {
    if (!name) return Alert.alert('Validation','Name is required');
    try {
      setLoading(true);
      if (editing) {
        const updates = { name, role, email, phone };
        await storage.updateStaff(editing.id, updates);
        try { await sync.enqueueUpdate('staff', editing.id, updates); } catch (e) { console.warn('enqueue staff update failed', e); }
      } else {
        const id = Date.now().toString();
        const obj: Staff = { id, name, role, email, phone };
        await storage.addStaff(obj);
        try { await sync.enqueueCreate('staff', obj); } catch (e) { console.warn('enqueue staff failed', e); }
      }
      await load();
      setModalVisible(false);
    } catch (error) {
      console.error('Error saving staff:', error);
      Alert.alert('Error', 'Failed to save staff member');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteStaff = (id: string) => {
    setDeleteTargetId(id);
    setShowDeleteConfirm(true);
  };

  const performDeleteStaff = async () => {
    if (!deleteTargetId) return;
    try {
      setLoading(true);
      const updated = staff.filter(s => s.id !== deleteTargetId);
      setStaff(updated);
      await storage.setStaff(updated);
      try { await sync.enqueueDelete('staff', deleteTargetId); } catch (e) { console.warn('enqueue staff delete failed', e); }
      setShowDeleteConfirm(false);
      setDeleteTargetId(null);
    } catch (error) {
      console.error('Error deleting staff:', error);
      alert('Failed to delete staff. Please try again.');
      setShowDeleteConfirm(false);
      setDeleteTargetId(null);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={{ flex:1, backgroundColor: theme.backgroundRoot }}>
      <View
        style={{
          padding: Spacing.lg,
          paddingTop: Math.max(headerHeight, insets.top) + Spacing.xl,
          paddingBottom: Spacing.lg,
          flexDirection:'row',
          justifyContent:'space-between',
          alignItems:'center',
          borderBottomWidth: 1,
          borderBottomColor: theme.border,
        }}
      >
        <ThemedText type="h2">Staff</ThemedText>
        <Button onPress={openNew}>Add Staff</Button>
      </View>

      {staff.length === 0 ? (
        <View style={{ alignItems: 'center', justifyContent: 'center', flex: 1 }}>
          <Feather name="users" size={48} color={theme.textSecondary} />
          <ThemedText type="body" style={{ color: theme.textSecondary, marginTop: Spacing.md }}>No staff members yet</ThemedText>
          <ThemedText type="small" style={{ color: theme.textSecondary, marginTop: Spacing.sm }}>Tap "Add Staff" to create your first staff member.</ThemedText>
          <Button onPress={openNew} style={{ marginTop: Spacing.lg }}>Add Staff</Button>
        </View>
      ) : (
        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={{
            padding: Spacing.lg,
            paddingBottom: insets.bottom + Spacing.xl,
          }}
        >
          {staff.map(s=> (
            <View key={s.id} style={{ backgroundColor: theme.backgroundSecondary, padding: Spacing.md, borderRadius: BorderRadius.md, marginBottom: Spacing.sm, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <View>
                <ThemedText type="body">{s.name}</ThemedText>
                <ThemedText type="small" style={{ color: theme.textSecondary }}>{s.role} • {s.email || s.phone || ''}</ThemedText>
              </View>
              <View style={{ flexDirection:'row', alignItems:'center' }}>
                <Pressable onPress={()=>openEdit(s)} style={{ marginRight: Spacing.sm }}><Feather name="edit-2" size={18} color={theme.primary} /></Pressable>
                <Pressable onPress={() => handleDeleteStaff(s.id)}><Feather name="trash-2" size={18} color={theme.danger} /></Pressable>
              </View>
            </View>
          ))}
        </ScrollView>
      )}

      <Modal visible={modalVisible} transparent animationType="slide" onRequestClose={()=>setModalVisible(false)}>
        <View style={{ flex:1, backgroundColor:'rgba(0,0,0,0.5)', justifyContent:'center', padding: Spacing.lg }}>
          <View style={{ backgroundColor: theme.backgroundRoot, borderRadius: BorderRadius.lg, padding: Spacing.md }}>
            <ThemedText type="h3">{editing ? 'Edit Staff' : 'New Staff'}</ThemedText>
            <ThemedTextInput placeholder="Full name" value={name} onChangeText={setName} placeholderTextColor={theme.textSecondary} style={{ borderWidth:1, borderRadius: BorderRadius.md, padding: Spacing.md, marginTop: Spacing.sm }} />
            <ThemedTextInput placeholder="Role (doctor, nurse, admin...)" value={role as string} onChangeText={(t)=>setRole(t as any)} placeholderTextColor={theme.textSecondary} style={{ borderWidth:1, borderRadius: BorderRadius.md, padding: Spacing.md, marginTop: Spacing.sm }} />
            <ThemedTextInput placeholder="Email" value={email} onChangeText={setEmail} placeholderTextColor={theme.textSecondary} style={{ borderWidth:1, borderRadius: BorderRadius.md, padding: Spacing.md, marginTop: Spacing.sm }} />
            <ThemedTextInput placeholder="Phone" value={phone} onChangeText={setPhone} placeholderTextColor={theme.textSecondary} style={{ borderWidth:1, borderRadius: BorderRadius.md, padding: Spacing.md, marginTop: Spacing.sm }} />

            <View style={{ flexDirection:'row', marginTop: Spacing.md }}>
              <Button onPress={save} style={{ marginRight: Spacing.sm }}>{editing ? 'Save' : 'Add'}</Button>
              <Button onPress={()=>setModalVisible(false)}>Cancel</Button>
            </View>
          </View>
        </View>
      </Modal>

      <Modal visible={showDeleteConfirm} animationType="fade" transparent={true} onRequestClose={() => setShowDeleteConfirm(false)}>
        <View style={{ flex: 1, backgroundColor: 'rgba(0, 0, 0, 0.5)', justifyContent: 'center', alignItems: 'center', padding: Spacing.lg }}>
          <View style={{ backgroundColor: theme.backgroundRoot, borderRadius: BorderRadius.lg, padding: Spacing.lg, width: '100%', maxWidth: 400 }}>
            <View style={{ marginBottom: Spacing.lg }}>
              <View style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: theme.dangerLight, justifyContent: 'center', alignItems: 'center', marginBottom: Spacing.md }}>
                <Feather name="trash-2" size={24} color={theme.danger} />
              </View>
              <ThemedText type="h3" style={{ marginBottom: Spacing.sm }}>Delete Staff?</ThemedText>
              <ThemedText type="body" style={{ color: theme.textSecondary }}>This action cannot be undone. This staff member will be permanently removed.</ThemedText>
            </View>
            <View style={{ flexDirection: 'row', gap: Spacing.md }}>
              <Pressable onPress={() => setShowDeleteConfirm(false)} style={{ flex: 1, paddingVertical: Spacing.md, borderRadius: BorderRadius.md, backgroundColor: theme.backgroundSecondary, alignItems: 'center' }}>
                <ThemedText type="body" style={{ color: theme.text, fontWeight: '600' }}>Cancel</ThemedText>
              </Pressable>
              <Pressable onPress={performDeleteStaff} style={{ flex: 1, paddingVertical: Spacing.md, borderRadius: BorderRadius.md, backgroundColor: theme.danger, alignItems: 'center' }}>
                <ThemedText type="body" style={{ color: '#fff', fontWeight: '600' }}>Delete</ThemedText>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}
