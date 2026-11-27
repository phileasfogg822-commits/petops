import React, { useState, useMemo, useEffect } from 'react';
import { View, ScrollView, Pressable, Alert, Platform } from 'react-native';
import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';

import { ThemedText } from '@/components/ThemedText';
import { Button } from '@/components/Button';
import { ThemedTextInput } from '@/components/ThemedTextInput';
import { DateInput } from '@/components/DateInput';
import { TimeInput12Hour } from '@/components/TimeInput12Hour';
import { useToast } from '@/components/Toast';
import { useTheme } from '@/hooks/useTheme';
import { Spacing, BorderRadius } from '@/constants/theme';
import { storage } from '@/lib/storage';
import buildBillReportHtml from '@/lib/reportBuilderBilling';
import { formatCents, formatPercent, percentOf, toCents, toCentsInt, toPctHundredths } from '@/lib/money';
import type { Bill, BillLineItem, PaymentEntry } from '@/types';

interface EstimateFormProps {
  isEstimateMode?: boolean;
  initialData?: Bill | null;
  petId?: string;
  patientOverride?: any;
  staff?: any[];  // Staff objects with id and name
  onSave?: (bill: Bill) => void | Promise<void>;
  onCancel?: () => void;
  showAddTodaysBillables?: boolean;
  autoGenerateRef?: boolean;
  generatedRef?: string;
  scanEvent?: { key: string; item: BillLineItem } | null;
  titleOverride?: string;
  saveLabelOverride?: string;
  hideNotes?: boolean;
  hidePaymentDetails?: boolean;
}

export function EstimateForm({
  isEstimateMode = true,
  initialData = null,
  petId = '',
  patientOverride,
  staff = [],
  onSave,
  onCancel,
  showAddTodaysBillables = true,
  autoGenerateRef = false,
  generatedRef = '',
  scanEvent = null,
  titleOverride,
  saveLabelOverride,
  hideNotes = false,
  hidePaymentDetails = false,
}: EstimateFormProps) {
  const { theme } = useTheme();
  const { showToast } = useToast();

  // Form state
  const [ref, setRef] = useState(initialData?.ref || generatedRef || '');
  const [date, setDate] = useState(initialData?.date || new Date().toISOString().split('T')[0]);
  const [time, setTime] = useState(() => {
    if (initialData?.time) return initialData.time;
    const now = new Date();
    return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  });
  const [status, setStatus] = useState<Bill['status']>(
    initialData?.paymentStatus ||
    initialData?.status ||
    (isEstimateMode ? 'draft' : 'issued')
  );
  
  // Find staff from initialData
  const getInitialStaff = () => {
    if (initialData?.staffId) {
      // Look up by ID
      const found = staff.find((s: any) => s.id === initialData.staffId);
      if (found) return found;
    }
    if (initialData?.responsible) {
      // Look up by name (backwards compatibility)
      const found = staff.find((s: any) => s.name === initialData.responsible);
      if (found) return found;
    }
    // Default to first staff
    return staff[0] || null;
  };

  const [selectedStaff, setSelectedStaff] = useState<any>(getInitialStaff());
  const [responsibleQuery, setResponsibleQuery] = useState(selectedStaff?.name || '');
  const [items, setItems] = useState<BillLineItem[]>(initialData?.items || []);
  // Money is INTEGER cents internally, percents INTEGER hundredths.
  // discountPercent/taxPercent state below is hundredths (1000 = 10.00%).
  const [discountPercent, setDiscountPercent] = useState(initialData?.discountPercent || 0);
  const [taxPercent, setTaxPercent] = useState(initialData?.taxPercent || 0);
  const [notes, setNotes] = useState(initialData?.notes || '');
  const [payments, setPayments] = useState<PaymentEntry[]>(initialData?.payments || []);
  const [paidAmount, setPaidAmount] = useState(initialData?.paidAmount || 0);
  // Raw decimal text the user is typing into a money/percent field, keyed
  // by field. The displayed value is the draft while typing (so "24." and
  // "7.5" survive keystrokes) and formatCents/formatPercent otherwise;
  // every commit parses the draft to integer cents/hundredths.
  const [moneyDrafts, setMoneyDrafts] = useState<Record<string, string>>({});
  const draftMoney = (key: string, cents: number | undefined) =>
    moneyDrafts[key] ?? formatCents(cents ?? 0);
  const commitMoneyDraft = (key: string, text: string, commit: (cents: number) => void) => {
    setMoneyDrafts((prev) => ({ ...prev, [key]: text }));
    commit(toCents(text));
  };
  const draftPercent = (key: string, hundredths: number | undefined) =>
    moneyDrafts[key] ?? formatPercent(hundredths ?? 0);
  const commitPercentDraft = (key: string, text: string, commit: (hundredths: number) => void) => {
    setMoneyDrafts((prev) => ({ ...prev, [key]: text }));
    commit(toPctHundredths(text));
  };
  const [isInsuranceClaim, setIsInsuranceClaim] = useState(Boolean(initialData?.isInsuranceClaim));
  // Helper function to convert UI payment mode to database format
  const toDatabasePaymentMode = (mode: Bill['paymentMode']): string => {
    const modeMap: Record<string, string> = {
      'Cash': 'cash',
      'PayPal': 'paypal',
      'Bank Transfer': 'bank_transfer',
      'Card': 'card',
      'Other': 'other',
    };
    const result = (mode && modeMap[mode]) || 'cash';
    console.log('🔄 toDatabasePaymentMode:', { input: mode, output: result });
    return result;
  };

  // Helper function to normalize payment mode from database format to UI format
  const normalizePaymentMode = (mode: string | undefined): Bill['paymentMode'] => {
    if (!mode) return 'Cash';
    const modeMap: Record<string, Bill['paymentMode']> = {
      'cash': 'Cash',
      'paypal': 'PayPal',
      'bank_transfer': 'Bank Transfer',
      'card': 'Card',
      'other': 'Other',
      'easypaisa': 'Other',
      'jazzcash': 'Other',
    };
    return modeMap[mode.toLowerCase()] || 'Cash';
  };
  
  const [paymentMode, setPaymentMode] = useState<Bill['paymentMode']>(normalizePaymentMode(initialData?.paymentMode));

  useEffect(() => {
    const nextDate = initialData?.date || new Date().toISOString().split('T')[0];
    const nextTime = initialData?.time || (() => {
      const now = new Date();
      return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    })();
    setRef(initialData?.ref || generatedRef || '');
    setDate(nextDate);
    setTime(nextTime);
    setStatus(
      (initialData?.paymentStatus || initialData?.status || (isEstimateMode ? 'draft' : 'issued')) as Bill['status']
    );
    
    // Update selected staff
    let staffToSet = null;
    if (initialData?.staffId) {
      staffToSet = staff.find((s: any) => s.id === initialData.staffId);
    } else if (initialData?.responsible) {
      staffToSet = staff.find((s: any) => s.name === initialData.responsible);
    }
    if (!staffToSet) staffToSet = staff[0] || null;
    setSelectedStaff(staffToSet);
    setResponsibleQuery(staffToSet?.name || '');
    
    setItems(initialData?.items || []);
    setDiscountPercent(initialData?.discountPercent || 0);
    setTaxPercent(initialData?.taxPercent || 0);
    setNotes(initialData?.notes || '');
    setPayments(initialData?.payments || []);
    setPaidAmount(initialData?.paidAmount || 0);
    setMoneyDrafts({});
    setPaymentMode(normalizePaymentMode(initialData?.paymentMode));
    setIsInsuranceClaim(Boolean(initialData?.isInsuranceClaim));
  }, [initialData, generatedRef, isEstimateMode, staff]);

  useEffect(() => {
    if (!scanEvent) return;
    setItems((prev) => {
      const matchIndex = prev.findIndex((it) => {
        if (scanEvent.item.inventoryItemId && it.inventoryItemId) {
          return scanEvent.item.inventoryItemId === it.inventoryItemId;
        }
        return it.description === scanEvent.item.description;
      });
      if (matchIndex >= 0) {
        const next = [...prev];
        const current = next[matchIndex];
        const nextQty = (current.quantity || 1) + (scanEvent.item.quantity || 1);
        next[matchIndex] = { ...current, quantity: nextQty };
        return next;
      }
      return [...prev, scanEvent.item];
    });
  }, [scanEvent?.key]);

  // Category-based item selection
  const [inventory, setInventory] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [showInventoryDropdown, setShowInventoryDropdown] = useState(false);
  const [customItemQuery, setCustomItemQuery] = useState('');

  // Load inventory on mount
  useEffect(() => {
    loadInventory();
  }, []);

  const loadInventory = async () => {
    try {
      const inv = await storage.getInventory();
      setInventory(inv || []);
    } catch (error) {
      console.error('Error loading inventory:', error);
    }
  };

  const responsibleMatches = responsibleQuery.trim().length >= 2
    ? staff
        .filter((s: any) => s.name?.toLowerCase().includes(responsibleQuery.trim().toLowerCase()))
        .slice(0, 8)
    : [];

  // Get category from inventory item type
  const getCategoryFromType = (type?: string) => {
    if (!type) return 'other';
    const t = type.toLowerCase();
    if (t === 'medicine' || t === 'medication') return 'medication';
    if (t === 'procedure') return 'procedure';
    if (t === 'vaccine' || t === 'vaccination') return 'vaccination';
    if (t === 'deworming') return 'deworming';
    if (t === 'store') return 'store';
    return 'other';
  };

  // Get matches from inventory for search query
  const getInventoryMatches = (query: string, limit = 8) => {
    const q = query.trim().toLowerCase();
    if (q.length < 2 || !inventory.length) return [];

    return inventory
      .filter((item: any) => (item.name || '').toLowerCase().includes(q))
      .slice(0, limit);
  };

  const inventoryMatches = searchQuery.trim().length >= 2 ? getInventoryMatches(searchQuery) : [];

  // Helper function to get category label for display
  const getCategoryLabel = (category?: string) => {
    if (!category) return 'Item';
    const cat = category.toLowerCase();
    if (cat === 'medication' || cat === 'medicine') return 'Medicine';
    if (cat === 'vaccination' || cat === 'vaccine') return 'Vaccination';
    if (cat === 'procedure') return 'Procedure';
    if (cat === 'store') return 'Store Item';
    if (cat === 'deworming') return 'Deworming';
    if (cat === 'other') return 'Item';
    return 'Item';
  };

  const computeTotals = useMemo(() => {
    // All integer-cent math: subtotal/discount/tax/total/paid/balance are
    // INTEGER cents; discountPercent/taxPercent are INTEGER hundredths.
    const subtotal = items.reduce((s, it) => {
      const lineSubtotal = (it.quantity || 1) * (it.unitPrice || 0);
      const itemDiscount = (it.discountAmount || 0);
      return s + Math.max(0, lineSubtotal - itemDiscount);
    }, 0);

    const discount = percentOf(subtotal, discountPercent);
    const taxed = Math.max(0, subtotal - discount);
    const tax = percentOf(taxed, taxPercent);
    const total = Math.max(0, taxed + tax);
    const paid = status === 'partially_paid' ? paidAmount : (payments.reduce((s, p) => s + (p.amount || 0), 0));
    const balance = Math.max(0, total - paid);
    return { subtotal, discount, tax, total, paid, balance };
  }, [items, discountPercent, taxPercent, payments, status, paidAmount]);

  const addLine = () => {
    setItems((p) => [
      ...p,
      { 
        id: Date.now().toString(), 
        description: '', 
        category: 'other', 
        quantity: 1, 
        unitPrice: 0,
        discountPercent: 0,
        discountAmount: 0,
      },
    ]);
  };

  const addCategoryItem = (inventoryItem: any) => {
    const category = getCategoryFromType(inventoryItem.type);
    const newItem: BillLineItem = {
      id: `${category}-${Date.now()}`,
      description: inventoryItem.name || 'Item',
      category: category,
      quantity: 1,
      unitPrice: inventoryItem.price || 0,
      discountPercent: 0,
      discountAmount: 0,
      inventoryItemId: inventoryItem.id,
    };
    setItems((p) => [...p, newItem]);
    // Clear search and hide dropdown
    setSearchQuery('');
    setShowInventoryDropdown(false);
  };

  const updateLine = (id: string, updates: Partial<BillLineItem>) => {
    setItems((p) => p.map((it) => {
      if (it.id === id) {
        const updated = { ...it, ...updates };
        
        // Auto-calculate discount amount from percentage (hundredths).
        if (updates.discountPercent !== undefined && updates.discountAmount === undefined) {
          const subtotalBeforeDiscount = (it.quantity || 1) * (it.unitPrice || 0);
          updated.discountAmount = percentOf(subtotalBeforeDiscount, updates.discountPercent || 0);
        }
        
        return updated;
      }
      return it;
    }));
  };

  const removeLine = (id: string) => {
    setItems((p) => p.filter((it) => it.id !== id));
  };

  const addTodaysBillables = async () => {
    if (!petId) return Alert.alert('No pet', 'Pet id not provided');
    const today = new Date().toISOString().split('T')[0];
    const [prescriptions, vaccinations, procedures, inventory] = await Promise.all([
      storage.getPrescriptions(petId),
      storage.getVaccinations(petId),
      storage.getProcedures(petId),
      storage.getInventory(),
    ]);
    const byDate = (rec: any, field = 'date') =>
      (rec || []).filter((r: any) => (r[field] || '').split('T')[0] === today);
    const rx = byDate(prescriptions, 'date').flatMap((p: any) => {
      // If prescription has multiple medications, add each one separately
      if (Array.isArray(p.medications) && p.medications.length > 0) {
        return p.medications.map((med: any, idx: number) => {
          const matchedInventory = inventory.find((i: any) =>
            String(i.name || '').toLowerCase().includes(String(med.name || '').toLowerCase())
          );
          const rawPrice = Number(med?.price ?? med?.unitPrice ?? med?.inventoryPrice);
          const unitPrice = Number.isFinite(rawPrice) ? toCentsInt(rawPrice) : toCentsInt(matchedInventory?.price || 0);
          const savedQty = Number(med?.quantity ?? med?.qty ?? 1);
          const quantity = Number.isFinite(savedQty) && savedQty > 0 ? savedQty : 1;
          return {
            id: `rx-${p.id}-${idx}`,
            description: med.name || 'Medicine',
            category: 'medication',
            quantity,
            unitPrice,
            inventoryItemId: med?.inventoryId || matchedInventory?.id,
          };
        });
      }
      // Legacy single-medicine prescription
      const matchedInventory = inventory.find((i: any) =>
        String(i.name || '').toLowerCase().includes(String(p.medicine || '').toLowerCase())
      );
      return [{
        id: `rx-${p.id}`,
        description: p.medicine || 'Medicine',
        category: 'medication',
        quantity: 1,
        unitPrice: Number(matchedInventory?.price || 0),
        inventoryItemId: matchedInventory?.id,
      }];
    });
    const vac = byDate(vaccinations, 'administeredDate').flatMap((v: any) => {
      // If vaccination has multiple items, add each one separately
      if (Array.isArray(v.items) && v.items.length > 0) {
        return v.items.map((item: any, idx: number) => ({
          id: `vac-${v.id}-${idx}`,
          description: item.vaccineName || 'Vaccine',
          category: 'vaccination',
          quantity: item.quantity || 1,
          unitPrice: item.cost || 0,
        }));
      }
      // Legacy single-item vaccination
      return [{
        id: `vac-${v.id}`,
        description: v.vaccineName || 'Vaccine',
        category: 'vaccination',
        quantity: 1,
        unitPrice: v.total || v.cost || 0,
      }];
    });
    const proc = byDate(procedures, 'date').flatMap((pr: any) => {
      const items = Array.isArray(pr?.procedureItems) ? pr.procedureItems : [];
      if (items.length > 0) {
        return items.map((item: any, idx: number) => {
          const rawPrice = Number(item?.price ?? item?.unitPrice ?? item?.inventoryPrice);
          const unitPrice = Number.isFinite(rawPrice) ? toCentsInt(rawPrice) : 0;
          return {
            id: `proc-${pr.id}-${idx}`,
            description: item?.name || pr?.name || 'Procedure',
            category: 'procedure',
            quantity: 1,
            unitPrice,
            inventoryItemId: item?.inventoryId || item?.id,
          };
        });
      }
      const rawFallback = Number(pr?.price);
      return [{
        id: `proc-${pr.id}`,
        description: pr?.name || 'Procedure',
        category: 'procedure',
        quantity: 1,
        unitPrice: Number.isFinite(rawFallback) ? toCentsInt(rawFallback) : 0,
      }];
    });
    const combined = [...rx, ...vac, ...proc];
    if (!combined.length) {
      showToast('No billable items found', 'warning');
      return;
    }
    setItems((p) => [...p, ...combined]);
    showToast('Items added', 'success');
  };



  const handleSave = async () => {
    if (!date) {
      showToast('Missing required fields', 'warning');
      return;
    }
    if (autoGenerateRef && !ref) {
      showToast('Missing required fields', 'warning');
      return;
    }

    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

    const payload: Bill = {
      id: initialData?.id || `${isEstimateMode ? 'est' : 'inv'}-${Date.now().toString()}`,
      petId: petId || 'unknown',
      ref: ref || `${isEstimateMode ? 'EST' : 'INV'}-${Date.now()}`,
      date,
      time,
      status: isEstimateMode ? 'draft' : (status as any),
      type: isEstimateMode ? 'estimate' : 'invoice',
      staffId: selectedStaff?.id || 'unknown',
      responsible: selectedStaff?.name || '',  // Keep for backwards compatibility
      items,
      discountPercent,
      taxPercent,
      total: computeTotals.total,
      payments,
      notes,
      subtotal: computeTotals.subtotal,
      discountAmount: computeTotals.discount,
      tax: computeTotals.tax,
    };

    // Add payment fields for invoices only
    if (!isEstimateMode) {
      // Use status for payment status (issued, partially_paid, paid)
      const paymentStatus = status as 'paid' | 'partially_paid' | 'issued';
      const totalAmount = computeTotals.total;
      const paid = paymentStatus === 'paid' ? totalAmount : (paymentStatus === 'partially_paid' ? paidAmount : 0);
      const balance = paymentStatus === 'paid' ? 0 : Math.max(0, totalAmount - paid);
      const dbPaymentMode = toDatabasePaymentMode(paymentMode);
      
      payload.paymentStatus = paymentStatus;
      payload.paidAmount = paid;
      payload.balanceAmount = balance;
      payload.paymentMode = dbPaymentMode;
      payload.isInsuranceClaim = isInsuranceClaim;
      
      console.log('💾 EstimateForm - Preparing invoice payload:', {
        'Form State - status': status,
        'Form State - paymentMode': paymentMode,
        'Payload - paymentStatus': payload.paymentStatus,
        'Payload - paymentMode (UI)': paymentMode,
        'Payload - paymentMode (DB)': payload.paymentMode,
        'Payload - paidAmount': payload.paidAmount,
        'Payload - balanceAmount': payload.balanceAmount,
        'Payload - total': payload.total,
      });
    }

    console.log('💾 Full payload being saved:', {
      id: payload.id,
      status: payload.status,
      paymentStatus: payload.paymentStatus,
      paidAmount: payload.paidAmount,
      balanceAmount: payload.balanceAmount,
      total: payload.total,
      isEstimateMode,
    });

    if (onSave) {
      try {
        await onSave(payload);
      } catch (error) {
        console.error('Failed to save bill:', error);
        showToast('Failed to save bill', 'error');
      }
    }
  };

  return (
    <View style={{ flex: 1 }}>
      {/* Hidden barcode input - stays focused to capture scanner input */}
      {Platform.OS === 'web' && (
        <ThemedTextInput
          style={{ display: 'none' }}
          autoFocus
        />
      )}
      <ScrollView contentContainerStyle={{ padding: Spacing.lg }}>
        <ThemedText type="h3">
          {titleOverride ?? (isEstimateMode ? 'Estimate' : 'Invoice')}
        </ThemedText>

        {/* Reference, Date, and Time in One Row */}
        <View style={{ flexDirection: 'row', marginTop: Spacing.lg, gap: Spacing.md }}>
          <View style={{ minWidth: 180, maxWidth: 220 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.xs }}>
              <ThemedText type="small" style={{ color: theme.textSecondary }}>
                {autoGenerateRef ? 'Reference ' : 'Reference * '}
              </ThemedText>
              <ThemedText type="small" style={{ color: 'red', fontWeight: '700' }}>
                  *
              </ThemedText>
            </View>
              <View
                style={{
                  borderWidth: 1,
                  borderColor: theme.border,
                  borderRadius: BorderRadius.md,
                  padding: Spacing.md,
                  backgroundColor: theme.backgroundSecondary,
                  justifyContent: 'center',
                  minHeight: 48,
                }}
              >
                <ThemedText type="small" style={{ color: theme.text, fontSize: 16, fontWeight: '600' }}>
                  {ref || 'Generating...'}
                </ThemedText>
              </View>
          </View>

          <View style={{ flex: 1, minWidth: 120 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.xs }}>
              <ThemedText type="small" style={{ color: theme.textSecondary }}>
                Date *{' '}
              </ThemedText>
              <ThemedText type="small" style={{ color: 'red', fontWeight: '700' }}>
                  *
              </ThemedText>
            </View>
            <DateInput
              value={date}
              onChangeText={setDate}
              placeholder="YYYY-MM-DD"
              placeholderTextColor={theme.textSecondary}
              style={{
                borderWidth: 1,
                borderColor: theme.border,
                borderRadius: BorderRadius.md,
                padding: Spacing.md,
                color: theme.text,
                backgroundColor: theme.backgroundDefault,
              }}
            />
          </View>

          <View style={{ flex: 1, minWidth: 110 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.xs }}>
              <ThemedText type="small" style={{ color: theme.textSecondary }}>
                Time{' '}
              </ThemedText>
              <ThemedText type="small" style={{ color: 'red', fontWeight: '700' }}>
                    *
              </ThemedText>
            </View>
            <TimeInput12Hour value={time} onChange={setTime} />
          </View>
        </View>

        {/* Responsible Staff */}
        <View style={{ marginTop: Spacing.lg }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.xs }}>
            <ThemedText type="small" style={{ color: theme.textSecondary }}>
              Responsible Staff{' '}
            </ThemedText>
            <ThemedText type="small" style={{ color: 'red', fontWeight: '700' }}>
                  *
            </ThemedText>
          </View>
          <ThemedTextInput
            value={responsibleQuery}
            onChangeText={(text) => {
              setResponsibleQuery(text);
              // Check if exact match exists
              const match = staff.find((s: any) => s.name === text);
              if (match) {
                setSelectedStaff(match);
              } else {
                setSelectedStaff(null);
              }
            }}
            placeholder="Search staff name"
            placeholderTextColor={theme.textSecondary}
            style={{ borderWidth: 1, borderColor: theme.border, borderRadius: BorderRadius.md, paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, color: theme.text, marginBottom: Spacing.md }}
          />
          {responsibleMatches.length > 0 && (
            <View style={{ backgroundColor: theme.backgroundSecondary, borderRadius: BorderRadius.md, borderWidth: 1, borderColor: theme.border, overflow: 'hidden' }}>
              {responsibleMatches.map((staffMember: any) => (
                <Pressable
                  key={staffMember.id}
                  onPress={() => {
                    setSelectedStaff(staffMember);
                    setResponsibleQuery(staffMember.name);
                  }}
                  style={{ paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, borderBottomWidth: 1, borderBottomColor: theme.border }}
                >
                  <ThemedText type="small">{staffMember.name}</ThemedText>
                </Pressable>
              ))}
            </View>
          )}
        </View>



        {/* Line Items */}
        <ThemedText type="h4" style={{ marginTop: Spacing.lg }}>
          Line Items
        </ThemedText>
        {items.map((it) => {
          const categoryLabel = getCategoryLabel(it.category);
          
          return (
          <View
            key={it.id}
            style={{
              marginTop: Spacing.md,
              padding: Spacing.md,
              borderRadius: BorderRadius.md,
              backgroundColor: theme.backgroundSecondary,
            }}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.xs, gap: Spacing.sm }}>
              <ThemedText type="small" style={{ color: theme.textSecondary, fontWeight: '600' }}>
                Name of Item
              </ThemedText>
              <View style={{ 
                paddingHorizontal: Spacing.sm, 
                paddingVertical: 2, 
                borderRadius: 4, 
                backgroundColor: theme.primaryLight 
              }}>
                <ThemedText type="small" style={{ color: theme.primary, fontSize: 10, fontWeight: '600' }}>
                  {categoryLabel}
                </ThemedText>
              </View>
            </View>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <View style={{ flex: 1 }}>
                <ThemedTextInput
                  value={it.description}
                  onChangeText={(t) => updateLine(it.id, { description: t })}
                  placeholder="Description"
                  placeholderTextColor={theme.textSecondary}
                  style={{
                    borderWidth: 1,
                    borderColor: theme.border,
                    borderRadius: BorderRadius.md,
                    padding: Spacing.md,
                    color: theme.text,
                    backgroundColor: theme.backgroundDefault,
                  }}
                />
              </View>
              <Pressable
                onPress={() => removeLine(it.id)}
                style={{ paddingHorizontal: Spacing.md, paddingVertical: Spacing.md }}
              >
                <Feather name="trash-2" size={16} color={theme.danger} />
              </Pressable>
            </View>

            {/* Quantity, Unit Price, Discount - All inline with labels beside fields */}
            <View style={{ marginTop: Spacing.md }}>
              <View style={{ flexDirection: 'row', gap: Spacing.sm, alignItems: 'center' }}>
                <ThemedText type="small" style={{ color: theme.textSecondary, fontWeight: '600' }}>
                  Qty
                </ThemedText>
                <View style={{ width: 70 }}>
                  <ThemedTextInput
                    value={String(it.quantity)}
                    onChangeText={(t) => updateLine(it.id, { quantity: Number(t) || 0 })}
                    placeholder="1"
                    keyboardType="numeric"
                    placeholderTextColor={theme.textSecondary}
                    style={{
                      borderWidth: 1,
                      borderColor: theme.border,
                      borderRadius: BorderRadius.md,
                      padding: Spacing.md,
                      color: theme.text,
                      backgroundColor: theme.backgroundDefault,
                    }}
                  />
                </View>
                
                <ThemedText type="small" style={{ color: theme.textSecondary, fontWeight: '600', marginLeft: Spacing.sm }}>
                  Unit Price
                </ThemedText>
                <View style={{ flex: 1 }}>
                  <ThemedTextInput
                    value={draftMoney(`unit-${it.id}`, it.unitPrice)}
                    onChangeText={(t) => commitMoneyDraft(`unit-${it.id}`, t, (cents) => updateLine(it.id, { unitPrice: cents }))}
                    placeholder="0.00"
                    keyboardType="numeric"
                    placeholderTextColor={theme.textSecondary}
                    style={{
                      borderWidth: 1,
                      borderColor: theme.border,
                      borderRadius: BorderRadius.md,
                      padding: Spacing.md,
                      color: theme.text,
                      backgroundColor: theme.backgroundDefault,
                    }}
                  />
                </View>

                <ThemedText type="small" style={{ color: theme.textSecondary, fontWeight: '600', marginLeft: Spacing.sm }}>
                  Discount %
                </ThemedText>
                <View style={{ width: 90 }}>
                  <ThemedTextInput
                    value={draftPercent(`discpct-${it.id}`, it.discountPercent)}
                    onChangeText={(t) => commitPercentDraft(`discpct-${it.id}`, t, (hundredths) => updateLine(it.id, { discountPercent: hundredths }))}
                    placeholder="0"
                    keyboardType="numeric"
                    placeholderTextColor={theme.textSecondary}
                    style={{
                      borderWidth: 1,
                      borderColor: theme.border,
                      borderRadius: BorderRadius.md,
                      padding: Spacing.md,
                      color: theme.text,
                      backgroundColor: theme.backgroundDefault,
                    }}
                  />
                </View>
              </View>
            </View>

            <ThemedText type="small" style={{ marginTop: Spacing.md, fontWeight: '600' }}>
              Line total: £ {formatCents(Math.max(0, (it.quantity * it.unitPrice) - (it.discountAmount || 0)) || 0)}
            </ThemedText>
          </View>
          );
        })}

        {/* Inventory Search with Autocomplete */}
        <View style={{ marginTop: Spacing.lg }}>
          <ThemedText type="small" style={{ color: theme.textSecondary, marginBottom: Spacing.md }}>
            Search & Add Inventory Items
          </ThemedText>
          
          <View style={{ position: 'relative', zIndex: 2 }}>
            <ThemedTextInput
              value={searchQuery}
              onChangeText={(text) => {
                setSearchQuery(text);
                setShowInventoryDropdown(text.trim().length >= 2);
              }}
              placeholder="Type at least 2 letters to search inventory..."
              placeholderTextColor={theme.textSecondary}
              style={{
                borderWidth: 1,
                borderColor: theme.border,
                borderRadius: BorderRadius.md,
                padding: Spacing.md,
                color: theme.text,
                backgroundColor: theme.backgroundDefault,
              }}
            />
            
            {showInventoryDropdown && inventoryMatches.length > 0 && (
              <View
                style={{
                  position: 'absolute',
                  top: '100%',
                  left: 0,
                  right: 0,
                  marginTop: 4,
                  backgroundColor: theme.backgroundSecondary,
                  borderRadius: BorderRadius.md,
                  borderWidth: 1,
                  borderColor: theme.border,
                  maxHeight: 300,
                  overflow: 'hidden',
                  shadowColor: '#000',
                  shadowOffset: { width: 0, height: 2 },
                  shadowOpacity: 0.25,
                  shadowRadius: 3.84,
                  elevation: 5,
                }}
              >
                <ScrollView style={{ maxHeight: 300 }}>
                  {inventoryMatches.map((item: any, index: number) => {
                    const categoryLabel = getCategoryLabel(getCategoryFromType(item.type));
                    return (
                      <Pressable
                        key={item.id}
                        onPress={() => addCategoryItem(item)}
                        style={{
                          paddingHorizontal: Spacing.md,
                          paddingVertical: Spacing.sm,
                          borderBottomWidth: index < inventoryMatches.length - 1 ? 1 : 0,
                          borderBottomColor: theme.border,
                        }}
                      >
                        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                          <View style={{ flex: 1 }}>
                            <ThemedText type="small" style={{ fontWeight: '600' }}>
                              {item.name}
                            </ThemedText>
                            <ThemedText type="small" style={{ color: theme.textSecondary, marginTop: 2 }}>
                              £ {formatCents(item.price || 0)} • Stock: {item.stockQty || item.stock || 0}
                            </ThemedText>
                          </View>
                          <View
                            style={{
                              paddingHorizontal: Spacing.sm,
                              paddingVertical: 4,
                              borderRadius: 4,
                              backgroundColor: theme.primaryLight,
                            }}
                          >
                            <ThemedText type="small" style={{ color: theme.primary, fontSize: 10, fontWeight: '600' }}>
                              {categoryLabel}
                            </ThemedText>
                          </View>
                        </View>
                      </Pressable>
                    );
                  })}
                </ScrollView>
              </View>
            )}
            
            {showInventoryDropdown && inventoryMatches.length === 0 && searchQuery.trim().length >= 2 && (
              <View
                style={{
                  position: 'absolute',
                  top: '100%',
                  left: 0,
                  right: 0,
                  marginTop: 4,
                  backgroundColor: theme.backgroundSecondary,
                  borderRadius: BorderRadius.md,
                  borderWidth: 1,
                  borderColor: theme.border,
                  padding: Spacing.md,
                }}
              >
                <ThemedText type="small" style={{ color: theme.textSecondary, textAlign: 'center' }}>
                  No items found matching "{searchQuery}"
                </ThemedText>
              </View>
            )}
          </View>

          {/* Add Custom Item - No Autocomplete */}
          <View style={{ marginTop: Spacing.md }}>
            <ThemedText type="small" style={{ color: theme.textSecondary, marginBottom: Spacing.xs }}>
              Or add a custom item
            </ThemedText>
            <ThemedTextInput
              value={customItemQuery}
              onChangeText={setCustomItemQuery}
              placeholder="Type custom item name..."
              placeholderTextColor={theme.textSecondary}
              style={{
                borderWidth: 1,
                borderColor: theme.border,
                borderRadius: BorderRadius.md,
                padding: Spacing.md,
                color: theme.text,
                backgroundColor: theme.backgroundDefault,
                marginBottom: Spacing.xs,
              }}
            />
            
            <Button 
              onPress={() => {
                const customName = customItemQuery.trim();
                if (customName.length > 0) {
                  // Add as custom item with the typed name
                  const newItem: BillLineItem = {
                    id: `custom-${Date.now()}`,
                    description: customName,
                    category: 'other',
                    quantity: 1,
                    unitPrice: 0,
                    discountPercent: 0,
                    discountAmount: 0,
                  };
                  setItems((p) => [...p, newItem]);
                  setCustomItemQuery('');
                } else {
                  Alert.alert('Enter a name', 'Please enter an item name');
                }
              }} 
              style={{ marginTop: Spacing.xs }}
            >
              + Add Custom Item
            </Button>
          </View>
        </View>

        {/* Discount & Tax */}
        <View style={{ marginTop: Spacing.lg }}>
          <View style={{ flexDirection: 'row', gap: Spacing.md }}>
            <View style={{ flex: 1 }}>
              <ThemedText type="small" style={{ color: theme.textSecondary, marginBottom: Spacing.xs }}>
                Discount %
              </ThemedText>
              <ThemedTextInput
                value={draftPercent('bill-discount-percent', discountPercent)}
                onChangeText={(t) => commitPercentDraft('bill-discount-percent', t, setDiscountPercent)}
                keyboardType="numeric"
                placeholderTextColor={theme.textSecondary}
                style={{
                  borderWidth: 1,
                  borderColor: theme.border,
                  borderRadius: BorderRadius.md,
                  padding: Spacing.md,
                  color: theme.text,
                  backgroundColor: theme.backgroundDefault,
                }}
              />
            </View>

            <View style={{ flex: 1 }}>
              <ThemedText type="small" style={{ color: theme.textSecondary, marginBottom: Spacing.xs }}>
                Tax %
              </ThemedText>
              <ThemedTextInput
                value={draftPercent('bill-tax-percent', taxPercent)}
                onChangeText={(t) => commitPercentDraft('bill-tax-percent', t, setTaxPercent)}
                keyboardType="numeric"
                placeholderTextColor={theme.textSecondary}
                style={{
                  borderWidth: 1,
                  borderColor: theme.border,
                  borderRadius: BorderRadius.md,
                  padding: Spacing.md,
                  color: theme.text,
                  backgroundColor: theme.backgroundDefault,
                }}
              />
            </View>
          </View>
        </View>

        {/* Notes */}
        {!hideNotes && (
          <View style={{ marginTop: Spacing.lg }}>
            <ThemedText type="h4" style={{ marginBottom: Spacing.md }}>
              Notes
            </ThemedText>
            <ThemedTextInput
              value={notes}
              onChangeText={setNotes}
              placeholder="Add any additional notes"
              placeholderTextColor={theme.textSecondary}
              multiline
              numberOfLines={4}
              style={{
                borderWidth: 1,
                borderColor: theme.border,
                borderRadius: BorderRadius.md,
                padding: Spacing.md,
                color: theme.text,
                backgroundColor: theme.backgroundDefault,
                textAlignVertical: 'top',
              }}
            />
          </View>
        )}

        {/* Summary with Payment Status for Invoices */}
        <View
          style={{
            marginTop: Spacing.lg,
            padding: Spacing.lg,
            borderRadius: BorderRadius.md,
            backgroundColor: theme.backgroundSecondary,
          }}
        >
          <ThemedText type="small">Subtotal: £ {formatCents(computeTotals.subtotal)}</ThemedText>

          {/* Payment Status - Invoices Only */}
          {!hidePaymentDetails && !isEstimateMode && (
            <View style={{ marginTop: Spacing.md }}>
              <ThemedText type="small" style={{ color: theme.textSecondary, marginBottom: Spacing.sm, fontWeight: '600' }}>
                Payment Status
              </ThemedText>
              <View style={{ flexDirection: 'row', gap: Spacing.sm }}>
                {(['issued', 'partially_paid', 'paid'] as const).map((stat) => (
                  <Pressable
                    key={stat}
                    onPress={() => {
                      console.log('💰 Payment status selected:', stat);
                      setStatus(stat);
                    }}
                    style={{
                      flex: 1,
                      paddingVertical: Spacing.sm,
                      borderRadius: BorderRadius.md,
                      backgroundColor: status === stat ? theme.primary : theme.backgroundDefault,
                      alignItems: 'center',
                    }}
                  >
                    <ThemedText
                      type="small"
                      style={{ 
                        color: status === stat ? theme.buttonText : theme.text,
                        fontWeight: '600',
                        fontSize: 12,
                      }}
                    >
                      {stat === 'partially_paid' ? 'Partially Paid' : stat.charAt(0).toUpperCase() + stat.slice(1)}
                    </ThemedText>
                  </Pressable>
                ))}
              </View>
            </View>
          )}

          {!hidePaymentDetails && !isEstimateMode && (
            <View style={{ marginTop: Spacing.md }}>
              <Pressable
                onPress={() => setIsInsuranceClaim((prev) => !prev)}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: Spacing.sm,
                  marginBottom: Spacing.sm,
                }}
              >
                <Feather
                  name={isInsuranceClaim ? 'check-square' : 'square'}
                  size={18}
                  color={isInsuranceClaim ? theme.primary : theme.textSecondary}
                />
                <ThemedText type="small" style={{ color: theme.textSecondary, fontWeight: '600' }}>
                  Insurance Billing
                </ThemedText>
              </Pressable>
              <ThemedText type="small" style={{ color: theme.textSecondary, marginBottom: Spacing.sm, fontWeight: '600' }}>
                Mode of Payment
              </ThemedText>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm }}>
                {(['Cash', 'PayPal', 'Bank Transfer', 'Card', 'Other'] as const).map((mode) => (
                  <Pressable
                    key={mode}
                    onPress={() => {
                      console.log('💳 Payment mode selected:', mode);
                      setPaymentMode(mode);
                    }}
                    style={{
                      paddingVertical: Spacing.sm,
                      paddingHorizontal: Spacing.md,
                      borderRadius: BorderRadius.md,
                      backgroundColor: paymentMode === mode ? theme.primary : theme.backgroundDefault,
                    }}
                  >
                    <ThemedText
                      type="small"
                      style={{
                        color: paymentMode === mode ? theme.buttonText : theme.text,
                        fontWeight: '600',
                        fontSize: 12,
                      }}
                    >
                      {mode}
                    </ThemedText>
                  </Pressable>
                ))}
              </View>
            </View>
          )}

          {/* Paid Amount - Only for Invoices when Partially Paid */}
          {!hidePaymentDetails && !isEstimateMode && status === 'partially_paid' && (
            <View style={{ marginTop: Spacing.md }}>
              <ThemedText type="small" style={{ color: theme.textSecondary, marginBottom: Spacing.xs }}>
                Paid Amount (£)
              </ThemedText>
              <ThemedTextInput
                value={draftMoney('paid-amount', paidAmount)}
                onChangeText={(t) => commitMoneyDraft('paid-amount', t, setPaidAmount)}
                placeholder="0.00"
                keyboardType="numeric"
                placeholderTextColor={theme.textSecondary}
                style={{
                  borderWidth: 1,
                  borderColor: theme.border,
                  borderRadius: BorderRadius.md,
                  padding: Spacing.md,
                  color: theme.text,
                  backgroundColor: theme.backgroundDefault,
                }}
              />
            </View>
          )}

          {/* Balance Section */}
          <ThemedText type="h3" style={{ marginTop: Spacing.md, fontWeight: '700' }}>
            Balance: £ {formatCents(computeTotals.balance)}
          </ThemedText>
        </View>

        {/* Action Buttons */}

        <View style={{ flexDirection: 'row', marginTop: Spacing.lg, gap: Spacing.md }}>
          <Button onPress={handleSave} style={{ flex: 1 }} variant="primary">
            {saveLabelOverride ?? `Save ${isEstimateMode ? 'Estimate' : 'Invoice'}`}
          </Button>
          <Button onPress={async () => {
            await handleSave();
            const fallbackPatient = initialData?.patientName
              ? { petName: initialData.patientName, name: initialData.patientName, ownerName: initialData.ownerName || 'Walk-in' }
              : {};
            const pet = patientOverride || (petId ? await storage.getPet(petId) : null) || fallbackPatient;
            const clinic = await storage.getDoctor();
            const totals = computeTotals;
            const billData = {
              id: initialData?.id || Date.now().toString(),
              petId: petId || 'unknown',
              ref,
              date,
              status,
                staffId: selectedStaff?.id || 'unknown',
                responsible: selectedStaff?.name || '',
              items,
              subtotal: totals.subtotal,
              discountAmount: totals.discount,
              discountPercent,
              taxPercent,
              total: totals.total,
              notes,
              type: isEstimateMode ? 'estimate' : 'invoice',
              paymentStatus: !isEstimateMode ? (status as 'paid' | 'partially_paid' | 'issued') : undefined,
              paidAmount: !isEstimateMode && status === 'partially_paid' ? paidAmount : 0,
              balanceAmount: !isEstimateMode ? totals.balance : undefined,
              paymentMode: !isEstimateMode ? paymentMode : undefined,
            } as any;
            console.log('💾 Save & Print - billData for HTML:', {
              paymentStatus: billData.paymentStatus,
              paidAmount: billData.paidAmount,
              balanceAmount: billData.balanceAmount,
              total: billData.total,
            });
            const html = buildBillReportHtml({ patient: pet || {}, clinic, bill: billData }, isEstimateMode ? 'estimate' : 'invoice');
            try {
              const blob = new Blob([html], { type: 'text/html' });
              const url = URL.createObjectURL(blob);
              window.open(url, '_blank');
            } catch (e) {
              alert('Unable to open print preview.');
            }
          }} style={{ flex: 1 }} variant="secondary">
            Save & Print
          </Button>
          <Button onPress={onCancel} style={{ flex: 1 }} variant="secondary">
            Cancel
          </Button>
        </View>

        {/* Add Today's Billables Button */}
        {showAddTodaysBillables && (
          <Button onPress={addTodaysBillables} style={{ marginTop: Spacing.md }}>
            Add Today's Billables
          </Button>
        )}
      </ScrollView>

    </View>
  );
}
