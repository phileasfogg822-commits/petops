import React, { useEffect, useState } from 'react';
import { View, Pressable, ScrollView, Alert, Platform, useWindowDimensions } from 'react-native';
import { ThemedText } from '@/components/ThemedText';
import { ThemedTextInput } from '@/components/ThemedTextInput';
import { DateInput } from '@/components/DateInput';
import { useTheme } from '@/hooks/useTheme';
import { Spacing, BorderRadius } from '@/constants/theme';
import { Feather } from '@expo/vector-icons';
import { Button } from '@/components/Button';
import { ActionPill } from '@/components/ActionPill';
import { storage } from '@/lib/storage';
import sync from '@/lib/sync';
import { useAuth } from '@/contexts/AuthContext';
import { formatVaccinationForPrint, formatDewormingForPrint, generateProfessionalPrint } from '@/lib/printUtils';
import { formatCents, toCentsInt } from '@/lib/money';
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

type TreatmentStatus = 'given' | 'pending' | 'scheduled';
const statusOptions: TreatmentStatus[] = ['given', 'pending', 'scheduled'];

export default function PetVaccinationsTab({ petId }: Props) {
  const { theme } = useTheme();
  const { width } = useWindowDimensions();
  const isWide = width >= 768;

  const [vaccinations, setVaccinations] = useState<Vaccination[]>([]);
  const [dewormings, setDewormings] = useState<any[]>([]);
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [vaccineItems, setVaccineItems] = useState<InventoryItem[]>([]);
  const [dewormingItems, setDewormingItems] = useState<InventoryItem[]>([]);
  const [staff, setStaff] = useState<string[]>([]);
  const [editing, setEditing] = useState<Vaccination | null>(null);
  const [dewormEditing, setDewormEditing] = useState<any | null>(null);
  const [expandedVaccinationId, setExpandedVaccinationId] = useState<string | null>(null);
  const [expandedDewormingId, setExpandedDewormingId] = useState<string | null>(null);

  // form state
  const [vaccineId, setVaccineId] = useState<string>('');
  const [vaccineName, setVaccineName] = useState<string>('');
  const [category, setCategory] = useState<'Core' | 'Non-Core' | 'Optional'>('Core');
  const [adminDate, setAdminDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [adminBy, setAdminBy] = useState<string>('');
  const [adminByQuery, setAdminByQuery] = useState<string>('');
  const [batch, setBatch] = useState<string>('');
  const [expiryDate, setExpiryDate] = useState<string>('');
  const [direction, setDirection] = useState<string>('');
  const [injectionSite, setInjectionSite] = useState<string>('Left shoulder');
  const [notes, setNotes] = useState<string>('');
  const [nextDueDate, setNextDueDate] = useState<string>('');
  const [reminderEnabled, setReminderEnabled] = useState<boolean>(true);
  const [reminderInterval, setReminderInterval] = useState<'1y' | '3y' | 'custom'>('1y');
  const [customInterval, setCustomInterval] = useState<string>('');
  const [billable, setBillable] = useState<boolean>(true);
  const [cost, setCost] = useState<number>(0);
  const [adminFee, setAdminFee] = useState<number>(0);
  const [vaccinationStatus, setVaccinationStatus] = useState<TreatmentStatus>('given');
  const [selectedVaccineIds, setSelectedVaccineIds] = useState<string[]>([]);
  const [selectedVaccineQuantities, setSelectedVaccineQuantities] = useState<Record<string, number>>({});
  const [selectedDewormingIds, setSelectedDewormingIds] = useState<string[]>([]);
  const [selectedDewormingQuantities, setSelectedDewormingQuantities] = useState<Record<string, number>>({});
  const [vaccineSearch, setVaccineSearch] = useState('');
  const [dewormingSearch, setDewormingSearch] = useState('');
  const [vaccinationItemsState, setVaccinationItemsState] = useState<VaccinationItemDetail[]>([]);
  const [dewormingItemsState, setDewormingItemsState] = useState<DewormingItemDetail[]>([]);
  const { token } = useAuth();
  const [dewormDate, setDewormDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [dewormAdminBy, setDewormAdminBy] = useState<string>('');
  const [dewormAdminByQuery, setDewormAdminByQuery] = useState<string>('');
  const [dewormDirection, setDewormDirection] = useState<string>('');
  const [dewormNotesState, setDewormNotesState] = useState<string>('');
  const [dewormingStatus, setDewormingStatus] = useState<TreatmentStatus>('given');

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

  const addVaccinationItem = (inventoryItem: InventoryItem) => {
    const newItem: VaccinationItemDetail = {
      vaccineId: inventoryItem.id,
      vaccineName: inventoryItem.name,
      quantity: 1,
      cost: inventoryItem.price || 0,
      description: '',
      dosage: '',
      process: '',
      passage: '',
    };
    setVaccinationItemsState((prev) => [...prev, newItem]);
  };

  const removeVaccinationItem = (vaccineId: string) => {
    setVaccinationItemsState((prev) => prev.filter((item) => item.vaccineId !== vaccineId));
  };

  const addDewormingItem = (inventoryItem: InventoryItem) => {
    const newItem: DewormingItemDetail = {
      productId: inventoryItem.id,
      productName: inventoryItem.name,
      quantity: 1,
      cost: inventoryItem.price || 0,
      description: '',
      dosage: '',
      process: '',
      passage: '',
    };
    setDewormingItemsState((prev) => [...prev, newItem]);
  };

  const removeDewormingItem = (productId: string) => {
    setDewormingItemsState((prev) => prev.filter((item) => item.productId !== productId));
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
      const vacInv = safeInv.filter(i => i && (i.type === 'vaccine' || (i as any).category === 'vaccine'));
      const uniqueVacs = Array.from(new Map(vacInv.map(v => [v.name, v])).values()) as InventoryItem[];
      setVaccineItems(uniqueVacs);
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

  const adminByMatches = adminByQuery.trim().length >= 2
    ? staff
        .filter((s) => s.toLowerCase().includes(adminByQuery.trim().toLowerCase()))
        .slice(0, 8)
    : [];

  const dewormAdminByMatches = dewormAdminByQuery.trim().length >= 2
    ? staff
        .filter((s) => s.toLowerCase().includes(dewormAdminByQuery.trim().toLowerCase()))
        .slice(0, 8)
    : [];

  const openAddVaccine = () => {
    console.log('openAddVaccine CLICKED!');
    setEditing(null);
    setVaccineId('');
    setVaccineName('');
    setSelectedVaccineIds([]);
    setSelectedVaccineQuantities({});
    setCategory('Core');
    setAdminDate(new Date().toISOString().split('T')[0]);
    setAdminBy(staff[0] || '');
    setAdminByQuery('');
    setBatch('');
    setExpiryDate('');
    setDirection('');
    setInjectionSite('Left shoulder');
    setNotes('');
    setNextDueDate('');
    setReminderEnabled(true);
    setReminderInterval('1y');
    setCustomInterval('');
    setBillable(true);
    setCost(0);
    setAdminFee(0);
    setVaccinationStatus('given');
    setVaccinationItemsState([]);
    setVaccineSearch('');
  };

  const openAddDeworm = () => {
    setDewormEditing(null);
    setDewormDate(new Date().toISOString().split('T')[0]);
    setDewormAdminBy(staff[0] || '');
    setDewormAdminByQuery('');
    setDewormDirection('');
    setDewormNotesState('');
    setDewormingStatus('given');
    setSelectedDewormingIds([]);
    setSelectedDewormingQuantities({});
    setDewormingItemsState([]);
    setDewormingSearch('');
  };

  const handleSaveVaccination = async () => {
    if (editing) {
      if (vaccinationItemsState.length === 0) {
        Alert.alert('Validation', 'Please add at least one vaccine item');
        return;
      }

      const updatedItems = vaccinationItemsState.map((item) => ({
        vaccineId: item.vaccineId,
        vaccineName: item.vaccineName,
        quantity: Math.max(1, Number(item.quantity || 1)),
        cost: toCentsInt(item.cost || 0),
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
        reminderEnabled,
        reminderInterval,
        customInterval,
        billable,
        cost,
        adminFee,
        total: (cost || 0) + (adminFee || 0),
        quantity: updatedItems.reduce((s, it) => s + (it.quantity || 1), 0),
        billRef: editing?.billRef,
        status: vaccinationStatus,
      };

      await storage.updateVaccination(editing.id, payload);
      setVaccinations((prev) => prev.map((v) => (v.id === editing.id ? { ...v, ...payload } : v)));
      setEditing(null);
      load();
      return;
    }

    if (vaccinationItemsState.length === 0) {
      Alert.alert('Validation', 'Please select one or more vaccines from inventory');
      return;
    }

    if (!token) {
      Alert.alert('Error', 'You are not authenticated. Please log in again.');
      return;
    }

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
        cost: toCentsInt(item.cost ?? invItem?.price ?? 0),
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
      batchNumber: batch,
      expiryDate,
      direction,
      injectionSite,
      notes,
      nextDueDate,
      reminderEnabled,
      reminderInterval,
      customInterval,
      billable,
      cost: totalCost,
      adminFee,
      total: totalCost + (adminFee || 0),
      quantity: items.reduce((s, it) => s + (it.quantity || 1), 0),
      billRef,
      status: vaccinationStatus,
    } as any;

    try {
      const savedVaccination = await storage.addVaccination(obj);
      if (!savedVaccination || !(savedVaccination as any).id) {
        Alert.alert('Error', 'Failed to save vaccination. Please try again.');
        return;
      }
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
      setEditing(null);
      openAddVaccine();
      load();
    } catch (error: any) {
      Alert.alert('Error', error?.message || 'Failed to save vaccination. Please try again.');
    }
  };

  const handleSaveDeworming = async () => {
    const today = new Date();
    const d = new Date(dewormDate);
    today.setHours(0,0,0,0);
    d.setHours(0,0,0,0);
    if (!dewormEditing && d < today) { 
      Alert.alert('Validation', 'Deworming date cannot be in the past');
      return;
    }

    if (dewormEditing) {
      if (dewormingItemsState.length === 0) {
        Alert.alert('Validation', 'Please add at least one deworming item');
        return;
      }

      const updatedItems = dewormingItemsState.map((item) => ({
        productId: item.productId,
        productName: item.productName,
        quantity: Math.max(1, Number(item.quantity || 1)),
        cost: toCentsInt(item.cost || 0),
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
        administeredDate: dewormDate,
        date: dewormDate,
        staffId: dewormAdminBy,
        direction: dewormDirection,
        notes: dewormNotesState,
        cost: totalCost,
        status: dewormingStatus,
      };

      await storage.updateDeworming(dewormEditing.id, payload);
      setDewormings((p) => p.map((x) => x.id === dewormEditing.id ? { ...x, ...payload } : x));
      setDewormEditing(null);
      load();
      return;
    }

    if (dewormingItemsState.length === 0) {
      Alert.alert('Validation', 'Please select one or more deworming products from inventory');
      return;
    }

    if (!token) {
      Alert.alert('Error', 'You are not authenticated. Please log in again.');
      return;
    }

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
        cost: toCentsInt(item.cost ?? invItem?.price ?? 0),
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
      administeredDate: dewormDate,
      date: dewormDate,
      staffId: dewormAdminBy,
      direction: dewormDirection,
      notes: dewormNotesState,
      quantity: items.reduce((s, it) => s + (it.quantity || 1), 0),
      billRef,
      cost: totalCost,
      status: dewormingStatus,
    } as any;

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

    const savedDeworming = await storage.addDeworming(obj as any);
    try { await sync.enqueueCreate('dewormings', obj); } catch (e) { console.warn('enqueue deworming failed', e); }
    for (const it of items) {
      await storage.decrementInventoryStock(it.productId, it.quantity || 1);
    }

    const record = savedDeworming && (savedDeworming as any).id ? savedDeworming : obj;
    setDewormings((p) => [record as any, ...p]);
    setDewormEditing(null);
    openAddDeworm();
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

  const handlePrintDeworm = async (d: any) => {
    try {
      const pet = await storage.getPet(petId);
      const printData = formatDewormingForPrint(d, pet?.name, pet?.age, pet?.species, pet?.owner);
      await generateProfessionalPrint(printData);
    } catch (error) {
      Alert.alert('Print Error', 'Could not print deworming record');
    }
  };

  const handleDeleteVaccination = async (id: string) => {
    if (Platform.OS === 'web') {
      const confirmed = confirm('Delete Vaccination?\n\nThis action cannot be undone. This vaccination record will be permanently removed.');
      if (!confirmed) return;
      try {
        await storage.deleteVaccination(id);
        const updated = vaccinations.filter(v => v.id !== id);
        setVaccinations(updated);
        try { await sync.enqueueDelete('vaccinations', id); } catch (e) { console.warn('enqueue vaccination delete failed', e); }
      } catch (error) {
        console.error('Error deleting vaccination:', error);
        alert('Failed to delete vaccination. Please try again.');
      }
    } else {
      Alert.alert(
        'Delete Vaccination',
        'This action cannot be undone. This vaccination record will be permanently removed.',
        [
          { text: 'Cancel', onPress: () => {} },
          {
            text: 'Delete',
            onPress: async () => {
              try {
                await storage.deleteVaccination(id);
                const updated = vaccinations.filter(v => v.id !== id);
                setVaccinations(updated);
                try { await sync.enqueueDelete('vaccinations', id); } catch (e) { console.warn('enqueue vaccination delete failed', e); }
              } catch (error) {
                console.error('Error deleting vaccination:', error);
                alert('Failed to delete vaccination. Please try again.');
              }
            },
            style: 'destructive',
          },
        ]
      );
    }
  };

  const handleDeleteDeworming = async (id: string) => {
    if (Platform.OS === 'web') {
      const confirmed = confirm('Delete Deworming?\n\nThis action cannot be undone. This deworming record will be permanently removed.');
      if (!confirmed) return;
      try {
        await storage.deleteDeworming(id);
        const updated = dewormings.filter(d => d.id !== id);
        setDewormings(updated);
        try { await sync.enqueueDelete('dewormings', id); } catch (e) { console.warn('enqueue deworming delete failed', e); }
      } catch (error) {
        console.error('Error deleting deworming record:', error);
        alert('Failed to delete deworming record. Please try again.');
      }
    } else {
      Alert.alert(
        'Delete Deworming',
        'This action cannot be undone. This deworming record will be permanently removed.',
        [
          { text: 'Cancel', onPress: () => {} },
          {
            text: 'Delete',
            onPress: async () => {
              try {
                await storage.deleteDeworming(id);
                const updated = dewormings.filter(d => d.id !== id);
                setDewormings(updated);
                try { await sync.enqueueDelete('dewormings', id); } catch (e) { console.warn('enqueue deworming delete failed', e); }
              } catch (error) {
                console.error('Error deleting deworming record:', error);
                alert('Failed to delete deworming record. Please try again.');
              }
            },
            style: 'destructive',
          },
        ]
      );
    }
  };

  // Clear vaccination form state
  const clearVaccinationForm = () => {
    setVaccineId('');
    setVaccineName('');
    setCategory('Core');
    setAdminDate(new Date().toISOString().split('T')[0]);
    setAdminBy('');
    setAdminByQuery('');
    setBatch('');
    setExpiryDate('');
    setInjectionSite('Left shoulder');
    setNotes('');
    setNextDueDate('');
    setReminderEnabled(true);
    setReminderInterval('1y');
    setCustomInterval('');
    setBillable(true);
    setCost(0);
    setAdminFee(0);
    setVaccinationStatus('given');
    setSelectedVaccineIds([]);
    setSelectedVaccineQuantities({});
    setVaccinationItemsState([]);
    setVaccineSearch('');
    setEditing(null);
  };

  // Clear deworming form state
  const clearDewormingForm = () => {
    setDewormDate(new Date().toISOString().split('T')[0]);
    setDewormAdminBy('');
    setDewormAdminByQuery('');
    setDewormNotesState('');
    setDewormingStatus('given');
    setSelectedDewormingIds([]);
    setSelectedDewormingQuantities({});
    setDewormingItemsState([]);
    setDewormingSearch('');
    setDewormEditing(null);
  };

  // Render vaccination details in inline view
  const renderVaccinationInlineDetails = (v: Vaccination) => {
    const items = normalizeItemsFromRecord(v);
    const adminDate = (v as any).adminDate || (v as any).administeredDate || '';
    const hasItems = items.length > 0;
    const staffName = staff.find(s => s === (v as any).staffId);
    
    return (
      <View style={{ marginVertical: Spacing.lg, padding: Spacing.lg, backgroundColor: theme.backgroundSecondary, borderRadius: BorderRadius.lg }}>
        <ThemedText type="small" style={{ color: theme.textSecondary, marginBottom: Spacing.md }}>Vaccination Details:</ThemedText>
        
        {/* Vaccines */}
        {hasItems && (
          <View style={{ marginBottom: Spacing.md }}>
            <ThemedText type="small" style={{ fontWeight: '600', marginBottom: Spacing.sm }}>Vaccines</ThemedText>
            {items.map((item, idx) => (
              <View key={idx} style={{ marginLeft: Spacing.md, marginBottom: Spacing.sm }}>
                <ThemedText type="small">{item.vaccineName} (Qty: {item.quantity})</ThemedText>
              </View>
            ))}
          </View>
        )}
        
        {/* Admin Date */}
        {adminDate && (
          <View style={{ marginBottom: Spacing.md }}>
            <ThemedText type="small">Date: <ThemedText style={{ fontWeight: '600' }}>{adminDate}</ThemedText></ThemedText>
          </View>
        )}
        
        {/* Admin By (Staff) */}
        {(v as any).staffId && (
          <View style={{ marginBottom: Spacing.md }}>
            <ThemedText type="small">Administered By: <ThemedText style={{ fontWeight: '600' }}>{staffName || (v as any).staffId}</ThemedText></ThemedText>
          </View>
        )}
        
        {/* Batch */}
        {(v as any).batchNumber && (
          <View style={{ marginBottom: Spacing.md }}>
            <ThemedText type="small">Batch: <ThemedText style={{ fontWeight: '600' }}>{(v as any).batchNumber}</ThemedText></ThemedText>
          </View>
        )}
        
        {/* Expiry Date */}
        {(v as any).expiryDate && (
          <View style={{ marginBottom: Spacing.md }}>
            <ThemedText type="small">Expiry Date: <ThemedText style={{ fontWeight: '600' }}>{(v as any).expiryDate}</ThemedText></ThemedText>
          </View>
        )}
        
        {/* Direction */}
        {(v as any).direction && (
          <View style={{ marginBottom: Spacing.md }}>
            <ThemedText type="small">Direction: <ThemedText style={{ fontWeight: '600' }}>{(v as any).direction}</ThemedText></ThemedText>
          </View>
        )}
        
        {/* Notes */}
        {(v as any).notes && (
          <View style={{ marginBottom: Spacing.md }}>
            <ThemedText type="small" style={{ fontWeight: '600', marginBottom: Spacing.xs }}>Notes:</ThemedText>
            <ThemedText type="small" style={{ color: theme.textSecondary, marginLeft: Spacing.md }}>{(v as any).notes}</ThemedText>
          </View>
        )}
      </View>
    );
  };

  // Render deworming details in inline view
  const renderDewormingInlineDetails = (d: any) => {
    const items = normalizeDewormingItemsFromRecord(d);
    const adminDate = d.adminDate || d.administeredDate || d.date || '';
    const hasItems = items.length > 0;
    const staffName = staff.find(s => s === d.staffId);
    
    return (
      <View style={{ marginVertical: Spacing.lg, padding: Spacing.lg, backgroundColor: theme.backgroundSecondary, borderRadius: BorderRadius.lg }}>
        <ThemedText type="small" style={{ color: theme.textSecondary, marginBottom: Spacing.md }}>Deworming Details:</ThemedText>
        
        {/* Deworming Products */}
        {hasItems && (
          <View style={{ marginBottom: Spacing.md }}>
            <ThemedText type="small" style={{ fontWeight: '600', marginBottom: Spacing.sm }}>Products</ThemedText>
            {items.map((item, idx) => (
              <View key={idx} style={{ marginLeft: Spacing.md, marginBottom: Spacing.sm }}>
                <ThemedText type="small">{item.productName} (Qty: {item.quantity})</ThemedText>
              </View>
            ))}
          </View>
        )}
        
        {/* Admin Date */}
        {adminDate && (
          <View style={{ marginBottom: Spacing.md }}>
            <ThemedText type="small">Date: <ThemedText style={{ fontWeight: '600' }}>{adminDate}</ThemedText></ThemedText>
          </View>
        )}
        
        {/* Admin By (Staff) */}
        {d.staffId && (
          <View style={{ marginBottom: Spacing.md }}>
            <ThemedText type="small">Administered By: <ThemedText style={{ fontWeight: '600' }}>{staffName || d.staffId}</ThemedText></ThemedText>
          </View>
        )}
        
        {/* Direction */}
        {d.direction && (
          <View style={{ marginBottom: Spacing.md }}>
            <ThemedText type="small">Direction: <ThemedText style={{ fontWeight: '600' }}>{d.direction}</ThemedText></ThemedText>
          </View>
        )}
        
        {/* Notes */}
        {d.notes && (
          <View style={{ marginBottom: Spacing.md }}>
            <ThemedText type="small" style={{ fontWeight: '600', marginBottom: Spacing.xs }}>Notes:</ThemedText>
            <ThemedText type="small" style={{ color: theme.textSecondary, marginLeft: Spacing.md }}>{d.notes}</ThemedText>
          </View>
        )}
      </View>
    );
  };

  const filteredVaccineItems = vaccineSearch.trim().length >= 2
    ? vaccineItems.filter((inv) => inv.name.toLowerCase().includes(vaccineSearch.trim().toLowerCase()))
    : [];

  const filteredDewormingItems = dewormingSearch.trim().length >= 2
    ? dewormingItems.filter((inv) => inv.name.toLowerCase().includes(dewormingSearch.trim().toLowerCase()))
    : [];

  return (
    <View style={{ marginTop: Spacing.lg }}>
      {/* ============ VACCINATION SECTION ============ */}
      
      <View style={{ flexDirection: isWide ? 'row' : 'column', gap: Spacing.lg, alignItems: 'flex-start' }}>
        {/* LEFT COLUMN - ALWAYS SHOW FORMS */}
        <View style={{ width: isWide ? '50%' : '100%', minWidth: 280 }}>
          {/* VACCINATION FORM */}
          <View style={{ marginBottom: Spacing.xl, paddingBottom: Spacing.xl, borderBottomWidth: 1, borderBottomColor: theme.border }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.md }}>
              <ThemedText type="h3">Add/Edit Vaccination</ThemedText>
              {editing && (
                <Pressable onPress={() => clearVaccinationForm()}>
                  <ThemedText type="small" style={{ color: theme.primary }}>Clear</ThemedText>
                </Pressable>
              )}
            </View>

            <ScrollView style={{ maxHeight: 500 }}>
              {/* VACCINE PRODUCT SELECTION */}
              <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.xs }}>
                <ThemedText type="small" style={{ color: theme.textSecondary }}>
                  Select Vaccines *{' '}
                </ThemedText>
                <ThemedText type="small" style={{ color: 'red', fontWeight: '700' }}>
                  *
                </ThemedText>
              </View>
              <ThemedTextInput
                value={vaccineSearch}
                onChangeText={setVaccineSearch}
                placeholder="Search vaccines..."
                placeholderTextColor={theme.textSecondary}
                style={{ borderWidth: 1, borderColor: theme.border, borderRadius: BorderRadius.md, padding: Spacing.md, marginBottom: Spacing.md }}
              />
              
              <ScrollView style={{ maxHeight: 200, marginBottom: Spacing.md, borderWidth: 1, borderColor: theme.border, borderRadius: BorderRadius.md, padding: Spacing.sm }}>
                {filteredVaccineItems.length > 0 ? (
                  filteredVaccineItems.map((item) => (
                    <Pressable
                      key={item.id}
                      onPress={() => {
                        const isSelected = selectedVaccineIds.includes(item.id);
                        if (isSelected) {
                          setSelectedVaccineIds(selectedVaccineIds.filter(id => id !== item.id));
                          removeVaccinationItem(item.id);
                        } else {
                          setSelectedVaccineIds([...selectedVaccineIds, item.id]);
                          addVaccinationItem(item);
                        }
                      }}
                      style={{ paddingVertical: Spacing.md, paddingHorizontal: Spacing.sm, borderBottomWidth: 1, borderBottomColor: theme.backgroundSecondary, backgroundColor: selectedVaccineIds.includes(item.id) ? theme.primaryLight : 'transparent' }}
                    >
                      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                        <View style={{ flex: 1 }}>
                          <ThemedText type="body" style={{ fontWeight: selectedVaccineIds.includes(item.id) ? 'bold' : 'normal' }}>{item.name}</ThemedText>
                          <ThemedText type="small" style={{ color: theme.textSecondary }}>Stock: {item.stock || 0} | Price: ${formatCents(item.price || 0)}</ThemedText>
                        </View>
                        <View style={{ width: 20, height: 20, borderRadius: 4, borderWidth: 2, borderColor: selectedVaccineIds.includes(item.id) ? theme.primary : theme.border, backgroundColor: selectedVaccineIds.includes(item.id) ? theme.primary : 'transparent', justifyContent: 'center', alignItems: 'center' }}>
                          {selectedVaccineIds.includes(item.id) && <ThemedText type="small" style={{ color: 'white', fontWeight: 'bold' }}>✓</ThemedText>}
                        </View>
                      </View>
                    </Pressable>
                  ))
                ) : (
                  <ThemedText type="small" style={{ color: theme.textSecondary, padding: Spacing.md }}>No vaccines found</ThemedText>
                )}
              </ScrollView>

              {vaccinationItemsState.length > 0 && (
                <View style={{ marginBottom: Spacing.md }}>
                  <ThemedText type="small" style={{ color: theme.textSecondary, marginBottom: Spacing.sm }}>Vaccine details</ThemedText>
                  {vaccinationItemsState.map((item) => (
                    <View key={item.vaccineId} style={{ marginTop: Spacing.sm, borderRadius: BorderRadius.md, borderWidth: 1, borderColor: theme.border, padding: Spacing.md, backgroundColor: theme.backgroundSecondary }}>
                      <ThemedText type="body" style={{ fontWeight: '600' }}>{item.vaccineName}</ThemedText>
                      
                      <ThemedText type="small" style={{ color: theme.textSecondary, marginTop: Spacing.sm }}>Quantity</ThemedText>
                      <ThemedTextInput
                        value={String(item.quantity || 1)}
                        keyboardType="numeric"
                        onChangeText={(t) => updateVaccinationItem(item.vaccineId, { quantity: Math.max(1, Number(t) || 1) })}
                        style={{ borderWidth: 1, borderColor: theme.border, borderRadius: BorderRadius.md, padding: Spacing.sm, marginTop: Spacing.xs }}
                      />
                      
                      <ThemedText type="small" style={{ color: theme.textSecondary, marginTop: Spacing.sm }}>Dosage</ThemedText>
                      <ThemedTextInput
                        value={item.dosage || ''}
                        onChangeText={(t) => updateVaccinationItem(item.vaccineId, { dosage: t })}
                        style={{ borderWidth: 1, borderColor: theme.border, borderRadius: BorderRadius.md, padding: Spacing.sm, marginTop: Spacing.xs }}
                      />
                    </View>
                  ))}
                </View>
              )}

              <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.xs }}>
                <ThemedText type="small" style={{ color: theme.textSecondary }}>
                  Administered date *{' '}
                </ThemedText>
                <ThemedText type="small" style={{ color: 'red', fontWeight: '700' }}>
                  *
                </ThemedText>
              </View>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginBottom: Spacing.md }}>
                <DateInput
                  value={adminDate}
                  onChangeText={setAdminDate}
                  placeholder="YYYY-MM-DD"
                  placeholderTextColor={theme.textSecondary}
                  style={{ flexGrow: 1, minWidth: 220, borderWidth: 1, borderColor: adminDate ? theme.primary : theme.border, borderRadius: BorderRadius.md, padding: Spacing.md }}
                />
              </View>

              <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.xs }}>
                <ThemedText type="small" style={{ color: theme.textSecondary }}>
                  Status{' '}
                </ThemedText>
                <ThemedText type="small" style={{ color: 'red', fontWeight: '700' }}>
                  *
                </ThemedText>
              </View>
              <View style={{ flexDirection: 'row', gap: Spacing.sm, marginBottom: Spacing.md }}>
                {statusOptions.map((status) => (
                  <Pressable
                    key={status}
                    onPress={() => setVaccinationStatus(status)}
                    style={{
                      paddingVertical: Spacing.xs,
                      paddingHorizontal: Spacing.md,
                      borderRadius: BorderRadius.md,
                      borderWidth: 1,
                      borderColor: vaccinationStatus === status ? theme.primary : theme.border,
                      backgroundColor: vaccinationStatus === status ? theme.primary + '20' : theme.backgroundSecondary,
                    }}
                  >
                    <ThemedText type="small" style={{ color: vaccinationStatus === status ? theme.primary : theme.textSecondary, fontWeight: '600', textTransform: 'capitalize' }}>
                      {status}
                    </ThemedText>
                  </Pressable>
                ))}
              </View>

              <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.xs }}>
                <ThemedText type="small" style={{ color: theme.textSecondary }}>
                  Administered by{' '}
                </ThemedText>
                <ThemedText type="small" style={{ color: 'red', fontWeight: '700' }}>
                  *
                </ThemedText>
              </View>
              <ThemedTextInput
                value={adminByQuery}
                onChangeText={(text) => {
                  setAdminByQuery(text);
                  setAdminBy(text);
                }}
                placeholder="Search staff name"
                placeholderTextColor={theme.textSecondary}
                style={{ borderWidth: 1, borderColor: theme.border, borderRadius: BorderRadius.md, paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, color: theme.text, marginBottom: Spacing.md }}
              />
              {adminByMatches.length > 0 && (
                <View style={{ marginTop: -Spacing.md, marginBottom: Spacing.md, backgroundColor: theme.backgroundSecondary, borderRadius: BorderRadius.md, borderWidth: 1, borderColor: theme.border, overflow: 'hidden' }}>
                  {adminByMatches.map((name) => (
                    <Pressable
                      key={name}
                      onPress={() => {
                        setAdminBy(name);
                        setAdminByQuery(name);
                      }}
                      style={{ paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, borderBottomWidth: 1, borderBottomColor: theme.border }}
                    >
                      <ThemedText type="small">{name}</ThemedText>
                    </Pressable>
                  ))}
                </View>
              )}

              <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.xs }}>
                <ThemedText type="small" style={{ color: theme.textSecondary }}>
                  Direction (e.g., IM, SC, oral){' '}
                </ThemedText>
                <ThemedText type="small" style={{ color: 'red', fontWeight: '700' }}>
                  *
                </ThemedText>
              </View>
              <ThemedTextInput
                value={direction}
                onChangeText={setDirection}
                placeholder="e.g., IM, SC, oral"
                placeholderTextColor={theme.textSecondary}
                style={{ borderWidth: 1, borderColor: theme.border, borderRadius: BorderRadius.md, padding: Spacing.md, marginBottom: Spacing.md }}
              />

              <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.xs }}>
                <ThemedText type="small" style={{ color: theme.textSecondary }}>
                  Notes{' '}
                </ThemedText>
                <ThemedText type="small" style={{ color: 'red', fontWeight: '700' }}>
                  *
                </ThemedText>
              </View>
              <ThemedTextInput
                value={notes}
                onChangeText={setNotes}
                placeholder="Notes / reactions"
                placeholderTextColor={theme.textSecondary}
                multiline
                style={{ borderWidth: 1, borderColor: theme.border, borderRadius: BorderRadius.md, padding: Spacing.md, marginBottom: Spacing.md, minHeight: 80 }}
              />

              <Button onPress={handleSaveVaccination} style={{ marginBottom: Spacing.md }}>
                <ThemedText type="body" style={{ color: theme.buttonText }}>Save Vaccination</ThemedText>
              </Button>
            </ScrollView>
          </View>

          {/* DEWORMING FORM */}
          <View>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.md }}>
              <ThemedText type="h3">Add/Edit Deworming</ThemedText>
              {dewormEditing && (
                <Pressable onPress={() => clearDewormingForm()}>
                  <ThemedText type="small" style={{ color: theme.primary }}>Clear</ThemedText>
                </Pressable>
              )}
            </View>

            <ScrollView style={{ maxHeight: 500 }}>
              {/* DEWORMING PRODUCT SELECTION */}
              <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.xs }}>
                <ThemedText type="small" style={{ color: theme.textSecondary }}>
                  Select Deworming Products *{' '}
                </ThemedText>
                <ThemedText type="small" style={{ color: 'red', fontWeight: '700' }}>
                  *
                </ThemedText>
              </View>
              <ThemedTextInput
                value={dewormingSearch}
                onChangeText={setDewormingSearch}
                placeholder="Search deworming products..."
                placeholderTextColor={theme.textSecondary}
                style={{ borderWidth: 1, borderColor: theme.border, borderRadius: BorderRadius.md, padding: Spacing.md, marginBottom: Spacing.md }}
              />
              
              <ScrollView style={{ maxHeight: 200, marginBottom: Spacing.md, borderWidth: 1, borderColor: theme.border, borderRadius: BorderRadius.md, padding: Spacing.sm }}>
                {filteredDewormingItems.length > 0 ? (
                  filteredDewormingItems.map((item) => (
                    <Pressable
                      key={item.id}
                      onPress={() => {
                        const isSelected = selectedDewormingIds.includes(item.id);
                        if (isSelected) {
                          setSelectedDewormingIds(selectedDewormingIds.filter(id => id !== item.id));
                          removeDewormingItem(item.id);
                        } else {
                          setSelectedDewormingIds([...selectedDewormingIds, item.id]);
                          addDewormingItem(item);
                        }
                      }}
                      style={{ paddingVertical: Spacing.md, paddingHorizontal: Spacing.sm, borderBottomWidth: 1, borderBottomColor: theme.backgroundSecondary, backgroundColor: selectedDewormingIds.includes(item.id) ? theme.primaryLight : 'transparent' }}
                    >
                      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                        <View style={{ flex: 1 }}>
                          <ThemedText type="body" style={{ fontWeight: selectedDewormingIds.includes(item.id) ? 'bold' : 'normal' }}>{item.name}</ThemedText>
                          <ThemedText type="small" style={{ color: theme.textSecondary }}>Stock: {item.stock || 0} | Price: ${formatCents(item.price || 0)}</ThemedText>
                        </View>
                        <View style={{ width: 20, height: 20, borderRadius: 4, borderWidth: 2, borderColor: selectedDewormingIds.includes(item.id) ? theme.primary : theme.border, backgroundColor: selectedDewormingIds.includes(item.id) ? theme.primary : 'transparent', justifyContent: 'center', alignItems: 'center' }}>
                          {selectedDewormingIds.includes(item.id) && <ThemedText type="small" style={{ color: 'white', fontWeight: 'bold' }}>✓</ThemedText>}
                        </View>
                      </View>
                    </Pressable>
                  ))
                ) : (
                  <ThemedText type="small" style={{ color: theme.textSecondary, padding: Spacing.md }}>No deworming products found</ThemedText>
                )}
              </ScrollView>

              {dewormingItemsState.length > 0 && (
                <View style={{ marginBottom: Spacing.md }}>
                  <ThemedText type="small" style={{ color: theme.textSecondary, marginBottom: Spacing.sm }}>Deworming details</ThemedText>
                  {dewormingItemsState.map((item) => (
                    <View key={item.productId} style={{ marginTop: Spacing.sm, borderRadius: BorderRadius.md, borderWidth: 1, borderColor: theme.border, padding: Spacing.md, backgroundColor: theme.backgroundSecondary }}>
                      <ThemedText type="body" style={{ fontWeight: '600' }}>{item.productName}</ThemedText>
                      
                      <ThemedText type="small" style={{ color: theme.textSecondary, marginTop: Spacing.sm }}>Quantity</ThemedText>
                      <ThemedTextInput
                        value={String(item.quantity || 1)}
                        keyboardType="numeric"
                        onChangeText={(t) => updateDewormingItem(item.productId, { quantity: Math.max(1, Number(t) || 1) })}
                        style={{ borderWidth: 1, borderColor: theme.border, borderRadius: BorderRadius.md, padding: Spacing.sm, marginTop: Spacing.xs }}
                      />
                      
                      <ThemedText type="small" style={{ color: theme.textSecondary, marginTop: Spacing.sm }}>Dosage</ThemedText>
                      <ThemedTextInput
                        value={item.dosage || ''}
                        onChangeText={(t) => updateDewormingItem(item.productId, { dosage: t })}
                        style={{ borderWidth: 1, borderColor: theme.border, borderRadius: BorderRadius.md, padding: Spacing.sm, marginTop: Spacing.xs }}
                      />
                    </View>
                  ))}
                </View>
              )}

              <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.xs }}>
                <ThemedText type="small" style={{ color: theme.textSecondary }}>
                  Deworming date *{' '}
                </ThemedText>
                <ThemedText type="small" style={{ color: 'red', fontWeight: '700' }}>
                  *
                </ThemedText>
              </View>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginBottom: Spacing.md }}>
                <DateInput
                  value={dewormDate}
                  onChangeText={setDewormDate}
                  placeholder="YYYY-MM-DD"
                  placeholderTextColor={theme.textSecondary}
                  style={{ flexGrow: 1, minWidth: 220, borderWidth: 1, borderColor: dewormDate ? theme.primary : theme.border, borderRadius: BorderRadius.md, padding: Spacing.md }}
                />
              </View>

              <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.xs }}>
                <ThemedText type="small" style={{ color: theme.textSecondary }}>
                  Status{' '}
                </ThemedText>
                <ThemedText type="small" style={{ color: 'red', fontWeight: '700' }}>
                  *
                </ThemedText>
              </View>
              <View style={{ flexDirection: 'row', gap: Spacing.sm, marginBottom: Spacing.md }}>
                {statusOptions.map((status) => (
                  <Pressable
                    key={status}
                    onPress={() => setDewormingStatus(status)}
                    style={{
                      paddingVertical: Spacing.xs,
                      paddingHorizontal: Spacing.md,
                      borderRadius: BorderRadius.md,
                      borderWidth: 1,
                      borderColor: dewormingStatus === status ? theme.primary : theme.border,
                      backgroundColor: dewormingStatus === status ? theme.primary + '20' : theme.backgroundSecondary,
                    }}
                  >
                    <ThemedText type="small" style={{ color: dewormingStatus === status ? theme.primary : theme.textSecondary, fontWeight: '600', textTransform: 'capitalize' }}>
                      {status}
                    </ThemedText>
                  </Pressable>
                ))}
              </View>

              <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.xs }}>
                <ThemedText type="small" style={{ color: theme.textSecondary }}>
                  Administered by{' '}
                </ThemedText>
                <ThemedText type="small" style={{ color: 'red', fontWeight: '700' }}>
                  *
                </ThemedText>
              </View>
              <ThemedTextInput
                value={dewormAdminByQuery}
                onChangeText={(text) => {
                  setDewormAdminByQuery(text);
                  setDewormAdminBy(text);
                }}
                placeholder="Search staff name"
                placeholderTextColor={theme.textSecondary}
                style={{ borderWidth: 1, borderColor: theme.border, borderRadius: BorderRadius.md, paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, color: theme.text, marginBottom: Spacing.md }}
              />
              {dewormAdminByMatches.length > 0 && (
                <View style={{ marginTop: -Spacing.md, marginBottom: Spacing.md, backgroundColor: theme.backgroundSecondary, borderRadius: BorderRadius.md, borderWidth: 1, borderColor: theme.border, overflow: 'hidden' }}>
                  {dewormAdminByMatches.map((name) => (
                    <Pressable
                      key={name}
                      onPress={() => {
                        setDewormAdminBy(name);
                        setDewormAdminByQuery(name);
                      }}
                      style={{ paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, borderBottomWidth: 1, borderBottomColor: theme.border }}
                    >
                      <ThemedText type="small">{name}</ThemedText>
                    </Pressable>
                  ))}
                </View>
              )}

              <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.xs }}>
                <ThemedText type="small" style={{ color: theme.textSecondary }}>
                  Direction (e.g., oral, topical){' '}
                </ThemedText>
                <ThemedText type="small" style={{ color: 'red', fontWeight: '700' }}>
                  *
                </ThemedText>
              </View>
              <ThemedTextInput
                value={dewormDirection}
                onChangeText={setDewormDirection}
                placeholder="e.g., oral, topical"
                placeholderTextColor={theme.textSecondary}
                style={{ borderWidth: 1, borderColor: theme.border, borderRadius: BorderRadius.md, padding: Spacing.md, marginBottom: Spacing.md }}
              />

              <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.xs }}>
                <ThemedText type="small" style={{ color: theme.textSecondary }}>
                  Notes{' '}
                </ThemedText>
                <ThemedText type="small" style={{ color: 'red', fontWeight: '700' }}>
                  *
                </ThemedText>
              </View>
              <ThemedTextInput
                value={dewormNotesState}
                onChangeText={setDewormNotesState}
                placeholder="Notes"
                placeholderTextColor={theme.textSecondary}
                multiline
                style={{ borderWidth: 1, borderColor: theme.border, borderRadius: BorderRadius.md, padding: Spacing.md, marginBottom: Spacing.md, minHeight: 80 }}
              />

              <Button onPress={handleSaveDeworming} style={{ marginBottom: Spacing.md }}>
                <ThemedText type="body" style={{ color: theme.buttonText }}>Save Deworming</ThemedText>
              </Button>
            </ScrollView>
          </View>
        </View>

        {/* RIGHT COLUMN - HISTORY LIST (50% WIDTH) */}
        <View style={{ width: isWide ? '50%' : '100%', minWidth: 280 }}>
          <ThemedText type="h3" style={{ marginBottom: Spacing.md }}>History</ThemedText>

          <ScrollView>
            {vaccinations.length === 0 && dewormings.length === 0 ? (
              <View style={{ alignItems: 'center', paddingVertical: Spacing['4xl'] }}>
                <Feather name="activity" size={40} color={theme.textSecondary} />
                <ThemedText type="body" style={{ color: theme.textSecondary, marginTop: Spacing.md }}>
                  No records yet
                </ThemedText>
              </View>
            ) : (
              <>
                {vaccinations.map((v) => {
                  const title = v.items && v.items.length > 1 ? `${v.items.length} vaccines` : (v.vaccineName || (v.items && v.items[0]?.vaccineName) || 'Vaccination');
                  const date = (v as any).adminDate || (v as any).administeredDate || (v as any).nextDueDate || '';
                  return (
                    <View key={'vac-' + v.id} style={{ borderRadius: BorderRadius.lg, padding: Spacing.lg, marginBottom: Spacing.lg, backgroundColor: theme.backgroundDefault }}>
                      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: Spacing.sm }}>
                        <View style={{ flex: 1 }}>
                          <ThemedText type="body" style={{ fontWeight: '600', marginBottom: Spacing.xs }}>{title}</ThemedText>
                          <ThemedText type="small" style={{ color: theme.textSecondary }}>{date || '—'}</ThemedText>
                        </View>
                        <View style={{ paddingHorizontal: Spacing.sm, paddingVertical: 4, borderRadius: BorderRadius.sm, backgroundColor: v.status === 'given' ? theme.success + '20' : theme.primary + '20' }}>
                          <ThemedText type="small" style={{ color: v.status === 'given' ? theme.success : theme.primary, fontWeight: '600', textTransform: 'capitalize' }}>{v.status || 'scheduled'}</ThemedText>
                        </View>
                      </View>
                      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm }}>
                        <ActionPill label="View" icon="eye" onPress={() => setExpandedVaccinationId(expandedVaccinationId === v.id ? null : v.id)} />
                        <ActionPill label="Edit" icon="edit-2" onPress={() => {
                          setEditing(v);
                          setVaccinationItemsState(normalizeItemsFromRecord(v));
                          setSelectedVaccineIds((v.items || []).map(it => it.vaccineId));
                          setCategory(v.category);
                          const existingAdminDate = (v as any).adminDate || (v as any).administeredDate || '';
                          setAdminDate(existingAdminDate);
                          setAdminBy((v as any).staffId || '');
                          setBatch((v as any).batchNumber || '');
                          setExpiryDate((v as any).expiryDate || '');
                          setDirection((v as any).direction || '');
                          setInjectionSite((v as any).injectionSite || 'Left shoulder');
                          setNotes((v as any).notes || '');
                          setNextDueDate((v as any).nextDueDate || '');
                          setReminderEnabled((v as any).reminderEnabled !== undefined ? !!(v as any).reminderEnabled : true);
                          setReminderInterval((v as any).reminderInterval || '1y');
                          setCustomInterval((v as any).customInterval || '');
                          setBillable(!!(v as any).billable);
                          setCost((v as any).cost || 0);
                          setAdminFee((v as any).adminFee || 0);
                          setVaccinationStatus((v as any).status || (existingAdminDate ? 'given' : 'scheduled'));
                        }} />
                        <ActionPill label="Delete" icon="trash-2" tone="danger" onPress={() => handleDeleteVaccination(v.id)} />
                        {v.status !== 'given' && (
                          <ActionPill label="Mark Given" icon="check" tone="success" onPress={() => handleMarkGiven(v)} />
                        )}
                      </View>
                      {expandedVaccinationId === v.id && renderVaccinationInlineDetails(v)}
                    </View>
                  );
                })}

                {dewormings.map((d) => {
                  const title = d.items && d.items.length > 1 ? `${d.items.length} dewormings` : (d.productName || (d.items && d.items[0]?.productName) || 'Deworming');
                  const date = d.adminDate || d.administeredDate || d.date || '';
                  return (
                    <View key={'dew-' + d.id} style={{ borderRadius: BorderRadius.lg, padding: Spacing.lg, marginBottom: Spacing.lg, backgroundColor: theme.backgroundDefault }}>
                      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: Spacing.sm }}>
                        <View style={{ flex: 1 }}>
                          <ThemedText type="body" style={{ fontWeight: '600', marginBottom: Spacing.xs }}>{title}</ThemedText>
                          <ThemedText type="small" style={{ color: theme.textSecondary }}>{date || '—'}</ThemedText>
                        </View>
                        <View style={{ paddingHorizontal: Spacing.sm, paddingVertical: 4, borderRadius: BorderRadius.sm, backgroundColor: d.status === 'given' ? theme.success + '20' : theme.primary + '20' }}>
                          <ThemedText type="small" style={{ color: d.status === 'given' ? theme.success : theme.primary, fontWeight: '600', textTransform: 'capitalize' }}>{d.status || 'scheduled'}</ThemedText>
                        </View>
                      </View>
                      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm }}>
                        <ActionPill label="View" icon="eye" onPress={() => setExpandedDewormingId(expandedDewormingId === d.id ? null : d.id)} />
                        <ActionPill label="Edit" icon="edit-2" onPress={() => {
                          setDewormEditing(d);
                          setDewormingItemsState(normalizeDewormingItemsFromRecord(d));
                          setSelectedDewormingIds((d.items || []).map((it: any) => it.productId));
                          const existingDewormDate = d.adminDate || d.administeredDate || d.date || '';
                          setDewormDate(existingDewormDate);
                          setDewormAdminBy(d.staffId || '');
                          setDewormDirection(d.direction || '');
                          setDewormNotesState(d.notes || '');
                          setDewormingStatus(d.status || (existingDewormDate ? 'given' : 'scheduled'));
                        }} />
                        <ActionPill label="Delete" icon="trash-2" tone="danger" onPress={() => handleDeleteDeworming(d.id)} />
                      </View>
                      {expandedDewormingId === d.id && renderDewormingInlineDetails(d)}
                    </View>
                  );
                })}
              </>
            )}
          </ScrollView>
        </View>
      </View>
    </View>
  );
}
