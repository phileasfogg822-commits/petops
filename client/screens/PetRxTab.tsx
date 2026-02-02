import React, { useEffect, useState } from 'react';
import {
  View,
  Pressable,
  Modal,
  ScrollView,
  Alert,
  TextInput,
  Platform,
} from 'react-native';
import { ThemedText } from '@/components/ThemedText';
import { useTheme } from '@/hooks/useTheme';
import { Spacing, BorderRadius } from '@/constants/theme';
import { Feather } from '@expo/vector-icons';
import { Button } from '@/components/Button';
import { storage } from '@/lib/storage';
import sync from '@/lib/sync';
import { formatPrescriptionForPrint, generateProfessionalPrint } from '@/lib/printUtils';
import type { Prescription, Medication, Diagnosis, InventoryItem } from '@/types';

type Props = {
  petId: string;
};

export default function PetRxTab({ petId }: Props) {
  const { theme } = useTheme();

  const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
  const [viewRx, setViewRx] = useState<Prescription | null>(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingRx, setEditingRx] = useState<Prescription | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);

  // shared context references
  const [staffList, setStaffList] = useState<string[]>([]);
  const [linkedDiagnoses, setLinkedDiagnoses] = useState<Diagnosis[]>([]);
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [showInventoryPicker, setShowInventoryPicker] = useState(false);
  const [pickerMedId, setPickerMedId] = useState<string | null>(null);

  // form
  const [prescriptionDate, setPrescriptionDate] = useState<string>('');
  const [prescribedBy, setPrescribedBy] = useState<string>('');
  const [linkedDiagnosisId, setLinkedDiagnosisId] = useState<string | undefined>(undefined);
  const [medications, setMedications] = useState<Medication[]>([]);
  const [clinicalNotes, setClinicalNotes] = useState<string>('');

  const makeId = (prefix = '') => `${prefix}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;

  const resetForm = () => {
    setPrescriptionDate(new Date().toISOString().split('T')[0]);
    setPrescribedBy('');
    setLinkedDiagnosisId(undefined);
    setMedications([]);
    setClinicalNotes('');
    setEditingRx(null);
  };

  const load = async () => {
    const data = await storage.getPrescriptions(petId);
    setPrescriptions((data || []).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
    const staff = await storage.getStaff();
    const doctor = await storage.getDoctor();
    const base = Array.isArray(staff) ? staff.map((x:any) => typeof x === 'string' ? x : x.name) : [];
    const combined = doctor && doctor.name ? [doctor.name, ...base] : base;
    setStaffList(combined);
    const diags = await storage.getDiagnoses(petId);
    setLinkedDiagnoses((diags || []).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
    const inv = await storage.getInventory();
    setInventory(inv || []);
  };

  useEffect(() => {
    load();
  }, [petId]);

  const openNew = () => {
    resetForm();
    setShowEditModal(true);
  };

  const openEdit = (rx: Prescription) => {
    setEditingRx(rx);
    setPrescriptionDate(rx.date || new Date().toISOString().split('T')[0]);
    setPrescribedBy(rx.prescribedBy || '');
    setLinkedDiagnosisId(rx.linkedDiagnosisId);
    setMedications((rx.medications && rx.medications.length ? rx.medications : []).map((m) => ({ ...m, id: m.id || makeId('m_') })));
    setClinicalNotes(rx.instructions || '');
    setShowEditModal(true);
  };

  const savePrescription = async () => {
    if (!prescriptionDate) {
      Alert.alert('Validation', 'Please set a date for the prescription.');
      return;
    }

    const payload = {
      id: editingRx?.id || makeId('rx_'),
      petId,
      date: prescriptionDate,
      prescribedBy: prescribedBy || undefined,
      linkedDiagnosisId: linkedDiagnosisId || undefined,
      medications: medications.length ? medications : undefined,
      instructions: clinicalNotes || '',
      status: editingRx?.status || 'active',
    } as any;

    if (editingRx) {
      await storage.updatePrescription(editingRx.id, payload);
      try { await sync.enqueueUpdate('prescriptions', editingRx.id, payload); } catch (e) { console.warn('enqueue prescription update failed', e); }
      setPrescriptions((p) => p.map((x) => (x.id === editingRx.id ? payload : x)));
    } else {
      await storage.addPrescription(payload as any);
      try { await sync.enqueueCreate('prescriptions', payload); } catch (e) { console.warn('enqueue prescription failed', e); }
      setPrescriptions((p) => [payload, ...p]);
    }

    // If medications are linked to inventory, decrement stock (1 per medication)
    try {
      for (const m of payload.medications || []) {
        if ((m as any).inventoryId) {
          await storage.decrementInventoryStock((m as any).inventoryId, 1);
        }
      }
    } catch (e) {
      // ignore inventory errors
    }

    setShowEditModal(false);
    resetForm();
  };

  const addMedicationRow = () => {
    setMedications((m) => [...m, { id: makeId('m_'), name: '', form: 'tablet' }]);
  };

  const updateMedication = (id: string, patch: Partial<Medication>) => {
    setMedications((m) => m.map((x) => (x.id === id ? { ...x, ...patch } : x)));
  };

  const removeMedication = (id: string) => setMedications((m) => m.filter((x) => x.id !== id));

  const handlePrint = async (rx: Prescription) => {
    try {
      const pet = await storage.getPet(petId);
      const printData = formatPrescriptionForPrint(rx, pet?.name, pet?.age, pet?.species, pet?.owner);
      await generateProfessionalPrint(printData);
    } catch (error) {
      Alert.alert('Print Error', 'Could not print the prescription');
      console.error('Print error:', error);
    }
  };

  const handleDeletePrescription = (id: string) => {
    setDeleteTargetId(id);
    setShowDeleteConfirm(true);
  };

  const performDeletePrescription = async () => {
    if (!deleteTargetId) return;
    try {
      const updated = prescriptions.filter(p => p.id !== deleteTargetId);
      setPrescriptions(updated);
      // persist change
      try {
        await storage.setPrescriptions(petId, updated as any);
        try { await sync.enqueueDelete('prescriptions', deleteTargetId); } catch (e) { console.warn('enqueue prescription delete failed', e); }
      } catch (e) {
        // ignore persistence error but log
        console.error('Failed to persist prescriptions after delete', e);
      }

      setShowDeleteConfirm(false);
      setDeleteTargetId(null);
    } catch (error) {
      console.error('Error deleting prescription:', error);
      alert('Failed to delete prescription. Please try again.');
      setShowDeleteConfirm(false);
      setDeleteTargetId(null);
    }
  };

  return (
    <View style={{ marginTop: Spacing.lg }}>
      <View style={{ flexDirection: 'row', gap: Spacing.md, marginBottom: Spacing.lg }}>
        <View style={{ flex: 1 }}>
          <Button onPress={openNew}>Add Prescription</Button>
        </View>
        <Pressable 
          style={{ 
            paddingHorizontal: Spacing.md, 
            paddingVertical: Spacing.sm, 
            borderRadius: BorderRadius.md, 
            backgroundColor: theme.backgroundSecondary,
            justifyContent: 'center',
            alignItems: 'center'
          }}
          onPress={() => {
            // Navigate to inventory management
            // This would be used to manage inventory items for prescriptions
            Alert.alert('Inventory', 'Inventory management will be available here');
          }}
        >
          <Feather name="package" size={18} color={theme.text} />
        </Pressable>
      </View>

      {prescriptions.length === 0 ? (
        <View style={{ alignItems: 'center', paddingVertical: Spacing['5xl'] }}>
          <ThemedText type="body" style={{ color: theme.textSecondary }}>No prescriptions</ThemedText>
        </View>
      ) : (
        prescriptions.map((rx) => (
          <View key={rx.id} style={{ borderRadius: BorderRadius.lg, padding: Spacing.lg, marginBottom: Spacing.lg, backgroundColor: theme.backgroundDefault }}>
            <ThemedText type="body" style={{ fontWeight: '600' }}>{(rx.medications && rx.medications[0]?.name) || 'Prescription'}</ThemedText>
            <ThemedText type="small" style={{ color: theme.textSecondary }}>{rx.date} • {rx.prescribedBy || '—'}</ThemedText>

            <View style={{ flexDirection: 'row', marginTop: Spacing.md, borderTopWidth: 1, borderTopColor: theme.border, paddingTop: Spacing.md }}>
              <Pressable onPress={() => setViewRx(rx)} style={{ flexDirection: 'row', alignItems: 'center', marginRight: Spacing.md }}>
                <Feather name="eye" size={14} color={theme.primary} />
                <ThemedText type="small" style={{ color: theme.primary, marginLeft: 6 }}>View</ThemedText>
              </Pressable>
              <Pressable onPress={() => openEdit(rx)} style={{ flexDirection: 'row', alignItems: 'center', marginRight: Spacing.md }}>
                <Feather name="edit-2" size={14} color={theme.primary} />
                <ThemedText type="small" style={{ color: theme.primary, marginLeft: 6 }}>Edit</ThemedText>
              </Pressable>
              <Pressable onPress={() => handleDeletePrescription(rx.id)} style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Feather name="trash-2" size={14} color={theme.danger} />
                <ThemedText type="small" style={{ color: theme.danger, marginLeft: 6 }}>Delete</ThemedText>
              </Pressable>
            </View>

              <Modal visible={showDeleteConfirm} animationType="fade" transparent={true} onRequestClose={() => setShowDeleteConfirm(false)}>
                <View style={{ flex: 1, backgroundColor: 'rgba(0, 0, 0, 0.5)', justifyContent: 'center', alignItems: 'center', padding: Spacing.lg }}>
                  <View style={{ backgroundColor: theme.backgroundRoot, borderRadius: BorderRadius.lg, padding: Spacing.lg, width: '100%', maxWidth: 400 }}>
                    <View style={{ marginBottom: Spacing.lg }}>
                      <View style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: theme.dangerLight, justifyContent: 'center', alignItems: 'center', marginBottom: Spacing.md }}>
                        <Feather name="trash-2" size={24} color={theme.danger} />
                      </View>
                      <ThemedText type="h3" style={{ marginBottom: Spacing.sm }}>Delete Prescription?</ThemedText>
                      <ThemedText type="body" style={{ color: theme.textSecondary }}>This action cannot be undone. The prescription will be permanently removed.</ThemedText>
                    </View>
                    <View style={{ flexDirection: 'row', gap: Spacing.md }}>
                      <Pressable onPress={() => setShowDeleteConfirm(false)} style={{ flex: 1, paddingVertical: Spacing.md, borderRadius: BorderRadius.md, backgroundColor: theme.backgroundSecondary, alignItems: 'center' }}>
                        <ThemedText type="body" style={{ color: theme.text, fontWeight: '600' }}>Cancel</ThemedText>
                      </Pressable>
                      <Pressable onPress={performDeletePrescription} style={{ flex: 1, paddingVertical: Spacing.md, borderRadius: BorderRadius.md, backgroundColor: theme.danger, alignItems: 'center' }}>
                        <ThemedText type="body" style={{ color: '#fff', fontWeight: '600' }}>Delete</ThemedText>
                      </Pressable>
                    </View>
                  </View>
                </View>
              </Modal>
          </View>
        ))
      )}

      {/* VIEW */}
      <Modal visible={!!viewRx} animationType="slide" transparent={true} onRequestClose={() => setViewRx(null)}>
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' }}>
          <Pressable style={{ flex: 1 }} onPress={() => setViewRx(null)} />
          <View style={{ backgroundColor: theme.backgroundRoot, borderTopLeftRadius: BorderRadius.lg, borderTopRightRadius: BorderRadius.lg, maxHeight: '90%', paddingBottom: Spacing.lg }}>
            <ScrollView contentContainerStyle={{ padding: Spacing.lg }}>
              {viewRx && (
                <>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.lg }}>
                    <ThemedText type="h3">Rx</ThemedText>
                    <Pressable onPress={() => setViewRx(null)}><Feather name="x" size={24} color={theme.text} /></Pressable>
                  </View>
                  <ThemedText type="small" style={{ color: theme.textSecondary }}>Date</ThemedText>
                  <ThemedText type="body">{viewRx.date}</ThemedText>
                  <ThemedText type="small" style={{ color: theme.textSecondary, marginTop: Spacing.sm }}>Prescribed By</ThemedText>
                  <ThemedText type="body">{viewRx.prescribedBy || '—'}</ThemedText>
                  <ThemedText type="small" style={{ color: theme.textSecondary, marginTop: Spacing.sm }}>Medications</ThemedText>
                  {(viewRx.medications || []).map((m, i) => (
                    <View key={m.id || i} style={{ marginTop: Spacing.xs }}>
                      <ThemedText type="body">{m.name} {m.strength ? `• ${m.strength}` : ''}</ThemedText>
                      <ThemedText type="small" style={{ color: theme.textSecondary }}>{m.dosage || ''} {m.frequency ? `• ${m.frequency}` : ''} {m.durationDays ? `• ${m.durationDays}d` : ''}</ThemedText>
                    </View>
                  ))}
                  <ThemedText type="small" style={{ color: theme.textSecondary, marginTop: Spacing.sm }}>Notes</ThemedText>
                  <ThemedText type="body">{viewRx.instructions || '—'}</ThemedText>

                  <View style={{ flexDirection: 'row', marginTop: Spacing.md }}>
                    <Button onPress={() => setViewRx(null)}>Close</Button>
                  </View>
                </>
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>
      {/* Inventory picker modal - embedded inside edit modal to avoid stacking issues */}
      {showInventoryPicker && (
      <Modal visible={showInventoryPicker} animationType="slide" transparent onRequestClose={() => { setShowInventoryPicker(false); setPickerMedId(null); setTimeout(() => setShowEditModal(true), 100); }}>
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' }}>
          <Pressable style={{ flex: 1 }} onPress={() => { setShowInventoryPicker(false); setPickerMedId(null); setTimeout(() => setShowEditModal(true), 100); }} />
          <View style={{ backgroundColor: theme.backgroundRoot, borderTopLeftRadius: BorderRadius.lg, borderTopRightRadius: BorderRadius.lg, maxHeight: '60%', paddingBottom: Spacing.lg }}>
            <ScrollView contentContainerStyle={{ padding: Spacing.lg }}>
              <ThemedText type="h4">Select Inventory Item</ThemedText>
              {inventory.length === 0 ? (
                <ThemedText type="small" style={{ color: theme.textSecondary, marginTop: Spacing.md }}>No inventory available</ThemedText>
              ) : (
                inventory.map((it) => (
                  <Pressable key={it.id} onPress={() => {
                    if (!pickerMedId) return;
                    updateMedication(pickerMedId, { inventoryId: it.id, name: it.name });
                    setShowInventoryPicker(false);
                    setPickerMedId(null);
                    setTimeout(() => setShowEditModal(true), 100);
                  }} style={{ padding: Spacing.sm, borderRadius: BorderRadius.md, backgroundColor: theme.backgroundSecondary, marginTop: Spacing.sm }}>
                    <ThemedText type="small">{it.name} • {it.stock ?? 0} in stock • {Number(it.price||0).toFixed(2)}</ThemedText>
                  </Pressable>
                ))
              )}

              <View style={{ marginTop: Spacing.md }}>
                <Button onPress={() => { setShowInventoryPicker(false); setPickerMedId(null); setTimeout(() => setShowEditModal(true), 100); }}>Close</Button>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>
      )}

      {/* ADD / EDIT */}
      <Modal visible={showEditModal} animationType="slide" transparent={true} onRequestClose={() => setShowEditModal(false)}>
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' }}>
          <Pressable style={{ flex: 1 }} onPress={() => setShowEditModal(false)} />
          <View style={{ backgroundColor: theme.backgroundRoot, borderTopLeftRadius: BorderRadius.lg, borderTopRightRadius: BorderRadius.lg, maxHeight: '90%', paddingBottom: Spacing.lg }}>
            <ScrollView contentContainerStyle={{ padding: Spacing.lg }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.lg }}>
                <ThemedText type="h3">{editingRx ? 'Edit Rx' : 'New Rx'}</ThemedText>
                <Pressable onPress={() => setShowEditModal(false)}><Feather name="x" size={24} color={theme.text} /></Pressable>
              </View>

              <ThemedText type="small" style={{ color: theme.textSecondary }}>Date</ThemedText>
              <TextInput value={prescriptionDate} onChangeText={setPrescriptionDate} placeholder="YYYY-MM-DD" style={{ borderWidth: 1, borderColor: theme.border, borderRadius: BorderRadius.md, padding: Spacing.md, marginTop: Spacing.sm, color: theme.text }} />

              <ThemedText type="small" style={{ color: theme.textSecondary, marginTop: Spacing.sm }}>Prescribed by</ThemedText>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: Spacing.sm, marginBottom: Spacing.sm }}>
                <Pressable onPress={() => setPrescribedBy('')} style={{ padding: Spacing.sm, borderRadius: BorderRadius.md, backgroundColor: !prescribedBy ? theme.primary : theme.backgroundSecondary, marginRight: Spacing.sm }}>
                  <ThemedText type="small" style={{ color: !prescribedBy ? theme.buttonText : theme.text }}>None</ThemedText>
                </Pressable>
                {staffList.map((s) => (
                  <Pressable key={s} onPress={() => setPrescribedBy(s)} style={{ padding: Spacing.sm, borderRadius: BorderRadius.md, backgroundColor: prescribedBy === s ? theme.primary : theme.backgroundSecondary, marginRight: Spacing.sm }}>
                    <ThemedText type="small" style={{ color: prescribedBy === s ? theme.buttonText : theme.text }}>{s}</ThemedText>
                  </Pressable>
                ))}
              </ScrollView>
              <TextInput value={prescribedBy} onChangeText={setPrescribedBy} placeholder="Or type name" style={{ borderWidth: 1, borderColor: theme.border, borderRadius: BorderRadius.md, padding: Spacing.md, color: theme.text }} />
              {prescribedBy ? <ThemedText type="small" style={{ color: theme.textSecondary, marginTop: 4 }}>Selected: {prescribedBy}</ThemedText> : null}

              <ThemedText type="small" style={{ color: theme.textSecondary, marginTop: Spacing.sm }}>Linked diagnosis (optional)</ThemedText>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: Spacing.sm, marginBottom: Spacing.sm }}>
                <Pressable onPress={() => setLinkedDiagnosisId(undefined)} style={{ padding: Spacing.sm, borderRadius: BorderRadius.md, backgroundColor: !linkedDiagnosisId ? theme.primary : theme.backgroundSecondary, marginRight: Spacing.sm }}>
                  <ThemedText type="small" style={{ color: !linkedDiagnosisId ? theme.buttonText : theme.text }}>None</ThemedText>
                </Pressable>
                {linkedDiagnoses.map((d) => (
                  <Pressable key={d.id} onPress={() => setLinkedDiagnosisId(d.id)} style={{ padding: Spacing.sm, borderRadius: BorderRadius.md, backgroundColor: linkedDiagnosisId === d.id ? theme.primary : theme.backgroundSecondary, marginRight: Spacing.sm }}>
                    <ThemedText type="small" style={{ color: linkedDiagnosisId === d.id ? theme.buttonText : theme.text }}>{d.diagnosis}</ThemedText>
                  </Pressable>
                ))}
              </ScrollView>

              <ThemedText type="small" style={{ color: theme.textSecondary, marginTop: Spacing.sm }}>Medications</ThemedText>
              {medications.map((m) => (
                <View key={m.id} style={{ backgroundColor: theme.backgroundDefault, padding: Spacing.sm, borderRadius: BorderRadius.md, marginTop: Spacing.xs }}>
                  <TextInput value={m.name} onChangeText={(t) => updateMedication(m.id!, { name: t })} placeholder="Medicine name" placeholderTextColor={theme.textSecondary} style={{ borderWidth: 1, borderColor: theme.border, borderRadius: BorderRadius.md, padding: Spacing.md, color: theme.text }} />
                  <View style={{ flexDirection: 'row', gap: Spacing.sm, marginTop: Spacing.sm }}>
                    <TextInput value={m.form || ''} onChangeText={(t) => updateMedication(m.id!, { form: t as any as import('@/types').Medication['form'] })} placeholder="Form (tablet, syrup)" placeholderTextColor={theme.textSecondary} style={{ borderWidth: 1, borderColor: theme.border, borderRadius: BorderRadius.md, padding: Spacing.md, color: theme.text, flex: 1 }} />
                    <TextInput value={m.strength || ''} onChangeText={(t) => updateMedication(m.id!, { strength: t })} placeholder="Strength" placeholderTextColor={theme.textSecondary} style={{ borderWidth: 1, borderColor: theme.border, borderRadius: BorderRadius.md, padding: Spacing.md, color: theme.text, width: 120 }} />
                  </View>
                  <View style={{ flexDirection: 'row', gap: Spacing.sm, marginTop: Spacing.sm }}>
                    <TextInput value={m.dosage || ''} onChangeText={(t) => updateMedication(m.id!, { dosage: t })} placeholder="Dosage" placeholderTextColor={theme.textSecondary} style={{ borderWidth: 1, borderColor: theme.border, borderRadius: BorderRadius.md, padding: Spacing.md, color: theme.text, flex: 1 }} />
                    <TextInput value={m.frequency || ''} onChangeText={(t) => updateMedication(m.id!, { frequency: t })} placeholder="Frequency" placeholderTextColor={theme.textSecondary} style={{ borderWidth: 1, borderColor: theme.border, borderRadius: BorderRadius.md, padding: Spacing.md, color: theme.text, width: 140 }} />
                  </View>
                  <View style={{ flexDirection: 'row', gap: Spacing.sm, marginTop: Spacing.sm, alignItems: 'center' }}>
                    <TextInput value={m.durationDays ? String(m.durationDays) : ''} onChangeText={(t) => updateMedication(m.id!, { durationDays: Number(t) || undefined })} placeholder="Duration (days)" placeholderTextColor={theme.textSecondary} style={{ borderWidth: 1, borderColor: theme.border, borderRadius: BorderRadius.md, padding: Spacing.md, color: theme.text, width: 140 }} />
                    <TextInput value={m.route || ''} onChangeText={(t) => updateMedication(m.id!, { route: t })} placeholder="Route" placeholderTextColor={theme.textSecondary} style={{ borderWidth: 1, borderColor: theme.border, borderRadius: BorderRadius.md, padding: Spacing.md, color: theme.text, flex: 1 }} />
                  </View>
                  <TextInput value={m.instructions || ''} onChangeText={(t) => updateMedication(m.id!, { instructions: t })} placeholder="Special instructions" placeholderTextColor={theme.textSecondary} style={{ borderWidth: 1, borderColor: theme.border, borderRadius: BorderRadius.md, padding: Spacing.md, color: theme.text, marginTop: Spacing.sm }} />
                      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: Spacing.sm }}>
                        <View>
                          <ThemedText type="small" style={{ color: theme.textSecondary }}>Linked inventory: {(m as any).inventoryId ? ((inventory.find(i=>i.id=== (m as any).inventoryId)?.name) || (m as any).inventoryId) : 'None'}</ThemedText>
                        </View>
                        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                          <Pressable onPress={() => { setPickerMedId(m.id!); setShowEditModal(false); setTimeout(() => setShowInventoryPicker(true), 100); }} style={{ marginRight: Spacing.sm }}><ThemedText type="small" style={{ color: theme.primary }}>Link</ThemedText></Pressable>
                        </View>
                      </View>
                </View>
              ))}
              <Button onPress={addMedicationRow} style={{ marginTop: Spacing.sm }}>Add Medication</Button>

              <ThemedText type="small" style={{ color: theme.textSecondary, marginTop: Spacing.sm }}>Clinical Notes / Rationale</ThemedText>
              <TextInput value={clinicalNotes} onChangeText={setClinicalNotes} placeholder="Rationale, monitoring instructions, cautions" placeholderTextColor={theme.textSecondary} multiline style={{ borderWidth: 1, borderColor: theme.border, borderRadius: BorderRadius.md, padding: Spacing.md, color: theme.text, minHeight: 80, marginTop: Spacing.sm }} />

              <View style={{ flexDirection: 'row', marginTop: Spacing.md }}>
                <Button onPress={savePrescription} style={{ marginRight: Spacing.sm }}>{editingRx ? 'Update' : 'Save'}</Button>

                <Button onPress={() => { setShowEditModal(false); resetForm(); }}>Cancel</Button>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}

