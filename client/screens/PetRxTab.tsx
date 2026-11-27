import React, { useEffect, useState } from 'react';
import {
  View,
  Pressable,
  ScrollView,
  Alert,
  useWindowDimensions,
} from 'react-native';
import { ThemedText } from '@/components/ThemedText';
import { useTheme } from '@/hooks/useTheme';
import { Spacing, BorderRadius } from '@/constants/theme';
import { Feather } from '@expo/vector-icons';
import { Button } from '@/components/Button';
import { ThemedTextInput } from '@/components/ThemedTextInput';
import { TimeInput12Hour } from '@/components/TimeInput12Hour';
import { useToast } from '@/components/Toast';
import { DateInput } from '@/components/DateInput';
import { format24To12 } from '@/lib/timeFormat';
import { storage } from '@/lib/storage';
import sync from '@/lib/sync';
import { formatPrescriptionForPrint, generateProfessionalPrint } from '@/lib/printUtils';
import { toCentsInt } from '@/lib/money';
import type { Prescription, Medication, Diagnosis, InventoryItem } from '@/types';

type Props = {
  petId: string;
};

export default function PetRxTab({ petId }: Props) {
  const { theme } = useTheme();
  const { showToast } = useToast();
  const { width } = useWindowDimensions();
  const isWide = width >= 900;

  const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
  const [selectedRx, setSelectedRx] = useState<Prescription | null>(null);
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
  const [prescriptionTime, setPrescriptionTime] = useState<string>('');
  const [prescribedBy, setPrescribedBy] = useState<string>('');
  const [prescribedByQuery, setPrescribedByQuery] = useState<string>('');
  const [linkedDiagnosisId, setLinkedDiagnosisId] = useState<string | undefined>(undefined);
  const [medications, setMedications] = useState<Medication[]>([]);
  const [clinicalNotes, setClinicalNotes] = useState<string>('');
  const [medicineSearch, setMedicineSearch] = useState<Record<string, string>>({}); // Search state per medicine
  const [showMedicineDropdown, setShowMedicineDropdown] = useState<string | null>(null); // Which medicine's dropdown is open
  const [dropdownMedicines, setDropdownMedicines] = useState<InventoryItem[]>([]); // Filtered list for modal

  const makeId = (prefix = '') => `${prefix}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;

  const resetForm = () => {
    setPrescriptionDate(new Date().toISOString().split('T')[0]);
    const now = new Date();
    const pad = (value: number) => String(value).padStart(2, '0');
    setPrescriptionTime(`${pad(now.getHours())}:${pad(now.getMinutes())}`);
    setPrescribedBy('');
    setPrescribedByQuery('');
    setLinkedDiagnosisId(undefined);
    setMedications([]);
    setClinicalNotes('');
    setEditingRx(null);
    setMedicineSearch({});
    setShowMedicineDropdown(null);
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

  useEffect(() => {
    if (editingRx) return;
    const now = new Date();
    const pad = (value: number) => String(value).padStart(2, '0');
    if (!prescriptionDate) {
      setPrescriptionDate(now.toISOString().slice(0, 10));
    }
    if (!prescriptionTime) {
      setPrescriptionTime(`${pad(now.getHours())}:${pad(now.getMinutes())}`);
    }
  }, [editingRx, prescriptionDate, prescriptionTime]);

  const savePrescription = async () => {
    if (!prescriptionDate) {
      showToast('Missing required fields', 'warning');
      return;
    }
    if (!medications.length || medications.some((m) => !m.name?.trim())) {
      showToast('Missing required fields', 'warning');
      return;
    }

    const payload = {
      id: editingRx?.id || makeId('rx_'),
      petId,
      date: prescriptionDate,
      time: prescriptionTime || undefined,
      prescribedBy: prescribedBy || undefined,
      linkedDiagnosisId: linkedDiagnosisId || undefined,
      medications: medications.length ? medications : undefined,
      instructions: clinicalNotes || '',
      status: editingRx?.status || 'active',
    } as any;

    try {
      if (editingRx) {
        await storage.updatePrescription(editingRx.id, payload);
        try { await sync.enqueueUpdate('prescriptions', editingRx.id, payload); } catch (e) { console.warn('enqueue prescription update failed', e); }
        setPrescriptions((p) => p.map((x) => (x.id === editingRx.id ? payload : x)));
      } else {
        await storage.addPrescription(payload as any);
        try { await sync.enqueueCreate('prescriptions', payload); } catch (e) { console.warn('enqueue prescription failed', e); }
        setPrescriptions((p) => [payload, ...p]);
      }

      try {
        for (const m of payload.medications || []) {
          if ((m as any).inventoryId) {
            await storage.decrementInventoryStock((m as any).inventoryId, 1);
          }
        }
      } catch (e) {
        // ignore inventory errors
      }

      resetForm();
    } catch (error) {
      console.error('Failed to save prescription:', error);
      showToast('Failed to save prescription', 'error');
    }
  };

  const addMedicationRow = () => {
    setMedications((m) => [...m, { id: makeId('m_'), name: '', form: 'tablet' }]);
  };

  const updateMedication = (id: string, patch: Partial<Medication>) => {
    setMedications((m) => m.map((x) => (x.id === id ? { ...x, ...patch } : x)));
  };

  const removeMedication = (id: string) => setMedications((m) => m.filter((x) => x.id !== id));

  const selectMedicineFromInventory = (medId: string, inventoryItem: InventoryItem) => {
    const current = medications.find((med) => med.id === medId);
    const form = inventoryItem.category?.toLowerCase().includes('tablet') ? 'tablet' : 
                  inventoryItem.category?.toLowerCase().includes('syrup') ? 'syrup' : 'other';
    
    updateMedication(medId, {
      name: inventoryItem.name,
      form,
      inventoryId: inventoryItem.id,
      price: toCentsInt(inventoryItem.price || 0),
    });
    setMedicineSearch((prev) => {
      const next = { ...prev };
      delete next[medId];
      return next;
    });
    setShowMedicineDropdown(null);
  };

  const prescribedByMatches = prescribedByQuery.trim().length >= 2
    ? staffList
        .filter((s) => s.toLowerCase().includes(prescribedByQuery.trim().toLowerCase()))
        .slice(0, 8)
    : [];

  const openNew = () => {
    resetForm();
    setEditingRx(null);
  };

  const openEdit = (rx: Prescription) => {
    setEditingRx(rx);
    setPrescriptionDate(rx.date || new Date().toISOString().split('T')[0]);
    setPrescriptionTime(rx.time || '');
    setPrescribedBy(rx.prescribedBy || '');
    setPrescribedByQuery(rx.prescribedBy || '');
    setLinkedDiagnosisId(rx.linkedDiagnosisId);
    setMedications((rx.medications && rx.medications.length ? rx.medications : []).map((m) => ({ ...m, id: m.id || makeId('m_') })));
    setClinicalNotes(rx.instructions || '');
    setSelectedRx(null);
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
      await storage.deletePrescription(deleteTargetId);
      try { await sync.enqueueDelete('prescriptions', deleteTargetId); } catch (e) { console.warn('enqueue prescription delete failed', e); }

      setShowDeleteConfirm(false);
      setDeleteTargetId(null);
    } catch (error) {
      console.error('Error deleting prescription:', error);
      showToast('Failed to delete prescription', 'error');
      setShowDeleteConfirm(false);
      setDeleteTargetId(null);
    }
  };

  return (
    <View style={{ marginTop: Spacing.lg }}>
      <View style={{ flexDirection: isWide ? 'row' : 'column', gap: Spacing.lg, alignItems: 'flex-start' }}>
        {/* LEFT COLUMN - ADD / EDIT FORM */}
        <View style={{ flex: 1, minWidth: 280, paddingHorizontal: Spacing.md }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.md }}>
            <ThemedText type="h3">{editingRx ? 'Edit Prescription' : 'Add Prescription'}</ThemedText>
            <Pressable
              onPress={() => {
                resetForm();
                setEditingRx(null);
              }}
            >
              <ThemedText type="small" style={{ color: theme.primary }}>Clear Form</ThemedText>
            </Pressable>
          </View>
          <ScrollView style={{ maxHeight: isWide ? 700 : 400 }} contentContainerStyle={{ paddingBottom: Spacing.lg }}>
            <View style={{ backgroundColor: theme.backgroundDefault, padding: Spacing.lg, borderRadius: BorderRadius.md }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.xs }}>
                <ThemedText type="small" style={{ color: theme.textSecondary }}>
                  Prescription Date *{' '}
                </ThemedText>
                <ThemedText type="small" style={{ color: 'red', fontWeight: '700' }}>
                  *
                </ThemedText>
              </View>
              <View
                style={{
                  flexDirection: width >= 720 ? 'row' : 'column',
                  gap: Spacing.sm,
                  alignItems: width >= 720 ? 'center' : 'stretch',
                  marginBottom: Spacing.md,
                }}
              >
                <DateInput
                  value={prescriptionDate}
                  onChangeText={setPrescriptionDate}
                  placeholder="YYYY-MM-DD"
                  placeholderTextColor={theme.textSecondary}
                  style={{
                    width: '100%',
                    maxWidth: width >= 720 ? 220 : undefined,
                    minWidth: width >= 720 ? 180 : undefined,
                    borderWidth: 1,
                    borderColor: theme.border,
                    borderRadius: BorderRadius.md,
                    paddingHorizontal: Spacing.md,
                    paddingVertical: Spacing.sm,
                    color: theme.text,
                  }}
                />
                <View style={{ flex: 1, width: '100%', minWidth: width >= 720 ? 240 : undefined }}>
                  <TimeInput12Hour value={prescriptionTime} onChange={setPrescriptionTime} />
                </View>
              </View>

              <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: Spacing.md, marginBottom: Spacing.xs }}>
                <ThemedText type="small" style={{ color: theme.textSecondary }}>
                  Prescribed By *{' '}
                </ThemedText>
                <ThemedText type="small" style={{ color: 'red', fontWeight: '700' }}>
                  *
                </ThemedText>
              </View>
              <ThemedTextInput
                value={prescribedByQuery}
                onChangeText={(text) => {
                  setPrescribedByQuery(text);
                  setPrescribedBy(text);
                }}
                placeholder="Search staff name"
                placeholderTextColor={theme.textSecondary}
                style={{ borderWidth: 1, borderColor: theme.border, borderRadius: BorderRadius.md, paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, color: theme.text }}
              />
              {prescribedByMatches.length > 0 && (
                <View style={{ marginTop: Spacing.sm, backgroundColor: theme.backgroundSecondary, borderRadius: BorderRadius.md, borderWidth: 1, borderColor: theme.border, overflow: 'hidden' }}>
                  {prescribedByMatches.map((name) => (
                    <Pressable
                      key={name}
                      onPress={() => {
                        setPrescribedBy(name);
                        setPrescribedByQuery(name);
                      }}
                      style={{ paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, borderBottomWidth: 1, borderBottomColor: theme.border }}
                    >
                      <ThemedText type="small">{name}</ThemedText>
                    </Pressable>
                  ))}
                </View>
              )}

              <ThemedText type="small" style={{ color: theme.textSecondary, marginTop: Spacing.md, marginBottom: Spacing.xs }}>Linked Diagnosis (optional)</ThemedText>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: Spacing.sm }}>
                <Pressable onPress={() => setLinkedDiagnosisId(undefined)} style={{ padding: Spacing.sm, borderRadius: BorderRadius.md, backgroundColor: !linkedDiagnosisId ? theme.primary : theme.backgroundSecondary, marginRight: Spacing.sm }}>
                  <ThemedText type="small" style={{ color: !linkedDiagnosisId ? theme.buttonText : theme.text }}>None</ThemedText>
                </Pressable>
                {linkedDiagnoses.map((d) => (
                  <Pressable key={d.id} onPress={() => setLinkedDiagnosisId(d.id)} style={{ padding: Spacing.sm, borderRadius: BorderRadius.md, backgroundColor: linkedDiagnosisId === d.id ? theme.primary : theme.backgroundSecondary, marginRight: Spacing.sm }}>
                    <ThemedText type="small" style={{ color: linkedDiagnosisId === d.id ? theme.buttonText : theme.text }}>{d.diagnosis}</ThemedText>
                  </Pressable>
                ))}
              </ScrollView>

              <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: Spacing.md, marginBottom: Spacing.xs }}>
                <ThemedText type="small" style={{ color: theme.textSecondary }}>
                  Medications *{' '}
                </ThemedText>
                <ThemedText type="small" style={{ color: 'red', fontWeight: '700' }}>
                  *
                </ThemedText>
              </View>
              {medications.map((m) => (
                <View key={m.id} style={{ backgroundColor: theme.backgroundSecondary, padding: Spacing.sm, borderRadius: BorderRadius.md, marginTop: Spacing.xs, marginBottom: Spacing.xs }}>
                  <ThemedTextInput
                    value={medicineSearch[m.id!] !== undefined ? medicineSearch[m.id!] : m.name}
                    onChangeText={(t) => {
                      setMedicineSearch({ ...medicineSearch, [m.id!]: t });
                      if (t.length >= 2) {
                        const filtered = inventory
                          .filter(it => it.type === 'medicine')
                          .filter(it => it.name.toLowerCase().includes(t.toLowerCase()))
                          .slice(0, 8);
                        setDropdownMedicines(filtered);
                        if (filtered.length > 0) setShowMedicineDropdown(m.id!);
                      } else {
                        setShowMedicineDropdown(null);
                      }
                    }}
                    placeholder="Search medicine name..."
                    placeholderTextColor={theme.textSecondary}
                    style={{ borderWidth: 1, borderColor: theme.border, borderRadius: BorderRadius.md, padding: Spacing.md, color: theme.text }}
                  />
                  {showMedicineDropdown === m.id && dropdownMedicines.length > 0 && (
                    <View style={{ marginTop: Spacing.xs, backgroundColor: theme.backgroundDefault, borderRadius: BorderRadius.md, borderWidth: 1, borderColor: theme.border, maxHeight: 120, overflow: 'hidden' }}>
                      <ScrollView>
                        {dropdownMedicines.map((med) => (
                          <Pressable
                            key={med.id}
                            onPress={() => selectMedicineFromInventory(m.id!, med)}
                            style={{ paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, borderBottomWidth: 1, borderBottomColor: theme.border }}
                          >
                            <ThemedText type="body" style={{ fontSize: 14 }}>{med.name}</ThemedText>
                            <ThemedText type="small" style={{ color: theme.textSecondary, fontSize: 11 }}>Stock: {med.stockQty ?? med.stock ?? 0}</ThemedText>
                          </Pressable>
                        ))}
                      </ScrollView>
                    </View>
                  )}
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm, marginTop: Spacing.sm }}>
                <ThemedTextInput 
                  value={m.form || ''} 
                  onChangeText={(t) => updateMedication(m.id!, { form: t as any })} 
                  placeholder="Form" 
                  placeholderTextColor={theme.textSecondary} 
                  style={{ borderWidth: 1, borderColor: theme.border, borderRadius: BorderRadius.md, padding: Spacing.md, flexGrow: 1, minWidth: 150, color: theme.text }} 
                />
                <ThemedTextInput 
                  value={m.strength || ''} 
                  onChangeText={(t) => updateMedication(m.id!, { strength: t })} 
                  placeholder="Strength" 
                  placeholderTextColor={theme.textSecondary} 
                  style={{ borderWidth: 1, borderColor: theme.border, borderRadius: BorderRadius.md, padding: Spacing.md, flexGrow: 1, minWidth: 120, color: theme.text }} 
                />
              </View>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm, marginTop: Spacing.sm }}>
                <ThemedTextInput 
                  value={m.dosage || ''} 
                  onChangeText={(t) => updateMedication(m.id!, { dosage: t })} 
                  placeholder="Dosage" 
                  placeholderTextColor={theme.textSecondary} 
                  style={{ borderWidth: 1, borderColor: theme.border, borderRadius: BorderRadius.md, padding: Spacing.md, flexGrow: 1, minWidth: 160, color: theme.text }} 
                />
                <ThemedTextInput 
                  value={m.qty || ''} 
                  onChangeText={(t) => updateMedication(m.id!, { qty: t })} 
                  placeholder="Qty" 
                  placeholderTextColor={theme.textSecondary} 
                  style={{ borderWidth: 1, borderColor: theme.border, borderRadius: BorderRadius.md, padding: Spacing.md, flexGrow: 1, minWidth: 100, color: theme.text }} 
                />
                <ThemedTextInput 
                  value={m.frequency || ''} 
                  onChangeText={(t) => updateMedication(m.id!, { frequency: t })} 
                  placeholder="Frequency" 
                  placeholderTextColor={theme.textSecondary} 
                  style={{ borderWidth: 1, borderColor: theme.border, borderRadius: BorderRadius.md, padding: Spacing.md, flexGrow: 1, minWidth: 130, color: theme.text }} 
                />
              </View>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm, marginTop: Spacing.sm, alignItems: 'center' }}>
                <ThemedTextInput 
                  value={m.durationDays ? String(m.durationDays) : ''} 
                  onChangeText={(t) => updateMedication(m.id!, { durationDays: Number(t) || undefined })} 
                  placeholder="Days" 
                  placeholderTextColor={theme.textSecondary} 
                  style={{ borderWidth: 1, borderColor: theme.border, borderRadius: BorderRadius.md, padding: Spacing.md, flexGrow: 1, minWidth: 100, color: theme.text }} 
                />
                <ThemedTextInput 
                  value={m.route || ''} 
                  onChangeText={(t) => updateMedication(m.id!, { route: t })} 
                  placeholder="Route" 
                  placeholderTextColor={theme.textSecondary} 
                  style={{ borderWidth: 1, borderColor: theme.border, borderRadius: BorderRadius.md, padding: Spacing.md, flexGrow: 1, minWidth: 140, color: theme.text }} 
                />
                <Pressable onPress={() => removeMedication(m.id!)} style={{ paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, borderRadius: BorderRadius.md, backgroundColor: theme.dangerLight }}>
                  <Feather name="x" size={14} color={theme.danger} />
                </Pressable>
              </View>
              <ThemedTextInput
                value={m.clinicalNotes || ''}
                onChangeText={(t) => updateMedication(m.id!, { clinicalNotes: t })}
                placeholder="Clinical notes"
                placeholderTextColor={theme.textSecondary}
                multiline
                style={{ borderWidth: 1, borderColor: theme.border, borderRadius: BorderRadius.md, padding: Spacing.md, marginTop: Spacing.sm, minHeight: 70, color: theme.text }}
              />
            </View>
          ))}
          <Button onPress={addMedicationRow} variant="secondary" style={{ marginTop: Spacing.md }}>Add Medication</Button>

          <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: Spacing.md, marginBottom: Spacing.xs }}>
            <ThemedText type="small" style={{ color: theme.textSecondary }}>
              Clinical Notes (optional){' '}
            </ThemedText>
            <ThemedText type="small" style={{ color: 'red', fontWeight: '700' }}>
                  *
            </ThemedText>
          </View>
          <ThemedTextInput 
            value={clinicalNotes} 
            onChangeText={setClinicalNotes} 
            placeholder="Notes" 
            placeholderTextColor={theme.textSecondary} 
            multiline 
            style={{ borderWidth: 1, borderColor: theme.border, borderRadius: BorderRadius.md, padding: Spacing.md, minHeight: 80, color: theme.text }} 
          />
            </View>
          </ScrollView>

          {/* Form Footer Buttons */}
          <View style={{ flexDirection: 'row', marginTop: Spacing.md, gap: Spacing.sm }}>
            <Button onPress={savePrescription} style={{ flex: 1 }}>{editingRx ? 'Update' : 'Save'}</Button>
            <Button onPress={() => { resetForm(); setEditingRx(null); }} variant="secondary" style={{ flex: 1 }}>Clear</Button>
          </View>
        </View>

        {/* RIGHT COLUMN - HISTORY + DETAILS */}
        <View style={{ flex: 1, minWidth: 280, paddingHorizontal: Spacing.md }}>
          <View style={{ marginBottom: Spacing.md }}>
            <ThemedText type="h3">History</ThemedText>
            <ThemedText type="small" style={{ color: theme.textSecondary }}>
              Click a record to view details inline
            </ThemedText>
          </View>

          {prescriptions.length === 0 ? (
            <View style={{ alignItems: 'center', justifyContent: 'center', paddingVertical: Spacing['4xl'] }}>
              <Feather name="file-text" size={40} color={theme.textSecondary} />
              <ThemedText type="body" style={{ color: theme.textSecondary, marginTop: Spacing.md }}>
                No prescriptions yet
              </ThemedText>
            </View>
          ) : (
            <ScrollView>
              {prescriptions.map((rx) => {
                const isSelected = selectedRx?.id === rx.id;
                return (
                  <Pressable
                    key={rx.id}
                    onPress={() => setSelectedRx(rx)}
                    style={{
                      borderRadius: BorderRadius.lg,
                      padding: Spacing.lg,
                      marginBottom: Spacing.lg,
                      backgroundColor: theme.backgroundDefault,
                      borderWidth: isSelected ? 1 : 0,
                      borderColor: isSelected ? theme.primary : 'transparent',
                    }}
                  >
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: Spacing.sm }}>
                      <View style={{ flex: 1 }}>
                        <ThemedText type="body" style={{ fontWeight: '600', marginRight: Spacing.sm }}>
                          {rx.medications?.[0]?.name || 'Prescription'}
                        </ThemedText>
                        <ThemedText type="small" style={{ color: theme.textSecondary }}>
                          {rx.date || '—'}{rx.time ? ` • ${format24To12(rx.time)}` : ''} • {rx.prescribedBy || 'Unknown'}
                        </ThemedText>
                      </View>
                    </View>

                    {!!rx.instructions && (
                      <View style={{ marginTop: Spacing.sm, padding: Spacing.sm, backgroundColor: theme.backgroundSecondary, borderRadius: BorderRadius.sm }}>
                        <ThemedText type="small" style={{ color: theme.textSecondary }}>{rx.instructions}</ThemedText>
                      </View>
                    )}

                    <View style={{ flexDirection: 'row', marginTop: Spacing.md, paddingTop: Spacing.md, borderTopWidth: 1, borderTopColor: theme.border }}>
                      <Pressable onPress={() => setSelectedRx(rx)} style={{ flexDirection: 'row', alignItems: 'center', marginRight: Spacing.md }}>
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
                  </Pressable>
                );
              })}
            </ScrollView>
          )}

          {/* Details Panel */}
          {selectedRx && (
            <View style={{ backgroundColor: theme.backgroundDefault, padding: Spacing.md, borderRadius: BorderRadius.md, borderWidth: 1, borderColor: theme.border, marginBottom: Spacing.md }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.md }}>
                <ThemedText type="h4">Details</ThemedText>
                <Pressable onPress={() => setSelectedRx(null)}>
                  <Feather name="x" size={18} color={theme.text} />
                </Pressable>
              </View>
              <ScrollView style={{ maxHeight: 200 }}>
                <View style={{ marginBottom: Spacing.sm }}>
                  <ThemedText type="small" style={{ color: theme.textSecondary, marginBottom: Spacing.xs }}>Date</ThemedText>
                  <ThemedText type="body">{selectedRx.date}</ThemedText>
                </View>

                <View style={{ marginBottom: Spacing.sm }}>
                  <ThemedText type="small" style={{ color: theme.textSecondary, marginBottom: Spacing.xs }}>Prescribed By</ThemedText>
                  <ThemedText type="body">{selectedRx.prescribedBy || '—'}</ThemedText>
                </View>

                {selectedRx.linkedDiagnosisId && (
                  <View style={{ marginBottom: Spacing.sm }}>
                    <ThemedText type="small" style={{ color: theme.textSecondary, marginBottom: Spacing.xs }}>Linked Diagnosis</ThemedText>
                    <ThemedText type="body">{linkedDiagnoses.find(d => d.id === selectedRx.linkedDiagnosisId)?.diagnosis || '—'}</ThemedText>
                  </View>
                )}

                <View style={{ marginBottom: Spacing.sm }}>
                  <ThemedText type="small" style={{ color: theme.textSecondary, marginBottom: Spacing.xs }}>Medications</ThemedText>
                  {(selectedRx.medications || []).length > 0 ? (
                    (selectedRx.medications || []).map((m, i) => (
                      <View key={m.id || i} style={{ marginBottom: Spacing.xs }}>
                        <ThemedText type="body">{m.name} {m.strength ? `• ${m.strength}` : ''}</ThemedText>
                        <ThemedText type="small" style={{ color: theme.textSecondary, fontSize: 11 }}>
                          {m.dosage || ''} {m.qty ? `• Qty: ${m.qty}` : ''} {m.frequency ? `• ${m.frequency}` : ''} {m.durationDays ? `• ${m.durationDays}d` : ''} {m.route ? `• ${m.route}` : ''}
                        </ThemedText>
                      </View>
                    ))
                  ) : (
                    <ThemedText type="body">—</ThemedText>
                  )}
                </View>

                {selectedRx.instructions && (
                  <View style={{ marginBottom: Spacing.sm }}>
                    <ThemedText type="small" style={{ color: theme.textSecondary, marginBottom: Spacing.xs }}>Notes</ThemedText>
                    <ThemedText type="body">{selectedRx.instructions}</ThemedText>
                  </View>
                )}
              </ScrollView>

              {/* Edit/Delete Buttons */}
              <View style={{ flexDirection: 'row', gap: Spacing.sm, marginTop: Spacing.md }}>
                <Pressable 
                  onPress={() => openEdit(selectedRx)} 
                  style={{ flex: 1, paddingVertical: Spacing.sm, borderRadius: BorderRadius.md, backgroundColor: theme.primary, alignItems: 'center' }}
                >
                  <ThemedText type="small" style={{ color: theme.buttonText, fontWeight: '600' }}>Edit</ThemedText>
                </Pressable>
                <Pressable 
                  onPress={() => handleDeletePrescription(selectedRx.id)} 
                  style={{ flex: 1, paddingVertical: Spacing.sm, borderRadius: BorderRadius.md, backgroundColor: theme.danger, alignItems: 'center' }}
                >
                  <ThemedText type="small" style={{ color: '#fff', fontWeight: '600' }}>Delete</ThemedText>
                </Pressable>
              </View>
            </View>
          )}

          {/* No add button in history column */}
        </View>
      </View>

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0, 0, 0, 0.5)', justifyContent: 'center', alignItems: 'center', zIndex: 1000 }}>
          <View style={{ backgroundColor: theme.backgroundRoot, borderRadius: BorderRadius.lg, padding: Spacing.lg, width: '90%', maxWidth: 300 }}>
            <ThemedText type="h4" style={{ marginBottom: Spacing.md }}>Delete Prescription?</ThemedText>
            <ThemedText type="body" style={{ color: theme.textSecondary, marginBottom: Spacing.lg }}>This cannot be undone.</ThemedText>
            <View style={{ flexDirection: 'row', gap: Spacing.md }}>
              <Pressable 
                onPress={() => setShowDeleteConfirm(false)} 
                style={{ flex: 1, paddingVertical: Spacing.md, borderRadius: BorderRadius.md, backgroundColor: theme.backgroundSecondary, alignItems: 'center' }}
              >
                <ThemedText type="body" style={{ color: theme.text, fontWeight: '600' }}>Cancel</ThemedText>
              </Pressable>
              <Pressable 
                onPress={performDeletePrescription} 
                style={{ flex: 1, paddingVertical: Spacing.md, borderRadius: BorderRadius.md, backgroundColor: theme.danger, alignItems: 'center' }}
              >
                <ThemedText type="body" style={{ color: '#fff', fontWeight: '600' }}>Delete</ThemedText>
              </Pressable>
            </View>
          </View>
        </View>
      )}
    </View>
  );
}

