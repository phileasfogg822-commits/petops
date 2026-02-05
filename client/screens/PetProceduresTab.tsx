import React, { useEffect, useState } from 'react';
import { View, ScrollView, Modal, Pressable, Platform, Alert } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { ThemedText } from '@/components/ThemedText';
import { Button } from '@/components/Button';
import { ThemedTextInput } from '@/components/ThemedTextInput';
import { Spacing, BorderRadius } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import { storage } from '@/lib/storage';
import sync from '@/lib/sync';
import { formatProcedureForPrint, generateProfessionalPrint } from '@/lib/printUtils';
import type { Procedure, InventoryItem } from '@/types';

type Props = {
  petId: string;
  insets?: { bottom: number };
};

export default function PetProceduresTab({ petId, insets = { bottom: 0 } }: Props) {
  const { theme } = useTheme();

  const formatProcedureDate = (value?: string) => {
    if (!value) return '—';
    const parsed = new Date(value);
    return Number.isNaN(parsed.getTime()) ? '—' : parsed.toLocaleDateString();
  };

  const [procedures, setProcedures] = useState<Procedure[]>([]);
  const [staffList, setStaffList] = useState<string[]>([]);
  const [inventory, setInventory] = useState<InventoryItem[]>([]);

  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<Procedure | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);
  
  // Procedure selector dropdown state
  const [showProcedureDropdown, setShowProcedureDropdown] = useState(false);
  const [selectedProcedureIndex, setSelectedProcedureIndex] = useState<number | null>(null);

  // Form fields
  const [date, setDate] = useState<string>('');
  const [performedBy, setPerformedBy] = useState<string>('');
  const [category, setCategory] = useState<string>('');
  const [selectedProcedures, setSelectedProcedures] = useState<{id: string; name: string}[]>([]);
  const [description, setDescription] = useState<string>('');
  const [followUpNotes, setFollowUpNotes] = useState<string>('');
  const [clinicalNotes, setClinicalNotes] = useState<string>('');

  useEffect(() => {
    (async () => {
      // Load staff list
      const s = await storage.getStaff();
      const names = Array.isArray(s) ? s.map((x:any) => typeof x === 'string' ? x : x.name) : [];
      setStaffList(names);
      
      // Load procedures for this pet
      const all = await storage.getProcedures(petId);
      setProcedures(all as Procedure[]);
      
      // Load and filter inventory to get only procedures (no duplicates)
      let inv = await storage.getInventory();
      
      // Filter to get only procedure items
      let procedureItems = inv.filter((i: any) => i.type === 'procedure' || i.category === 'procedure');
      
      // Remove duplicates by keeping only unique procedure names
      const uniqueProcedures = Array.from(
        new Map(procedureItems.map((item: any) => [item.name, item])).values()
      ) as InventoryItem[];
      
      // If no procedures exist, seed with demo data
      if (uniqueProcedures.length === 0) {
        const demoProcedures: InventoryItem[] = [
          { id: 'proc-1', name: 'Suture Kit', category: 'procedure', type: 'procedure', price: 45.0, stock: 10 },
          { id: 'proc-2', name: 'IV Set', category: 'procedure', type: 'procedure', price: 5.5, stock: 100 },
        ];
        await storage.setInventory([...inv, ...demoProcedures]);
        setInventory(demoProcedures);
      } else {
        // Set only unique procedures to state
        setInventory(uniqueProcedures);
      }
    })();
  }, [petId]);

  const openAdd = () => {
    setEditing(null);
    setDate(new Date().toISOString().split('T')[0]);
    setPerformedBy('');
    setCategory('');
    setSelectedProcedures([]);
    setDescription('');
    setFollowUpNotes('');
    setClinicalNotes('');
    setShowModal(true);
  };

  const openEdit = (p: Procedure) => {
    setEditing(p);
    setDate(p.date || new Date().toISOString().split('T')[0]);
    setPerformedBy(p.performedBy || '');
    setCategory(p.category || '');
    setSelectedProcedures([{id: p.id, name: typeof p.name === 'string' ? p.name : ''}]);
    setDescription(p.description || '');
    setFollowUpNotes(p.followUpNotes || '');
    setClinicalNotes(p.clinicalNotes || '');
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
  };

  const handleSave = async () => {
    const procedureNames = selectedProcedures.map(p => p.name).join(', ') || 'Procedure';
    const payload: Procedure = {
      id: editing ? editing.id : String(Date.now()),
      petId,
      date: date || new Date().toISOString(),
      performedBy: performedBy || undefined,
      category: category || undefined,
      name: procedureNames,
      description: description || undefined,
      followUpNotes: followUpNotes || undefined,
      clinicalNotes: clinicalNotes || undefined,
    };

    if (editing) {
      await storage.updateProcedure(editing.id, payload as any);
      try { await sync.enqueueUpdate('procedures', editing.id, payload); } catch (e) { console.warn('enqueue procedure update failed', e); }
      setProcedures((prev: any) => prev.map((r: any) => (r.id === editing.id ? payload : r)));
    } else {
      await storage.addProcedure(payload as any);
      try { await sync.enqueueCreate('procedures', payload); } catch (e) { console.warn('enqueue procedure failed', e); }
      setProcedures((prev: any) => [payload, ...prev]);
    }

    setShowModal(false);
  };

  const handleDeleteProcedure = (id: string) => {
    setDeleteTargetId(id);
    setShowDeleteConfirm(true);
  };

  const performDeleteProcedure = async () => {
    if (!deleteTargetId) return;
    try {
      const updated = procedures.filter(p => p.id !== deleteTargetId);
      setProcedures(updated);
      try {
        await storage.setProcedures(petId, updated as any);
        try { await sync.enqueueDelete('procedures', deleteTargetId); } catch (e) { console.warn('enqueue procedure delete failed', e); }
      } catch (e) {
        console.error('Failed to persist procedures after delete', e);
      }

      setShowDeleteConfirm(false);
      setDeleteTargetId(null);
    } catch (error) {
      console.error('Error deleting procedure:', error);
      alert('Failed to delete procedure. Please try again.');
      setShowDeleteConfirm(false);
      setDeleteTargetId(null);
    }
  };

  return (
    <View style={{ marginTop: Spacing.lg }}>
      <Button onPress={openAdd} style={{ marginBottom: Spacing.lg }}>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <Feather name="plus" size={16} color={theme.buttonText} style={{ marginRight: 6 }} />
          <ThemedText type="body" style={{ color: theme.buttonText }}>Add Procedure</ThemedText>
        </View>
      </Button>

      {procedures.length === 0 ? (
        <View style={{ alignItems: 'center', justifyContent: 'center', paddingVertical: Spacing['5xl'] }}>
          <Feather name="activity" size={48} color={theme.textSecondary} />
          <ThemedText type="body" style={{ color: theme.textSecondary, marginTop: Spacing.md }}>
            No procedures recorded yet
          </ThemedText>
        </View>
      ) : (
        procedures.map((p) => (
          <View key={p.id} style={{ borderRadius: BorderRadius.lg, padding: Spacing.lg, marginBottom: Spacing.lg, backgroundColor: theme.backgroundDefault }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: Spacing.sm }}>
              <View style={{ flex: 1 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 4 }}>
                  <ThemedText type="body" style={{ fontWeight: '600', marginRight: Spacing.sm }}>
                    {p.name}
                  </ThemedText>
                  {p.category ? (
                    <View style={{ paddingHorizontal: Spacing.sm, paddingVertical: 2, borderRadius: BorderRadius.xs, backgroundColor: theme.backgroundSecondary }}>
                      <ThemedText type="small" style={{ color: theme.textSecondary }}>{p.category}</ThemedText>
                    </View>
                  ) : null}
                </View>
                <ThemedText type="small" style={{ color: theme.textSecondary }}>
                  {formatProcedureDate(p.date)} • Performed by: {p.performedBy || '—'}
                </ThemedText>
              </View>
            </View>

            {p.description ? (
              <View style={{ marginTop: Spacing.sm, padding: Spacing.sm, backgroundColor: theme.backgroundSecondary, borderRadius: BorderRadius.sm }}>
                <ThemedText type="small" style={{ color: theme.textSecondary }}>{p.description}</ThemedText>
              </View>
            ) : null}

            <View style={{ flexDirection: 'row', marginTop: Spacing.md, paddingTop: Spacing.md, borderTopWidth: 1, borderTopColor: theme.border }}>
              <Pressable onPress={() => openEdit(p)} style={{ flexDirection: 'row', alignItems: 'center', marginRight: Spacing.md }}>
                <Feather name="eye" size={14} color={theme.primary} />
                <ThemedText type="small" style={{ color: theme.primary, marginLeft: 6 }}>View</ThemedText>
              </Pressable>
              <Pressable onPress={() => openEdit(p)} style={{ flexDirection: 'row', alignItems: 'center', marginRight: Spacing.md }}>
                <Feather name="edit-2" size={14} color={theme.primary} />
                <ThemedText type="small" style={{ color: theme.primary, marginLeft: 6 }}>Edit</ThemedText>
              </Pressable>
              <Pressable onPress={() => handleDeleteProcedure(p.id)} style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Feather name="trash-2" size={14} color={theme.danger} />
                <ThemedText type="small" style={{ color: theme.danger, marginLeft: 6 }}>Delete</ThemedText>
              </Pressable>
            </View>
          </View>
        ))
      )}

      <Modal visible={showModal} animationType="slide" transparent={true} onRequestClose={closeModal}>
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' }}>
          <Pressable style={{ flex: 1 }} onPress={closeModal} />
          <View style={{ backgroundColor: theme.backgroundRoot, borderTopLeftRadius: BorderRadius.lg, borderTopRightRadius: BorderRadius.lg, maxHeight: '90%', paddingBottom: insets.bottom }}>
            <ScrollView style={{ maxHeight: '90%' }} contentContainerStyle={{ padding: Spacing.lg }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.lg }}>
                <ThemedText type="h3">{editing ? 'Edit Procedure' : 'New Procedure'}</ThemedText>
                <Pressable onPress={closeModal}><Feather name="x" size={24} color={theme.text} /></Pressable>
              </View>

              <View style={{ marginBottom: Spacing.md }}>
                <ThemedText type="small" style={{ color: theme.textSecondary, marginBottom: Spacing.xs }}>Procedure Date *</ThemedText>
                <ThemedTextInput value={date} onChangeText={setDate} placeholder="YYYY-MM-DD" placeholderTextColor={theme.textSecondary} {...(Platform.OS === 'web' && { type: 'date' })} style={{ borderWidth: 1, borderColor: theme.border, backgroundColor: theme.backgroundDefault, color: theme.text, borderRadius: BorderRadius.md, paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm }} />
              </View>

              <View style={{ marginBottom: Spacing.md }}>
                <ThemedText type="small" style={{ color: theme.textSecondary, marginBottom: Spacing.xs }}>Performed By</ThemedText>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: Spacing.sm }}>
                  {staffList.map((s) => (
                    <Pressable key={s} onPress={() => setPerformedBy(s)} style={{ paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, borderRadius: BorderRadius.md, marginRight: Spacing.sm, backgroundColor: performedBy === s ? theme.primary : theme.backgroundSecondary }}>
                      <ThemedText type="small" style={{ color: performedBy === s ? theme.buttonText : theme.text }}>{s}</ThemedText>
                    </Pressable>
                  ))}
                </ScrollView>
                {performedBy ? <ThemedText type="small" style={{ color: theme.textSecondary, marginTop: 4 }}>Selected: {performedBy}</ThemedText> : null}
              </View>

              <View style={{ marginBottom: Spacing.md }}>
                <ThemedText type="small" style={{ color: theme.textSecondary, marginBottom: Spacing.xs }}>Category</ThemedText>
                <ThemedTextInput value={category} onChangeText={setCategory} placeholder="Procedure category (e.g., exam, surgery)" placeholderTextColor={theme.textSecondary} style={{ borderWidth: 1, borderColor: theme.border, borderRadius: BorderRadius.md, paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, color: theme.text }} />
              </View>

              <View style={{ marginBottom: Spacing.md }}>
                <ThemedText type="small" style={{ color: theme.textSecondary, marginBottom: Spacing.xs }}>Procedures * (Available: {inventory.filter(inv => inv.type === 'procedure' || inv.category === 'procedure').length})</ThemedText>
                {selectedProcedures.map((proc, index) => (
                  <View key={index} style={{ flexDirection: 'row', gap: Spacing.sm, marginBottom: Spacing.sm, alignItems: 'center' }}>
                    <View style={{ flex: 1 }}>
                      <Pressable
                        style={{
                          borderWidth: 1,
                          borderColor: theme.border,
                          borderRadius: BorderRadius.md,
                          paddingHorizontal: Spacing.md,
                          paddingVertical: Spacing.sm,
                          backgroundColor: theme.backgroundDefault,
                        }}
                        onPress={() => {
                          console.log('Current inventory state:', inventory);
                          const procedureItems = inventory.filter((inv: any) => {
                            const match = inv.type === 'procedure' || inv.category === 'procedure';
                            if (match) console.log('Matched procedure:', inv.name);
                            return match;
                          });
                          console.log('Procedure items for dropdown:', procedureItems);
                          
                          if (procedureItems.length === 0) {
                            Alert.alert('No Procedures', 'No procedure items available in inventory');
                            return;
                          }
                          
                          setSelectedProcedureIndex(index);
                          setShowProcedureDropdown(true);
                        }}
                      >
                        <ThemedText type="small" style={{ color: proc.name ? theme.text : theme.textSecondary }}>
                          {proc.name || 'Select a procedure...'}
                        </ThemedText>
                      </Pressable>
                    </View>
                    <Pressable
                      onPress={() => setSelectedProcedures(selectedProcedures.filter((_, i) => i !== index))}
                      style={{
                        paddingHorizontal: Spacing.md,
                        paddingVertical: Spacing.sm,
                        borderRadius: BorderRadius.md,
                        backgroundColor: theme.dangerLight,
                      }}
                    >
                      <Feather name="x" size={16} color={theme.danger} />
                    </Pressable>
                  </View>
                ))}
                <Pressable
                  onPress={() => setSelectedProcedures([...selectedProcedures, { id: String(Date.now()), name: '' }])}
                  style={{
                    paddingHorizontal: Spacing.md,
                    paddingVertical: Spacing.sm,
                    borderRadius: BorderRadius.md,
                    backgroundColor: theme.primaryLight,
                    alignItems: 'center',
                    flexDirection: 'row',
                    justifyContent: 'center',
                    gap: Spacing.xs,
                  }}
                >
                  <Feather name="plus" size={16} color={theme.primary} />
                  <ThemedText type="small" style={{ color: theme.primary, fontWeight: '600' }}>Add Procedure</ThemedText>
                </Pressable>
              </View>

              <View style={{ marginBottom: Spacing.md }}>
                <ThemedText type="small" style={{ color: theme.textSecondary, marginBottom: Spacing.xs }}>Description / Notes</ThemedText>
                <ThemedTextInput value={description} onChangeText={setDescription} placeholder="Short description" placeholderTextColor={theme.textSecondary} multiline style={{ borderWidth: 1, borderColor: theme.border, borderRadius: BorderRadius.md, paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, color: theme.text, minHeight: 80 }} />
              </View>

              <View style={{ marginBottom: Spacing.md }}>
                <ThemedText type="small" style={{ color: theme.textSecondary, marginBottom: Spacing.xs }}>Follow-up Notes</ThemedText>
                <ThemedTextInput value={followUpNotes} onChangeText={setFollowUpNotes} placeholder="Follow-up / aftercare" placeholderTextColor={theme.textSecondary} multiline style={{ borderWidth: 1, borderColor: theme.border, borderRadius: BorderRadius.md, paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, color: theme.text, minHeight: 60 }} />
              </View>

              <View style={{ marginBottom: Spacing.lg }}>
                <ThemedText type="small" style={{ color: theme.textSecondary, marginBottom: Spacing.xs }}>Clinical Notes</ThemedText>
                <ThemedTextInput value={clinicalNotes} onChangeText={setClinicalNotes} placeholder="Observations, complications, special considerations" placeholderTextColor={theme.textSecondary} multiline style={{ borderWidth: 1, borderColor: theme.border, borderRadius: BorderRadius.md, paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, color: theme.text, minHeight: 80 }} />
              </View>

              <View style={{ flexDirection: 'row', gap: Spacing.md }}>
                <Button onPress={handleSave} style={{ flex: 1 }}><ThemedText type="body" style={{ color: theme.buttonText }}>{editing ? 'Update' : 'Save'}</ThemedText></Button>
              </View>
            </ScrollView>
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
              <ThemedText type="h3" style={{ marginBottom: Spacing.sm }}>Delete Procedure?</ThemedText>
              <ThemedText type="body" style={{ color: theme.textSecondary }}>This action cannot be undone. This procedure will be permanently removed.</ThemedText>
            </View>
            <View style={{ flexDirection: 'row', gap: Spacing.md }}>
              <Pressable onPress={() => setShowDeleteConfirm(false)} style={{ flex: 1, paddingVertical: Spacing.md, borderRadius: BorderRadius.md, backgroundColor: theme.backgroundSecondary, alignItems: 'center' }}>
                <ThemedText type="body" style={{ color: theme.text, fontWeight: '600' }}>Cancel</ThemedText>
              </Pressable>
              <Pressable onPress={performDeleteProcedure} style={{ flex: 1, paddingVertical: Spacing.md, borderRadius: BorderRadius.md, backgroundColor: theme.danger, alignItems: 'center' }}>
                <ThemedText type="body" style={{ color: '#fff', fontWeight: '600' }}>Delete</ThemedText>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
      
      {/* Procedure Selection Dropdown Modal */}
      <Modal visible={showProcedureDropdown} animationType="fade" transparent={true} onRequestClose={() => setShowProcedureDropdown(false)}>
        <View style={{ flex: 1, backgroundColor: 'rgba(0, 0, 0, 0.5)', justifyContent: 'center', alignItems: 'center', padding: Spacing.lg }}>
          <View style={{ backgroundColor: theme.backgroundRoot, borderRadius: BorderRadius.lg, padding: Spacing.lg, width: '100%', maxWidth: 400, maxHeight: '80%' }}>
            <View style={{ marginBottom: Spacing.md }}>
              <ThemedText type="h3">Select Procedure</ThemedText>
              <ThemedText type="small" style={{ color: theme.textSecondary, marginTop: Spacing.xs }}>Choose a procedure from inventory</ThemedText>
            </View>
            <ScrollView style={{ maxHeight: 300, marginBottom: Spacing.lg }}>
              {inventory.map((inv: any) => (
                  <Pressable
                    key={inv.id}
                    onPress={() => {
                      if (selectedProcedureIndex !== null) {
                        const updated = [...selectedProcedures];
                        updated[selectedProcedureIndex] = { id: inv.id, name: inv.name };
                        setSelectedProcedures(updated);
                      }
                      setShowProcedureDropdown(false);
                      setSelectedProcedureIndex(null);
                    }}
                    style={{
                      paddingVertical: Spacing.md,
                      paddingHorizontal: Spacing.md,
                      borderBottomWidth: 1,
                      borderBottomColor: theme.border,
                      backgroundColor: theme.backgroundDefault,
                      marginBottom: Spacing.sm,
                      borderRadius: BorderRadius.md,
                    }}
                  >
                    <ThemedText type="body">{inv.name}</ThemedText>
                    <ThemedText type="small" style={{ color: theme.textSecondary, marginTop: Spacing.xs }}>
                      Stock: {inv.stock ?? inv.stockQty ?? 0} • ${Number(inv.price || 0).toFixed(2)}
                    </ThemedText>
                  </Pressable>
                ))}
            </ScrollView>
            <Pressable
              onPress={() => {
                setShowProcedureDropdown(false);
                setSelectedProcedureIndex(null);
              }}
              style={{
                paddingVertical: Spacing.md,
                paddingHorizontal: Spacing.lg,
                borderRadius: BorderRadius.md,
                backgroundColor: theme.backgroundSecondary,
                alignItems: 'center',
              }}
            >
              <ThemedText type="body" style={{ color: theme.text, fontWeight: '600' }}>Close</ThemedText>
            </Pressable>
          </View>
        </View>
      </Modal>
    </View>
  );
}


