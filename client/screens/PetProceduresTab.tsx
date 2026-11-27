import React, { useEffect, useState } from 'react';
import { View, ScrollView, Pressable, useWindowDimensions } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { ThemedText } from '@/components/ThemedText';
import { Button } from '@/components/Button';
import { ThemedTextInput } from '@/components/ThemedTextInput';
import { TimeInput12Hour } from '@/components/TimeInput12Hour';
import { useToast } from '@/components/Toast';
import { DateInput } from '@/components/DateInput';
import { Spacing, BorderRadius } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import { storage } from '@/lib/storage';
import sync from '@/lib/sync';
import { format24To12 } from '@/lib/timeFormat';
import { formatProcedureForPrint, generateProfessionalPrint } from '@/lib/printUtils';
import { toCentsInt } from '@/lib/money';
import type { Procedure, InventoryItem } from '@/types';

type Props = {
  petId: string;
  insets?: { bottom: number };
};

export default function PetProceduresTab({ petId, insets = { bottom: 0 } }: Props) {
  const { theme } = useTheme();
  const { showToast } = useToast();
  const { width } = useWindowDimensions();
  const isWide = width >= 768;

  const formatProcedureDate = (value?: string, timeValue?: string) => {
    if (!value) return '—';
    const parsed = new Date(value);
    const dateStr = Number.isNaN(parsed.getTime()) ? '—' : parsed.toLocaleDateString();
    if (timeValue) {
      return `${dateStr} • ${format24To12(timeValue)}`;
    }
    return dateStr;
  };

  const [procedures, setProcedures] = useState<Procedure[]>([]);
  const [staffList, setStaffList] = useState<string[]>([]);
  const [inventory, setInventory] = useState<InventoryItem[]>([]);

  const [editing, setEditing] = useState<Procedure | null>(null);
  const [selectedProcedure, setSelectedProcedure] = useState<Procedure | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);
  
  const [procedureSearch, setProcedureSearch] = useState<Record<string, string>>({});
  const [openProcedureId, setOpenProcedureId] = useState<string | null>(null);

  // Form fields
  const [date, setDate] = useState<string>('');
  const [time, setTime] = useState<string>('');
  const [performedBy, setPerformedBy] = useState<string>('');
  const [performedByQuery, setPerformedByQuery] = useState<string>('');
  const [category, setCategory] = useState<string>('');
  const [selectedProcedures, setSelectedProcedures] = useState<{ id: string; name: string; inventoryId?: string; category?: string; price?: number }[]>([]);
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
          { id: 'proc-1', name: 'Suture Kit', category: 'procedure', type: 'procedure', price: 4500, stock: 10 },
          { id: 'proc-2', name: 'IV Set', category: 'procedure', type: 'procedure', price: 550, stock: 100 },
        ];
        await storage.setInventory([...inv, ...demoProcedures]);
        setInventory(demoProcedures);
      } else {
        // Set only unique procedures to state
        setInventory(uniqueProcedures);
      }
    })();
  }, [petId]);

  useEffect(() => {
    if (editing) return;
    const now = new Date();
    const pad = (value: number) => String(value).padStart(2, '0');
    if (!date) {
      setDate(now.toISOString().slice(0, 10));
    }
    if (!time) {
      setTime(`${pad(now.getHours())}:${pad(now.getMinutes())}`);
    }
  }, [editing, date, time]);

  const openAdd = () => {
    setEditing(null);
    setDate(new Date().toISOString().split('T')[0]);
    const now = new Date();
    const pad = (value: number) => String(value).padStart(2, '0');
    setTime(`${pad(now.getHours())}:${pad(now.getMinutes())}`);
    setPerformedBy('');
    setPerformedByQuery('');
    setCategory('');
    setSelectedProcedures([]);
    setDescription('');
    setFollowUpNotes('');
    setClinicalNotes('');
    setProcedureSearch({});
    setOpenProcedureId(null);
  };

  const openEdit = (p: Procedure) => {
    const procedureItems = Array.isArray((p as any).procedureItems) && (p as any).procedureItems.length
      ? (p as any).procedureItems
      : [{ id: p.id, name: typeof p.name === 'string' ? p.name : '' }];

    setEditing(p);
    setDate(p.date || new Date().toISOString().split('T')[0]);
    setTime(p.time || '');
    setPerformedBy(p.performedBy || '');
    setPerformedByQuery(p.performedBy || '');
    setCategory(p.category || '');
    setSelectedProcedures(procedureItems.map((item: any) => ({
      id: String(Date.now()) + Math.random().toString(36).slice(2, 6),
      name: item.name || '',
      inventoryId: item.inventoryId || item.id || undefined,
      category: item.category || undefined,
      price: item.price !== undefined ? toCentsInt(item.price) : undefined,
    })));
    setDescription(p.description || '');
    setFollowUpNotes(p.followUpNotes || '');
    setClinicalNotes(p.clinicalNotes || '');
    setProcedureSearch({});
    setOpenProcedureId(null);
  };

  const getProcedureMatches = (query: string) => {
    const value = query.trim().toLowerCase();
    if (value.length < 2) return [];
    return inventory
      .filter((inv: any) => inv.type === 'procedure' || inv.category === 'procedure')
      .filter((inv: any) => (inv.name || '').toLowerCase().includes(value))
      .slice(0, 8) as InventoryItem[];
  };

  const performedByMatches = performedByQuery.trim().length >= 2
    ? staffList
        .filter((s) => s.toLowerCase().includes(performedByQuery.trim().toLowerCase()))
        .slice(0, 8)
    : [];

  const selectProcedureFromInventory = (index: number, inv: InventoryItem) => {
    const rowId = selectedProcedures[index]?.id;
    setSelectedProcedures((prev) => prev.map((p, i) => (
      i === index ? { ...p, name: inv.name, inventoryId: inv.id, category: inv.category, price: toCentsInt(inv.price || 0) } : p
    )));
    if (!category && inv.category) {
      setCategory(inv.category);
    }
    // Don't auto-fill description with inventory details - only procedure name is needed
    if (rowId) {
      setProcedureSearch((prev) => {
        const next = { ...prev };
        delete next[rowId];
        return next;
      });
    }
    setOpenProcedureId(null);
  };

  const handleSave = async () => {
    if (!date || !selectedProcedures.length || selectedProcedures.some((p) => !p.name?.trim())) {
      showToast('Missing required fields', 'warning');
      return;
    }

    const procedureNames = selectedProcedures.map(p => p.name).join(', ') || 'Procedure';
    const payload: any = {
      petId,
      date: date || new Date().toISOString(),
      time: time || undefined,
      performedBy: performedBy || undefined,
      category: category || undefined,
      name: procedureNames,
      description: description || undefined,
      followUpNotes: followUpNotes || undefined,
      clinicalNotes: clinicalNotes || undefined,
      procedureItems: selectedProcedures.map((p) => ({
        id: p.id,
        inventoryId: p.inventoryId || p.id,
        name: p.name,
        category: p.category,
        price: p.price,
      })),
      usedInventoryIds: selectedProcedures.map((p) => p.inventoryId || p.id).filter(Boolean),
    };

    if (editing?.id) {
      payload.id = editing.id;
    }

    try {
      if (editing) {
        const saved = await storage.updateProcedure(editing.id, payload as any);
        try { await sync.enqueueUpdate('procedures', editing.id, payload); } catch (e) { console.warn('enqueue procedure update failed', e); }
        setProcedures((prev: any) => prev.map((r: any) => (r.id === editing.id ? (saved || payload) : r)));
      } else {
        const saved = await storage.addProcedure(payload as any);
        try { await sync.enqueueCreate('procedures', payload); } catch (e) { console.warn('enqueue procedure failed', e); }
        setProcedures((prev: any) => [saved || payload, ...prev]);
      }

      openAdd();
    } catch (error) {
      console.error('Failed to save procedure:', error);
      showToast('Failed to save procedure', 'error');
    }
  };

  const handleDeleteProcedure = (id: string) => {
    setDeleteTargetId(id);
    setShowDeleteConfirm(true);
  };

  const performDeleteProcedure = async () => {
    if (!deleteTargetId) return;
    try {
      await storage.deleteProcedure(deleteTargetId);
      try { await sync.enqueueDelete('procedures', deleteTargetId); } catch (e) { console.warn('enqueue procedure delete failed', e); }
      setProcedures((prev) => prev.filter(p => p.id !== deleteTargetId));

      setShowDeleteConfirm(false);
      setDeleteTargetId(null);
    } catch (error) {
      console.error('Error deleting procedure:', error);
      showToast('Failed to delete procedure', 'error');
      setShowDeleteConfirm(false);
      setDeleteTargetId(null);
    }
  };

  return (
    <View style={{ flexDirection: isWide ? 'row' : 'column', gap: Spacing.lg, marginTop: Spacing.lg }}>
      {/* LEFT COLUMN - ADD / EDIT FORM */}
      <View style={{ flex: 1, minWidth: 280, paddingHorizontal: Spacing.md }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.md }}>
          <ThemedText type="h3">{editing ? 'Edit Procedure' : 'Add Procedure'}</ThemedText>
          <Pressable onPress={() => { openAdd(); setSelectedProcedure(null); }}>
            <ThemedText type="small" style={{ color: theme.primary }}>Clear Form</ThemedText>
          </Pressable>
        </View>

        <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: Spacing.lg }}>
          <View style={{ marginBottom: Spacing.md }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.xs }}>
              <ThemedText type="small" style={{ color: theme.textSecondary }}>
                Procedure Date *{' '}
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
              }}
            >
              <DateInput
                value={date}
                onChangeText={setDate}
                placeholder="YYYY-MM-DD"
                placeholderTextColor={theme.textSecondary}
                style={{
                  width: '100%',
                  maxWidth: width >= 720 ? 220 : undefined,
                  minWidth: width >= 720 ? 180 : undefined,
                  borderWidth: 1,
                  borderColor: theme.border,
                  backgroundColor: theme.backgroundDefault,
                  color: theme.text,
                  borderRadius: BorderRadius.md,
                  paddingHorizontal: Spacing.md,
                  paddingVertical: Spacing.sm,
                }}
              />
              <View style={{ flex: 1, width: '100%', minWidth: width >= 720 ? 240 : undefined }}>
                <TimeInput12Hour value={time} onChange={setTime} />
              </View>
            </View>
          </View>

          <View style={{ marginBottom: Spacing.md }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.xs }}>
              <ThemedText type="small" style={{ color: theme.textSecondary }}>
                Performed By{' '}
              </ThemedText>
              <ThemedText type="small" style={{ color: 'red', fontWeight: '700' }}>
                  *
              </ThemedText>
            </View>
            <ThemedTextInput
              value={performedByQuery}
              onChangeText={(text) => {
                setPerformedByQuery(text);
                setPerformedBy(text);
              }}
              placeholder="Search staff name"
              placeholderTextColor={theme.textSecondary}
              style={{ borderWidth: 1, borderColor: theme.border, borderRadius: BorderRadius.md, paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, color: theme.text, backgroundColor: theme.backgroundDefault }}
            />
            {performedByMatches.length > 0 && (
              <View style={{ marginTop: Spacing.sm, backgroundColor: theme.backgroundSecondary, borderRadius: BorderRadius.md, borderWidth: 1, borderColor: theme.border, overflow: 'hidden' }}>
                {performedByMatches.map((name) => (
                  <Pressable
                    key={name}
                    onPress={() => {
                      setPerformedBy(name);
                      setPerformedByQuery(name);
                    }}
                    style={{ paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, borderBottomWidth: 1, borderBottomColor: theme.border }}
                  >
                    <ThemedText type="small">{name}</ThemedText>
                  </Pressable>
                ))}
              </View>
            )}
          </View>

          <View style={{ marginBottom: Spacing.md }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.xs }}>
              <ThemedText type="small" style={{ color: theme.textSecondary }}>
                Procedures *{' '}
              </ThemedText>
              <ThemedText type="small" style={{ color: 'red', fontWeight: '700' }}>
                  *
              </ThemedText>
              <ThemedText type="small" style={{ color: theme.textSecondary, marginLeft: Spacing.xs }}>
                (Available: {inventory.filter(inv => inv.type === 'procedure' || inv.category === 'procedure').length})
              </ThemedText>
            </View>
            {selectedProcedures.map((proc, index) => (
              <View key={index} style={{ flexDirection: 'row', gap: Spacing.sm, marginBottom: Spacing.sm, alignItems: 'center' }}>
                <View style={{ flex: 1 }}>
                  <ThemedTextInput
                    value={procedureSearch[proc.id] !== undefined ? procedureSearch[proc.id] : proc.name}
                    onChangeText={(text) => {
                      setProcedureSearch((prev) => ({ ...prev, [proc.id]: text }));
                      setSelectedProcedures((prev) => prev.map((p, i) => (i === index ? { ...p, name: text } : p)));
                      if (text.trim().length >= 2) {
                        setOpenProcedureId(proc.id);
                      } else {
                        setOpenProcedureId(null);
                      }
                    }}
                    placeholder="Search procedure (type 2+ chars)"
                    placeholderTextColor={theme.textSecondary}
                    style={{ borderWidth: 1, borderColor: theme.border, borderRadius: BorderRadius.md, paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, color: theme.text, backgroundColor: theme.backgroundDefault }}
                  />
                  {openProcedureId === proc.id && getProcedureMatches(procedureSearch[proc.id] || proc.name || '').length > 0 && (
                    <View style={{ marginTop: Spacing.xs, borderWidth: 1, borderColor: theme.border, borderRadius: BorderRadius.md, overflow: 'hidden', backgroundColor: theme.backgroundSecondary, maxHeight: 160 }}>
                      <ScrollView>
                        {getProcedureMatches(procedureSearch[proc.id] || proc.name || '').map((inv) => (
                          <Pressable
                            key={inv.id}
                            onPress={() => selectProcedureFromInventory(index, inv)}
                            style={{ paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, borderBottomWidth: 1, borderBottomColor: theme.border }}
                          >
                            <ThemedText type="small" style={{ color: theme.text }}>{inv.name}</ThemedText>
                            <ThemedText type="small" style={{ color: theme.textSecondary, marginTop: 2 }}>
                              {inv.category ? `Category: ${inv.category}` : 'No category'}
                            </ThemedText>
                          </Pressable>
                        ))}
                      </ScrollView>
                    </View>
                  )}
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
              onPress={() => setSelectedProcedures([...selectedProcedures, { id: String(Date.now()) + Math.random().toString(36).slice(2, 6), name: '' }])}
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
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.xs }}>
              <ThemedText type="small" style={{ color: theme.textSecondary }}>
                Description / Notes{' '}
              </ThemedText>
              <ThemedText type="small" style={{ color: 'red', fontWeight: '700' }}>
                  *
              </ThemedText>
            </View>
            <ThemedTextInput value={description} onChangeText={setDescription} placeholder="Short description" placeholderTextColor={theme.textSecondary} multiline style={{ borderWidth: 1, borderColor: theme.border, borderRadius: BorderRadius.md, paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, color: theme.text, minHeight: 80 }} />
          </View>

          <View style={{ marginBottom: Spacing.md }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.xs }}>
              <ThemedText type="small" style={{ color: theme.textSecondary }}>
                Follow-up Notes{' '}
              </ThemedText>
              <ThemedText type="small" style={{ color: 'red', fontWeight: '700' }}>
                  *
              </ThemedText>
            </View>
            <ThemedTextInput value={followUpNotes} onChangeText={setFollowUpNotes} placeholder="Follow-up / aftercare" placeholderTextColor={theme.textSecondary} multiline style={{ borderWidth: 1, borderColor: theme.border, borderRadius: BorderRadius.md, paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, color: theme.text, minHeight: 60 }} />
          </View>

          <View style={{ marginBottom: Spacing.lg }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.xs }}>
              <ThemedText type="small" style={{ color: theme.textSecondary }}>
                Clinical Notes{' '}
              </ThemedText>
              <ThemedText type="small" style={{ color: 'red', fontWeight: '700' }}>
                  *
              </ThemedText>
            </View>
            <ThemedTextInput value={clinicalNotes} onChangeText={setClinicalNotes} placeholder="Observations, complications, special considerations" placeholderTextColor={theme.textSecondary} multiline style={{ borderWidth: 1, borderColor: theme.border, borderRadius: BorderRadius.md, paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, color: theme.text, minHeight: 80 }} />
          </View>

          <View style={{ flexDirection: 'row', gap: Spacing.md }}>
            <Button onPress={handleSave} style={{ flex: 1 }}><ThemedText type="body" style={{ color: theme.buttonText }}>{editing ? 'Update' : 'Save'}</ThemedText></Button>
          </View>
        </ScrollView>
      </View>

      {/* RIGHT COLUMN - HISTORY + DETAILS */}
      <View style={{ flex: 1, minWidth: 280, paddingHorizontal: Spacing.md }}>
        <View style={{ marginBottom: Spacing.md }}>
          <ThemedText type="h3">History</ThemedText>
          <ThemedText type="small" style={{ color: theme.textSecondary }}>
            Click a record to view details inline
          </ThemedText>
        </View>

        {procedures.length === 0 ? (
          <View style={{ alignItems: 'center', justifyContent: 'center', paddingVertical: Spacing['4xl'] }}>
            <Feather name="activity" size={40} color={theme.textSecondary} />
            <ThemedText type="body" style={{ color: theme.textSecondary, marginTop: Spacing.md }}>
              No procedures recorded yet
            </ThemedText>
          </View>
        ) : (
          procedures.map((p) => {
            const isSelected = selectedProcedure?.id === p.id;

            return (
              <Pressable
                key={p.id}
                onPress={() => setSelectedProcedure(p)}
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
                      {formatProcedureDate(p.date, p.time)} • Performed by: {p.performedBy || '—'}
                    </ThemedText>
                  </View>
                </View>

                {p.description ? (
                  <View style={{ marginTop: Spacing.sm, padding: Spacing.sm, backgroundColor: theme.backgroundSecondary, borderRadius: BorderRadius.sm }}>
                    <ThemedText type="small" style={{ color: theme.textSecondary }}>{p.description}</ThemedText>
                  </View>
                ) : null}

                <View style={{ flexDirection: 'row', marginTop: Spacing.md, paddingTop: Spacing.md, borderTopWidth: 1, borderTopColor: theme.border }}>
                  <Pressable onPress={() => setSelectedProcedure(p)} style={{ flexDirection: 'row', alignItems: 'center', marginRight: Spacing.md }}>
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
              </Pressable>
            );
          })
        )}

        {selectedProcedure && (
          <View style={{ marginTop: Spacing.lg, padding: Spacing.lg, borderRadius: BorderRadius.lg, backgroundColor: theme.backgroundDefault }}>
            <ScrollView style={{ maxHeight: 400 }}>
              <ThemedText type="h4" style={{ marginBottom: Spacing.xs }}>{selectedProcedure.name}</ThemedText>
              <ThemedText type="small" style={{ color: theme.textSecondary, marginBottom: Spacing.md }}>
                {formatProcedureDate(selectedProcedure.date, selectedProcedure.time)} • Performed by: {selectedProcedure.performedBy || '—'}
              </ThemedText>

              {selectedProcedure.description && (
                <View style={{ marginBottom: Spacing.sm }}>
                  <ThemedText type="small" style={{ color: theme.textSecondary }}>Description</ThemedText>
                  <ThemedText type="body">{selectedProcedure.description}</ThemedText>
                </View>
              )}

              {selectedProcedure.followUpNotes && (
                <View style={{ marginBottom: Spacing.sm }}>
                  <ThemedText type="small" style={{ color: theme.textSecondary }}>Follow-up Notes</ThemedText>
                  <ThemedText type="body">{selectedProcedure.followUpNotes}</ThemedText>
                </View>
              )}

              {selectedProcedure.clinicalNotes && (
                <View style={{ marginBottom: Spacing.sm }}>
                  <ThemedText type="small" style={{ color: theme.textSecondary }}>Clinical Notes</ThemedText>
                  <ThemedText type="body">{selectedProcedure.clinicalNotes}</ThemedText>
                </View>
              )}

              {selectedProcedure.category && (
                <View style={{ marginBottom: Spacing.sm }}>
                  <ThemedText type="small" style={{ color: theme.textSecondary }}>Category</ThemedText>
                  <ThemedText type="body">{selectedProcedure.category}</ThemedText>
                </View>
              )}
            </ScrollView>
          </View>
        )}
      </View>

      {/* Delete Confirmation Overlay */}
      {showDeleteConfirm && (
        <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0, 0, 0, 0.5)', justifyContent: 'center', alignItems: 'center', zIndex: 1000 }}>
          <View style={{ backgroundColor: theme.backgroundRoot, borderRadius: BorderRadius.lg, padding: Spacing.lg, width: '90%', maxWidth: 400 }}>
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
      )}
    </View>
  );
}


