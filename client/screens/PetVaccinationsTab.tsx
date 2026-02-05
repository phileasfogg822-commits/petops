import React, { useEffect, useState } from 'react';
import { View, Pressable, Modal, ScrollView, Alert, Platform } from 'react-native';
import { ThemedText } from '@/components/ThemedText';
import { ThemedTextInput } from '@/components/ThemedTextInput';
import { useTheme } from '@/hooks/useTheme';
import { Spacing, BorderRadius } from '@/constants/theme';
import { Feather } from '@expo/vector-icons';
import { Button } from '@/components/Button';
import { storage } from '@/lib/storage';
import sync from '@/lib/sync';
import { useAuth } from '@/contexts/AuthContext';
import { formatVaccinationForPrint, formatDewormingForPrint, generateProfessionalPrint } from '@/lib/printUtils';
import type { Vaccination, InventoryItem } from '@/types';

type Props = { petId?: string };

type VaccinationItemDetail = {
  vaccineId: string;
  vaccineName: string;
  quantity: number;
  cost?: number;
  description?: string;
  dosage?: string;
  process?: string;
  passage?: string;
};

type DewormingItemDetail = {
  productId: string;
  productName: string;
  quantity: number;
  cost?: number;
  description?: string;
  dosage?: string;
  process?: string;
  passage?: string;
};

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
  const [modalMode, setModalMode] = useState<'add' | 'view' | 'edit'>('add');
  const [vaccinationItemsState, setVaccinationItemsState] = useState<VaccinationItemDetail[]>([]);
  const [dewormModalMode, setDewormModalMode] = useState<'add' | 'view' | 'edit'>('add');
  const [dewormingItemsState, setDewormingItemsState] = useState<DewormingItemDetail[]>([]);
  const { token } = useAuth();
  const [dewormDate, setDewormDate] = useState<string>('');
  const [dewormAdminBy, setDewormAdminBy] = useState<string>('');
  const [dewormNotesState, setDewormNotesState] = useState<string>('');

  const isAddMode = modalMode === 'add';
  const isViewMode = modalMode === 'view';
  const isEditMode = modalMode === 'edit';
  const isDewormAddMode = dewormModalMode === 'add';
  const isDewormViewMode = dewormModalMode === 'view';
  const isDewormEditMode = dewormModalMode === 'edit';

  const normalizeItemsFromRecord = (v: Vaccination): VaccinationItemDetail[] => {
    if (Array.isArray(v.items) && v.items.length) {
      return v.items.map((item) => ({
        vaccineId: item.vaccineId,
        vaccineName: item.vaccineName,
        quantity: Number(item.quantity || 1),
        cost: item.cost,
        description: item.description || '',
        dosage: item.dosage || '',
        process: item.process || '',
        passage: item.passage || '',
      }));
    }

    return [{
      vaccineId: v.vaccineId || '',
      vaccineName: v.vaccineName || 'Vaccine',
      quantity: Number(v.quantity || 1),
      cost: v.cost || 0,
      description: v.notes || '',
      dosage: '',
      process: '',
      passage: '',
    }];
  };

  const updateVaccinationItem = (vaccineId: string, updates: Partial<VaccinationItemDetail>) => {
    setVaccinationItemsState((prev) => prev.map((item) => (
      item.vaccineId === vaccineId ? { ...item, ...updates } : item
    )));
  };

  const normalizeDewormingItemsFromRecord = (d: any): DewormingItemDetail[] => {
    if (Array.isArray(d.items) && d.items.length) {
      return d.items.map((item: any) => ({
        productId: item.productId || item.dewormingId || item.id,
        productName: item.productName || item.dewormingName || item.name || 'Deworming Product',
        quantity: Number(item.quantity || 1),
        cost: item.cost,
        description: item.description || '',
        dosage: item.dosage || '',
        process: item.process || '',
        passage: item.passage || '',
      }));
    }

    return [{
      productId: d.productId || d.dewormingId || '',
      productName: d.productName || d.dewormingName || 'Deworming Product',
      quantity: Number(d.quantity || 1),
      cost: d.cost || 0,
      description: d.notes || '',
      dosage: '',
      process: '',
      passage: '',
    }];
  };

  const updateDewormingItem = (productId: string, updates: Partial<DewormingItemDetail>) => {
    setDewormingItemsState((prev) => prev.map((item) => (
      item.productId === productId ? { ...item, ...updates } : item
    )));
  };

  const load = async () => {
    try {
      const inv = await storage.getInventory();
      const invList = Array.isArray(inv) ? inv : [];
      const safeInv = (invList as InventoryItem[]).filter((i: any) => i && (i as any).id);
      setInventory(safeInv as InventoryItem[]);
    // prepare deduplicated vaccine list for selector (no duplicates by name)
    const vacInv = safeInv.filter(i => i && (i.type === 'vaccine' || (i as any).category === 'vaccine'));
    const uniqueVacs = Array.from(new Map(vacInv.map(v => [v.name, v])).values()) as InventoryItem[];
    setVaccineItems(uniqueVacs);
    // prepare deduplicated deworming list for selector (no duplicates by name)
    const dewInv = safeInv.filter(i => i && (i.type === 'deworming' || (i as any).category === 'deworming'));
    const uniqueDews = Array.from(new Map(dewInv.map(d => [d.name, d])).values()) as InventoryItem[];
    setDewormingItems(uniqueDews);
      const vacs = await storage.getVaccinations(petId);
      const vacList = Array.isArray(vacs) ? vacs : [];
      const safeVacs = (vacList as Vaccination[]).filter((v: any) => v && v.id);
      setVaccinations(safeVacs.sort((a, b) => new Date((b as any).administeredDate || (b as any).nextDueDate || '').getTime() - new Date((a as any).administeredDate || (a as any).nextDueDate || '').getTime()));
      const dews = await storage.getDewormings(petId);
      const dewList = Array.isArray(dews) ? dews : [];
      const safeDews = (dewList as any[]).filter((d: any) => d && d.id);
      setDewormings(safeDews.sort((a,b)=> new Date((b as any).date || '').getTime() - new Date((a as any).date || '').getTime()));
      const s = await storage.getStaff();
      const staffList = Array.isArray(s) ? s : [];
      const names = staffList.length ? staffList.map((x:any) => typeof x === 'string' ? x : x.name) : [];
      setStaff(names.length ? names : ['Dr. Sarah Johnson', 'Dr. Michael Chen']);
    } catch (error) {
      console.error('Vaccinations tab load failed', error);
      setInventory([]);
      setVaccineItems([]);
      setDewormingItems([]);
      setVaccinations([]);
      setDewormings([]);
      setStaff(['Dr. Sarah Johnson', 'Dr. Michael Chen']);
    }
  };

  useEffect(() => { load(); }, []);

  const openAdd = () => {
    setEditing(null);
    setModalMode('add');
    setVaccineId(''); setVaccineName(''); setSelectedVaccineIds([]); setSelectedVaccineQuantities({}); setCategory('Core'); setAdminDate(new Date().toISOString().split('T')[0]); setAdminBy(staff[0] || ''); setBatch(''); setExpiryDate(''); setInjectionSite('Left shoulder'); setNotes(''); setNextDueDate(''); setBillable(true); setCost(0); setAdminFee(0);
    setVaccinationItemsState([]);
    setShowModal(true);
  };

  const openAddDeworm = () => {
    setDewormEditing(null);
    setDewormModalMode('add');
    setDewormDate(new Date().toISOString().split('T')[0]);
    setDewormAdminBy(staff[0] || '');
    setDewormNotesState('');
    setSelectedDewormingIds([]);
    setSelectedDewormingQuantities({});
    setDewormingItemsState([]);
    setShowDewormModal(true);
  };

  const handleSave = async () => {
    // If editing an existing record, update it (single-item edit)
    if (editing && isEditMode) {
      if (vaccinationItemsState.length === 0) {
        Alert.alert('Validation', 'Please add at least one vaccine item');
        return;
      }

      const updatedItems = vaccinationItemsState.map((item) => ({
        vaccineId: item.vaccineId,
        vaccineName: item.vaccineName,
        quantity: Math.max(1, Number(item.quantity || 1)),
        cost: Number(item.cost || 0),
        description: item.description || '',
        dosage: item.dosage || '',
        process: item.process || '',
        passage: item.passage || '',
      }));

      const payload: any = {
        items: updatedItems,
        vaccineId: updatedItems[0]?.vaccineId,
        vaccineName: updatedItems[0]?.vaccineName,
        category,
        administeredDate: adminDate,
        staffId: adminBy,
        batchNumber: batch,
        expiryDate,
        injectionSite,
        notes,
        nextDueDate,
        billable,
        cost,
        adminFee,
      };

      await storage.updateVaccination(editing.id, payload);
      setVaccinations((prev) => prev.map((v) => (v.id === editing.id ? { ...v, ...payload } : v)));
      setShowModal(false);
      load();
      return;
    }

    // Multi-select add flow -> create a single grouped vaccination record
    if (vaccinationItemsState.length === 0) {
      Alert.alert('Validation', 'Please select one or more vaccines from inventory');
      return;
    }

    if (!token) {
      Alert.alert('Error', 'You are not authenticated. Please log in again.');
      return;
    }

    // Validate selected items first
    const items = [] as VaccinationItemDetail[];
    for (const item of vaccinationItemsState) {
      const invItem = inventory.find((i) => i.id === item.vaccineId) as InventoryItem | undefined;
      const qty = Math.max(1, Number(item.quantity || 1));
      if (invItem && invItem.expiryDate && new Date(invItem.expiryDate) < new Date()) {
        Alert.alert('Validation', `Selected vaccine ${invItem.name} is expired`);
        return;
      }
      const availableStock = (invItem as any)?.stockQty ?? (invItem as any)?.stock ?? 0;
      if (invItem && availableStock < qty) {
        Alert.alert('Validation', `Insufficient stock for ${invItem.name}`);
        return;
      }
      items.push({
        vaccineId: item.vaccineId,
        vaccineName: item.vaccineName || invItem?.name || 'Vaccine',
        quantity: qty,
        cost: Number(item.cost ?? invItem?.price ?? 0),
        description: item.description || '',
        dosage: item.dosage || '',
        process: item.process || '',
        passage: item.passage || '',
      });
    }

    const billRef = `VAC-${(adminDate || new Date().toISOString().split('T')[0]).replace(/-/g,'')}-${Date.now().toString().slice(-4)}`;
    const totalCost = items.reduce((s, it) => s + ((it.cost || 0) * (it.quantity || 1)), 0);
    const obj: Vaccination = {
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

    try {
      // Server-first: POST to server via storage (adds clinicId)
      const savedVaccination = await storage.addVaccination(obj);
      if (!savedVaccination || !(savedVaccination as any).id) {
        Alert.alert('Error', 'Failed to save vaccination. Please try again.');
        return;
      }
      // create reminders for each item if needed
      const adate = new Date(adminDate);
      adate.setHours(0,0,0,0);
      const nowDate = new Date();
      nowDate.setHours(0,0,0,0);
      if (reminderEnabled && adate > nowDate) {
        for (const it of items) {
          const rem = {
            id: 'rem_' + savedVaccination.id + '_' + it.vaccineId,
            petId: petId || 'unknown',
            type: 'vaccination',
            title: `Vaccination: ${it.vaccineName}`,
            dueDate: adminDate,
            completed: false,
            notificationsEnabled: true,
          } as any;
          await storage.addReminder(rem);
        }
      }
      for (const it of items) {
        await storage.decrementInventoryStock(it.vaccineId, it.quantity || 1);
      }
      setVaccinations((prev) => [savedVaccination as any, ...prev].filter(Boolean));
      setShowModal(false);
      load();
    } catch (error: any) {
      console.error('Error saving vaccination:', error);
      Alert.alert('Error', error?.message || 'Failed to save vaccination. Please try again.');
    }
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
    if (isDewormAddMode && d < today) { Alert.alert('Validation', 'Deworming date cannot be in the past'); return; }

    // If editing, update single record
    if (dewormEditing && isDewormEditMode) {
      if (dewormingItemsState.length === 0) {
        Alert.alert('Validation', 'Please add at least one deworming item');
        return;
      }

      const updatedItems = dewormingItemsState.map((item) => ({
        productId: item.productId,
        productName: item.productName,
        quantity: Math.max(1, Number(item.quantity || 1)),
        cost: Number(item.cost || 0),
        description: item.description || '',
        dosage: item.dosage || '',
        process: item.process || '',
        passage: item.passage || '',
      }));

      const totalCost = updatedItems.reduce((sum, item) => sum + ((item.cost || 0) * (item.quantity || 1)), 0);

      const payload: any = {
        items: updatedItems,
        productId: updatedItems[0]?.productId,
        productName: updatedItems[0]?.productName,
        date: dewormDate,
        staffId: dewormAdminBy,
        notes: dewormNotesState,
        cost: totalCost,
      };

      await storage.updateDeworming(dewormEditing.id, payload);
      setDewormings((p) => p.map((x) => x.id === dewormEditing.id ? { ...x, ...payload } : x));
      setShowDewormModal(false);
      load();
      return;
    }

    // Multi-select add flow from inventory
    if (dewormingItemsState.length === 0) {
      Alert.alert('Validation', 'Please select one or more deworming products from inventory');
      return;
    }

    if (!token) {
      Alert.alert('Error', 'You are not authenticated. Please log in again.');
      return;
    }

    // Validate and build items
    const items = [] as DewormingItemDetail[];
    for (const item of dewormingItemsState) {
      const invItem = inventory.find((i) => i.id === item.productId) as InventoryItem | undefined;
      const qty = Math.max(1, Number(item.quantity || 1));
      if (invItem && invItem.expiryDate && new Date(invItem.expiryDate) < new Date()) {
        Alert.alert('Validation', `Selected deworming product ${invItem.name} is expired`);
        return;
      }
      const availableStock = (invItem as any)?.stockQty ?? (invItem as any)?.stock ?? 0;
      if (invItem && availableStock < qty) {
        Alert.alert('Validation', `Insufficient stock for ${invItem.name}`);
        return;
      }
      items.push({
        productId: item.productId,
        productName: item.productName || invItem?.name || 'Deworming Product',
        quantity: qty,
        cost: Number(item.cost ?? invItem?.price ?? 0),
        description: item.description || '',
        dosage: item.dosage || '',
        process: item.process || '',
        passage: item.passage || '',
      });
    }

    const billRef = `DEW-${(dewormDate || new Date().toISOString().split('T')[0]).replace(/-/g,'')}-${Date.now().toString().slice(-4)}`;
    const totalCost = items.reduce((sum, item) => sum + ((item.cost || 0) * (item.quantity || 1)), 0);

    const obj = {
      id: Date.now().toString(),
      petId: petId || 'unknown',
      items,
      date: dewormDate,
      staffId: dewormAdminBy,
      notes: dewormNotesState,
      quantity: items.reduce((s, it) => s + (it.quantity || 1), 0),
      billRef,
      cost: totalCost,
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
    const savedDeworming = await storage.addDeworming(obj as any);
    try { await sync.enqueueCreate('dewormings', obj); } catch (e) { console.warn('enqueue deworming failed', e); }
    for (const it of items) {
      await storage.decrementInventoryStock(it.productId, it.quantity || 1);
    }

    const record = savedDeworming && (savedDeworming as any).id ? savedDeworming : obj;
    setDewormings((p) => [record as any, ...p]);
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
        try {
          const pets = await storage.getPets();
          const petList = Array.isArray(pets) ? pets : [];
          const found = petList.find((p: any) => p.id === petId);
          if (found) {
            setPet(found);
            setDewormingLastDate(found.dewormingLastDate || '');
            setDewormingNotes(found.dewormingNotes || '');
          }
        } catch (error) {
          console.error('Vaccinations tab loadPet failed', error);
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
      await storage.deleteVaccination(deleteTargetId);
      const updated = vaccinations.filter(v => v.id !== deleteTargetId);
      setVaccinations(updated);
      try { await sync.enqueueDelete('vaccinations', deleteTargetId); } catch (e) { console.warn('enqueue vaccination delete failed', e); }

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
      await storage.deleteDeworming(deleteDewormTargetId);
      const updated = dewormings.filter(d => d.id !== deleteDewormTargetId);
      setDewormings(updated);
      try { await sync.enqueueDelete('dewormings', deleteDewormTargetId); } catch (e) { console.warn('enqueue deworming delete failed', e); }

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
                            setModalMode('view');
                    setEditing(v);
                            setVaccinationItemsState(normalizeItemsFromRecord(v));
                            setSelectedVaccineIds([]);
                            setSelectedVaccineQuantities({});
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
                    setModalMode('edit');
                    setEditing(v);
                    setVaccinationItemsState(normalizeItemsFromRecord(v));
                    setSelectedVaccineIds([]);
                    setSelectedVaccineQuantities({});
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
                    setDewormModalMode('view');
                    setDewormEditing(d);
                    setDewormingItemsState(normalizeDewormingItemsFromRecord(d));
                    setSelectedDewormingIds([]);
                    setSelectedDewormingQuantities({});
                    setDewormDate(d.date || d.adminDate || '');
                    setDewormAdminBy(d.staffId || '');
                    setDewormNotesState(d.notes || '');
                    setShowDewormModal(true);
                  }} style={{ flexDirection: 'row', alignItems: 'center', marginRight: Spacing.md }}><Feather name="eye" size={14} color={theme.primary} /><ThemedText type="small" style={{ color: theme.primary, marginLeft: 6 }}>View</ThemedText></Pressable>
                  <Pressable onPress={() => {
                    const d = item.raw;
                    setDewormModalMode('edit');
                    setDewormEditing(d);
                    setDewormingItemsState(normalizeDewormingItemsFromRecord(d));
                    setSelectedDewormingIds([]);
                    setSelectedDewormingQuantities({});
                    setDewormDate(d.date || d.adminDate || '');
                    setDewormAdminBy(d.staffId || '');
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
              <ThemedText type="h3">{isAddMode ? 'Add Vaccination' : isViewMode ? 'View Vaccination' : 'Edit Vaccination'}</ThemedText>

              {isAddMode && (
                <>
                  <ThemedText type="small" style={{ color: theme.textSecondary, marginTop: Spacing.sm }}>Vaccine (from inventory)</ThemedText>
                  <Pressable
                    onPress={() => setShowVaccineDropdown(true)}
                    style={{ padding: Spacing.sm, borderRadius: BorderRadius.md, backgroundColor: theme.backgroundSecondary, marginTop: Spacing.sm }}
                  >
                    <ThemedText type="small" style={{ color: theme.text }}>
                      {selectedVaccineIds.length ? `Selected: ${selectedVaccineIds.length}` : 'Select vaccines...'}
                    </ThemedText>
                  </Pressable>
                  {selectedVaccineIds.length > 0 && (
                    <ThemedText type="small" style={{ color: theme.textSecondary, marginTop: Spacing.sm }}>
                      {selectedVaccineIds.map(id => (vaccineItems.find(v => v.id === id)?.name || id)).join(', ')}
                    </ThemedText>
                  )}
                </>
              )}

              {vaccinationItemsState.length > 0 && (
                <View style={{ marginTop: Spacing.md }}>
                  <ThemedText type="small" style={{ color: theme.textSecondary }}>Vaccine details</ThemedText>
                  {vaccinationItemsState.map((item) => (
                    <View key={item.vaccineId} style={{ marginTop: Spacing.sm, borderRadius: BorderRadius.md, borderWidth: 1, borderColor: theme.border, padding: Spacing.md, backgroundColor: theme.backgroundSecondary }}>
                      <ThemedText type="body" style={{ fontWeight: '600' }}>{item.vaccineName}</ThemedText>
                      <ThemedTextInput
                        value={String(item.quantity || 1)}
                        editable={!isViewMode}
                        keyboardType="numeric"
                        onChangeText={(t) => {
                          const n = Math.max(1, Number(t) || 1);
                          updateVaccinationItem(item.vaccineId, { quantity: n });
                        }}
                        placeholder="Quantity"
                        placeholderTextColor={theme.textSecondary}
                        style={{ borderWidth: 1, borderColor: theme.border, borderRadius: BorderRadius.md, padding: Spacing.sm, marginTop: Spacing.sm }}
                      />
                      <ThemedTextInput
                        value={item.description || ''}
                        editable={!isViewMode}
                        onChangeText={(t) => updateVaccinationItem(item.vaccineId, { description: t })}
                        placeholder="Description"
                        placeholderTextColor={theme.textSecondary}
                        style={{ borderWidth: 1, borderColor: theme.border, borderRadius: BorderRadius.md, padding: Spacing.sm, marginTop: Spacing.sm }}
                      />
                      <ThemedTextInput
                        value={item.dosage || ''}
                        editable={!isViewMode}
                        onChangeText={(t) => updateVaccinationItem(item.vaccineId, { dosage: t })}
                        placeholder="Dosage"
                        placeholderTextColor={theme.textSecondary}
                        style={{ borderWidth: 1, borderColor: theme.border, borderRadius: BorderRadius.md, padding: Spacing.sm, marginTop: Spacing.sm }}
                      />
                      <ThemedTextInput
                        value={item.process || ''}
                        editable={!isViewMode}
                        onChangeText={(t) => updateVaccinationItem(item.vaccineId, { process: t })}
                        placeholder="Process"
                        placeholderTextColor={theme.textSecondary}
                        style={{ borderWidth: 1, borderColor: theme.border, borderRadius: BorderRadius.md, padding: Spacing.sm, marginTop: Spacing.sm }}
                      />
                      <ThemedTextInput
                        value={item.passage || ''}
                        editable={!isViewMode}
                        onChangeText={(t) => updateVaccinationItem(item.vaccineId, { passage: t })}
                        placeholder="Passage"
                        placeholderTextColor={theme.textSecondary}
                        style={{ borderWidth: 1, borderColor: theme.border, borderRadius: BorderRadius.md, padding: Spacing.sm, marginTop: Spacing.sm }}
                      />
                    </View>
                  ))}
                </View>
              )}


              {/* Administered date - HTML date input */}
              <ThemedTextInput
                value={adminDate}
                onChangeText={setAdminDate}
                editable={!isViewMode}
                placeholder="Administered date"
                placeholderTextColor={theme.textSecondary}
                {...(Platform.OS === 'web' ? { type: 'date' as any } : {})}
                style={{ borderWidth: 1, borderColor: adminDate ? theme.primary : theme.border, borderRadius: BorderRadius.md, padding: Spacing.md, marginTop: Spacing.sm }}
              />

              <ThemedText type="small" style={{ color: theme.textSecondary, marginTop: Spacing.sm }}>Administered by</ThemedText>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: Spacing.sm, marginBottom: Spacing.sm }}>
                {staff.map((s) => (
                  <Pressable key={s} onPress={isViewMode ? undefined : () => setAdminBy(s)} style={{ paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, borderRadius: BorderRadius.md, marginRight: Spacing.sm, backgroundColor: adminBy === s ? theme.primary : theme.backgroundSecondary, opacity: isViewMode ? 0.6 : 1 }}>
                    <ThemedText type="small" style={{ color: adminBy === s ? theme.buttonText : theme.text }}>{s}</ThemedText>
                  </Pressable>
                ))}
              </ScrollView>
              {adminBy ? <ThemedText type="small" style={{ color: theme.textSecondary, marginTop: 4 }}>Selected: {adminBy}</ThemedText> : null}

              <ThemedTextInput value={notes} onChangeText={setNotes} editable={!isViewMode} placeholder="Notes / reactions" placeholderTextColor={theme.textSecondary} multiline style={{ borderWidth: 1, borderColor: theme.border, borderRadius: BorderRadius.md, padding: Spacing.md, marginTop: Spacing.sm, height: 80 }} />


              <View style={{ flexDirection: 'row', marginTop: Spacing.md, gap: Spacing.md }}>
                {!isViewMode && <Button onPress={handleSave} style={{ flex: 1 }}>Save</Button>}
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
              <ThemedText type="h3">{isDewormAddMode ? 'Add Deworming' : isDewormViewMode ? 'View Deworming' : 'Edit Deworming'}</ThemedText>

              {isDewormAddMode && (
                <>
                  <ThemedText type="small" style={{ color: theme.textSecondary, marginTop: Spacing.sm }}>Deworming product (from inventory)</ThemedText>
                  <Pressable
                    onPress={() => setShowDewormingDropdown(true)}
                    style={{ padding: Spacing.sm, borderRadius: BorderRadius.md, backgroundColor: theme.backgroundSecondary, marginTop: Spacing.sm }}
                  >
                    <ThemedText type="small" style={{ color: theme.text }}>
                      {selectedDewormingIds.length ? `Selected: ${selectedDewormingIds.length}` : 'Select products...'}
                    </ThemedText>
                  </Pressable>
                  {selectedDewormingIds.length > 0 && (
                    <ThemedText type="small" style={{ color: theme.textSecondary, marginTop: Spacing.sm }}>
                      {selectedDewormingIds.map(id => (dewormingItems.find(d => d.id === id)?.name || id)).join(', ')}
                    </ThemedText>
                  )}
                </>
              )}

              {dewormingItemsState.length > 0 && (
                <View style={{ marginTop: Spacing.md }}>
                  <ThemedText type="small" style={{ color: theme.textSecondary }}>Deworming details</ThemedText>
                  {dewormingItemsState.map((item) => (
                    <View key={item.productId} style={{ marginTop: Spacing.sm, borderRadius: BorderRadius.md, borderWidth: 1, borderColor: theme.border, padding: Spacing.md, backgroundColor: theme.backgroundSecondary }}>
                      <ThemedText type="body" style={{ fontWeight: '600' }}>{item.productName}</ThemedText>
                      <ThemedTextInput
                        value={String(item.quantity || 1)}
                        editable={!isDewormViewMode}
                        keyboardType="numeric"
                        onChangeText={(t) => {
                          const n = Math.max(1, Number(t) || 1);
                          updateDewormingItem(item.productId, { quantity: n });
                        }}
                        placeholder="Quantity"
                        placeholderTextColor={theme.textSecondary}
                        style={{ borderWidth: 1, borderColor: theme.border, borderRadius: BorderRadius.md, padding: Spacing.sm, marginTop: Spacing.sm }}
                      />
                      <ThemedTextInput
                        value={item.description || ''}
                        editable={!isDewormViewMode}
                        onChangeText={(t) => updateDewormingItem(item.productId, { description: t })}
                        placeholder="Description"
                        placeholderTextColor={theme.textSecondary}
                        style={{ borderWidth: 1, borderColor: theme.border, borderRadius: BorderRadius.md, padding: Spacing.sm, marginTop: Spacing.sm }}
                      />
                      <ThemedTextInput
                        value={item.dosage || ''}
                        editable={!isDewormViewMode}
                        onChangeText={(t) => updateDewormingItem(item.productId, { dosage: t })}
                        placeholder="Dosage"
                        placeholderTextColor={theme.textSecondary}
                        style={{ borderWidth: 1, borderColor: theme.border, borderRadius: BorderRadius.md, padding: Spacing.sm, marginTop: Spacing.sm }}
                      />
                      <ThemedTextInput
                        value={item.process || ''}
                        editable={!isDewormViewMode}
                        onChangeText={(t) => updateDewormingItem(item.productId, { process: t })}
                        placeholder="Process"
                        placeholderTextColor={theme.textSecondary}
                        style={{ borderWidth: 1, borderColor: theme.border, borderRadius: BorderRadius.md, padding: Spacing.sm, marginTop: Spacing.sm }}
                      />
                      <ThemedTextInput
                        value={item.passage || ''}
                        editable={!isDewormViewMode}
                        onChangeText={(t) => updateDewormingItem(item.productId, { passage: t })}
                        placeholder="Passage"
                        placeholderTextColor={theme.textSecondary}
                        style={{ borderWidth: 1, borderColor: theme.border, borderRadius: BorderRadius.md, padding: Spacing.sm, marginTop: Spacing.sm }}
                      />
                    </View>
                  ))}
                </View>
              )}

              <ThemedText type="small" style={{ color: theme.textSecondary, marginTop: Spacing.sm }}>Deworming date</ThemedText>
              <ThemedTextInput value={dewormDate} editable={!isDewormViewMode} onChangeText={setDewormDate} {...(Platform.OS === 'web' ? { type: 'date' as any } : {})} style={{ borderWidth: 1, borderColor: dewormDate ? theme.primary : theme.border, borderRadius: BorderRadius.md, padding: Spacing.md, marginTop: Spacing.sm }} />

              <ThemedText type="small" style={{ color: theme.textSecondary, marginTop: Spacing.sm }}>Administered by</ThemedText>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: Spacing.sm, marginBottom: Spacing.sm }}>
                {staff.map((s) => (
                  <Pressable key={s} onPress={isDewormViewMode ? undefined : () => setDewormAdminBy(s)} style={{ paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, borderRadius: BorderRadius.md, marginRight: Spacing.sm, backgroundColor: dewormAdminBy === s ? theme.primary : theme.backgroundSecondary, opacity: isDewormViewMode ? 0.6 : 1 }}>
                    <ThemedText type="small" style={{ color: dewormAdminBy === s ? theme.buttonText : theme.text }}>{s}</ThemedText>
                  </Pressable>
                ))}
              </ScrollView>
              {dewormAdminBy ? <ThemedText type="small" style={{ color: theme.textSecondary, marginTop: 4 }}>Selected: {dewormAdminBy}</ThemedText> : null}

              <ThemedTextInput value={dewormNotesState} editable={!isDewormViewMode} onChangeText={setDewormNotesState} placeholder="Notes" placeholderTextColor={theme.textSecondary} multiline style={{ borderWidth: 1, borderColor: theme.border, borderRadius: BorderRadius.md, padding: Spacing.md, marginTop: Spacing.sm, height: 80 }} />

              <View style={{ flexDirection: 'row', marginTop: Spacing.md, gap: Spacing.md }}>
                {!isDewormViewMode && <Button onPress={handleSaveDeworm} style={{ flex: 1 }}>Save</Button>}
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
                            setVaccinationItemsState(items => items.filter((item) => item.vaccineId !== inv.id));
                            return prev.filter(x => x !== inv.id);
                          }
                          setSelectedVaccineQuantities(q => ({ ...q, [inv.id]: q[inv.id] || 1 }));
                          setVaccinationItemsState(items => (
                            items.some((item) => item.vaccineId === inv.id)
                              ? items
                              : [...items, {
                                vaccineId: inv.id,
                                vaccineName: inv.name,
                                quantity: 1,
                                cost: inv.price || 0,
                                description: '',
                                dosage: '',
                                process: '',
                                passage: '',
                              }]
                          ));
                          return [...prev, inv.id];
                        });
                      }}
                      style={{ paddingVertical: Spacing.md, paddingHorizontal: Spacing.md, borderBottomWidth: 1, borderBottomColor: theme.border, backgroundColor: selected ? theme.primaryLight : theme.backgroundDefault, borderRadius: BorderRadius.md }}
                    >
                      <ThemedText type="body" style={{ color: selected ? theme.primary : theme.text }}>{inv.name}</ThemedText>
                      <ThemedText type="small" style={{ color: theme.textSecondary, marginTop: Spacing.xs }}>Stock: {inv.stock ?? inv.stockQty ?? 0} • ${Number(inv.price || 0).toFixed(2)}</ThemedText>
                    </Pressable>
                    {!editing && selected && (
                      <View style={{ padding: Spacing.sm, backgroundColor: theme.backgroundSecondary, flexDirection: 'row', alignItems: 'center', gap: Spacing.sm }}>
                        <ThemedText type="small" style={{ color: theme.textSecondary }}>Quantity</ThemedText>
                        <ThemedTextInput
                          keyboardType="numeric"
                          value={String(selectedVaccineQuantities[inv.id] || 1)}
                          onChangeText={(t) => {
                            const n = Math.max(1, Number(t) || 1);
                            setSelectedVaccineQuantities(q => ({ ...q, [inv.id]: n }));
                            updateVaccinationItem(inv.id, { quantity: n });
                          }}
                          style={{ width: 64, borderWidth: 1, borderColor: theme.border, borderRadius: BorderRadius.md, padding: Spacing.sm, backgroundColor: theme.backgroundDefault }}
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
                const selected = selectedDewormingIds.includes(inv.id);
                return (
                  <View key={inv.id} style={{ marginBottom: Spacing.sm, borderRadius: BorderRadius.md, overflow: 'hidden' }}>
                    <Pressable
                      onPress={() => {
                        setSelectedDewormingIds((prev) => {
                          if (prev.includes(inv.id)) {
                            setSelectedDewormingQuantities(q => { const copy = { ...q }; delete copy[inv.id]; return copy; });
                            setDewormingItemsState(items => items.filter((item) => item.productId !== inv.id));
                            return prev.filter(x => x !== inv.id);
                          }
                          setSelectedDewormingQuantities(q => ({ ...q, [inv.id]: q[inv.id] || 1 }));
                          setDewormingItemsState(items => (
                            items.some((item) => item.productId === inv.id)
                              ? items
                              : [...items, {
                                productId: inv.id,
                                productName: inv.name,
                                quantity: 1,
                                cost: inv.price || 0,
                                description: '',
                                dosage: '',
                                process: '',
                                passage: '',
                              }]
                          ));
                          return [...prev, inv.id];
                        });
                      }}
                      style={{ paddingVertical: Spacing.md, paddingHorizontal: Spacing.md, borderBottomWidth: 1, borderBottomColor: theme.border, backgroundColor: selected ? theme.primaryLight : theme.backgroundDefault, borderRadius: BorderRadius.md }}
                    >
                      <ThemedText type="body" style={{ color: selected ? theme.primary : theme.text }}>{inv.name}</ThemedText>
                      <ThemedText type="small" style={{ color: theme.textSecondary, marginTop: Spacing.xs }}>Stock: {inv.stock ?? inv.stockQty ?? 0} • ${Number(inv.price || 0).toFixed(2)}</ThemedText>
                    </Pressable>
                    {selected && (
                      <View style={{ padding: Spacing.sm, backgroundColor: theme.backgroundSecondary, flexDirection: 'row', alignItems: 'center', gap: Spacing.sm }}>
                        <ThemedText type="small" style={{ color: theme.textSecondary }}>Quantity</ThemedText>
                        <ThemedTextInput
                          keyboardType="numeric"
                          value={String(selectedDewormingQuantities[inv.id] || 1)}
                          onChangeText={(t) => {
                            const n = Math.max(1, Number(t) || 1);
                            setSelectedDewormingQuantities(q => ({ ...q, [inv.id]: n }));
                            updateDewormingItem(inv.id, { quantity: n });
                          }}
                          style={{ width: 64, borderWidth: 1, borderColor: theme.border, borderRadius: BorderRadius.md, padding: Spacing.sm, backgroundColor: theme.backgroundDefault }}
                        />
                        <ThemedText type="small" style={{ color: theme.textSecondary, marginLeft: 'auto' }}>Available: {inv.stock ?? inv.stockQty ?? 0}</ThemedText>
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
