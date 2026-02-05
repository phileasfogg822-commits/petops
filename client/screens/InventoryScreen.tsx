import React, { useEffect, useState } from 'react';
import { View, ScrollView, Pressable, Modal, Alert, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useHeaderHeight } from '@react-navigation/elements';
import { ThemedText } from '@/components/ThemedText';
import { ThemedTextInput } from '@/components/ThemedTextInput';
import { useTheme } from '@/hooks/useTheme';
import { Spacing, BorderRadius } from '@/constants/theme';
import { Button } from '@/components/Button';
import { Feather } from '@expo/vector-icons';
import { storage } from '@/lib/storage';
import sync from '@/lib/sync';
import type { InventoryItem } from '@/types';

export default function InventoryScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const { theme } = useTheme();
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<InventoryItem | null>(null);
  const [name, setName] = useState('');
  const [stock, setStock] = useState<string>('0');
  const [price, setPrice] = useState<string>('0');
  const [type, setType] = useState<string>('medicine');
  const [viewMode, setViewMode] = useState<'all' | 'medicine' | 'procedure' | 'vaccine' | 'deworming'>('all');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);
  // bulk upload state
  const [bulkModalVisible, setBulkModalVisible] = useState(false);
  const [bulkMode, setBulkMode] = useState<'medicine' | 'procedure' | 'vaccine' | 'deworming'>('medicine');
  const [csvText, setCsvText] = useState('');
  const [previewItems, setPreviewItems] = useState<InventoryItem[]>([]);
  // file picker state
  const [filePicking, setFilePicking] = useState(false);

  useEffect(() => { load(); }, []);

  const load = async () => {
    const inv = await storage.getInventory();
    setItems(inv as InventoryItem[]);
  };

  const openNew = (t: 'medicine' | 'procedure' | 'vaccine' | 'deworming' | string = 'medicine') => { setEditing(null); setName(''); setStock('0'); setPrice('0'); setType(t); setShowModal(true); };
  const openEdit = (it: InventoryItem) => { setEditing(it); setName(it.name||''); setStock(String(it.stock||0)); setPrice(String(it.price||0)); setType(it.type||'medicine'); setShowModal(true); };

  const save = async () => {
    if (!name) return Alert.alert('Validation','Name is required');
    if (editing) {
      const updates = { name, stock: Number(stock)||0, price: Number(price)||0, type };
      await storage.updateInventoryItem(editing.id, updates);
      try { await sync.enqueueUpdate('inventory', editing.id, updates); } catch (e) { console.warn('enqueue inventory update failed', e); }
      await load();
    } else {
      const id = Date.now().toString();
      const obj = { id, name, stock: Number(stock)||0, price: Number(price)||0, type } as any;
      const all = [...items, obj];
      await storage.setInventory(all);
      setItems(all);
      try { await sync.enqueueCreate('inventory', obj); } catch (e) { console.warn('enqueue inventory create failed', e); }
    }
    setShowModal(false);
  };

  const handleDeleteItem = (id: string) => {
    setDeleteTargetId(id);
    setShowDeleteConfirm(true);
  };

  const performDeleteItem = async () => {
    if (!deleteTargetId) return;
    try {
      const updated = items.filter(i => i.id !== deleteTargetId);
      setItems(updated);
      await storage.setInventory(updated);
      try { await sync.enqueueDelete('inventory', deleteTargetId); } catch (e) { console.warn('enqueue inventory delete failed', e); }
      setShowDeleteConfirm(false);
      setDeleteTargetId(null);
    } catch (error) {
      console.error('Error deleting inventory item:', error);
      alert('Failed to delete item. Please try again.');
      setShowDeleteConfirm(false);
      setDeleteTargetId(null);
    }
  };

  const demoItemsFor = (mode: 'medicine' | 'procedure' | 'vaccine' | 'deworming') => {
    const now = Date.now();
    const all = [
      { id: `med-${now}-1`, name: 'Amoxicillin 500mg', category: 'antibiotic', manufacturer: 'ACME', price: 12.5, stock: 50, type: 'medicine' } as InventoryItem,
      { id: `med-${now}-2`, name: 'Carprofen 100mg', category: 'analgesic', manufacturer: 'VetPharma', price: 18.0, stock: 30, type: 'medicine' } as InventoryItem,
      { id: `vac-${now}-1`, name: 'Rabies Vaccine', category: 'core', manufacturer: 'VetVax', price: 25.0, stock: 20, expiryDate: new Date(new Date().setMonth(new Date().getMonth()+6)).toISOString().split('T')[0], type: 'vaccine' } as InventoryItem,
      { id: `proc-${now}-1`, name: 'Suture Kit', category: 'procedure', manufacturer: 'SurgTools', price: 45.0, stock: 10, type: 'procedure' } as InventoryItem,
      { id: `proc-${now}-2`, name: 'IV Set', category: 'procedure', manufacturer: 'MediSup', price: 5.5, stock: 100, type: 'procedure' } as InventoryItem,
      { id: `dew-${now}-1`, name: 'Milbemax Large Dog', category: 'dewormer', manufacturer: 'VetPharma', price: 35.0, stock: 50, expiryDate: new Date(new Date().setFullYear(new Date().getFullYear()+1)).toISOString().split('T')[0], type: 'deworming' } as InventoryItem,
    ];
    if (mode === 'medicine') return all.filter(a => a.type === 'medicine');
    if (mode === 'vaccine') return all.filter(a => a.type === 'vaccine');
    if (mode === 'procedure') return all.filter(a => a.type === 'procedure');
    if (mode === 'deworming') return all.filter(a => a.type === 'deworming');
    return all;
  };

  const insertDemo = async (mode: 'medicine' | 'procedure' | 'vaccine' | 'deworming') => {
    const d = demoItemsFor(mode);
    const all = [...items, ...d];
    await storage.setInventory(all as any);
    setItems(all);
    Alert.alert('Inserted', `Added ${d.length} demo items for ${mode}`);
  };

  // Web file picker helper
  const pickFileAndRead = (): Promise<string | null> => {
    if (Platform.OS !== 'web') {
      return Promise.resolve(null);
    }
    return new Promise((resolve) => {
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = '.csv,text/csv';
      input.onchange = (e: any) => {
        const file = e.target.files && e.target.files[0];
        if (!file) { resolve(null); return; }
        const reader = new FileReader();
        reader.onload = (ev: any) => { resolve(ev.target.result as string); };
        reader.onerror = () => resolve(null);
        reader.readAsText(file);
      };
      input.click();
    });
  };

  const parseCsv = (text: string, mode: 'medicine' | 'procedure' | 'vaccine' | 'deworming') => {
    const lines = text.split(/\r?\n/).map(l=>l.trim()).filter(Boolean);
    if (!lines.length) return [];
    const headers = lines[0].split(',').map(h=>h.trim().toLowerCase());
    const rows = lines.slice(1).map(l=>{
      const cols = l.split(',').map(c=>c.trim());
      const obj: any = {};
      headers.forEach((h,i)=> obj[h]=cols[i]||'');
      return obj;
    });
    const mapped: InventoryItem[] = rows.map(r=>{
      const id = r.id || `${Date.now().toString(36)}-${Math.random().toString(36).slice(2,6)}`;
      const name = r.name || r.item || r.title || 'Item';
      const price = Number(r.price || r.cost || 0) || 0;
      const stock = Number(r.stock || r.qty || r.quantity || 0) || 0;
      const expiryDate = r.expiry || r.expiryDate || r.exp || undefined;
      const manufacturer = r.manufacturer || r.mfr || undefined;
      const category = r.category || r.type || undefined;
      const t = mode === 'medicine' ? 'medicine' : mode === 'vaccine' ? 'vaccine' : mode === 'procedure' ? 'procedure' : mode === 'deworming' ? 'deworming' : 'other';
      return { id, name, category, manufacturer, price, stock, expiryDate, type: t } as InventoryItem;
    });
    return mapped;
  };

  const handleParseCsv = () => {
    const items = parseCsv(csvText, bulkMode);
    setPreviewItems(items.slice(0, 100));
  };

  const handleImportCsv = async () => {
    const items = parseCsv(csvText, bulkMode);
    if (!items.length) return;
    const existing = await storage.getInventory();
    const combined = [...(existing||[]), ...items];
    await storage.setInventory(combined as any);
    setItems(combined as InventoryItem[]);
    setBulkModalVisible(false);
    setCsvText('');
    setPreviewItems([]);
  };

  const handlePickFile = async (mode?: 'medicine' | 'procedure' | 'vaccine' | 'deworming') => {
    if (Platform.OS !== 'web') {
      Alert.alert('Not supported', 'File picker is available on web. Use paste on mobile.');
      return;
    }
    setFilePicking(true);
    try {
      const res = await pickFileAndRead();
      if (res) {
        setCsvText(res);
        if (mode) setBulkMode(mode);
        setBulkModalVisible(true);
        const parsed = parseCsv(res, mode || bulkMode);
        setPreviewItems(parsed.slice(0, 100));
      } else {
        Alert.alert('No file', 'No file selected or failed to read file');
      }
    } finally {
      setFilePicking(false);
    }
  };

  const decrement = async (id: string) => {
    await storage.decrementInventoryStock(id, 1);
    await load();
  };

  return (
    <ScrollView
      contentContainerStyle={{
        padding: Spacing.lg,
        paddingTop: Math.max(headerHeight, insets.top) + Spacing.xl,
        paddingBottom: insets.bottom + Spacing.xl,
      }}
    >
      <ThemedText type="h2">Inventory</ThemedText>
      <View style={{ marginTop: Spacing.md }}>
        {/* Medicines Section - Table Row */}
        <View style={{ marginBottom: Spacing.lg }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: Spacing.sm, flexWrap: 'wrap' }}>
            <ThemedText type="h3">Medicines</ThemedText>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm }}>
              <Button onPress={() => openNew('medicine')} style={{ paddingHorizontal: Spacing.lg, paddingVertical: Spacing.sm }}>Add Item</Button>
              <Button onPress={() => { setBulkMode('medicine'); setBulkModalVisible(true); }} style={{ paddingHorizontal: Spacing.lg, paddingVertical: Spacing.sm }}>Upload CSV</Button>
              <Button onPress={() => insertDemo('medicine')} style={{ paddingHorizontal: Spacing.lg, paddingVertical: Spacing.sm }}>Insert Demo</Button>
            </View>
          </View>
          <View style={{ marginTop: Spacing.sm, borderRadius: BorderRadius.sm, overflow: 'hidden' }}>
            <View style={{ flexDirection: 'row', backgroundColor: theme.backgroundSecondary, padding: Spacing.sm }}>
              <View style={{ flex: 3 }}><ThemedText type="small">Name</ThemedText></View>
              <View style={{ flex: 1 }}><ThemedText type="small">Category</ThemedText></View>
              <View style={{ flex: 1 }}><ThemedText type="small">Stock</ThemedText></View>
              <View style={{ flex: 1 }}><ThemedText type="small">Price</ThemedText></View>
              <View style={{ flex: 1 }}><ThemedText type="small">Actions</ThemedText></View>
            </View>
            {items.filter(it => it.type === 'medicine').map(it=> (
              <View key={it.id} style={{ flexDirection: 'row', padding: Spacing.sm, borderBottomWidth: 1, borderBottomColor: theme.border }}> 
                <View style={{ flex: 3 }}><ThemedText type="body">{it.name}</ThemedText></View>
                <View style={{ flex: 1 }}><ThemedText type="small" style={{ color: theme.textSecondary }}>{it.category || '-'}</ThemedText></View>
                <View style={{ flex: 1 }}><ThemedText type="small">{it.stock ?? 0}</ThemedText></View>
                <View style={{ flex: 1 }}><ThemedText type="small">{Number(it.price||0).toFixed(2)}</ThemedText></View>
                <View style={{ flex: 1, flexDirection: 'row', justifyContent: 'flex-end' }}>
                  <Pressable onPress={()=>decrement(it.id)} style={{ marginRight: Spacing.sm }}><Feather name="minus-circle" size={18} color={theme.warning} /></Pressable>
                  <Pressable onPress={()=>openEdit(it)} style={{ marginRight: Spacing.sm }}><Feather name="edit-2" size={18} color={theme.primary} /></Pressable>
                  <Pressable onPress={() => handleDeleteItem(it.id)}><Feather name="trash-2" size={18} color={theme.danger} /></Pressable>
                </View>
              </View>
            ))}
          </View>
        </View>

        {/* Procedures Section - Table Row */}
        <View style={{ marginBottom: Spacing.lg }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: Spacing.sm, flexWrap: 'wrap' }}>
            <ThemedText type="h3">Procedures</ThemedText>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm }}>
              <Button onPress={() => openNew('procedure')} style={{ paddingHorizontal: Spacing.lg, paddingVertical: Spacing.sm }}>Add Item</Button>
              <Button onPress={() => { setBulkMode('procedure'); setBulkModalVisible(true); }} style={{ paddingHorizontal: Spacing.lg, paddingVertical: Spacing.sm }}>Upload CSV</Button>
              <Button onPress={() => insertDemo('procedure')} style={{ paddingHorizontal: Spacing.lg, paddingVertical: Spacing.sm }}>Insert Demo</Button>
            </View>
          </View>
          <View style={{ marginTop: Spacing.sm, borderRadius: BorderRadius.sm, overflow: 'hidden' }}>
            <View style={{ flexDirection: 'row', backgroundColor: theme.backgroundSecondary, padding: Spacing.sm }}>
              <View style={{ flex: 3 }}><ThemedText type="small">Name</ThemedText></View>
              <View style={{ flex: 1 }}><ThemedText type="small">Category</ThemedText></View>
              <View style={{ flex: 1 }}><ThemedText type="small">Stock</ThemedText></View>
              <View style={{ flex: 1 }}><ThemedText type="small">Price</ThemedText></View>
              <View style={{ flex: 1 }}><ThemedText type="small">Actions</ThemedText></View>
            </View>
            {items.filter(it => it.type === 'procedure' || it.type === 'other').map(it=> (
              <View key={it.id} style={{ flexDirection: 'row', padding: Spacing.sm, borderBottomWidth: 1, borderBottomColor: theme.border }}> 
                <View style={{ flex: 3 }}><ThemedText type="body">{it.name}</ThemedText></View>
                <View style={{ flex: 1 }}><ThemedText type="small" style={{ color: theme.textSecondary }}>{it.category || '-'}</ThemedText></View>
                <View style={{ flex: 1 }}><ThemedText type="small">{it.stock ?? 0}</ThemedText></View>
                <View style={{ flex: 1 }}><ThemedText type="small">{Number(it.price||0).toFixed(2)}</ThemedText></View>
                <View style={{ flex: 1, flexDirection: 'row', justifyContent: 'flex-end' }}>
                  <Pressable onPress={()=>decrement(it.id)} style={{ marginRight: Spacing.sm }}><Feather name="minus-circle" size={18} color={theme.warning} /></Pressable>
                  <Pressable onPress={()=>openEdit(it)} style={{ marginRight: Spacing.sm }}><Feather name="edit-2" size={18} color={theme.primary} /></Pressable>
                  <Pressable onPress={() => handleDeleteItem(it.id)}><Feather name="trash-2" size={18} color={theme.danger} /></Pressable>
                </View>
              </View>
            ))}
          </View>
        </View>

        {/* Vaccines Section - Table Row */}
        <View style={{ marginBottom: Spacing.lg }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: Spacing.sm, flexWrap: 'wrap' }}>
            <ThemedText type="h3">Vaccines</ThemedText>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm }}>
              <Button onPress={() => openNew('vaccine')} style={{ paddingHorizontal: Spacing.lg, paddingVertical: Spacing.sm }}>Add Item</Button>
              <Button onPress={() => { setBulkMode('vaccine'); setBulkModalVisible(true); }} style={{ paddingHorizontal: Spacing.lg, paddingVertical: Spacing.sm }}>Upload CSV</Button>
              <Button onPress={() => insertDemo('vaccine')} style={{ paddingHorizontal: Spacing.lg, paddingVertical: Spacing.sm }}>Insert Demo</Button>
            </View>
          </View>
          <View style={{ marginTop: Spacing.sm, borderRadius: BorderRadius.sm, overflow: 'hidden' }}>
            <View style={{ flexDirection: 'row', backgroundColor: theme.backgroundSecondary, padding: Spacing.sm }}>
              <View style={{ flex: 3 }}><ThemedText type="small">Name</ThemedText></View>
              <View style={{ flex: 1 }}><ThemedText type="small">Category</ThemedText></View>
              <View style={{ flex: 1 }}><ThemedText type="small">Stock</ThemedText></View>
              <View style={{ flex: 1 }}><ThemedText type="small">Price</ThemedText></View>
              <View style={{ flex: 1 }}><ThemedText type="small">Actions</ThemedText></View>
            </View>
            {items.filter(it => it.type === 'vaccine').map(it=> (
              <View key={it.id} style={{ flexDirection: 'row', padding: Spacing.sm, borderBottomWidth: 1, borderBottomColor: theme.border }}> 
                <View style={{ flex: 3 }}><ThemedText type="body">{it.name}</ThemedText></View>
                <View style={{ flex: 1 }}><ThemedText type="small" style={{ color: theme.textSecondary }}>{it.category || '-'}</ThemedText></View>
                <View style={{ flex: 1 }}><ThemedText type="small">{it.stock ?? 0}</ThemedText></View>
                <View style={{ flex: 1 }}><ThemedText type="small">{Number(it.price||0).toFixed(2)}</ThemedText></View>
                <View style={{ flex: 1, flexDirection: 'row', justifyContent: 'flex-end' }}>
                  <Pressable onPress={()=>decrement(it.id)} style={{ marginRight: Spacing.sm }}><Feather name="minus-circle" size={18} color={theme.warning} /></Pressable>
                  <Pressable onPress={()=>openEdit(it)} style={{ marginRight: Spacing.sm }}><Feather name="edit-2" size={18} color={theme.primary} /></Pressable>
                  <Pressable onPress={() => handleDeleteItem(it.id)}><Feather name="trash-2" size={18} color={theme.danger} /></Pressable>
                </View>
              </View>
            ))}
          </View>
        </View>
      </View>
      
      {/* Deworming Section - Table Row */}
      <View style={{ marginBottom: Spacing.lg }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: Spacing.sm, flexWrap: 'wrap' }}>
          <ThemedText type="h3">Deworming</ThemedText>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm }}>
            <Button onPress={() => openNew('deworming')} style={{ paddingHorizontal: Spacing.lg, paddingVertical: Spacing.sm }}>Add Item</Button>
            <Button onPress={() => { setBulkMode('deworming'); setBulkModalVisible(true); }} style={{ paddingHorizontal: Spacing.lg, paddingVertical: Spacing.sm }}>Upload CSV</Button>
            <Button onPress={() => insertDemo('deworming')} style={{ paddingHorizontal: Spacing.lg, paddingVertical: Spacing.sm }}>Insert Demo</Button>
          </View>
        </View>
        <View style={{ marginTop: Spacing.sm, borderRadius: BorderRadius.sm, overflow: 'hidden' }}>
          <View style={{ flexDirection: 'row', backgroundColor: theme.backgroundSecondary, padding: Spacing.sm }}>
            <View style={{ flex: 3 }}><ThemedText type="small">Name</ThemedText></View>
            <View style={{ flex: 1 }}><ThemedText type="small">Category</ThemedText></View>
            <View style={{ flex: 1 }}><ThemedText type="small">Stock</ThemedText></View>
            <View style={{ flex: 1 }}><ThemedText type="small">Price</ThemedText></View>
            <View style={{ flex: 1 }}><ThemedText type="small">Actions</ThemedText></View>
          </View>
          {items.filter(it => it.type === 'deworming').map(it=> (
            <View key={it.id} style={{ flexDirection: 'row', padding: Spacing.sm, borderBottomWidth: 1, borderBottomColor: theme.border }}> 
              <View style={{ flex: 3 }}><ThemedText type="body">{it.name}</ThemedText></View>
              <View style={{ flex: 1 }}><ThemedText type="small" style={{ color: theme.textSecondary }}>{it.category || '-'}</ThemedText></View>
              <View style={{ flex: 1 }}><ThemedText type="small">{it.stock ?? 0}</ThemedText></View>
              <View style={{ flex: 1 }}><ThemedText type="small">{Number(it.price||0).toFixed(2)}</ThemedText></View>
              <View style={{ flex: 1, flexDirection: 'row', justifyContent: 'flex-end' }}>
                <Pressable onPress={()=>decrement(it.id)} style={{ marginRight: Spacing.sm }}><Feather name="minus-circle" size={18} color={theme.warning} /></Pressable>
                <Pressable onPress={()=>openEdit(it)} style={{ marginRight: Spacing.sm }}><Feather name="edit-2" size={18} color={theme.primary} /></Pressable>
                <Pressable onPress={() => handleDeleteItem(it.id)}><Feather name="trash-2" size={18} color={theme.danger} /></Pressable>
              </View>
            </View>
          ))}
        </View>
      </View>

      <Modal visible={showModal} transparent animationType="slide" onRequestClose={()=>setShowModal(false)}>
        <View style={{ flex:1, backgroundColor:'rgba(0,0,0,0.5)', justifyContent:'center', padding: Spacing.lg }}>
          <View style={{ backgroundColor: theme.backgroundRoot, borderRadius: BorderRadius.lg, padding: Spacing.md }}>
            <ThemedText type="h3">{editing ? 'Edit Item' : 'New Inventory Item'}</ThemedText>
            <ThemedTextInput placeholder="Name" value={name} onChangeText={setName} placeholderTextColor={theme.textSecondary} style={{ borderWidth:1, borderRadius: BorderRadius.md, padding: Spacing.md, marginTop: Spacing.sm }} />
            <ThemedTextInput placeholder="Type (medicine|supply|service)" value={type} onChangeText={setType} placeholderTextColor={theme.textSecondary} style={{ borderWidth:1, borderRadius: BorderRadius.md, padding: Spacing.md, marginTop: Spacing.sm }} />
            <ThemedTextInput placeholder="Stock" value={stock} onChangeText={setStock} keyboardType='numeric' placeholderTextColor={theme.textSecondary} style={{ borderWidth:1, borderRadius: BorderRadius.md, padding: Spacing.md, marginTop: Spacing.sm }} />
            <ThemedTextInput placeholder="Price" value={price} onChangeText={setPrice} keyboardType='numeric' placeholderTextColor={theme.textSecondary} style={{ borderWidth:1, borderRadius: BorderRadius.md, padding: Spacing.md, marginTop: Spacing.sm }} />

            <View style={{ flexDirection:'row', marginTop: Spacing.md }}>
              <Button onPress={save} style={{ marginRight: Spacing.sm }}>{editing ? 'Save' : 'Add'}</Button>
              <Button onPress={()=>setShowModal(false)}>Cancel</Button>
            </View>
          </View>
        </View>
      </Modal>
      <Modal visible={bulkModalVisible} transparent animationType="slide" onRequestClose={()=>setBulkModalVisible(false)}>
        <View style={{ flex:1, backgroundColor:'rgba(0,0,0,0.5)', justifyContent:'center', padding: Spacing.lg }}>
          <View style={{ backgroundColor: theme.backgroundRoot, borderRadius: BorderRadius.lg, padding: Spacing.md, maxHeight: '80%' }}>
            <ThemedText type="h3">Bulk upload — {bulkMode === 'medicine' ? 'Medicines' : bulkMode === 'vaccine' ? 'Vaccines' : bulkMode === 'procedure' ? 'Procedures' : bulkMode === 'deworming' ? 'Deworming Items' : 'Items'}</ThemedText>
            <ThemedText type="small" style={{ color: theme.textSecondary, marginTop: Spacing.sm }}>Paste CSV here. First row should be headers (name, price, stock, expiry, manufacturer, category, id optional).</ThemedText>
            <ThemedTextInput value={csvText} onChangeText={setCsvText} placeholder="name,price,stock,expiry,manufacturer" placeholderTextColor={theme.textSecondary} multiline style={{ borderWidth:1, borderRadius: BorderRadius.md, padding: Spacing.md, marginTop: Spacing.sm, minHeight: 140 }} />

            <View style={{ flexDirection:'row', marginTop: Spacing.md }}>
              <Button onPress={handleParseCsv} style={{ marginRight: Spacing.sm }}>Preview</Button>
              <Button onPress={handleImportCsv}>Import</Button>
            </View>

            <ScrollView style={{ marginTop: Spacing.sm, maxHeight: 220 }}>
              {previewItems.map(it=> (
                <View key={it.id} style={{ padding: Spacing.sm, borderRadius: BorderRadius.md, backgroundColor: theme.backgroundSecondary, marginBottom: Spacing.xs }}>
                  <ThemedText type="body">{it.name}</ThemedText>
                  <ThemedText type="small" style={{ color: theme.textSecondary }}>{it.type} • {it.stock} • {Number(it.price||0).toFixed(2)}</ThemedText>
                </View>
              ))}
            </ScrollView>

            <View style={{ flexDirection:'row', marginTop: Spacing.md }}>
              <Button onPress={() => { setBulkModalVisible(false); setCsvText(''); setPreviewItems([]); }} style={{ marginRight: Spacing.sm }}>Close</Button>
            </View>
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
              <ThemedText type="h3" style={{ marginBottom: Spacing.sm }}>Delete Item?</ThemedText>
              <ThemedText type="body" style={{ color: theme.textSecondary }}>This action cannot be undone. This inventory item will be permanently removed.</ThemedText>
            </View>
            <View style={{ flexDirection: 'row', gap: Spacing.md }}>
              <Pressable onPress={() => setShowDeleteConfirm(false)} style={{ flex: 1, paddingVertical: Spacing.md, borderRadius: BorderRadius.md, backgroundColor: theme.backgroundSecondary, alignItems: 'center' }}>
                <ThemedText type="body" style={{ color: theme.text, fontWeight: '600' }}>Cancel</ThemedText>
              </Pressable>
              <Pressable onPress={performDeleteItem} style={{ flex: 1, paddingVertical: Spacing.md, borderRadius: BorderRadius.md, backgroundColor: theme.danger, alignItems: 'center' }}>
                <ThemedText type="body" style={{ color: '#fff', fontWeight: '600' }}>Delete</ThemedText>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}
