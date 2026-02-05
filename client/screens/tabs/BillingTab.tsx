import React, { useEffect, useState, useMemo } from 'react';
import { View, Pressable, Modal, ScrollView, Alert } from 'react-native';
import { ThemedText } from '@/components/ThemedText';
import { ThemedTextInput } from '@/components/ThemedTextInput';
import { useTheme } from '@/hooks/useTheme';
import { Spacing, BorderRadius } from '@/constants/theme';
import { Feather } from '@expo/vector-icons';
import buildBillReportHtml, { generateBillHtml } from '@/lib/reportBuilderBilling';
import { Button } from '@/components/Button';
import { EstimateForm } from '@/components/EstimateForm';
import { storage } from '@/lib/storage';
import sync from '@/lib/sync';
import { searchBillByReference } from '@/lib/estimateBillUtils';
// printing utilities replaced by billing HTML builder
import type { Bill } from '@/types';

type Props = { petId?: string };

export default function BillingTab({ petId }: Props) {
  const { theme } = useTheme();
  const [activeView, setActiveView] = useState<'invoices' | 'estimates'>('invoices');

  const [invoices, setInvoices] = useState<Bill[]>([]);
  const [estimates, setEstimates] = useState<Bill[]>([]);
  const [staff, setStaff] = useState<string[]>([]);

  // Search state for instant bill lookup by reference
  const [searchQuery, setSearchQuery] = useState('');

  // Modal state
  const [showModal, setShowModal] = useState(false);
  const [isEstimateMode, setIsEstimateMode] = useState(false);
  const [editing, setEditing] = useState<Bill | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);
  const [showViewModal, setShowViewModal] = useState(false);
  const [viewingBill, setViewingBill] = useState<Bill | null>(null);

  useEffect(() => { loadAll(); }, [petId]);

  // Filter bills based on search query (instant search by reference)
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
    const names = Array.isArray(s) ? s.map((x:any) => typeof x === 'string' ? x : x.name) : [];
    setStaff(names.length ? names : ['Dr. Sarah Johnson','Dr. Michael Chen']);
  };

  const openNew = (estimate = false) => { 
    setEditing(null);
    setIsEstimateMode(estimate); 
    setShowModal(true); 
  };

  const openEdit = (b: Bill, estimate=false) => {
    setEditing(b);
    setIsEstimateMode(estimate);
    setShowModal(true);
  };

  const handleSave = async (bill: Bill) => {
    console.log('📝 handleSave called with bill:', {
      id: bill.id,
      paymentStatus: bill.paymentStatus,
      paidAmount: bill.paidAmount,
      balanceAmount: bill.balanceAmount,
      total: bill.total,
      isEstimateMode,
    });
    
    if (isEstimateMode) {
      const savedEstimate = { ...bill, ref: bill.ref };
      if (editing) {
        // Update existing estimate
        await storage.updateEstimate(editing.id, savedEstimate);
        try { await sync.enqueueUpdate('estimates', editing.id, savedEstimate); } catch (e) { console.warn('enqueue estimate update failed', e); }
      } else {
        // Add new estimate
        await storage.addEstimate(savedEstimate as any);
        try { await sync.enqueueCreate('estimates', savedEstimate); } catch (e) { console.warn('enqueue estimate failed', e); }
      }
      setEstimates(e => {
        // If editing, remove old version, then add new
        if (editing) return [...e.filter(x => x.id !== editing.id), savedEstimate].sort((a,b)=>new Date(b.date).getTime()-new Date(a.date).getTime());
        return [savedEstimate, ...e].sort((a,b)=>new Date(b.date).getTime()-new Date(a.date).getTime());
      });
    } else {
      const savedBill = { ...bill } as any;
      let serverBill: any = null;
      if (editing) {
        // Update existing bill
        serverBill = await storage.updateBill(editing.id, savedBill);
        try { await sync.enqueueUpdate('bills', editing.id, savedBill); } catch (e) { console.warn('enqueue bill update failed', e); }
      } else {
        // Add new bill
        serverBill = await storage.addBill(savedBill);
        try { await sync.enqueueCreate('bills', savedBill); } catch (e) { console.warn('enqueue bill failed', e); }
      }
      const normalizedBill = serverBill || savedBill;
      console.log('📝 After addBill/updateBill, savedBill:', {
        id: savedBill.id,
        paymentStatus: savedBill.paymentStatus,
        paidAmount: savedBill.paidAmount,
        balanceAmount: savedBill.balanceAmount,
      });
      
      setInvoices(i => {
        // If editing, remove old version, then add new
        if (editing) return [...i.filter(x => x.id !== editing.id), normalizedBill].sort((a,b)=>new Date(b.date).getTime()-new Date(a.date).getTime());
        return [normalizedBill, ...i].sort((a,b)=>new Date(b.date).getTime()-new Date(a.date).getTime());
      });
    }
    setShowModal(false);
    setEditing(null);
  };

  const handleDeleteBill = (id: string) => {
    setDeleteTargetId(id);
    setShowDeleteConfirm(true);
  };

  const performDeleteBill = async () => {
    if (!deleteTargetId) return;
    try {
      if (activeView === 'invoices') {
        await storage.deleteBill(deleteTargetId);
        try { await sync.enqueueDelete('bills', deleteTargetId); } catch (e) { console.warn('enqueue bill delete failed', e); }
        // Immediately update UI by filtering out deleted bill
        setInvoices(prev => prev.filter(b => b.id !== deleteTargetId));
      } else {
        await storage.deleteEstimate(deleteTargetId);
        try { await sync.enqueueDelete('estimates', deleteTargetId); } catch (e) { console.warn('enqueue estimate delete failed', e); }
        // Immediately update UI by filtering out deleted estimate
        setEstimates(prev => prev.filter(e => e.id !== deleteTargetId));
      }
      // Close modals
      setShowViewModal(false);
      setViewingBill(null);
      setShowDeleteConfirm(false);
      setDeleteTargetId(null);
      alert('Deleted successfully');
    } catch (error) {
      console.error('Error deleting bill:', error);
      alert('Failed to delete. Please try again.');
      setShowDeleteConfirm(false);
      setDeleteTargetId(null);
    }
  };

  const handleViewBill = (bill: Bill) => {
    console.log('👁️ handleViewBill called with bill:', {
      id: bill.id,
      paymentStatus: bill.paymentStatus,
      paidAmount: bill.paidAmount,
      balanceAmount: bill.balanceAmount,
      total: bill.total,
      allKeys: Object.keys(bill),
    });
    setViewingBill(bill);
    setShowViewModal(true);
  };

  const handlePrintViewingBill = async (bill: Bill) => {
    try {
      console.log('🖨️ handlePrintViewingBill - bill object received:', {
        id: bill.id,
        paymentStatus: bill.paymentStatus,
        paidAmount: bill.paidAmount,
        balanceAmount: bill.balanceAmount,
        total: bill.total,
        status: bill.status,
        allKeys: Object.keys(bill),
      });
      
      const clinic = await storage.getDoctor();
      const pet = petId ? await storage.getPet(petId) : null;
      
      console.log('🖨️ About to call generateBillHtml with bill:', {
        id: bill.id,
        paymentStatus: bill.paymentStatus,
        paidAmount: bill.paidAmount,
        balanceAmount: bill.balanceAmount,
        total: bill.total,
      });
      
      const html = generateBillHtml({ patient: pet || {}, clinic, bill }, activeView === 'estimates' ? 'estimate' : 'invoice');
      const blob = new Blob([html], { type: 'text/html' });
      const url = URL.createObjectURL(blob);
      window.open(url, '_blank');
    } catch (err) {
      console.error('Generate HTML failed', err);
      alert('Unable to generate billing HTML.');
    }
  };

  const generateBillPDF = (bill: Bill) => {
    // Format bill details for PDF display
    const items = bill.items || [];
    const itemsText = items
      .map(
        (item) =>
          `${item.description || 'Item'} | Qty: ${item.quantity} | Price: Rs ${item.unitPrice?.toFixed(2) || '0.00'} | Discount: ${
            item.discountPercent || 0
          }% / Rs ${item.discountAmount || 0} | Total: Rs ${(item.lineTotal || 0).toFixed(2)}`
      )
      .join('\n');

    const discountAmountDisplay = bill.discountAmount || bill.subtotal * (bill.discountPercent / 100) || 0;
    const taxAmount = (bill.subtotal - discountAmountDisplay) * (bill.taxPercent / 100);

    const pdfContent = `
================================================================================
                              BILL / ESTIMATE
================================================================================

Reference: ${bill.ref || 'N/A'}
Date: ${bill.date || 'N/A'}
Status: ${bill.status?.toUpperCase() || 'DRAFT'}

Responsible: ${bill.responsible || 'N/A'}

================================================================================
                            LINE ITEMS
================================================================================

${itemsText}

================================================================================
                            TOTALS
================================================================================

Subtotal: Rs ${(bill.subtotal || 0).toFixed(2)}
Discount (${bill.discountPercent || 0}%): -Rs ${discountAmountDisplay.toFixed(2)}
Tax (${bill.taxPercent || 0}%): Rs ${taxAmount.toFixed(2)}

TOTAL: Rs ${(bill.total || 0).toFixed(2)}

================================================================================
Notes: ${bill.notes || 'None'}
================================================================================
`;

    return pdfContent;
  };

  return (
    <View style={{ marginTop: Spacing.lg }}>
      <View style={{ flexDirection:'row', justifyContent:'space-between', alignItems:'center', marginBottom: Spacing.md }}>
        <View style={{ flexDirection:'row' }}>
          <Pressable onPress={()=>{setActiveView('invoices'); setSearchQuery('');}} style={{ padding: Spacing.sm, marginRight: Spacing.sm, borderRadius: BorderRadius.md, backgroundColor: activeView==='invoices' ? theme.primary : theme.backgroundSecondary }}><ThemedText type="small" style={{ color: activeView==='invoices'? theme.buttonText : theme.text}}>Invoices</ThemedText></Pressable>
          <Pressable onPress={()=>{setActiveView('estimates'); setSearchQuery('');}} style={{ padding: Spacing.sm, borderRadius: BorderRadius.md, backgroundColor: activeView==='estimates' ? theme.primary : theme.backgroundSecondary }}><ThemedText type="small" style={{ color: activeView==='estimates'? theme.buttonText : theme.text}}>Estimates</ThemedText></Pressable>
        </View>
        <Button onPress={()=>openNew(activeView==='estimates')} style={{ marginTop: Spacing.md }}>
          New {activeView==='estimates' ? 'Estimate' : 'Invoice'}
        </Button>
      </View>

      {/* Search Bar for Bill Reference - Instant Search */}
      <View style={{ marginBottom: Spacing.md }}>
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
          }}
        />
        {searchQuery && (
          <ThemedText type="small" style={{ color: theme.textSecondary, marginTop: Spacing.xs }}>
            Found {filteredBills.length} {filteredBills.length === 1 ? 'result' : 'results'}
          </ThemedText>
        )}
      </View>

      <ScrollView>
        {filteredBills.length === 0 ? (
          <View style={{ alignItems: 'center', padding: Spacing.lg }}>
            <Feather name="inbox" size={40} color={theme.textSecondary} style={{ marginBottom: Spacing.md }} />
            <ThemedText type="small" style={{ color: theme.textSecondary }}>
              {searchQuery ? 'No bills found matching your search' : `No ${activeView} yet`}
            </ThemedText>
          </View>
        ) : (
          filteredBills.map((b)=> (
            <View key={`${activeView}-${b.id}`} style={{ borderRadius: BorderRadius.lg, padding: Spacing.lg, marginBottom: Spacing.lg, backgroundColor: theme.backgroundDefault }}>
              <View style={{ flexDirection:'row', justifyContent:'space-between', alignItems:'center' }}>
                <ThemedText type="body" style={{ fontWeight:'600' }}>{b.ref || '—'} • {b.date}</ThemedText>
                <ThemedText type="small" style={{ color: theme.textSecondary }}>{b.status?.toUpperCase()}</ThemedText>
              </View>
              <ThemedText type="small" style={{ color: theme.textSecondary, marginTop: Spacing.xs }}>{b.items?.length||0} items • Total: Rs {(b.total||0).toFixed(2)}</ThemedText>
              <View style={{ flexDirection:'row', marginTop: Spacing.md, alignItems: 'center' }}>
                <Pressable onPress={()=>handleViewBill(b)} style={{ flexDirection: 'row', alignItems: 'center', marginRight: Spacing.md }}><Feather name="eye" size={14} color={theme.primary} /><ThemedText type="small" style={{ color: theme.primary, marginLeft: 6 }}>View</ThemedText></Pressable>
                <Pressable onPress={()=>openEdit(b, activeView==='estimates')} style={{ flexDirection: 'row', alignItems: 'center', marginRight: Spacing.md }}><Feather name="edit-2" size={14} color={theme.primary} /><ThemedText type="small" style={{ color: theme.primary, marginLeft: 6 }}>Edit</ThemedText></Pressable>
                <Pressable onPress={() => handleDeleteBill(b.id)} style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <Feather name={activeView === 'invoices' ? 'archive' : 'trash-2'} size={14} color={theme.danger} />
                  <ThemedText type="small" style={{ color: theme.danger, marginLeft: 6 }}>{activeView === 'invoices' ? 'Archive' : 'Delete'}</ThemedText>
                </Pressable>
              </View>
            </View>
          ))
        )}
      </ScrollView>

      <Modal visible={showModal} animationType="slide" transparent={true} onRequestClose={()=>setShowModal(false)}>
        <View style={{ flex:1, backgroundColor:'rgba(0,0,0,0.5)', justifyContent:'flex-end' }}>
          <Pressable style={{ flex:1 }} onPress={()=>setShowModal(false)} />
          <View style={{ backgroundColor: theme.backgroundRoot, borderTopLeftRadius: BorderRadius.lg, borderTopRightRadius: BorderRadius.lg, maxHeight:'90%', paddingBottom: Spacing.lg }}>
            <EstimateForm
              isEstimateMode={isEstimateMode}
              initialData={editing}
              petId={petId}
              staff={staff}
              autoGenerateRef={false}
              onSave={handleSave}
              onCancel={() => setShowModal(false)}
              
              showAddTodaysBillables={true}
            />
          </View>
        </View>
      </Modal>

      <Modal visible={showDeleteConfirm} animationType="fade" transparent={true} onRequestClose={() => setShowDeleteConfirm(false)}>
        <View style={{ flex: 1, backgroundColor: 'rgba(0, 0, 0, 0.5)', justifyContent: 'center', alignItems: 'center', padding: Spacing.lg }}>
          <View style={{ backgroundColor: theme.backgroundRoot, borderRadius: BorderRadius.lg, padding: Spacing.lg, width: '100%', maxWidth: 400 }}>
            <View style={{ marginBottom: Spacing.lg }}>
              <View style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: theme.dangerLight, justifyContent: 'center', alignItems: 'center', marginBottom: Spacing.md }}>
                <Feather name={activeView === 'invoices' ? 'archive' : 'trash-2'} size={24} color={theme.danger} />
              </View>
              <ThemedText type="h3" style={{ marginBottom: Spacing.sm }}>
                {activeView === 'invoices' ? 'Archive' : 'Delete'} {activeView === 'invoices' ? 'Invoice' : 'Estimate'}?
              </ThemedText>
              <ThemedText type="body" style={{ color: theme.textSecondary }}>
                {activeView === 'invoices'
                  ? 'This invoice will be moved to archived items and removed from active lists.'
                  : 'This action cannot be undone. This record will be permanently removed.'}
              </ThemedText>
            </View>
            <View style={{ flexDirection: 'row', gap: Spacing.md }}>
              <Pressable onPress={() => setShowDeleteConfirm(false)} style={{ flex: 1, paddingVertical: Spacing.md, borderRadius: BorderRadius.md, backgroundColor: theme.backgroundSecondary, alignItems: 'center' }}>
                <ThemedText type="body" style={{ color: theme.text, fontWeight: '600' }}>Cancel</ThemedText>
              </Pressable>
              <Pressable onPress={performDeleteBill} style={{ flex: 1, paddingVertical: Spacing.md, borderRadius: BorderRadius.md, backgroundColor: theme.danger, alignItems: 'center' }}>
                <ThemedText type="body" style={{ color: '#fff', fontWeight: '600' }}>{activeView === 'invoices' ? 'Archive' : 'Delete'}</ThemedText>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      {/* View Bill Modal - Display PDF Content */}
      <Modal visible={showViewModal} animationType="slide" transparent={true} onRequestClose={() => setShowViewModal(false)}>
        <View style={{ flex: 1, backgroundColor: theme.backgroundRoot }}>
          <View style={{ paddingTop: Spacing.lg, paddingHorizontal: Spacing.lg, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderBottomWidth: 1, borderBottomColor: theme.border }}>
            <ThemedText type="h3">{viewingBill?.ref || 'Bill'}</ThemedText>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Pressable onPress={() => viewingBill && handlePrintViewingBill(viewingBill)} style={{ marginRight: Spacing.md }}>
                <Feather name="printer" size={18} color={theme.primary} />
              </Pressable>
              <Pressable onPress={() => setShowViewModal(false)}>
                <Feather name="x" size={24} color={theme.text} />
              </Pressable>
            </View>
          </View>
          
          <ScrollView contentContainerStyle={{ padding: Spacing.lg }}>
            {viewingBill && (
              <View>
                {/* Bill Details */}
                <View style={{ marginBottom: Spacing.lg, paddingBottom: Spacing.lg, borderBottomWidth: 1, borderBottomColor: theme.border }}>
                  <View style={{ marginBottom: Spacing.md }}>
                    <ThemedText type="small" style={{ color: theme.textSecondary }}>Reference</ThemedText>
                    <ThemedText type="body" style={{ fontWeight: '600', marginTop: Spacing.xs }}>{viewingBill.ref || 'N/A'}</ThemedText>
                  </View>
                  <View style={{ flexDirection: 'row', gap: Spacing.lg, marginBottom: Spacing.md }}>
                    <View style={{ flex: 1 }}>
                      <ThemedText type="small" style={{ color: theme.textSecondary }}>Date</ThemedText>
                      <ThemedText type="body" style={{ marginTop: Spacing.xs }}>{viewingBill.date || 'N/A'}</ThemedText>
                    </View>
                    <View style={{ flex: 1 }}>
                      <ThemedText type="small" style={{ color: theme.textSecondary }}>Status</ThemedText>
                      <ThemedText type="body" style={{ marginTop: Spacing.xs }}>{viewingBill.status?.toUpperCase() || 'DRAFT'}</ThemedText>
                    </View>
                  </View>
                  <View>
                    <ThemedText type="small" style={{ color: theme.textSecondary }}>Responsible</ThemedText>
                    <ThemedText type="body" style={{ marginTop: Spacing.xs }}>{viewingBill.responsible || 'N/A'}</ThemedText>
                  </View>
                </View>

                {/* Line Items */}
                <View style={{ marginBottom: Spacing.lg }}>
                  <ThemedText type="h3" style={{ marginBottom: Spacing.md }}>Items ({viewingBill.items?.length || 0})</ThemedText>
                  {(viewingBill.items || []).map((item, idx) => (
                    <View key={idx} style={{ paddingVertical: Spacing.md, paddingHorizontal: Spacing.md, marginBottom: Spacing.md, backgroundColor: theme.backgroundSecondary, borderRadius: BorderRadius.md }}>
                      <ThemedText type="body" style={{ fontWeight: '600', marginBottom: Spacing.sm }}>{item.description || 'Item'}</ThemedText>
                      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: Spacing.sm }}>
                        <ThemedText type="small">Qty: {item.quantity}</ThemedText>
                        <ThemedText type="small">Price: Rs {item.unitPrice?.toFixed(2) || '0.00'}</ThemedText>
                      </View>
                      {(item.discountPercent || item.discountAmount) && (
                        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: Spacing.sm }}>
                          <ThemedText type="small" style={{ color: theme.success }}>Discount: {item.discountPercent || 0}%</ThemedText>
                          <ThemedText type="small" style={{ color: theme.success }}>- Rs {item.discountAmount || 0}</ThemedText>
                        </View>
                      )}
                      <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingTopWidth: 1, paddingTop: Spacing.sm, borderTopColor: theme.border, borderTopWidth: 1 }}>
                        <ThemedText type="small" style={{ fontWeight: '600' }}>Line Total:</ThemedText>
                        <ThemedText type="small" style={{ fontWeight: '600' }}>Rs {(item.lineTotal || 0).toFixed(2)}</ThemedText>
                      </View>
                    </View>
                  ))}
                </View>

                {/* Totals */}
                <View style={{ paddingVertical: Spacing.lg, paddingHorizontal: Spacing.md, backgroundColor: theme.backgroundSecondary, borderRadius: BorderRadius.md }}>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: Spacing.md }}>
                    <ThemedText type="small">Subtotal:</ThemedText>
                    <ThemedText type="small">Rs {(viewingBill.subtotal || 0).toFixed(2)}</ThemedText>
                  </View>
                  {(viewingBill.discountPercent || viewingBill.discountAmount) && (
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: Spacing.md }}>
                      <ThemedText type="small">Discount ({viewingBill.discountPercent || 0}%):</ThemedText>
                      <ThemedText type="small">- Rs {(viewingBill.discountAmount || 0).toFixed(2)}</ThemedText>
                    </View>
                  )}
                  {viewingBill.taxPercent > 0 && (
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: Spacing.md }}>
                      <ThemedText type="small">Tax ({viewingBill.taxPercent || 0}%):</ThemedText>
                      <ThemedText type="small">Rs {(((viewingBill.subtotal || 0) - (viewingBill.discountAmount || 0)) * (viewingBill.taxPercent / 100)).toFixed(2)}</ThemedText>
                    </View>
                  )}
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingTop: Spacing.md, borderTopWidth: 2, borderTopColor: theme.border }}>
                    <ThemedText type="h3" style={{ fontWeight: '700' }}>Total:</ThemedText>
                    <ThemedText type="h3" style={{ fontWeight: '700', color: theme.primary }}>Rs {(viewingBill.total || 0).toFixed(2)}</ThemedText>
                  </View>

                  {/* Payment Status Section - for Invoices only */}
                  {viewingBill.paymentStatus === 'partially_paid' && viewingBill.paidAmount !== undefined && (
                    <View style={{ marginTop: Spacing.lg, paddingVertical: Spacing.md, paddingHorizontal: Spacing.md, backgroundColor: '#f0f9ff', borderRadius: BorderRadius.md, borderWidth: 1, borderColor: '#bfdbfe' }}>
                      <ThemedText type="h4" style={{ fontWeight: '700', marginBottom: Spacing.md }}>Payment Details</ThemedText>
                      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: Spacing.sm }}>
                        <ThemedText type="small">Paid Amount (Rs):</ThemedText>
                        <ThemedText type="small" style={{ fontWeight: '600', color: theme.primary }}>Rs {(viewingBill.paidAmount || 0).toFixed(2)}</ThemedText>
                      </View>
                      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                        <ThemedText type="h4" style={{ fontWeight: '700', color: theme.danger }}>Balance (Rs):</ThemedText>
                        <ThemedText type="h4" style={{ fontWeight: '700', color: theme.danger }}>Rs {(viewingBill.balanceAmount ?? Math.max(0, (viewingBill.total || 0) - (viewingBill.paidAmount || 0))).toFixed(2)}</ThemedText>
                      </View>
                    </View>
                  )}
                </View>

                {/* Notes */}
                {viewingBill.notes && (
                  <View style={{ marginTop: Spacing.lg, paddingVertical: Spacing.md, paddingHorizontal: Spacing.md, backgroundColor: theme.backgroundSecondary, borderRadius: BorderRadius.md }}>
                    <ThemedText type="small" style={{ color: theme.textSecondary, marginBottom: Spacing.xs }}>Notes</ThemedText>
                    <ThemedText type="body">{viewingBill.notes}</ThemedText>
                  </View>
                )}

                {/* Close Button */}
                <Pressable onPress={() => setShowViewModal(false)} style={{ marginTop: Spacing.lg, paddingVertical: Spacing.md, backgroundColor: theme.primary, borderRadius: BorderRadius.md, alignItems: 'center' }}>
                  <ThemedText type="body" style={{ color: theme.buttonText, fontWeight: '600' }}>Close</ThemedText>
                </Pressable>
              </View>
            )}
          </ScrollView>
        </View>
      </Modal>
    </View>
  );
}


