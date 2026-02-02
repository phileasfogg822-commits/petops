import React, { useEffect, useState } from 'react';
import { View, Pressable, Modal, ScrollView, TextInput, Alert, Platform } from 'react-native';
import { ThemedText } from '@/components/ThemedText';
import { useTheme } from '@/hooks/useTheme';
import { Spacing, BorderRadius } from '@/constants/theme';
import { Feather } from '@expo/vector-icons';
import { Button } from '@/components/Button';
import { storage } from '@/lib/storage';
import { formatVaccinationForPrint, formatDewormingForPrint, generateProfessionalPrint } from '@/lib/printUtils';
import type { Vaccination, InventoryItem } from '@/types';
import sync from '@/lib/sync';

type Props = { petId?: string };

export default function PetVaccinationsTab({ petId }: Props) {
  const { theme } = useTheme();
  const [vaccinations, setVaccinations] = useState<Vaccination[]>([]);
  const [dewormings, setDewormings] = useState<any[]>([]);
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [vaccineItems, setVaccineItems] = useState<InventoryItem[]>([]);
  const [dewormingItems, setDewormingItems] = useState<InventoryItem[]>([]);
  const [staff, setStaff] = useState<string[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [showVaccineDropdown, setShowVaccineDropdown] = useState(false);
  const [showDewormModal, setShowDewormModal] = useState(false);
  const [showDewormingDropdown, setShowDewormingDropdown] = useState(false);
  const [editing, setEditing] = useState<Vaccination | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);
  const [showDeleteDewormConfirm, setShowDeleteDewormConfirm] = useState(false);
  const [deleteDewormTargetId, setDeleteDewormTargetId] = useState<string | null>(null);

  // form state
  const [vaccineId, setVaccineId] = useState<string>('');
  const [vaccineName, setVaccineName] = useState<string>('');
  const [category, setCategory] = useState<'Core' | 'Non-Core' | 'Optional'>('Core');
  const [adminDate, setAdminDate] = useState<string>('');
  const [adminBy, setAdminBy] = useState<string>('');
  const [batch, setBatch] = useState<string>('');
  const [expiryDate, setExpiryDate] = useState<string>('');
  const [injectionSite, setInjectionSite] = useState<string>('Left shoulder');
  const [notes, setNotes] = useState<string>('');
  const [nextDueDate, setNextDueDate] = useState<string>('');
  const [reminderEnabled, setReminderEnabled] = useState<boolean>(true);
  const [reminderInterval, setReminderInterval] = useState<'1y' | '3y' | 'custom'>('1y');
  const [customInterval, setCustomInterval] = useState<string>('');
  const [billable, setBillable] = useState<boolean>(true);
  const [cost, setCost] = useState<number>(0);
  const [adminFee, setAdminFee] = useState<number>(0);
  const [selectedVaccineIds, setSelectedVaccineIds] = useState<string[]>([]);
  const [selectedVaccineQuantities, setSelectedVaccineQuantities] = useState<Record<string, number>>({});
  const [selectedDewormingIds, setSelectedDewormingIds] = useState<string[]>([]);
  const [selectedDewormingQuantities, setSelectedDewormingQuantities] = useState<Record<string, number>>({});
  const [dewormEditing, setDewormEditing] = useState<any | null>(null);
  const [dewormDate, setDewormDate] = useState<string>('');
  const [dewormAdminBy, setDewormAdminBy] = useState<string>('');
  const [dewormNotesState, setDewormNotesState] = useState<string>('');

  const load = async () => {
    const inv = await storage.getInventory();
    setInventory(inv as InventoryItem[]);
    // prepare deduplicated vaccine list for selector (no duplicates by name)
    const vacInv = (inv as InventoryItem[]).filter(i => i.type === 'vaccine' || i.category === 'vaccine');
    const uniqueVacs = Array.from(new Map(vacInv.map(v => [v.name, v])).values()) as InventoryItem[];
    setVaccineItems(uniqueVacs);
    // prepare deduplicated deworming list for selector (no duplicates by name)
    const dewInv = (inv as InventoryItem[]).filter(i => i.type === 'deworming' || i.category === 'deworming');
    const uniqueDews = Array.from(new Map(dewInv.map(d => [d.name, d])).values()) as InventoryItem[];
    setDewormingItems(uniqueDews);
    const vacs = await storage.getVaccinations(petId);
    setVaccinations((vacs as Vaccination[]).sort((a, b) => new Date(b.administeredDate || b.nextDueDate || '').getTime() - new Date(a.administeredDate || a.nextDueDate || '').getTime()));
    const dews = await storage.getDewormings(petId);
    setDewormings((dews as any[]).sort((a,b)=> new Date(b.date).getTime() - new Date(a.date).getTime()));
    const s = await storage.getStaff();
    const names = Array.isArray(s) ? (s.length ? s.map((x:any) => typeof x === 'string' ? x : x.name) : []) : [];
    setStaff(names.length ? names : ['Dr. Sarah Johnson', 'Dr. Michael Chen']);
  };

  useEffect(() => { load(); }, []);

  const openAdd = () => {
    setEditing(null);
    setVaccineId(''); setVaccineName(''); setSelectedVaccineIds([]); setSelectedVaccineQuantities({}); setCategory('Core'); setAdminDate(new Date().toISOString().split('T')[0]); setAdminBy(staff[0] || ''); setBatch(''); setExpiryDate(''); setInjectionSite('Left shoulder'); setNotes(''); setNextDueDate(''); setBillable(true); setCost(0); setAdminFee(0);
    setShowModal(true);
  };

  const openAddDeworm = () => {
    setDewormEditing(null);
    setDewormDate(new Date().toISOString().split('T')[0]);
    setDewormAdminBy(staff[0] || '');
    setDewormNotesState('');
    setSelectedDewormingIds([]);
    setSelectedDewormingQuantities({});
    setShowDewormModal(true);
  };

  const handleSave = async () => {
    // If editing an existing record, update it (single-item edit)
    if (editing) {
      const invItem = inventory.find((i) => i.id === vaccineId) as InventoryItem | undefined;
      const billRef = editing.billRef || `VAC-${(adminDate || new Date().toISOString().split('T')[0]).replace(/-/g,'')}-${Date.now().toString().slice(-4)}`;
      const obj: Vaccination = {
        id: editing.id,
        petId: editing.petId || petId || 'unknown',
        vaccineId: vaccineId || (invItem?.id || ''),
        vaccineName: vaccineName || invItem?.name || '',
        category,
        species: editing?.species || 'other',
        manufacturer: invItem?.manufacturer,
        batchNumber: undefined,
        expiryDate: expiryDate || invItem?.expiryDate,
        administeredDate: adminDate,
        staffId: adminBy,
        injectionSite,
        notes,
        nextDueDate,
        reminderEnabled,
        billable,
        cost: cost || invItem?.price || 0,
        adminFee,
        total: (cost || invItem?.price || 0) + (adminFee || 0),
        quantity: editing.quantity || selectedVaccineQuantities[vaccineId] || 1,
        billRef,
        status: adminDate ? 'given' : 'scheduled',
      };

      await storage.updateVaccination(editing.id, obj as any);
      try { await sync.enqueueUpdate('vaccinations', editing.id, obj); } catch (e) { console.warn('enqueue vaccination update failed', e); }
      setVaccinations((prev) => prev.map((v) => (v.id === editing.id ? obj : v)));
      setShowModal(false);
      load();
      return;
    }

    // Multi-select add flow -> create a single grouped vaccination record
    if (!selectedVaccineIds || selectedVaccineIds.length === 0) {
      Alert.alert('Validation', 'Please select one or more vaccines from inventory');
      return;
    }

    // Validate selected items first
    const items = [] as { vaccineId: string; vaccineName: string; quantity: number; cost: number }[];
    for (const id of selectedVaccineIds) {
      const invItem = inventory.find((i) => i.id === id) as InventoryItem | undefined;
      const qty = selectedVaccineQuantities[id] || 1;
      if (invItem && invItem.expiryDate && new Date(invItem.expiryDate) < new Date()) {
        Alert.alert('Validation', `Selected vaccine ${invItem.name} is expired`);
        return;
      }
      if (invItem && (invItem.stock || 0) < qty) {
        Alert.alert('Validation', `Insufficient stock for ${invItem.name}`);
        return;
      }
      items.push({ vaccineId: id, vaccineName: invItem?.name || 'Vaccine', quantity: qty, cost: invItem?.price || 0 });
    }

    const billRef = `VAC-${(adminDate || new Date().toISOString().split('T')[0]).replace(/-/g,'')}-${Date.now().toString().slice(-4)}`;

    const totalCost = items.reduce((s, it) => s + ((it.cost || 0) * (it.quantity || 1)), 0);

    const obj: Vaccination = {
      id: Date.now().toString(),
      petId: petId || 'unknown',
      items,
      category,
      species: 'other',
      administeredDate: adminDate,
      staffId: adminBy,
      injectionSite,
      notes,
      nextDueDate,
      reminderEnabled,
      billable,
      cost: totalCost,
      adminFee,
      total: totalCost + (adminFee || 0),
      quantity: items.reduce((s, it) => s + (it.quantity || 1), 0),
      billRef,
      status: adminDate ? 'given' : 'scheduled',
    } as any;

    // create reminders for each item if needed
    const adate = new Date(adminDate);
    adate.setHours(0,0,0,0);
    const nowDate = new Date();
    nowDate.setHours(0,0,0,0);
    if (reminderEnabled && adate > nowDate) {
      for (const it of items) {
        const rem = {
          id: 'rem_' + obj.id + '_' + it.vaccineId,
          petId: petId || 'unknown',
          type: 'vaccination',
          title: `Vaccination: ${it.vaccineName}`,
          dueDate: adminDate,
          completed: false,
          notificationsEnabled: true,
        } as any;
        await storage.addReminder(rem);
        try { await sync.enqueueCreate('reminders', rem); } catch (e) { console.warn('enqueue reminder failed', e); }
      }
    }

    // Persist grouped record and decrement stock for each
    await storage.addVaccination(obj as any);
    try { await sync.enqueueCreate('vaccinations', obj); } catch (e) { console.warn('enqueue vaccination failed', e); }
    for (const it of items) {
      await storage.decrementInventoryStock(it.vaccineId, it.quantity || 1);
    }

    setVaccinations((prev) => [obj as any, ...prev]);
    setShowModal(false);
    load();
  };

  const handleMarkGiven = async (v: Vaccination) => {
    if (v.status === 'given') return;
    const updates = { status: 'given', administeredDate: new Date().toISOString().split('T')[0] };
    await storage.updateVaccination(v.id, updates);
    try { await sync.enqueueUpdate('vaccinations', v.id, updates); } catch (e) { console.warn('enqueue vaccination markGiven failed', e); }
    setVaccinations((p) => p.map((x) => (x.id === v.id ? { ...x, status: 'given', administeredDate: new Date().toISOString().split('T')[0] } : x)));
  };

  const handlePrint = async (v: Vaccination) => {
    try {
      const pet = await storage.getPet(petId);
      const printData = formatVaccinationForPrint(v, pet?.name, pet?.age, pet?.species, pet?.owner);
      await generateProfessionalPrint(printData);
    } catch (error) {
      Alert.alert('Print Error', 'Could not print vaccination record');
    }
  };

  // Deworming handlers
  const handleSaveDeworm = async () => {
    // validate date (no past)
    const today = new Date();
    const d = new Date(dewormDate);
    today.setHours(0,0,0,0);
    d.setHours(0,0,0,0);
    if (d < today) { Alert.alert('Validation', 'Deworming date cannot be in the past'); return; }

    // If editing, update single record
    if (dewormEditing) {
      await storage.updateDeworming(dewormEditing.id, { date: dewormDate, staffId: dewormAdminBy, notes: dewormNotesState });
      setDewormings((p) => p.map((x) => x.id === dewormEditing.id ? { ...x, date: dewormDate, staffId: dewormAdminBy, notes: dewormNotesState } : x));
      setShowDewormModal(false);
      load();
      return;
    }

    // Multi-select add flow from inventory
    if (!selectedDewormingIds || selectedDewormingIds.length === 0) {
      Alert.alert('Validation', 'Please select one or more deworming products from inventory');
      return;
    }

    for (const id of selectedDewormingIds) {
      const invItem = inventory.find((i) => i.id === id) as InventoryItem | undefined;
      const qty = selectedDewormingQuantities[id] || 1;
      if (invItem && invItem.expiryDate && new Date(invItem.expiryDate) < new Date()) {
        Alert.alert('Validation', `Selected deworming product ${invItem.name} is expired`);
        return;
      }
      if (invItem && (invItem.stock || 0) < qty) {
        Alert.alert('Validation', `Insufficient stock for ${invItem.name}`);
        return;
      }
    }

    const toAdd = [];
    // Multi-select add flow -> create a single grouped deworming record
    if (!selectedDewormingIds || selectedDewormingIds.length === 0) {
      Alert.alert('Validation', 'Please select one or more deworming products from inventory');
      return;
    }

    // Validate and build items
    const items = [] as { productId: string; productName: string; quantity: number; cost?: number }[];
    for (const id of selectedDewormingIds) {
      const invItem = inventory.find((i) => i.id === id) as InventoryItem | undefined;
      const qty = selectedDewormingQuantities[id] || 1;
      if (invItem && invItem.expiryDate && new Date(invItem.expiryDate) < new Date()) {
        Alert.alert('Validation', `Selected deworming product ${invItem.name} is expired`);
        return;
      }
      if (invItem && (invItem.stock || 0) < qty) {
        Alert.alert('Validation', `Insufficient stock for ${invItem.name}`);
        return;
      }
      items.push({ productId: id, productName: invItem?.name || 'Deworming Product', quantity: qty, cost: invItem?.price });
    }

    const billRef = `DEW-${(dewormDate || new Date().toISOString().split('T')[0]).replace(/-/g,'')}-${Date.now().toString().slice(-4)}`;

    const obj = {
      id: Date.now().toString(),
      petId: petId || 'unknown',
      items,
      date: dewormDate,
      staffId: dewormAdminBy,
      notes: dewormNotesState,
      quantity: items.reduce((s, it) => s + (it.quantity || 1), 0),
      billRef,
      status: 'given',
    } as any;

    // create reminders if date in future
    const adate = new Date(dewormDate);
    adate.setHours(0,0,0,0);
    const nowDate = new Date();
    nowDate.setHours(0,0,0,0);
    if (adate > nowDate) {
      for (const it of items) {
        await storage.addReminder({
          id: 'rem_' + obj.id + '_' + it.productId,
          petId: petId || 'unknown',
          type: 'followup',
          title: `Deworming: ${it.productName}`,
          dueDate: dewormDate,
          completed: false,
          notificationsEnabled: true,
        } as any);
      }
    }

    // Persist grouped record and decrement stock
    await storage.addDeworming(obj as any);
    try { await sync.enqueueCreate('dewormings', obj); } catch (e) { console.warn('enqueue deworming failed', e); }
    for (const it of items) {
      await storage.decrementInventoryStock(it.productId, it.quantity || 1);
    }

    setDewormings((p) => [obj as any, ...p]);
    setShowDewormModal(false);
    load();
  };

  const handlePrintDeworm = async (d: any) => {
    try {
      const pet = await storage.getPet(petId);
      const printData = formatDewormingForPrint(d, pet?.name, pet?.age, pet?.species, pet?.owner);
      await generateProfessionalPrint(printData);
    } catch (error) {
      Alert.alert('Print Error', 'Could not print deworming record');
    }
  };

  const [dewormingLastDate, setDewormingLastDate] = useState<string>('');
  const [dewormingNotes, setDewormingNotes] = useState<string>('');
  const [pet, setPet] = useState<any>(null);

  useEffect(() => {
    const loadPet = async () => {
      if (petId) {
        const pets = await storage.getPets();
        const found = pets.find((p: any) => p.id === petId);
        if (found) {
          setPet(found);
          setDewormingLastDate(found.dewormingLastDate || '');
          setDewormingNotes(found.dewormingNotes || '');
        }
      }
    };
    loadPet();
  }, [petId]);

  const handleSaveDewormingData = async () => {
    if (petId && pet) {
      await storage.updatePet(petId, { dewormingLastDate, dewormingNotes });
      setPet({ ...pet, dewormingLastDate, dewormingNotes });
      Alert.alert('Success', 'Deworming data saved successfully');
    }
  };

  const handleDeleteVaccination = (id: string) => {
    setDeleteTargetId(id);
    setShowDeleteConfirm(true);
  };

  const performDeleteVaccination = async () => {
    if (!deleteTargetId) return;
    try {
      const updated = vaccinations.filter(v => v.id !== deleteTargetId);
      setVaccinations(updated);
      try {
        await storage.setVaccinations(petId || 'unknown', updated as any);
        try { await sync.enqueueDelete('vaccinations', deleteTargetId); } catch (e) { console.warn('enqueue vaccination delete failed', e); }
      } catch (e) {
        console.error('Failed to persist vaccinations after delete', e);
      }

      setShowDeleteConfirm(false);
      setDeleteTargetId(null);
    } catch (error) {
      console.error('Error deleting vaccination:', error);
      alert('Failed to delete vaccination. Please try again.');
      setShowDeleteConfirm(false);
      setDeleteTargetId(null);
    }
  };

  const handleDeleteDeworming = (id: string) => {
    setDeleteDewormTargetId(id);
    setShowDeleteDewormConfirm(true);
  };

  const performDeleteDeworming = async () => {
    if (!deleteDewormTargetId) return;
    try {
      const updated = dewormings.filter(d => d.id !== deleteDewormTargetId);
      setDewormings(updated);
      try {
        await storage.setDewormings(petId || 'unknown', updated as any);
        try { await sync.enqueueDelete('dewormings', deleteDewormTargetId); } catch (e) { console.warn('enqueue deworming delete failed', e); }
      } catch (e) {
        console.error('Failed to persist dewormings after delete', e);
      }

      setShowDeleteDewormConfirm(false);
      setDeleteDewormTargetId(null);
    } catch (error) {
      console.error('Error deleting deworming record:', error);
      alert('Failed to delete deworming record. Please try again.');
      setShowDeleteDewormConfirm(false);
      setDeleteDewormTargetId(null);
    }
  };

  return (
    <View style={{ marginTop: Spacing.lg }}>
      {/* ACTION BUTTONS */}
      <View style={{ flexDirection: 'row', gap: Spacing.sm, marginBottom: Spacing.lg }}>
        <Button onPress={openAdd} style={{ flex: 1 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}>
            <Feather name="plus" size={14} color={theme.buttonText} style={{ marginRight: 6 }} />
            <ThemedText type="body" style={{ color: theme.buttonText }}>Add Vaccination</ThemedText>
          </View>
        </Button>
        <Button onPress={openAddDeworm} style={{ flex: 1 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}>
            <Feather name="plus" size={14} color={theme.buttonText} style={{ marginRight: 6 }} />
            <ThemedText type="body" style={{ color: theme.buttonText }}>Add Deworming</ThemedText>
          </View>
        </Button>
      </View>

      {/* VACCINATION SECTION */}

      {/* Combined history list: vaccinations + dewormings */}
      {(() => {
        const vacs = vaccinations.map((v) => {
          const title = v.items && v.items.length > 1 ? `${v.items.length} vaccines` : (v.vaccineName || (v.items && v.items[0]?.vaccineName) || 'Vaccination');
          const date = (v as any).administeredDate || (v as any).nextDueDate || (v as any).date || '';
          return ({ type: 'vaccine' as const, id: v.id, title, date, raw: v });
        });
        const dews = dewormings.map((d) => {
          const title = d.items && d.items.length > 1 ? `${d.items.length} dewormings` : (d.productName || (d.items && d.items[0]?.productName) || 'Deworming');
          const date = d.date || d.administeredDate || '';
          return ({ type: 'deworm' as const, id: d.id, title, date, raw: d });
        });
        const combined = [...vacs, ...dews].sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime());
        if (combined.length === 0) {
          return (
            <View style={{ alignItems: 'center', paddingVertical: Spacing['5xl'] }}>
              <ThemedText type="body" style={{ color: theme.textSecondary }}>No records</ThemedText>
            </View>
          );
        }

        return combined.map((item) => (
          <View key={item.type + '-' + item.id} style={{ borderRadius: BorderRadius.lg, padding: Spacing.lg, marginBottom: Spacing.lg, backgroundColor: theme.backgroundDefault }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <ThemedText type="body" style={{ fontWeight: '600' }}>{item.title}</ThemedText>
              <ThemedText type="small" style={{ color: theme.textSecondary }}>{item.type === 'vaccine' ? 'VACCINATION' : 'DEWORMING'}</ThemedText>
            </View>
            <ThemedText type="small" style={{ color: theme.textSecondary, marginTop: Spacing.xs }}>{item.date || '—'}</ThemedText>
            <View style={{ flexDirection: 'row', marginTop: Spacing.md, alignItems: 'center' }}>
              {item.type === 'vaccine' ? (
                <>
                  <Pressable onPress={() => {
                    const v = (item.raw as Vaccination);
                    setEditing(v);
                    // Populate modal with first item if grouped
                    const first = v.items && v.items.length ? v.items[0] : undefined;
                    setVaccineId((v as any).vaccineId || first?.vaccineId || '');
                    setVaccineName((v as any).vaccineName || first?.vaccineName || '');
                    setCategory(v.category);
                    setAdminDate((v as any).administeredDate || '');
                    setAdminBy((v as any).staffId || '');
                    setBatch((v as any).batchNumber || '');
                    setExpiryDate((v as any).expiryDate || (first && (first as any).expiryDate) || '');
                    setInjectionSite((v as any).injectionSite || 'Left shoulder');
                    setNotes((v as any).notes || '');
                    setNextDueDate((v as any).nextDueDate || '');
                    setBillable(!!(v as any).billable);
                    setCost((v as any).cost || first?.cost || 0);
                    setAdminFee((v as any).adminFee || 0);
                    setShowModal(true);
                  }} style={{ flexDirection: 'row', alignItems: 'center', marginRight: Spacing.md }}><Feather name="eye" size={14} color={theme.primary} /><ThemedText type="small" style={{ color: theme.primary, marginLeft: 6 }}>View</ThemedText></Pressable>
                  <Pressable onPress={() => {
                    const v = (item.raw as Vaccination);
                    setEditing(v);
                    const first = v.items && v.items.length ? v.items[0] : undefined;
                    setVaccineId((v as any).vaccineId || first?.vaccineId || '');
                    setVaccineName((v as any).vaccineName || first?.vaccineName || '');
                    setCategory(v.category);
                    setAdminDate((v as any).administeredDate || '');
                    setAdminBy((v as any).staffId || '');
                    setBatch((v as any).batchNumber || '');
                    setExpiryDate((v as any).expiryDate || (first && (first as any).expiryDate) || '');
                    setInjectionSite((v as any).injectionSite || 'Left shoulder');
                    setNotes((v as any).notes || '');
                    setNextDueDate((v as any).nextDueDate || '');
                    setBillable(!!(v as any).billable);
                    setCost((v as any).cost || first?.cost || 0);
                    setAdminFee((v as any).adminFee || 0);
                    setShowModal(true);
                  }} style={{ flexDirection: 'row', alignItems: 'center', marginRight: Spacing.md }}><Feather name="edit-2" size={14} color={theme.primary} /><ThemedText type="small" style={{ color: theme.primary, marginLeft: 6 }}>Edit</ThemedText></Pressable>
                  <Pressable onPress={() => handleDeleteVaccination((item.raw as Vaccination).id)} style={{ flexDirection: 'row', alignItems: 'center', marginRight: Spacing.md }}><Feather name="trash-2" size={14} color={theme.danger} /><ThemedText type="small" style={{ color: theme.danger, marginLeft: 6 }}>Delete</ThemedText></Pressable>
                  {(item.raw as Vaccination).status !== 'given' && <Pressable onPress={() => handleMarkGiven(item.raw)} style={{ flexDirection: 'row', alignItems: 'center' }}><Feather name="check" size={14} color={theme.success} /><ThemedText type="small" style={{ color: theme.success, marginLeft: 6 }}>Mark Given</ThemedText></Pressable>}
                </>
              ) : (
                <>
                  <Pressable onPress={() => {
                    const d = item.raw;
                    setDewormEditing(d);
                    const first = d.items && d.items.length ? d.items[0] : undefined;
                    setDewormDate(d.date || '');
                    setDewormAdminBy(d.staffId || first?.staffId || '');
                    setDewormNotesState(d.notes || '');
                    setShowDewormModal(true);
                  }} style={{ flexDirection: 'row', alignItems: 'center', marginRight: Spacing.md }}><Feather name="eye" size={14} color={theme.primary} /><ThemedText type="small" style={{ color: theme.primary, marginLeft: 6 }}>View</ThemedText></Pressable>
                  <Pressable onPress={() => {
                    const d = item.raw;
                    setDewormEditing(d);
                    const first = d.items && d.items.length ? d.items[0] : undefined;
                    setDewormDate(d.date || '');
                    setDewormAdminBy(d.staffId || first?.staffId || '');
                    setDewormNotesState(d.notes || '');
                    setShowDewormModal(true);
                  }} style={{ flexDirection: 'row', alignItems: 'center', marginRight: Spacing.md }}><Feather name="edit-2" size={14} color={theme.primary} /><ThemedText type="small" style={{ color: theme.primary, marginLeft: 6 }}>Edit</ThemedText></Pressable>
                  <Pressable onPress={() => handleDeleteDeworming((item.raw).id)} style={{ flexDirection: 'row', alignItems: 'center' }}><Feather name="trash-2" size={14} color={theme.danger} /><ThemedText type="small" style={{ color: theme.danger, marginLeft: 6 }}>Delete</ThemedText></Pressable>
                </>
              )}
            </View>
          </View>
        ));
      })()}

      <Modal visible={showModal} animationType="slide" transparent={true} onRequestClose={() => setShowModal(false)}>
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' }}>
          <Pressable style={{ flex: 1 }} onPress={() => setShowModal(false)} />
          <View style={{ backgroundColor: theme.backgroundRoot, borderTopLeftRadius: BorderRadius.lg, borderTopRightRadius: BorderRadius.lg, maxHeight: '90%', paddingBottom: Spacing.lg }}>
            <ScrollView contentContainerStyle={{ padding: Spacing.lg }}>
              <ThemedText type="h3">{editing ? 'Edit Vaccination' : 'Add Vaccination'}</ThemedText>
              <ThemedText type="small" style={{ color: theme.textSecondary, marginTop: Spacing.sm }}>Vaccine (from inventory)</ThemedText>
              <Pressable
                onPress={() => setShowVaccineDropdown(true)}
                style={{ padding: Spacing.sm, borderRadius: BorderRadius.md, backgroundColor: theme.backgroundSecondary, marginTop: Spacing.sm }}
              >
                <ThemedText type="small" style={{ color: theme.text }}>
                  {editing ? (vaccineName || 'Select a vaccine...') : (selectedVaccineIds.length ? `Selected: ${selectedVaccineIds.length}` : 'Select vaccines...')}
                </ThemedText>
              </Pressable>
              {!editing && selectedVaccineIds.length > 0 && (
                <ThemedText type="small" style={{ color: theme.textSecondary, marginTop: Spacing.sm }}>
                  {selectedVaccineIds.map(id => (vaccineItems.find(v => v.id === id)?.name || id)).join(', ')}
                </ThemedText>
              )}


              {/* Administered date - HTML date input */}
              <TextInput
                value={adminDate}
                onChangeText={setAdminDate}
                placeholder="Administered date"
                placeholderTextColor={theme.textSecondary}
                {...(Platform.OS === 'web' ? { type: 'date' as any } : {})}
                style={{ borderWidth: 1, borderColor: adminDate ? theme.primary : theme.border, borderRadius: BorderRadius.md, padding: Spacing.md, marginTop: Spacing.sm }}
              />

              <ThemedText type="small" style={{ color: theme.textSecondary, marginTop: Spacing.sm }}>Administered by</ThemedText>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: Spacing.sm, marginBottom: Spacing.sm }}>
                {staff.map((s) => (
                  <Pressable key={s} onPress={() => setAdminBy(s)} style={{ paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, borderRadius: BorderRadius.md, marginRight: Spacing.sm, backgroundColor: adminBy === s ? theme.primary : theme.backgroundSecondary }}>
                    <ThemedText type="small" style={{ color: adminBy === s ? theme.buttonText : theme.text }}>{s}</ThemedText>
                  </Pressable>
                ))}
              </ScrollView>
              {adminBy ? <ThemedText type="small" style={{ color: theme.textSecondary, marginTop: 4 }}>Selected: {adminBy}</ThemedText> : null}

              <TextInput value={notes} onChangeText={setNotes} placeholder="Notes / reactions" placeholderTextColor={theme.textSecondary} multiline style={{ borderWidth: 1, borderColor: theme.border, borderRadius: BorderRadius.md, padding: Spacing.md, marginTop: Spacing.sm, height: 80 }} />


              <View style={{ flexDirection: 'row', marginTop: Spacing.md, gap: Spacing.md }}>
                <Button onPress={handleSave} style={{ flex: 1 }}>Save</Button>
                <Button onPress={() => setShowModal(false)}>Cancel</Button>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Deworming modal */}
      <Modal visible={showDewormModal} animationType="slide" transparent={true} onRequestClose={() => setShowDewormModal(false)}>
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' }}>
          <Pressable style={{ flex: 1 }} onPress={() => setShowDewormModal(false)} />
          <View style={{ backgroundColor: theme.backgroundRoot, borderTopLeftRadius: BorderRadius.lg, borderTopRightRadius: BorderRadius.lg, maxHeight: '90%', paddingBottom: Spacing.lg }}>
            <ScrollView contentContainerStyle={{ padding: Spacing.lg }}>
              <ThemedText type="h3">{dewormEditing ? 'Edit Deworming' : 'Add Deworming'}</ThemedText>

              <ThemedText type="small" style={{ color: theme.textSecondary, marginTop: Spacing.sm }}>Deworming product (from inventory)</ThemedText>
              <Pressable
                onPress={() => setShowDewormingDropdown(true)}
                style={{ padding: Spacing.sm, borderRadius: BorderRadius.md, backgroundColor: theme.backgroundSecondary, marginTop: Spacing.sm }}
              >
                <ThemedText type="small" style={{ color: theme.text }}>
                  {dewormEditing ? 'From record' : (selectedDewormingIds.length ? `Selected: ${selectedDewormingIds.length}` : 'Select products...')}
                </ThemedText>
              </Pressable>
              {!dewormEditing && selectedDewormingIds.length > 0 && (
                <ThemedText type="small" style={{ color: theme.textSecondary, marginTop: Spacing.sm }}>
                  {selectedDewormingIds.map(id => (dewormingItems.find(d => d.id === id)?.name || id)).join(', ')}
                </ThemedText>
              )}

              <ThemedText type="small" style={{ color: theme.textSecondary, marginTop: Spacing.sm }}>Deworming date</ThemedText>
              <TextInput value={dewormDate} onChangeText={setDewormDate} {...(Platform.OS === 'web' ? { type: 'date' as any } : {})} style={{ borderWidth: 1, borderColor: dewormDate ? theme.primary : theme.border, borderRadius: BorderRadius.md, padding: Spacing.md, marginTop: Spacing.sm }} />

              <ThemedText type="small" style={{ color: theme.textSecondary, marginTop: Spacing.sm }}>Administered by</ThemedText>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: Spacing.sm, marginBottom: Spacing.sm }}>
                {staff.map((s) => (
                  <Pressable key={s} onPress={() => setDewormAdminBy(s)} style={{ paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, borderRadius: BorderRadius.md, marginRight: Spacing.sm, backgroundColor: dewormAdminBy === s ? theme.primary : theme.backgroundSecondary }}>
                    <ThemedText type="small" style={{ color: dewormAdminBy === s ? theme.buttonText : theme.text }}>{s}</ThemedText>
                  </Pressable>
                ))}
              </ScrollView>
              {dewormAdminBy ? <ThemedText type="small" style={{ color: theme.textSecondary, marginTop: 4 }}>Selected: {dewormAdminBy}</ThemedText> : null}

              <TextInput value={dewormNotesState} onChangeText={setDewormNotesState} placeholder="Notes" placeholderTextColor={theme.textSecondary} multiline style={{ borderWidth: 1, borderColor: theme.border, borderRadius: BorderRadius.md, padding: Spacing.md, marginTop: Spacing.sm, height: 80 }} />

              <View style={{ flexDirection: 'row', marginTop: Spacing.md, gap: Spacing.md }}>
                <Button onPress={handleSaveDeworm} style={{ flex: 1 }}>Save</Button>
                <Button onPress={() => setShowDewormModal(false)}>Cancel</Button>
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
              <ThemedText type="h3" style={{ marginBottom: Spacing.sm }}>Delete Vaccination?</ThemedText>
              <ThemedText type="body" style={{ color: theme.textSecondary }}>This action cannot be undone. This vaccination record will be permanently removed.</ThemedText>
            </View>
            <View style={{ flexDirection: 'row', gap: Spacing.md }}>
              <Pressable onPress={() => setShowDeleteConfirm(false)} style={{ flex: 1, paddingVertical: Spacing.md, borderRadius: BorderRadius.md, backgroundColor: theme.backgroundSecondary, alignItems: 'center' }}>
                <ThemedText type="body" style={{ color: theme.text, fontWeight: '600' }}>Cancel</ThemedText>
              </Pressable>
              <Pressable onPress={performDeleteVaccination} style={{ flex: 1, paddingVertical: Spacing.md, borderRadius: BorderRadius.md, backgroundColor: theme.danger, alignItems: 'center' }}>
                <ThemedText type="body" style={{ color: '#fff', fontWeight: '600' }}>Delete</ThemedText>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      <Modal visible={showDeleteDewormConfirm} animationType="fade" transparent={true} onRequestClose={() => setShowDeleteDewormConfirm(false)}>
        <View style={{ flex: 1, backgroundColor: 'rgba(0, 0, 0, 0.5)', justifyContent: 'center', alignItems: 'center', padding: Spacing.lg }}>
          <View style={{ backgroundColor: theme.backgroundRoot, borderRadius: BorderRadius.lg, padding: Spacing.lg, width: '100%', maxWidth: 400 }}>
            <View style={{ marginBottom: Spacing.lg }}>
              <View style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: theme.dangerLight, justifyContent: 'center', alignItems: 'center', marginBottom: Spacing.md }}>
                <Feather name="trash-2" size={24} color={theme.danger} />
              </View>
              <ThemedText type="h3" style={{ marginBottom: Spacing.sm }}>Delete Deworming?</ThemedText>
              <ThemedText type="body" style={{ color: theme.textSecondary }}>This action cannot be undone. This deworming record will be permanently removed.</ThemedText>
            </View>
            <View style={{ flexDirection: 'row', gap: Spacing.md }}>
              <Pressable onPress={() => setShowDeleteDewormConfirm(false)} style={{ flex: 1, paddingVertical: Spacing.md, borderRadius: BorderRadius.md, backgroundColor: theme.backgroundSecondary, alignItems: 'center' }}>
                <ThemedText type="body" style={{ color: theme.text, fontWeight: '600' }}>Cancel</ThemedText>
              </Pressable>
              <Pressable onPress={performDeleteDeworming} style={{ flex: 1, paddingVertical: Spacing.md, borderRadius: BorderRadius.md, backgroundColor: theme.danger, alignItems: 'center' }}>
                <ThemedText type="body" style={{ color: '#fff', fontWeight: '600' }}>Delete</ThemedText>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      {/* Vaccine Selection Dropdown Modal */}
      <Modal visible={showVaccineDropdown} animationType="fade" transparent={true} onRequestClose={() => setShowVaccineDropdown(false)}>
        <View style={{ flex: 1, backgroundColor: 'rgba(0, 0, 0, 0.5)', justifyContent: 'center', alignItems: 'center', padding: Spacing.lg }}>
          <View style={{ backgroundColor: theme.backgroundRoot, borderRadius: BorderRadius.lg, padding: Spacing.lg, width: '100%', maxWidth: 480, maxHeight: '80%' }}>
            <View style={{ marginBottom: Spacing.md }}>
              <ThemedText type="h3">Select Vaccine</ThemedText>
              <ThemedText type="small" style={{ color: theme.textSecondary, marginTop: Spacing.xs }}>Choose vaccine(s) from inventory</ThemedText>
            </View>
            <ScrollView style={{ maxHeight: 320, marginBottom: Spacing.lg }}>
              {vaccineItems.map((inv) => {
                const selected = selectedVaccineIds.includes(inv.id) || (editing && vaccineId === inv.id);
                return (
                  <View key={inv.id} style={{ marginBottom: Spacing.sm, borderRadius: BorderRadius.md, overflow: 'hidden' }}>
                    <Pressable
                      onPress={() => {
                        if (editing) {
                          setVaccineId(inv.id);
                          setVaccineName(inv.name);
                          setCost(inv.price || 0);
                          setExpiryDate(inv.expiryDate || '');
                          setShowVaccineDropdown(false);
                          return;
                        }
                        setSelectedVaccineIds((prev) => {
                          if (prev.includes(inv.id)) {
                            setSelectedVaccineQuantities(q => { const copy = { ...q }; delete copy[inv.id]; return copy; });
                            return prev.filter(x => x !== inv.id);
                          }
                          setSelectedVaccineQuantities(q => ({ ...q, [inv.id]: q[inv.id] || 1 }));
                          return [...prev, inv.id];
                        });
                      }}
                      style={{ paddingVertical: Spacing.md, paddingHorizontal: Spacing.md, borderBottomWidth: 1, borderBottomColor: theme.border, backgroundColor: selected ? theme.primaryLight : theme.backgroundDefault, borderRadius: BorderRadius.md }}
                    >
                      <ThemedText type="body" style={{ color: selected ? theme.primary : theme.text }}>{inv.name}</ThemedText>
                      <ThemedText type="small" style={{ color: theme.textSecondary, marginTop: Spacing.xs }}>Stock: {inv.stock || 0} • ${inv.price?.toFixed(2) || '0.00'}</ThemedText>
                    </Pressable>
                    {!editing && selected && (
                      <View style={{ padding: Spacing.sm, backgroundColor: theme.backgroundSecondary, flexDirection: 'row', alignItems: 'center', gap: Spacing.sm }}>
                        <ThemedText type="small" style={{ color: theme.textSecondary }}>Quantity</ThemedText>
                        <TextInput
                          keyboardType="numeric"
                          value={String(selectedVaccineQuantities[inv.id] || 1)}
                          onChangeText={(t) => {
                            const n = Math.max(1, Number(t) || 1);
                            setSelectedVaccineQuantities(q => ({ ...q, [inv.id]: n }));
                          }}
                          style={{ width: 64, borderWidth: 1, borderColor: theme.border, borderRadius: BorderRadius.md, padding: Spacing.sm, backgroundColor: '#fff' }}
                        />
                        <ThemedText type="small" style={{ color: theme.textSecondary, marginLeft: 'auto' }}>Available: {inv.stock || 0}</ThemedText>
                      </View>
                    )}
                  </View>
                );
              })}
            </ScrollView>
            <Pressable onPress={() => setShowVaccineDropdown(false)} style={{ paddingVertical: Spacing.md, paddingHorizontal: Spacing.lg, borderRadius: BorderRadius.md, backgroundColor: theme.backgroundSecondary, alignItems: 'center' }}>
              <ThemedText type="body" style={{ color: theme.text, fontWeight: '600' }}>Close</ThemedText>
            </Pressable>
          </View>
        </View>
      </Modal>

      {/* Deworming Selection Dropdown Modal */}
      <Modal visible={showDewormingDropdown} animationType="fade" transparent={true} onRequestClose={() => setShowDewormingDropdown(false)}>
        <View style={{ flex: 1, backgroundColor: 'rgba(0, 0, 0, 0.5)', justifyContent: 'center', alignItems: 'center', padding: Spacing.lg }}>
          <View style={{ backgroundColor: theme.backgroundRoot, borderRadius: BorderRadius.lg, padding: Spacing.lg, width: '100%', maxWidth: 480, maxHeight: '80%' }}>
            <View style={{ marginBottom: Spacing.md }}>
              <ThemedText type="h3">Select Deworming Product</ThemedText>
              <ThemedText type="small" style={{ color: theme.textSecondary, marginTop: Spacing.xs }}>Choose product(s) from inventory</ThemedText>
            </View>
            <ScrollView style={{ maxHeight: 320, marginBottom: Spacing.lg }}>
              {dewormingItems.map((inv) => {
                const selected = selectedDewormingIds.includes(inv.id) || (dewormEditing);
                return (
                  <View key={inv.id} style={{ marginBottom: Spacing.sm, borderRadius: BorderRadius.md, overflow: 'hidden' }}>
                    <Pressable
                      onPress={() => {
                        if (dewormEditing) {
                          setShowDewormingDropdown(false);
                          return;
                        }
                        setSelectedDewormingIds((prev) => {
                          if (prev.includes(inv.id)) {
                            setSelectedDewormingQuantities(q => { const copy = { ...q }; delete copy[inv.id]; return copy; });
                            return prev.filter(x => x !== inv.id);
                          }
                          setSelectedDewormingQuantities(q => ({ ...q, [inv.id]: q[inv.id] || 1 }));
                          return [...prev, inv.id];
                        });
                      }}
                      style={{ paddingVertical: Spacing.md, paddingHorizontal: Spacing.md, borderBottomWidth: 1, borderBottomColor: theme.border, backgroundColor: selected ? theme.primaryLight : theme.backgroundDefault, borderRadius: BorderRadius.md }}
                    >
                      <ThemedText type="body" style={{ color: selected ? theme.primary : theme.text }}>{inv.name}</ThemedText>
                      <ThemedText type="small" style={{ color: theme.textSecondary, marginTop: Spacing.xs }}>Stock: {inv.stock || 0} • ${inv.price?.toFixed(2) || '0.00'}</ThemedText>
                    </Pressable>
                    {!dewormEditing && selected && (
                      <View style={{ padding: Spacing.sm, backgroundColor: theme.backgroundSecondary, flexDirection: 'row', alignItems: 'center', gap: Spacing.sm }}>
                        <ThemedText type="small" style={{ color: theme.textSecondary }}>Quantity</ThemedText>
                        <TextInput
                          keyboardType="numeric"
                          value={String(selectedDewormingQuantities[inv.id] || 1)}
                          onChangeText={(t) => {
                            const n = Math.max(1, Number(t) || 1);
                            setSelectedDewormingQuantities(q => ({ ...q, [inv.id]: n }));
                          }}
                          style={{ width: 64, borderWidth: 1, borderColor: theme.border, borderRadius: BorderRadius.md, padding: Spacing.sm, backgroundColor: '#fff' }}
                        />
                        <ThemedText type="small" style={{ color: theme.textSecondary, marginLeft: 'auto' }}>Available: {inv.stock || 0}</ThemedText>
                      </View>
                    )}
                  </View>
                );
              })}
            </ScrollView>
            <Pressable onPress={() => setShowDewormingDropdown(false)} style={{ paddingVertical: Spacing.md, paddingHorizontal: Spacing.lg, borderRadius: BorderRadius.md, backgroundColor: theme.backgroundSecondary, alignItems: 'center' }}>
              <ThemedText type="body" style={{ color: theme.text, fontWeight: '600' }}>Close</ThemedText>
            </Pressable>
          </View>
        </View>
      </Modal>
    </View>
  );
}
