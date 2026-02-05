import React, { useState, useMemo, useEffect } from 'react';
import { View, ScrollView, Pressable, Alert, Modal, FlatList } from 'react-native';
import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';

import { ThemedText } from '@/components/ThemedText';
import { Button } from '@/components/Button';
import { ThemedTextInput } from '@/components/ThemedTextInput';
import { useTheme } from '@/hooks/useTheme';
import { Spacing, BorderRadius } from '@/constants/theme';
import { storage } from '@/lib/storage';
import buildBillReportHtml from '@/lib/reportBuilderBilling';
import type { Bill, BillLineItem, PaymentEntry } from '@/types';

interface EstimateFormProps {
  isEstimateMode?: boolean;
  initialData?: Bill | null;
  petId?: string;
  staff?: string[];
  onSave?: (bill: Bill) => void | Promise<void>;
  onCancel?: () => void;
  showAddTodaysBillables?: boolean;
  autoGenerateRef?: boolean;
  generatedRef?: string;
}

export function EstimateForm({
  isEstimateMode = true,
  initialData = null,
  petId = '',
  staff = [],
  onSave,
  onCancel,
  showAddTodaysBillables = true,
  autoGenerateRef = false,
  generatedRef = '',
}: EstimateFormProps) {
  const { theme } = useTheme();

  // Form state
  const [ref, setRef] = useState(initialData?.ref || generatedRef || '');
  const [date, setDate] = useState(initialData?.date || new Date().toISOString().split('T')[0]);
  const [status, setStatus] = useState<Bill['status']>(
    initialData?.paymentStatus || 
    initialData?.status || 
    (isEstimateMode ? 'draft' : 'issued')
  );
  const [responsible, setResponsible] = useState(initialData?.responsible || staff[0] || '');
  const [items, setItems] = useState<BillLineItem[]>(initialData?.items || []);
  const [discountPercent, setDiscountPercent] = useState(initialData?.discountPercent || 0);
  const [taxPercent, setTaxPercent] = useState(initialData?.taxPercent || 0);
  const [notes, setNotes] = useState(initialData?.notes || '');
  const [payments, setPayments] = useState<PaymentEntry[]>(initialData?.payments || []);
  const [paidAmount, setPaidAmount] = useState(initialData?.paidAmount || 0);
  const [paymentMode, setPaymentMode] = useState<Bill['paymentMode']>(initialData?.paymentMode || 'Cash');

  // Category-based item selection
  const [showAddItemModal, setShowAddItemModal] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<'medicine' | 'procedure' | 'vaccination' | 'deworming' | null>(null);
  const [inventory, setInventory] = useState<any[]>([]);
  const [filteredInventory, setFilteredInventory] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState('');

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

  // Filter inventory based on selected category
  useEffect(() => {
    if (!selectedCategory || !inventory.length) {
      setFilteredInventory([]);
      return;
    }

    let filtered = [];
    if (selectedCategory === 'medicine') {
      filtered = inventory.filter((item: any) => item.type === 'medicine' || item.category === 'medicine' || item.category === 'Medicine');
    } else if (selectedCategory === 'procedure') {
      filtered = inventory.filter((item: any) => item.type === 'procedure' || item.category === 'procedure' || item.category === 'Procedure');
    } else if (selectedCategory === 'vaccination') {
      filtered = inventory.filter((item: any) => item.type === 'vaccine' || item.type === 'vaccination' || item.category === 'vaccination' || item.category === 'Vaccination');
    } else if (selectedCategory === 'deworming') {
      filtered = inventory.filter((item: any) => item.type === 'deworming' || item.category === 'deworming' || item.category === 'Deworming');
    }

    // Apply search query
    if (searchQuery.trim()) {
      filtered = filtered.filter((item: any) =>
        (item.name || '').toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    setFilteredInventory(filtered);
  }, [selectedCategory, inventory, searchQuery]);

  const computeTotals = useMemo(() => {
    // Calculate subtotal by subtracting per-item discounts from each line
    const subtotal = items.reduce((s, it) => {
      const lineSubtotal = (it.quantity || 1) * (it.unitPrice || 0);
      const itemDiscount = (it.discountAmount || 0);
      return s + Math.max(0, lineSubtotal - itemDiscount);
    }, 0);
    
    const discount = subtotal * (discountPercent / 100);
    const taxed = Math.max(0, subtotal - discount);
    const tax = taxed * (taxPercent / 100);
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
    const newItem: BillLineItem = {
      id: `${selectedCategory}-${Date.now()}`,
      description: inventoryItem.name || 'Item',
      category: selectedCategory === 'medicine' ? 'medication' : selectedCategory === 'procedure' ? 'procedure' : selectedCategory === 'vaccination' ? 'vaccination' : selectedCategory === 'deworming' ? 'deworming' : 'medication',
      quantity: 1,
      unitPrice: inventoryItem.price || 0,
      discountPercent: 0,
      discountAmount: 0,
    };
    setItems((p) => [...p, newItem]);
    setShowAddItemModal(false);
    setSelectedCategory(null);
    setSearchQuery('');
  };

  const updateLine = (id: string, updates: Partial<BillLineItem>) => {
    setItems((p) => p.map((it) => {
      if (it.id === id) {
        const updated = { ...it, ...updates };
        
        // Auto-calculate discount amount from percentage
        if (updates.discountPercent !== undefined && updates.discountAmount === undefined) {
          const subtotalBeforeDiscount = (it.quantity || 1) * (it.unitPrice || 0);
          const calculatedAmount = (subtotalBeforeDiscount * (updates.discountPercent || 0)) / 100;
          updated.discountAmount = Math.round(calculatedAmount * 100) / 100; // Round to 2 decimals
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
    const [prescriptions, vaccinations, procedures, diagnoses, inventory] = await Promise.all([
      storage.getPrescriptions(petId),
      storage.getVaccinations(petId),
      storage.getProcedures(petId),
      storage.getDiagnoses(petId),
      storage.getInventory(),
    ]);
    const byDate = (rec: any, field = 'date') =>
      (rec || []).filter((r: any) => (r[field] || '').split('T')[0] === today);
    const rx = byDate(prescriptions, 'date').map((p: any) => ({
      id: `rx-${p.id}`,
      description: p.medicine || 'Medicine',
      category: 'medication',
      quantity: 1,
      unitPrice: inventory.find((i: any) =>
        String(i.name || '').toLowerCase().includes(String(p.medicine || '').toLowerCase())
      )?.price || 0,
    }));
    const vac = byDate(vaccinations, 'administeredDate').map((v: any) => ({
      id: `vac-${v.id}`,
      description: v.vaccineName || 'Vaccine',
      category: 'medication',
      quantity: 1,
      unitPrice: v.total || v.cost || 0,
    }));
    const proc = byDate(procedures, 'date').map((pr: any) => ({
      id: `proc-${pr.id}`,
      description: pr.name || 'Procedure',
      category: 'procedure',
      quantity: 1,
      unitPrice: pr.price || 0,
    }));
    const dx = byDate(diagnoses, 'date').map((d: any) => ({
      id: `dx-${d.id}`,
      description: d.diagnosis || 'Consult',
      category: 'service',
      quantity: 1,
      unitPrice: 0,
    }));
    const combined = [...rx, ...vac, ...proc, ...dx];
    if (!combined.length) return Alert.alert('No billables', 'No billable items found for today');
    setItems((p) => [...p, ...combined]);
    Alert.alert('Added', `Added ${combined.length} items to ${isEstimateMode ? 'estimate' : 'invoice'}`);
  };



  const handleSave = async () => {
    if (!date) return Alert.alert('Validation', 'Please provide a date');
    if (autoGenerateRef && !ref) return Alert.alert('Validation', 'Reference number not generated');

    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

    const payload: Bill = {
      id: initialData?.id || `${isEstimateMode ? 'est' : 'inv'}-${Date.now().toString()}`,
      petId: petId || 'unknown',
      ref: ref || `${isEstimateMode ? 'EST' : 'INV'}-${Date.now()}`,
      date,
      status: isEstimateMode ? 'draft' : (status as any),
      type: isEstimateMode ? 'estimate' : 'invoice',
      responsible,
      items,
      discountPercent,
      taxPercent,
      total: computeTotals.total,
      payments,
      notes,
      subtotal: computeTotals.subtotal,
      discountAmount: computeTotals.discount,
    };

    // Add payment fields for invoices only
    if (!isEstimateMode) {
      payload.paymentStatus = status as 'paid' | 'partially_paid' | 'due';
      payload.paidAmount = status === 'partially_paid' ? paidAmount : 0;
      payload.balanceAmount = computeTotals.balance;
      payload.paymentMode = paymentMode || 'Cash';
      console.log('💾 Saving invoice with payment data:', {
        paymentStatus: payload.paymentStatus,
        paidAmount: payload.paidAmount,
        balanceAmount: payload.balanceAmount,
        total: payload.total,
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
      await onSave(payload);
    }
  };

  return (
    <View style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={{ padding: Spacing.lg }}>
        <ThemedText type="h3">
          {initialData
            ? `Edit ${isEstimateMode ? 'Estimate' : 'Invoice'}`
            : `New ${isEstimateMode ? 'Estimate' : 'Invoice'}`}
        </ThemedText>

        {/* Reference and Date */}
        <View style={{ flexDirection: 'row', marginTop: Spacing.lg, gap: Spacing.md }}>
          <View style={{ flex: 1 }}>
            <ThemedText type="small" style={{ color: theme.textSecondary, marginBottom: Spacing.xs }}>
              {autoGenerateRef ? 'Reference (Auto-generated)' : 'Reference'}
            </ThemedText>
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

          <View style={{ width: 120 }}>
            <ThemedText type="small" style={{ color: theme.textSecondary, marginBottom: Spacing.xs }}>
              Date
            </ThemedText>
            <ThemedTextInput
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
        </View>

        {/* Responsible Staff */}
        <View style={{ marginTop: Spacing.lg }}>
          <ThemedText type="small" style={{ color: theme.textSecondary, marginBottom: Spacing.xs }}>
            Responsible Staff
          </ThemedText>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: Spacing.sm }}>
            {staff.map((s) => (
              <Pressable
                key={s}
                onPress={() => setResponsible(s)}
                style={{
                  paddingHorizontal: Spacing.md,
                  paddingVertical: Spacing.sm,
                  borderRadius: BorderRadius.md,
                  marginRight: Spacing.sm,
                  backgroundColor: responsible === s ? theme.primary : theme.backgroundSecondary,
                }}
              >
                <ThemedText
                  type="small"
                  style={{ color: responsible === s ? theme.buttonText : theme.text }}
                >
                  {s}
                </ThemedText>
              </Pressable>
            ))}
          </ScrollView>
          {responsible ? (
            <ThemedText type="small" style={{ color: theme.textSecondary, marginTop: 4 }}>
              Selected: {responsible}
            </ThemedText>
          ) : null}
        </View>



        {/* Line Items */}
        <ThemedText type="h4" style={{ marginTop: Spacing.lg }}>
          Line Items
        </ThemedText>
        {items.map((it) => (
          <View
            key={it.id}
            style={{
              marginTop: Spacing.md,
              padding: Spacing.md,
              borderRadius: BorderRadius.md,
              backgroundColor: theme.backgroundSecondary,
            }}
          >
            <ThemedText type="small" style={{ color: theme.textSecondary, marginBottom: Spacing.xs, fontWeight: '600' }}>
              Name of Item
            </ThemedText>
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

            {/* Quantity and Unit Price */}
            <View style={{ flexDirection: 'row', marginTop: Spacing.md, gap: Spacing.md, alignItems: 'flex-start' }}>
              <View style={{ width: 80 }}>
                <ThemedText type="small" style={{ color: theme.textSecondary, marginBottom: Spacing.xs, fontWeight: '600' }}>
                  Qty
                </ThemedText>
                <ThemedTextInput
                  value={String(it.quantity)}
                  onChangeText={(t) => updateLine(it.id, { quantity: Number(t) || 0 })}
                  placeholder="Qty"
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
                <ThemedText type="small" style={{ color: theme.textSecondary, marginBottom: Spacing.xs, fontWeight: '600' }}>
                  Unit Price
                </ThemedText>
                <ThemedTextInput
                  value={String(it.unitPrice)}
                  onChangeText={(t) => updateLine(it.id, { unitPrice: Number(t) || 0 })}
                  placeholder="Unit price"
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

            {/* Item Discount Section */}
            <View style={{ marginTop: Spacing.md, padding: Spacing.md, backgroundColor: theme.backgroundDefault, borderRadius: BorderRadius.md }}>
              <ThemedText type="small" style={{ color: theme.textSecondary, marginBottom: Spacing.sm, fontWeight: '600' }}>
                Item Discount
              </ThemedText>

              {/* Discount Percentage */}
              <View style={{ marginBottom: Spacing.sm }}>
                <ThemedText type="small" style={{ color: theme.textSecondary, marginBottom: Spacing.xs }}>
                  Discount %
                </ThemedText>
                <ThemedTextInput
                  value={String(it.discountPercent || 0)}
                  onChangeText={(t) => updateLine(it.id, { discountPercent: Number(t) || 0 })}
                  placeholder="0"
                  keyboardType="numeric"
                  placeholderTextColor={theme.textSecondary}
                  style={{
                    borderWidth: 1,
                    borderColor: theme.border,
                    borderRadius: BorderRadius.md,
                    padding: Spacing.md,
                    color: theme.text,
                    backgroundColor: theme.backgroundSecondary,
                  }}
                />
              </View>

              {/* Discount Amount */}
              <View>
                <ThemedText type="small" style={{ color: theme.textSecondary, marginBottom: Spacing.xs }}>
                  Discount Amount (Rs)
                </ThemedText>
                <ThemedTextInput
                  value={String(it.discountAmount || 0)}
                  onChangeText={(t) => updateLine(it.id, { discountAmount: Number(t) || 0 })}
                  placeholder="0"
                  keyboardType="numeric"
                  placeholderTextColor={theme.textSecondary}
                  style={{
                    borderWidth: 1,
                    borderColor: theme.border,
                    borderRadius: BorderRadius.md,
                    padding: Spacing.md,
                    color: theme.text,
                    backgroundColor: theme.backgroundSecondary,
                  }}
                />
              </View>
            </View>

            <ThemedText type="small" style={{ marginTop: Spacing.md, fontWeight: '600' }}>
              Line total: Rs {(Math.max(0, (it.quantity * it.unitPrice) - (it.discountAmount || 0)) || 0).toFixed(2)}
            </ThemedText>
          </View>
        ))}

        {/* Category-based Item Selection Buttons */}
        <View style={{ marginTop: Spacing.lg }}>
          <ThemedText type="small" style={{ color: theme.textSecondary, marginBottom: Spacing.md }}>
            Add Items by Category
          </ThemedText>
          <View style={{ flexDirection: 'row', gap: Spacing.md }}>
            <Pressable
              onPress={() => {
                setSelectedCategory('medicine');
                setShowAddItemModal(true);
              }}
              style={{
                flex: 1,
                paddingVertical: Spacing.md,
                paddingHorizontal: Spacing.sm,
                backgroundColor: theme.primary,
                borderRadius: BorderRadius.md,
                alignItems: 'center',
              }}
            >
              <Feather name="package" size={18} color="#fff" style={{ marginBottom: Spacing.xs }} />
              <ThemedText style={{ color: '#fff', fontSize: 12, fontWeight: '600' }}>Medicine</ThemedText>
            </Pressable>

            <Pressable
              onPress={() => {
                setSelectedCategory('procedure');
                setShowAddItemModal(true);
              }}
              style={{
                flex: 1,
                paddingVertical: Spacing.md,
                paddingHorizontal: Spacing.sm,
                backgroundColor: theme.primary,
                borderRadius: BorderRadius.md,
                alignItems: 'center',
              }}
            >
              <Feather name="activity" size={18} color="#fff" style={{ marginBottom: Spacing.xs }} />
              <ThemedText style={{ color: '#fff', fontSize: 12, fontWeight: '600' }}>Procedure</ThemedText>
            </Pressable>

            <Pressable
              onPress={() => {
                setSelectedCategory('vaccination');
                setShowAddItemModal(true);
              }}
              style={{
                flex: 1,
                paddingVertical: Spacing.md,
                paddingHorizontal: Spacing.sm,
                backgroundColor: theme.primary,
                borderRadius: BorderRadius.md,
                alignItems: 'center',
              }}
            >
              <Feather name="shield" size={18} color="#fff" style={{ marginBottom: Spacing.xs }} />
              <ThemedText style={{ color: '#fff', fontSize: 12, fontWeight: '600' }}>Vaccination</ThemedText>
            </Pressable>

            <Pressable
              onPress={() => {
                setSelectedCategory('deworming');
                setShowAddItemModal(true);
              }}
              style={{
                flex: 1,
                paddingVertical: Spacing.md,
                paddingHorizontal: Spacing.sm,
                backgroundColor: theme.primary,
                borderRadius: BorderRadius.md,
                alignItems: 'center',
              }}
            >
              <Feather name="droplet" size={18} color="#fff" style={{ marginBottom: Spacing.xs }} />
              <ThemedText style={{ color: '#fff', fontSize: 12, fontWeight: '600' }}>Deworming</ThemedText>
            </Pressable>
          </View>

          {/* Generic Add Line Item Button (fallback) */}
          <Button onPress={addLine} style={{ marginTop: Spacing.md }}>
            + Add Custom Item
          </Button>
        </View>

        {/* Discount & Tax */}
        <View style={{ marginTop: Spacing.lg }}>
          <ThemedText type="small" style={{ color: theme.textSecondary, marginBottom: Spacing.xs }}>
            Discount %
          </ThemedText>
          <ThemedTextInput
            value={String(discountPercent)}
            onChangeText={(t) => setDiscountPercent(Number(t) || 0)}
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

          <ThemedText type="small" style={{ color: theme.textSecondary, marginBottom: Spacing.xs, marginTop: Spacing.lg }}>
            Tax %
          </ThemedText>
          <ThemedTextInput
            value={String(taxPercent)}
            onChangeText={(t) => setTaxPercent(Number(t) || 0)}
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

        {/* Notes */}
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

        {/* Summary with Payment Status for Invoices */}
        <View
          style={{
            marginTop: Spacing.lg,
            padding: Spacing.lg,
            borderRadius: BorderRadius.md,
            backgroundColor: theme.backgroundSecondary,
          }}
        >
          <ThemedText type="small">Subtotal: Rs {computeTotals.subtotal.toFixed(2)}</ThemedText>

          {/* Payment Status - Invoices Only */}
          {!isEstimateMode && (
            <View style={{ marginTop: Spacing.md }}>
              <ThemedText type="small" style={{ color: theme.textSecondary, marginBottom: Spacing.sm, fontWeight: '600' }}>
                Payment Status
              </ThemedText>
              <View style={{ flexDirection: 'row', gap: Spacing.sm }}>
                {(['issued', 'partially_paid', 'paid'] as const).map((stat) => (
                  <Pressable
                    key={stat}
                    onPress={() => setStatus(stat)}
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

          {!isEstimateMode && (
            <View style={{ marginTop: Spacing.md }}>
              <ThemedText type="small" style={{ color: theme.textSecondary, marginBottom: Spacing.sm, fontWeight: '600' }}>
                Mode of Payment
              </ThemedText>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm }}>
                {(['Cash', 'Easypaisa', 'JazzCash', 'Bank Transfer', 'Card', 'Other'] as const).map((mode) => (
                  <Pressable
                    key={mode}
                    onPress={() => setPaymentMode(mode)}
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
          {!isEstimateMode && status === 'partially_paid' && (
            <View style={{ marginTop: Spacing.md }}>
              <ThemedText type="small" style={{ color: theme.textSecondary, marginBottom: Spacing.xs }}>
                Paid Amount (Rs)
              </ThemedText>
              <ThemedTextInput
                value={String(paidAmount)}
                onChangeText={(t) => setPaidAmount(Number(t) || 0)}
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
          )}

          {/* Balance Section */}
          <ThemedText type="h3" style={{ marginTop: Spacing.md, fontWeight: '700' }}>
            Balance: Rs {computeTotals.balance.toFixed(2)}
          </ThemedText>
        </View>

        {/* Action Buttons */}

        <View style={{ flexDirection: 'row', marginTop: Spacing.lg, gap: Spacing.md }}>
          <Button onPress={handleSave} style={{ flex: 1 }} variant="primary">
            Save {isEstimateMode ? 'Estimate' : 'Invoice'}
          </Button>
          <Button onPress={async () => {
            await handleSave();
            const pet = petId ? await storage.getPet(petId) : null;
            const clinic = await storage.getDoctor();
            const totals = computeTotals;
            const billData = {
              id: initialData?.id || Date.now().toString(),
              petId: petId || 'unknown',
              ref,
              date,
              status,
              responsible,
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

      {/* Modal for selecting items by category */}
      <Modal
        visible={showAddItemModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => {
          setShowAddItemModal(false);
          setSelectedCategory(null);
          setSearchQuery('');
        }}
      >
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' }}>
          <Pressable
            style={{ flex: 1 }}
            onPress={() => {
              setShowAddItemModal(false);
              setSelectedCategory(null);
              setSearchQuery('');
            }}
          />
          <View
            style={{
              backgroundColor: theme.backgroundRoot,
              borderTopLeftRadius: BorderRadius.lg,
              borderTopRightRadius: BorderRadius.lg,
              maxHeight: '80%',
              paddingTop: Spacing.lg,
            }}
          >
            {/* Search Header */}
            <View style={{ paddingHorizontal: Spacing.lg, marginBottom: Spacing.md }}>
              <ThemedText type="h4" style={{ marginBottom: Spacing.md }}>
                Select {selectedCategory?.charAt(0).toUpperCase()}{selectedCategory?.slice(1)}
              </ThemedText>
              <ThemedTextInput
                value={searchQuery}
                onChangeText={setSearchQuery}
                placeholder={`Search ${selectedCategory}...`}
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

            {/* Items List */}
            <FlatList
              data={filteredInventory}
              keyExtractor={(item, idx) => `${item.id || idx}`}
              contentContainerStyle={{ paddingHorizontal: Spacing.lg, paddingBottom: Spacing.lg }}
              ListEmptyComponent={
                <View style={{ paddingVertical: Spacing.lg, alignItems: 'center' }}>
                  <ThemedText type="small" style={{ color: theme.textSecondary }}>
                    No {selectedCategory} items found
                  </ThemedText>
                </View>
              }
              renderItem={({ item }) => (
                <Pressable
                  onPress={() => addCategoryItem(item)}
                  style={{
                    padding: Spacing.md,
                    marginBottom: Spacing.md,
                    borderRadius: BorderRadius.md,
                    backgroundColor: theme.backgroundSecondary,
                    borderWidth: 1,
                    borderColor: theme.border,
                  }}
                >
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                    <View style={{ flex: 1 }}>
                      <ThemedText type="small" style={{ fontWeight: '600', marginBottom: Spacing.xs }}>
                        {item.name || 'Item'}
                      </ThemedText>
                      {item.description && (
                        <ThemedText type="small" style={{ color: theme.textSecondary, fontSize: 11 }}>
                          {item.description}
                        </ThemedText>
                      )}
                    </View>
                    <View style={{ alignItems: 'flex-end', marginLeft: Spacing.md }}>
                      <ThemedText type="small" style={{ fontWeight: '600', color: theme.primary }}>
                        Rs {item.price || 0}
                      </ThemedText>
                      {item.quantity && (
                        <ThemedText type="small" style={{ color: theme.textSecondary, fontSize: 11 }}>
                          Stock: {item.quantity}
                        </ThemedText>
                      )}
                    </View>
                  </View>
                </Pressable>
              )}
            />
          </View>
        </View>
      </Modal>
    </View>
  );
}
