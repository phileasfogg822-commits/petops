import React, { useEffect, useState, useMemo, useCallback } from 'react';
import { View, Pressable, ScrollView, Alert, Platform, useWindowDimensions } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { ThemedText } from '@/components/ThemedText';
import { ThemedTextInput } from '@/components/ThemedTextInput';
import { useToast } from '@/components/Toast';
import { useTheme } from '@/hooks/useTheme';
import { Spacing, BorderRadius } from '@/constants/theme';
import { Feather } from '@expo/vector-icons';
import buildBillReportHtml, { generateBillHtml } from '@/lib/reportBuilderBilling';
import { generateProfessionalPrint } from '@/lib/printUtils';
import { Button } from '@/components/Button';
import { EstimateForm } from '@/components/EstimateForm';
import { storage } from '@/lib/storage';
import sync from '@/lib/sync';
import { searchBillByReference } from '@/lib/estimateBillUtils';
import { formatCents, formatPercent, percentOf, toCentsInt } from '@/lib/money';
import { setBillingScanContext } from '@/lib/billingScanContext';
import { subscribeScanEvents } from '@/lib/scanEvents';
import type { Bill, BillLineItem, InventoryItem, InsurancePolicy } from '@/types';

type Props = { petId?: string };

// Money is INTEGER cents internally; coerce defensively (server returns
// cents, but a stray decimal must never poison a display).
const toNumber = (value: unknown) => toCentsInt(value);

export default function BillingTab({ petId }: Props) {
  const { theme } = useTheme();
  const { showToast } = useToast();
  const { width } = useWindowDimensions();
  const navigation = useNavigation<any>();
  const isWide = width >= 768;

  const [activeView, setActiveView] = useState<'invoices' | 'estimates'>('invoices');
  const [invoices, setInvoices] = useState<Bill[]>([]);
  const [estimates, setEstimates] = useState<Bill[]>([]);
  const [staff, setStaff] = useState<any[]>([]);
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [scanEvent, setScanEvent] = useState<{ key: string; item: BillLineItem } | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [editing, setEditing] = useState<Bill | null>(null);
  const [creating, setCreating] = useState(true);
  const [isEstimateMode, setIsEstimateMode] = useState(false);
  const [viewingBill, setViewingBill] = useState<Bill | null>(null);
  const [activeInsurance, setActiveInsurance] = useState<InsurancePolicy | null>(null);

  useEffect(() => { loadAll(); }, [petId]);
  useEffect(() => { loadInventory(); }, []);
  useEffect(() => {
    (async () => {
      if (!petId) {
        setActiveInsurance(null);
        return;
      }
      const policy = await storage.getActiveInsurancePolicy(petId);
      setActiveInsurance(policy);
    })();
  }, [petId]);
  useEffect(() => {
    setIsEstimateMode(activeView === 'estimates');
    setEditing(null);
    setViewingBill(null);
    setCreating(true);
  }, [activeView]);

  useFocusEffect(
    useCallback(() => {
      setBillingScanContext({
        active: true,
        mode: activeView === 'invoices' ? 'invoice' : 'estimate',
        petId,
      });
      return () => {
        setBillingScanContext({ active: false, mode: null, petId });
      };
    }, [activeView, petId])
  );

  const filteredBills = useMemo(() => {
    const bills = activeView === 'invoices' ? invoices : estimates;
    if (!searchQuery.trim()) {
      return bills;
    }
    const query = searchQuery.toUpperCase();
    return bills.filter((bill) =>
      bill.ref?.toUpperCase().startsWith(query) ||
      bill.ref?.toUpperCase().includes(query)
    );
  }, [searchQuery, activeView, invoices, estimates]);

  const loadAll = async () => {
    const [b, e, s] = await Promise.all([
      storage.getBills(petId),
      storage.getEstimates(petId),
      storage.getStaff(),
    ]);
    setInvoices((b as Bill[]).sort((a,b)=>new Date(b.date).getTime()-new Date(a.date).getTime()));
    setEstimates((e as Bill[]).sort((a,b)=>new Date(b.date).getTime()-new Date(a.date).getTime()));
    const staffList = Array.isArray(s) ? s : [];
    setStaff(staffList.length ? staffList : [{ id: 'default-1', name: 'Dr. Sarah Johnson' }, { id: 'default-2', name: 'Dr. Michael Chen' }]);
  };

  const loadInventory = async () => {
    const inv = await storage.getInventory();
    setInventory(Array.isArray(inv) ? (inv as InventoryItem[]) : []);
  };

  const findItemByBarcode = async (code: string) => {
    const normalized = code.trim();
    const list = inventory.length ? inventory : (await storage.getInventory()) as InventoryItem[];
    if (!inventory.length) setInventory(Array.isArray(list) ? list : []);
    return (list || []).find((item) => String(item.barcode || '').trim() === normalized);
  };

  const buildLineItemFromInventory = (item: InventoryItem): BillLineItem => ({
    id: `scan-${item.id}-${Date.now()}`,
    description: item.name || 'Item',
    category: item.type === 'procedure' ? 'procedure' : item.type === 'vaccine' ? 'vaccination' : item.type === 'deworming' ? 'deworming' : item.type === 'store' ? 'service' : 'medication',
    quantity: 1,
    unitPrice: toCentsInt(item.price || 0),
    discountPercent: 0,
    discountAmount: 0,
    inventoryItemId: item.id,
  });

  useEffect(() => {
    const unsubscribe = subscribeScanEvents(async (event) => {
      if (event.target === 'invoice' && activeView !== 'invoices') return;
      if (event.target === 'estimate' && activeView !== 'estimates') return;

      const match = await findItemByBarcode(event.code);
      if (!match) {
        Alert.alert(
          'Item not found',
          `No inventory item matches barcode ${event.code}. Would you like to add it to inventory?`,
          [
            {
              text: 'Cancel',
              onPress: () => {},
              style: 'cancel',
            },
            {
              text: 'Add to Inventory',
              onPress: () => {
                navigation.navigate('Inventory', { scannedBarcode: event.code });
              },
            },
          ]
        );
        return;
      }

      if (!editing) {
        setEditing(null);
        setIsEstimateMode(activeView === 'estimates');
      }

      setScanEvent({ key: `${event.code}-${Date.now()}`, item: buildLineItemFromInventory(match) });
    });

    return () => {
      unsubscribe();
    };
  }, [activeView, editing, inventory]);

  const openNew = (estimate = false) => { 
    console.log('openNew CLICKED for Billing! estimate=', estimate);
    setViewingBill(null);
    setEditing(null);
    setIsEstimateMode(estimate);
    setCreating(true);
  };

  const openEdit = (b: Bill, estimate=false) => {
    setEditing(b);
    setIsEstimateMode(estimate);
    setCreating(false);
    setViewingBill(null);
  };

  const handleSave = async (bill: Bill) => {
    if (isEstimateMode) {
      const savedEstimate = { ...bill, ref: bill.ref };
      if (editing) {
        await storage.updateEstimate(editing.id, savedEstimate);
        try { await sync.enqueueUpdate('estimates', editing.id, savedEstimate); } catch (e) { console.warn('enqueue estimate update failed', e); }
      } else {
        await storage.addEstimate(savedEstimate as any);
        try { await sync.enqueueCreate('estimates', savedEstimate); } catch (e) { console.warn('enqueue estimate failed', e); }
      }
      setEstimates(e => {
        if (editing) return [...e.filter(x => x.id !== editing.id), savedEstimate].sort((a,b)=>new Date(b.date).getTime()-new Date(a.date).getTime());
        return [savedEstimate, ...e].sort((a,b)=>new Date(b.date).getTime()-new Date(a.date).getTime());
      });
    } else {
      const savedBill = { ...bill } as any;
      let serverBill: any = null;
      const isWalkinEdit = Boolean(editing && (editing as any).type === 'walkin');
      if (editing) {
        if (isWalkinEdit) {
          const walkinPayload = {
            ...savedBill,
            staffId: savedBill.staffId || (editing as any).staffId || savedBill.responsible || (editing as any).responsible,
          };
          serverBill = await storage.updateWalkinInvoice(editing.id, walkinPayload);
          try { await sync.enqueueUpdate('walkinInvoices', editing.id, savedBill); } catch (e) { console.warn('enqueue walk-in invoice update failed', e); }
        } else {
          serverBill = await storage.updateBill(editing.id, savedBill);
          try { await sync.enqueueUpdate('bills', editing.id, savedBill); } catch (e) { console.warn('enqueue bill update failed', e); }
        }
      } else {
        serverBill = await storage.addBill(savedBill);
        try { await sync.enqueueCreate('bills', savedBill); } catch (e) { console.warn('enqueue bill failed', e); }
      }
      const normalizedBill = serverBill
        ? {
            ...savedBill,
            ...serverBill,
            items: Array.isArray(serverBill.items) ? serverBill.items : (savedBill.items || []),
            petId: serverBill.petId || savedBill.petId,
            patientId: serverBill.patientId || savedBill.patientId,
          }
        : savedBill;
      
      setInvoices(i => {
        if (editing) return [...i.filter(x => x.id !== editing.id), normalizedBill].sort((a,b)=>new Date(b.date).getTime()-new Date(a.date).getTime());
        return [normalizedBill, ...i].sort((a,b)=>new Date(b.date).getTime()-new Date(a.date).getTime());
      });
    }
    setEditing(null);
    setViewingBill(null);
    setCreating(false);
  };

  const handleDeleteBill = async (bill: Bill) => {
    const isInvoice = activeView === 'invoices';
    const title = isInvoice ? 'Delete Invoice' : 'Delete Estimate';
    const message = isInvoice
      ? 'This action cannot be undone. This invoice will be permanently removed.'
      : 'This action cannot be undone. This record will be permanently removed.';

    const performDelete = async () => {
      try {
        if (isInvoice) {
          const isWalkin = (bill as any).type === 'walkin';
          if (isWalkin) {
            await storage.deleteWalkinInvoice(bill.id);
            try { await sync.enqueueDelete('walkinInvoices', bill.id); } catch (e) { console.warn('enqueue walk-in invoice delete failed', e); }
          } else {
            await storage.deleteBill(bill.id);
            try { await sync.enqueueDelete('bills', bill.id); } catch (e) { console.warn('enqueue bill delete failed', e); }
          }
          setInvoices(prev => prev.filter(b => b.id !== bill.id));
        } else {
          await storage.deleteEstimate(bill.id);
          try { await sync.enqueueDelete('estimates', bill.id); } catch (e) { console.warn('enqueue estimate delete failed', e); }
          setEstimates(prev => prev.filter(e => e.id !== bill.id));
        }
        setViewingBill(null);
        showToast('Deleted successfully', 'success');
      } catch (error) {
        console.error('Error deleting bill:', error);
        showToast('Failed to delete bill', 'error');
      }
    };

    if (Platform.OS === 'web' && typeof window !== 'undefined') {
      if (window.confirm(`${title}\n\n${message}`)) {
        await performDelete();
      }
      return;
    }

    Alert.alert(title, message, [
      { text: 'Cancel', onPress: () => {} },
      { text: 'Delete', onPress: () => { void performDelete(); }, style: 'destructive' },
    ]);
  };

  const getStaffName = (bill: Bill): string => {
    if (!bill) return 'N/A';
    // Try to find by staffId first
    if (bill.staffId) {
      const staffMember = staff.find((s: any) => s.id === bill.staffId);
      if (staffMember) return staffMember.name;
    }
    // Fall back to responsible field (legacy)
    if (bill.responsible) return bill.responsible;
    return 'N/A';
  };

  const handlePrintViewingBill = async (bill: Bill) => {
    try {
      const clinic = await storage.getDoctor();
      const petIdToUse = bill.petId || petId;
      const pet = petIdToUse ? await storage.getPet(petIdToUse) : null;
      const patientOverride = !pet && bill.patientName
        ? { petName: bill.patientName, name: bill.patientName, ownerName: bill.ownerName || 'Walk-in' }
        : null;
      const reportBill = {
        ...bill,
        insuranceProviderName:
          bill.insuranceProviderName ||
          (bill.isInsuranceClaim ? activeInsurance?.providerName : undefined),
        insurancePolicyNumber:
          (bill as any).insurancePolicyNumber ||
          (bill.isInsuranceClaim ? activeInsurance?.policyNumber : undefined),
      };
      
      const html = generateBillHtml(
        { patient: patientOverride || pet || {}, clinic, bill: reportBill },
        activeView === 'estimates' ? 'estimate' : 'invoice',
      );
      const blob = new Blob([html], { type: 'text/html' });
      const url = URL.createObjectURL(blob);
      window.open(url, '_blank');
    } catch (err) {
      console.error('Generate HTML failed', err);
      showToast('Unable to generate billing report', 'error');
    }
  };

  const handleGenerateInsuranceClaim = async (bill: Bill) => {
    try {
      const currentPetId = bill.petId || petId;
      if (!currentPetId) {
        showToast('Missing pet ID for claim generation', 'warning');
        return;
      }
      if (!activeInsurance) {
        showToast('No active insurance policy for this pet', 'warning');
        return;
      }

      const response = await storage.generateInsuranceClaimFromBill(currentPetId, bill.id);
      const payload = response?.payload;
      if (!payload) {
        showToast('Unable to build insurance claim', 'error');
        return;
      }

      const treatmentList = Array.isArray(payload.visit?.treatments) ? payload.visit.treatments : [];
      const medicationList = Array.isArray(payload.visit?.medications) ? payload.visit.medications : [];

      await generateProfessionalPrint({
        title: 'Insurance Claim Form',
        petName: payload.pet?.name,
        petAge: payload.pet?.age,
        petType: payload.pet?.species,
        petOwner: payload.owner?.name,
        date: payload.visit?.date || new Date().toISOString().split('T')[0],
        sections: [
          {
            label: 'Clinic Information',
            items: [
              { key: 'Clinic Name', value: payload.clinic?.name },
              { key: 'Clinic Address', value: payload.clinic?.address },
              { key: 'Vet Name', value: payload.clinic?.vetName },
              { key: 'Clinic Contact', value: payload.clinic?.contact },
            ],
          },
          {
            label: 'Owner Information',
            items: [
              { key: 'Owner Name', value: payload.owner?.name },
              { key: 'Owner Phone', value: payload.owner?.phone },
              { key: 'Owner Email', value: payload.owner?.email },
            ],
          },
          {
            label: 'Pet Information',
            items: [
              { key: 'Pet Name', value: payload.pet?.name },
              { key: 'Species', value: payload.pet?.species },
              { key: 'Breed', value: payload.pet?.breed },
              { key: 'Age', value: payload.pet?.age },
              { key: 'Microchip', value: payload.pet?.microchip || 'N/A' },
            ],
          },
          {
            label: 'Insurance Information',
            items: [
              { key: 'Provider Name', value: payload.insurance?.providerName },
              { key: 'Policy Number', value: payload.insurance?.policyNumber },
              { key: 'Coverage Type', value: payload.insurance?.coverageType },
            ],
          },
          {
            label: 'Visit Information',
            items: [
              { key: 'Visit Date', value: payload.visit?.date },
              { key: 'Symptoms', value: payload.visit?.symptoms },
              { key: 'Diagnosis', value: payload.visit?.diagnosis },
              { key: 'Treatment Provided', value: treatmentList.length ? treatmentList.join(', ') : 'N/A' },
              { key: 'Medications Prescribed', value: medicationList.length ? medicationList.join(', ') : 'N/A' },
            ],
          },
          {
            label: 'Financial Information',
            items: [
              { key: 'Invoice Number', value: payload.invoice?.number },
              { key: 'Treatment Cost', value: `£ ${formatCents(payload.invoice?.treatmentCost || 0)}` },
              { key: 'Medication Cost', value: `£ ${formatCents(payload.invoice?.medicationCost || 0)}` },
              { key: 'Total Cost', value: `£ ${formatCents(payload.invoice?.totalCost || 0)}` },
            ],
          },
          {
            label: 'Veterinarian Declaration',
            items: [
              { key: 'Vet Name', value: payload.declaration?.vetName },
              { key: 'Vet Signature Area', value: '________________________' },
              { key: 'Clinic Stamp Area', value: '________________________' },
            ],
          },
        ],
        totalAmount: toCentsInt(payload.invoice?.totalCost || 0),
      });

      await loadAll();
      showToast('Insurance claim generated', 'success');
    } catch (error) {
      console.error('Failed to generate insurance claim:', error);
      showToast('Failed to generate insurance claim', 'error');
    }
  };

  return (
    <View style={{ marginTop: Spacing.lg, paddingHorizontal: Spacing.md }}>
      {/* Hidden barcode input - stays focused to capture scanner input */}
      {Platform.OS === 'web' && (
        <ThemedTextInput
          style={{ display: 'none' }}
          autoFocus
        />
      )}
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.md, flexWrap: 'wrap', gap: Spacing.sm }}>
        <View style={{ flexDirection: 'row', gap: Spacing.sm }}>
          <Pressable onPress={()=>{setActiveView('invoices'); setSearchQuery('');}} style={{ padding: Spacing.sm, borderRadius: BorderRadius.md, backgroundColor: activeView==='invoices' ? theme.primary : theme.backgroundSecondary }}>
            <ThemedText type="small" style={{ color: activeView==='invoices'? theme.buttonText : theme.text}}>Invoices</ThemedText>
          </Pressable>
          <Pressable onPress={()=>{setActiveView('estimates'); setSearchQuery('');}} style={{ padding: Spacing.sm, borderRadius: BorderRadius.md, backgroundColor: activeView==='estimates' ? theme.primary : theme.backgroundSecondary }}>
            <ThemedText type="small" style={{ color: activeView==='estimates'? theme.buttonText : theme.text}}>Estimates</ThemedText>
          </Pressable>
        </View>
      </View>

      <View style={{ flexDirection: isWide ? 'row' : 'column', gap: Spacing.lg, alignItems: 'flex-start' }}>
        {/* LEFT COLUMN - FORM (always visible) */}
        <View style={{ flex: 1, minWidth: isWide ? 280 : undefined, width: isWide ? undefined : '100%' }}>
          <ScrollView style={{ flex: 1 }}>
            <EstimateForm
              isEstimateMode={isEstimateMode}
              initialData={editing}
              petId={editing?.petId || petId}
              patientOverride={editing?.patientName
                ? { petName: editing.patientName, name: editing.patientName, ownerName: editing.ownerName || 'Walk-in' }
                : undefined}
              staff={staff}
              autoGenerateRef={false}
              onSave={handleSave}
              onCancel={() => { openNew(activeView === 'estimates'); }}
              scanEvent={scanEvent}
              showAddTodaysBillables={true}
            />
          </ScrollView>
        </View>

        {/* RIGHT COLUMN - HISTORY LIST */}
        <View style={{ flex: 1, minWidth: isWide ? 280 : undefined, width: isWide ? undefined : '100%' }}>
          <ThemedText type="h3" style={{ marginBottom: Spacing.md }}>
            {activeView === 'invoices' ? 'Invoices' : 'Estimates'}
          </ThemedText>

          <ThemedText type="small" style={{ color: theme.textSecondary, marginBottom: Spacing.xs }}>
            Search by Reference
          </ThemedText>
          <ThemedTextInput
            placeholder={`Search ${activeView}... (e.g., PETP-JAN or PETP-JAN-EST-001)`}
            placeholderTextColor={theme.textSecondary}
            value={searchQuery}
            onChangeText={setSearchQuery}
            style={{
              borderWidth: 1,
              borderColor: theme.border,
              borderRadius: BorderRadius.md,
              padding: Spacing.md,
              color: theme.text,
              backgroundColor: theme.backgroundDefault,
              marginBottom: Spacing.md,
            }}
          />
          {searchQuery && (
            <ThemedText type="small" style={{ color: theme.textSecondary, marginBottom: Spacing.md }}>
              Found {filteredBills.length} {filteredBills.length === 1 ? 'result' : 'results'}
            </ThemedText>
          )}

          {filteredBills.length === 0 ? (
            <View style={{ alignItems: 'center', padding: Spacing.lg }}>
              <Feather name="inbox" size={40} color={theme.textSecondary} style={{ marginBottom: Spacing.md }} />
              <ThemedText type="small" style={{ color: theme.textSecondary }}>
                {searchQuery ? 'No bills found matching your search' : `No ${activeView} yet`}
              </ThemedText>
            </View>
          ) : (
            <ScrollView>
              {filteredBills.map((b) => (
                <View key={`${activeView}-${b.id}`} style={{ borderRadius: BorderRadius.lg, padding: Spacing.lg, marginBottom: Spacing.lg, backgroundColor: theme.backgroundDefault }}>
                  <ThemedText type="body" style={{ fontWeight: '600', marginBottom: Spacing.xs }}>{b.ref || '—'}</ThemedText>
                  <ThemedText type="small" style={{ color: theme.textSecondary, marginBottom: Spacing.sm }}>
                    {`${b.date} - ${(b.items?.length || 0)} items - £ ${formatCents(b.total)}`}
                  </ThemedText>
                  {activeView === 'invoices' && (b.paymentStatus === 'partially_paid' || b.status === 'partially_paid') && (
                    <ThemedText type="small" style={{ color: theme.warning, marginBottom: Spacing.sm }}>
                      {`Paid: £ ${formatCents(b.paidAmount)} - Due: £ ${formatCents(b.balanceAmount ?? Math.max(0, toNumber(b.total) - toNumber(b.paidAmount)))}`}
                    </ThemedText>
                  )}
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm, marginTop: Spacing.md }}>
                    <Pressable onPress={() => setViewingBill(b)} style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: Spacing.sm, paddingVertical: Spacing.xs, backgroundColor: theme.primaryLight, borderRadius: BorderRadius.sm }}>
                      <Feather name="eye" size={12} color={theme.primary} style={{ marginRight: 4 }} />
                      <ThemedText type="small" style={{ color: theme.primary }}>View</ThemedText>
                    </Pressable>
                    <Pressable onPress={() => openEdit(b, activeView === 'estimates')} style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: Spacing.sm, paddingVertical: Spacing.xs, backgroundColor: theme.primaryLight, borderRadius: BorderRadius.sm }}>
                      <Feather name="edit-2" size={12} color={theme.primary} style={{ marginRight: 4 }} />
                      <ThemedText type="small" style={{ color: theme.primary }}>Edit</ThemedText>
                    </Pressable>
                    <Pressable onPress={() => handleDeleteBill(b)} style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: Spacing.sm, paddingVertical: Spacing.xs, backgroundColor: `${theme.danger}15`, borderRadius: BorderRadius.sm }}>
                      <Feather name="trash-2" size={12} color={theme.danger} style={{ marginRight: 4 }} />
                      <ThemedText type="small" style={{ color: theme.danger }}>Delete</ThemedText>
                    </Pressable>
                  </View>
                </View>
              ))}
            </ScrollView>
          )}

          {/* VIEWING BILL DETAILS */}
          {viewingBill && (
            <View style={{ marginTop: Spacing.lg, borderTopWidth: 1, borderTopColor: theme.border, paddingTop: Spacing.lg }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.md }}>
                <ThemedText type="h3">{viewingBill.ref || 'Bill'}</ThemedText>
                <Pressable onPress={() => setViewingBill(null)}>
                  <Feather name="x" size={20} color={theme.text} />
                </Pressable>
              </View>

              <View style={{ marginBottom: Spacing.md }}>
                <ThemedText type="small" style={{ color: theme.textSecondary }}>Date</ThemedText>
                <ThemedText type="body" style={{ marginTop: Spacing.xs }}>{viewingBill.date || 'N/A'}</ThemedText>
              </View>

              <View style={{ marginBottom: Spacing.md }}>
                <ThemedText type="small" style={{ color: theme.textSecondary }}>
                  {activeView === 'invoices' ? 'Payment Status' : 'Status'}
                </ThemedText>
                <ThemedText type="body" style={{ marginTop: Spacing.xs }}>
                  {activeView === 'invoices' 
                    ? (viewingBill.paymentStatus === 'paid' 
                        ? 'PAID' 
                        : viewingBill.paymentStatus === 'partially_paid' 
                        ? 'PARTIALLY PAID' 
                        : viewingBill.paymentStatus === 'issued'
                        ? 'ISSUED'
                        : viewingBill.paymentStatus?.toUpperCase() || viewingBill.status?.toUpperCase() || 'UNKNOWN')
                    : (viewingBill.status?.toUpperCase() || 'DRAFT')}
                </ThemedText>
              </View>

              {/* Payment Mode - Display for invoices (not estimates) */}
              {activeView === 'invoices' && (
                <View style={{ marginBottom: Spacing.md }}>
                  <ThemedText type="small" style={{ color: theme.textSecondary }}>Payment Mode</ThemedText>
                  <ThemedText type="body" style={{ marginTop: Spacing.xs }}>
                    {(() => {
                      const mode = viewingBill.paymentMode;
                      if (!mode) return 'Cash';
                      // Handle both database format (lowercase) and UI format (capitalized)
                      const normalized = mode.toLowerCase();
                      if (normalized === 'cash') return 'Cash';
                      if (normalized === 'paypal') return 'PayPal';
                      if (normalized === 'bank_transfer' || mode === 'Bank Transfer') return 'Bank Transfer';
                      if (normalized === 'card') return 'Card';
                      if (normalized === 'easypaisa' || normalized === 'jazzcash') return 'Other';
                      if (normalized === 'other') return 'Other';
                      return mode; // Fallback to original value
                    })()}
                  </ThemedText>
                </View>
              )}

              <View style={{ marginBottom: Spacing.md }}>
                <ThemedText type="small" style={{ color: theme.textSecondary }}>Responsible Staff</ThemedText>
                <ThemedText type="body" style={{ marginTop: Spacing.xs }}>{getStaffName(viewingBill)}</ThemedText>
              </View>

              {viewingBill.notes && (
                <View style={{ marginBottom: Spacing.md }}>
                  <ThemedText type="small" style={{ color: theme.textSecondary }}>Notes</ThemedText>
                  <ThemedText type="body" style={{ marginTop: Spacing.xs }}>{viewingBill.notes}</ThemedText>
                </View>
              )}

              {/* Line Items Summary */}
              <View style={{ marginBottom: Spacing.md, paddingVertical: Spacing.md, backgroundColor: theme.backgroundSecondary, borderRadius: BorderRadius.md, paddingHorizontal: Spacing.md }}>
                <ThemedText type="h4" style={{ marginBottom: Spacing.md }}>Items ({viewingBill.items?.length || 0})</ThemedText>
                {(viewingBill.items || []).slice(0, 3).map((item, idx) => (
                  <View key={idx} style={{ marginBottom: Spacing.sm }}>
                    <ThemedText type="small" style={{ fontWeight: '600' }}>{item.description || 'Item'}</ThemedText>
                    <ThemedText type="small" style={{ color: theme.textSecondary, marginTop: 2 }}>
                      {`Qty: ${item.quantity} - Price: £ ${formatCents(item.unitPrice)} - Total: £ ${formatCents(item.lineTotal)}`}
                    </ThemedText>
                  </View>
                ))}
                {(viewingBill.items?.length || 0) > 3 && (
                  <ThemedText type="small" style={{ color: theme.textSecondary, marginTop: Spacing.sm }}>
                    +{(viewingBill.items?.length || 0) - 3} more items
                  </ThemedText>
                )}
              </View>

              {/* Totals */}
              <View style={{ paddingVertical: Spacing.md, backgroundColor: theme.backgroundSecondary, borderRadius: BorderRadius.md, paddingHorizontal: Spacing.md, marginBottom: Spacing.md }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: Spacing.sm }}>
                  <ThemedText type="small">Subtotal:</ThemedText>
                  <ThemedText type="small">£ {formatCents(viewingBill.subtotal)}</ThemedText>
                </View>
                {(toNumber(viewingBill.discountPercent) > 0 || toNumber(viewingBill.discountAmount) > 0) && (
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: Spacing.sm }}>
                    <ThemedText type="small">Discount {toNumber(viewingBill.discountPercent) > 0 ? `(${formatPercent(viewingBill.discountPercent)}%)` : ''}:</ThemedText>
                    <ThemedText type="small">- £ {formatCents(viewingBill.discountAmount || viewingBill.discount)}</ThemedText>
                  </View>
                )}
                {toNumber(viewingBill.taxPercent) > 0 && (
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: Spacing.sm }}>
                    <ThemedText type="small">Tax ({formatPercent(viewingBill.taxPercent)}%):</ThemedText>
                    <ThemedText type="small">£ {formatCents(percentOf(toNumber(viewingBill.subtotal) - toNumber(viewingBill.discountAmount), viewingBill.taxPercent))}</ThemedText>
                  </View>
                )}
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingTop: Spacing.sm, borderTopWidth: 1, borderTopColor: theme.border }}>
                  <ThemedText type="h4" style={{ fontWeight: '700' }}>Total:</ThemedText>
                  <ThemedText type="h4" style={{ fontWeight: '700', color: theme.primary }}>£ {formatCents(viewingBill.total)}</ThemedText>
                </View>

                {/* Payment Status for Invoices */}
                {viewingBill.paymentStatus === 'partially_paid' && viewingBill.paidAmount !== undefined && (
                  <View style={{ marginTop: Spacing.md, paddingTop: Spacing.md, borderTopWidth: 1, borderTopColor: theme.border }}>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: Spacing.sm }}>
                      <ThemedText type="small">Paid:</ThemedText>
                      <ThemedText type="small" style={{ fontWeight: '600', color: theme.success }}>£ {formatCents(viewingBill.paidAmount)}</ThemedText>
                    </View>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                      <ThemedText type="h4" style={{ fontWeight: '700', color: theme.danger }}>Balance:</ThemedText>
                      <ThemedText type="h4" style={{ fontWeight: '700', color: theme.danger }}>£ {formatCents(viewingBill.balanceAmount ?? Math.max(0, toNumber(viewingBill.total) - toNumber(viewingBill.paidAmount)))}</ThemedText>
                    </View>
                  </View>
                )}
              </View>

              <Button onPress={() => viewingBill && handlePrintViewingBill(viewingBill)}>
                Print
              </Button>

              {activeView === 'invoices' && activeInsurance ? (
                <View style={{ marginTop: Spacing.sm }}>
                  <Button onPress={() => viewingBill && handleGenerateInsuranceClaim(viewingBill)}>
                    Generate Insurance Claim
                  </Button>
                </View>
              ) : null}
            </View>
          )}
        </View>
      </View>
    </View>
  );
}
