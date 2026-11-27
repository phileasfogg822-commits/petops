import React, { useEffect, useState } from 'react';
import { View, ScrollView, Pressable, Modal, Alert, Platform, Dimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useHeaderHeight } from '@react-navigation/elements';
import { useRoute } from '@react-navigation/native';
import { ThemedText } from '@/components/ThemedText';
import { ThemedTextInput } from '@/components/ThemedTextInput';
import { useTheme } from '@/hooks/useTheme';
import { Spacing, BorderRadius } from '@/constants/theme';
import { Button } from '@/components/Button';
import { Feather } from '@expo/vector-icons';
import { storage } from '@/lib/storage';
import { formatCents, toCents } from '@/lib/money';
import sync from '@/lib/sync';
import type { InventoryItem } from '@/types';

export default function InventoryScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const { theme } = useTheme();
  const route = useRoute<any>();
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<InventoryItem | null>(null);
  const [name, setName] = useState('');
  const [category, setCategory] = useState('');
  const [barcode, setBarcode] = useState('');
  const [stock, setStock] = useState<string>('0');
  const [minStock, setMinStock] = useState<string>('0');
  const [price, setPrice] = useState<string>('0');
  const [type, setType] = useState<string>('medicine');
  const [viewMode, setViewMode] = useState<'all' | 'medicine' | 'procedure' | 'vaccine' | 'deworming' | 'store'>('all');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [collapsedCategories, setCollapsedCategories] = useState<Record<string, boolean>>({});
  // bulk upload state
  const [bulkModalVisible, setBulkModalVisible] = useState(false);
  const [bulkMode, setBulkMode] = useState<'medicine' | 'procedure' | 'vaccine' | 'deworming' | 'store'>('medicine');
  const [csvText, setCsvText] = useState('');
  const [previewItems, setPreviewItems] = useState<InventoryItem[]>([]);
  // file picker state
  const [filePicking, setFilePicking] = useState(false);
  const isCompact = Dimensions.get('window').width < 420;
  const actionIconSize = isCompact ? 16 : 18;
  const actionSpacing = isCompact ? Spacing.xs : Spacing.sm;
  const actionsFlex = isCompact ? 1.5 : 1;
  const compactButtonStyle = { paddingHorizontal: isCompact ? Spacing.xs : Spacing.lg, paddingVertical: isCompact ? Spacing.xs : Spacing.sm };
  const compactButtonTextStyle = isCompact ? { fontSize: 12 } : undefined;
  const compactHeaderTextStyle = isCompact ? { fontSize: 11 } : undefined;
  const compactRowTextStyle = isCompact ? { fontSize: 12 } : undefined;
  const tablePadding = isCompact ? Spacing.xs : Spacing.sm;
  const sectionTitleType = isCompact ? 'h4' : 'h3';
  const pageTitleType = isCompact ? 'h3' : 'h2';
  const headerLabels = isCompact
    ? { name: 'Name', barcode: 'Bar', category: 'Cat', stock: 'Stk', min: 'Min', price: 'Price', actions: 'Act' }
    : { name: 'Name', barcode: 'Barcode', category: 'Category', stock: 'Stock', min: 'Min', price: 'Price', actions: 'Actions' };

  useEffect(() => { 
    load(); 
    // Check if we're adding a new item with scanned barcode
    if (route.params?.scannedBarcode) {
      openNew('medicine');
      setBarcode(route.params.scannedBarcode);
    }
  }, []);

  useEffect(() => {
    // Update barcode when route params change
    if (route.params?.scannedBarcode && showModal && !editing) {
      setBarcode(route.params.scannedBarcode);
    }
  }, [route.params?.scannedBarcode, showModal, editing]);

  const load = async () => {
    const inv = await storage.getInventory();
    setItems(inv as InventoryItem[]);
  };

  const openNew = (t: 'medicine' | 'procedure' | 'vaccine' | 'deworming' | 'store' | string = 'medicine') => { setEditing(null); setName(''); setCategory(''); setBarcode(route.params?.scannedBarcode || ''); setStock('0'); setMinStock('0'); setPrice('0'); setType(t); setShowModal(true); };
  const openEdit = (it: InventoryItem) => { setEditing(it); setName(it.name||''); setCategory(it.category || ''); setBarcode(it.barcode || ''); setStock(String(it.stock??it.stockQty??0)); setMinStock(String(it.minStock ?? 0)); setPrice(formatCents(it.price || 0)); setType(it.type||'medicine'); setShowModal(true); };

  const save = async () => {
    if (!name) return Alert.alert('Validation','Name is required');
    // `price` is the decimal text from the input; parse to integer cents.
    const priceCents = toCents(price);
    if (editing) {
      const updates = { name, category, barcode: barcode || undefined, stockQty: Number(stock)||0, minStock: Number(minStock)||0, price: priceCents, type };
      await storage.updateInventoryItem(editing.id, updates);
      try { await sync.enqueueUpdate('inventory', editing.id, updates); } catch (e) { console.warn('enqueue inventory update failed', e); }
      await load();
    } else {
      const obj = { name, category, barcode: barcode || undefined, stockQty: Number(stock)||0, minStock: Number(minStock)||0, price: priceCents, type } as any;
      const saved = await storage.addInventoryItem(obj);
      try { await sync.enqueueCreate('inventory', saved || obj); } catch (e) { console.warn('enqueue inventory create failed', e); }
      await load();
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
      await storage.deleteInventoryItem(deleteTargetId);
      try { await sync.enqueueDelete('inventory', deleteTargetId); } catch (e) { console.warn('enqueue inventory delete failed', e); }
      await load();
      setShowDeleteConfirm(false);
      setDeleteTargetId(null);
    } catch (error) {
      console.error('Error deleting inventory item:', error);
      alert('Failed to delete item. Please try again.');
      setShowDeleteConfirm(false);
      setDeleteTargetId(null);
    }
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

  const parseCsv = (text: string, mode: 'medicine' | 'procedure' | 'vaccine' | 'deworming' | 'store') => {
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
      // CSV prices are decimals; store as integer cents.
      const price = toCents(r.price || r.cost || 0);
      const stock = Number(r.stock || r.qty || r.quantity || 0) || 0;
      const minStock = Number(r.minstock || r.min_stock || r.reorderlevel || r.reorderpoint || r.minimum || 0) || 0;
      const expiryDate = r.expiry || r.expiryDate || r.exp || undefined;
      const manufacturer = r.manufacturer || r.mfr || undefined;
      const category = r.category || r.type || undefined;
      const barcode = r.barcode || r.bar_code || r.code || r.sku || undefined;
      const t = mode === 'medicine' ? 'medicine' : mode === 'vaccine' ? 'vaccine' : mode === 'procedure' ? 'procedure' : mode === 'deworming' ? 'deworming' : mode === 'store' ? 'store' : 'other';
      return { id, name, category, manufacturer, barcode, price, stock: stock, minStock, expiryDate, type: t } as InventoryItem;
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
    await Promise.all(items.map((item) => storage.addInventoryItem({
      name: item.name,
      category: item.category,
      manufacturer: item.manufacturer,
      barcode: item.barcode,
      price: item.price,
      stockQty: item.stock ?? 0,
      minStock: item.minStock ?? 0,
      expiryDate: item.expiryDate,
      type: item.type,
    })));
    await load();
    setBulkModalVisible(false);
    setCsvText('');
    setPreviewItems([]);
  };

  const handlePickFile = async (mode?: 'medicine' | 'procedure' | 'vaccine' | 'deworming' | 'store') => {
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

  // Filter items by search query
  const filterItems = (itemsList: InventoryItem[]) => {
    if (!searchQuery.trim()) return itemsList;
    const query = searchQuery.toLowerCase();
    return itemsList.filter(it => 
      (it.name?.toLowerCase() || '').includes(query) ||
      (it.barcode?.toLowerCase() || '').includes(query) ||
      (it.category?.toLowerCase() || '').includes(query)
    );
  };

  // Group items by category
  const groupByCategory = (itemsList: InventoryItem[]) => {
    const groups: Record<string, InventoryItem[]> = {};
    itemsList.forEach(item => {
      const cat = item.category || 'Uncategorized';
      if (!groups[cat]) groups[cat] = [];
      groups[cat].push(item);
    });
    return groups;
  };

  // Toggle category collapse
  const toggleCategory = (key: string) => {
    setCollapsedCategories(prev => ({ ...prev, [key]: !prev[key] }));
  };

  // Render item row
  const renderItemRow = (it: InventoryItem) => (
    <View key={it.id} style={{ flexDirection: 'row', padding: tablePadding, borderBottomWidth: 1, borderBottomColor: theme.border }}> 
      <View style={{ flex: 3 }}><ThemedText type="body" style={compactRowTextStyle}>{it.name}</ThemedText></View>
      <View style={{ flex: 2 }}><ThemedText type="small" style={[{ color: theme.textSecondary }, compactRowTextStyle]}>{it.barcode || '-'}</ThemedText></View>
      <View style={{ flex: 1 }}><ThemedText type="small" style={[{ color: theme.textSecondary }, compactRowTextStyle]}>{it.category || '-'}</ThemedText></View>
      <View style={{ flex: 1 }}><ThemedText type="small" style={compactRowTextStyle}>{it.stockQty ?? it.stock ?? 0}</ThemedText></View>
      <View style={{ flex: 1 }}><ThemedText type="small" style={compactRowTextStyle}>{it.minStock ?? 0}</ThemedText></View>
      <View style={{ flex: 1 }}><ThemedText type="small" style={compactRowTextStyle}>£ {formatCents(it.price || 0)}</ThemedText></View>
      <View style={{ flex: actionsFlex, flexDirection: 'row', justifyContent: 'flex-end', alignItems: 'center', minWidth: isCompact ? 72 : 96 }}>
        <Pressable onPress={()=>decrement(it.id)} style={{ marginRight: actionSpacing }}><Feather name="minus-circle" size={actionIconSize} color={theme.warning} /></Pressable>
        <Pressable onPress={()=>openEdit(it)} style={{ marginRight: actionSpacing }}><Feather name="edit-2" size={actionIconSize} color={theme.primary} /></Pressable>
        <Pressable onPress={() => handleDeleteItem(it.id)}><Feather name="trash-2" size={actionIconSize} color={theme.danger} /></Pressable>
      </View>
    </View>
  );

  // Render collapsible category section
  const renderCategorySection = (categoryName: string, categoryItems: InventoryItem[], categoryKey: string) => {
    const isCollapsed = collapsedCategories[categoryKey];
    return (
      <View key={categoryKey} style={{ marginBottom: Spacing.sm }}>
        <Pressable 
          onPress={() => toggleCategory(categoryKey)}
          style={{ 
            flexDirection: 'row', 
            alignItems: 'center', 
            backgroundColor: theme.backgroundSecondary, 
            padding: Spacing.sm, 
            borderRadius: BorderRadius.sm 
          }}
        >
          <Feather name={isCollapsed ? 'chevron-right' : 'chevron-down'} size={18} color={theme.text} style={{ marginRight: Spacing.xs }} />
          <ThemedText type="body" style={{ fontWeight: '600' }}>{categoryName}</ThemedText>
          <ThemedText type="small" style={{ color: theme.textSecondary, marginLeft: Spacing.xs }}>({categoryItems.length})</ThemedText>
        </Pressable>
        {!isCollapsed && (
          <View>
            {categoryItems.map(renderItemRow)}
          </View>
        )}
      </View>
    );
  };

  return (
    <ScrollView
      contentContainerStyle={{
        padding: Spacing.lg,
        paddingTop: Math.max(headerHeight, insets.top) + Spacing.xl,
        paddingBottom: insets.bottom + Spacing.xl,
      }}
    >
      {/* Search Bar */}
      <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: theme.backgroundSecondary, borderRadius: BorderRadius.md, paddingHorizontal: Spacing.md }}>
        <Feather name="search" size={18} color={theme.textSecondary} style={{ marginRight: Spacing.sm }} />
        <ThemedTextInput
          placeholder="Search by name, barcode, or category..."
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholderTextColor={theme.textSecondary}
          style={{ 
            flex: 1, 
            paddingVertical: Spacing.md,
            fontSize: 14,
            borderWidth: 0,
            backgroundColor: 'transparent'
          }}
        />
        {searchQuery.length > 0 && (
          <Pressable onPress={() => setSearchQuery('')}>
            <Feather name="x" size={18} color={theme.textSecondary} />
          </Pressable>
        )}
      </View>

      <View style={{ marginTop: Spacing.md }}>
        {/* Medicines Section - Table Row */}
        <View style={{ marginBottom: Spacing.lg }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: Spacing.sm, flexWrap: 'wrap' }}>
            <ThemedText type={sectionTitleType}>Medicines</ThemedText>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: isCompact ? Spacing.xs : Spacing.sm }}>
              <Button onPress={() => openNew('medicine')} style={compactButtonStyle} textStyle={compactButtonTextStyle}>Add Item</Button>
              <Button onPress={() => { setBulkMode('medicine'); setBulkModalVisible(true); }} style={compactButtonStyle} textStyle={compactButtonTextStyle}>Upload CSV</Button>
            </View>
          </View>
          <View style={{ marginTop: Spacing.sm, borderRadius: BorderRadius.sm, overflow: 'hidden' }}>
            <View style={{ flexDirection: 'row', backgroundColor: theme.backgroundSecondary, padding: tablePadding }}>
              <View style={{ flex: 3 }}><ThemedText type="small" style={compactHeaderTextStyle}>{headerLabels.name}</ThemedText></View>
              <View style={{ flex: 2 }}><ThemedText type="small" style={compactHeaderTextStyle}>{headerLabels.barcode}</ThemedText></View>
              <View style={{ flex: 1 }}><ThemedText type="small" style={compactHeaderTextStyle}>{headerLabels.category}</ThemedText></View>
              <View style={{ flex: 1 }}><ThemedText type="small" style={compactHeaderTextStyle}>{headerLabels.stock}</ThemedText></View>
              <View style={{ flex: 1 }}><ThemedText type="small" style={compactHeaderTextStyle}>{headerLabels.min}</ThemedText></View>
              <View style={{ flex: 1 }}><ThemedText type="small" style={compactHeaderTextStyle}>{headerLabels.price}</ThemedText></View>
              <View style={{ flex: actionsFlex }}><ThemedText type="small" style={compactHeaderTextStyle}>{headerLabels.actions}</ThemedText></View>
            </View>
            {(() => {
              const filteredItems = filterItems(items.filter(it => it.type === 'medicine'));
              const grouped = groupByCategory(filteredItems);
              return Object.keys(grouped).sort().map(catName => 
                renderCategorySection(catName, grouped[catName], `medicine-${catName}`)
              );
            })()}
          </View>
        </View>

        {/* Procedures Section - Table Row */}
        <View style={{ marginBottom: Spacing.lg }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: Spacing.sm, flexWrap: 'wrap' }}>
            <ThemedText type={sectionTitleType}>Procedures</ThemedText>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: isCompact ? Spacing.xs : Spacing.sm }}>
              <Button onPress={() => openNew('procedure')} style={compactButtonStyle} textStyle={compactButtonTextStyle}>Add Item</Button>
              <Button onPress={() => { setBulkMode('procedure'); setBulkModalVisible(true); }} style={compactButtonStyle} textStyle={compactButtonTextStyle}>Upload CSV</Button>
            </View>
          </View>
          <View style={{ marginTop: Spacing.sm, borderRadius: BorderRadius.sm, overflow: 'hidden' }}>
            <View style={{ flexDirection: 'row', backgroundColor: theme.backgroundSecondary, padding: tablePadding }}>
              <View style={{ flex: 3 }}><ThemedText type="small" style={compactHeaderTextStyle}>{headerLabels.name}</ThemedText></View>
              <View style={{ flex: 2 }}><ThemedText type="small" style={compactHeaderTextStyle}>{headerLabels.barcode}</ThemedText></View>
              <View style={{ flex: 1 }}><ThemedText type="small" style={compactHeaderTextStyle}>{headerLabels.category}</ThemedText></View>
              <View style={{ flex: 1 }}><ThemedText type="small" style={compactHeaderTextStyle}>{headerLabels.stock}</ThemedText></View>
              <View style={{ flex: 1 }}><ThemedText type="small" style={compactHeaderTextStyle}>{headerLabels.min}</ThemedText></View>
              <View style={{ flex: 1 }}><ThemedText type="small" style={compactHeaderTextStyle}>{headerLabels.price}</ThemedText></View>
              <View style={{ flex: actionsFlex }}><ThemedText type="small" style={compactHeaderTextStyle}>{headerLabels.actions}</ThemedText></View>
            </View>
            {(() => {
              const filteredItems = filterItems(items.filter(it => it.type === 'procedure' || it.type === 'other'));
              const grouped = groupByCategory(filteredItems);
              return Object.keys(grouped).sort().map(catName => 
                renderCategorySection(catName, grouped[catName], `procedure-${catName}`)
              );
            })()}
          </View>
        </View>

        {/* Vaccines Section - Table Row */}
        <View style={{ marginBottom: Spacing.lg }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: Spacing.sm, flexWrap: 'wrap' }}>
            <ThemedText type={sectionTitleType}>Vaccines</ThemedText>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: isCompact ? Spacing.xs : Spacing.sm }}>
              <Button onPress={() => openNew('vaccine')} style={compactButtonStyle} textStyle={compactButtonTextStyle}>Add Item</Button>
              <Button onPress={() => { setBulkMode('vaccine'); setBulkModalVisible(true); }} style={compactButtonStyle} textStyle={compactButtonTextStyle}>Upload CSV</Button>
            </View>
          </View>
          <View style={{ marginTop: Spacing.sm, borderRadius: BorderRadius.sm, overflow: 'hidden' }}>
            <View style={{ flexDirection: 'row', backgroundColor: theme.backgroundSecondary, padding: tablePadding }}>
              <View style={{ flex: 3 }}><ThemedText type="small" style={compactHeaderTextStyle}>{headerLabels.name}</ThemedText></View>
              <View style={{ flex: 2 }}><ThemedText type="small" style={compactHeaderTextStyle}>{headerLabels.barcode}</ThemedText></View>
              <View style={{ flex: 1 }}><ThemedText type="small" style={compactHeaderTextStyle}>{headerLabels.category}</ThemedText></View>
              <View style={{ flex: 1 }}><ThemedText type="small" style={compactHeaderTextStyle}>{headerLabels.stock}</ThemedText></View>
              <View style={{ flex: 1 }}><ThemedText type="small" style={compactHeaderTextStyle}>{headerLabels.min}</ThemedText></View>
              <View style={{ flex: 1 }}><ThemedText type="small" style={compactHeaderTextStyle}>{headerLabels.price}</ThemedText></View>
              <View style={{ flex: actionsFlex }}><ThemedText type="small" style={compactHeaderTextStyle}>{headerLabels.actions}</ThemedText></View>
            </View>
            {(() => {
              const filteredItems = filterItems(items.filter(it => it.type === 'vaccine'));
              const grouped = groupByCategory(filteredItems);
              return Object.keys(grouped).sort().map(catName => 
                renderCategorySection(catName, grouped[catName], `vaccine-${catName}`)
              );
            })()}
          </View>
        </View>
      </View>
      
      {/* Deworming Section - Table Row */}
      <View style={{ marginBottom: Spacing.lg }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: Spacing.sm, flexWrap: 'wrap' }}>
          <ThemedText type={sectionTitleType}>Deworming</ThemedText>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: isCompact ? Spacing.xs : Spacing.sm }}>
            <Button onPress={() => openNew('deworming')} style={compactButtonStyle} textStyle={compactButtonTextStyle}>Add Item</Button>
            <Button onPress={() => { setBulkMode('deworming'); setBulkModalVisible(true); }} style={compactButtonStyle} textStyle={compactButtonTextStyle}>Upload CSV</Button>
          </View>
        </View>
        <View style={{ marginTop: Spacing.sm, borderRadius: BorderRadius.sm, overflow: 'hidden' }}>
          <View style={{ flexDirection: 'row', backgroundColor: theme.backgroundSecondary, padding: tablePadding }}>
            <View style={{ flex: 3 }}><ThemedText type="small" style={compactHeaderTextStyle}>{headerLabels.name}</ThemedText></View>
            <View style={{ flex: 2 }}><ThemedText type="small" style={compactHeaderTextStyle}>{headerLabels.barcode}</ThemedText></View>
            <View style={{ flex: 1 }}><ThemedText type="small" style={compactHeaderTextStyle}>{headerLabels.category}</ThemedText></View>
            <View style={{ flex: 1 }}><ThemedText type="small" style={compactHeaderTextStyle}>{headerLabels.stock}</ThemedText></View>
            <View style={{ flex: 1 }}><ThemedText type="small" style={compactHeaderTextStyle}>{headerLabels.min}</ThemedText></View>
            <View style={{ flex: 1 }}><ThemedText type="small" style={compactHeaderTextStyle}>{headerLabels.price}</ThemedText></View>
            <View style={{ flex: actionsFlex }}><ThemedText type="small" style={compactHeaderTextStyle}>{headerLabels.actions}</ThemedText></View>
          </View>
          {(() => {
            const filteredItems = filterItems(items.filter(it => it.type === 'deworming'));
            const grouped = groupByCategory(filteredItems);
            return Object.keys(grouped).sort().map(catName => 
              renderCategorySection(catName, grouped[catName], `deworming-${catName}`)
            );
          })()}
        </View>
      </View>

      {/* Store Section - Table Row */}
      <View style={{ marginBottom: Spacing.lg }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: Spacing.sm, flexWrap: 'wrap' }}>
          <ThemedText type={sectionTitleType}>Store</ThemedText>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: isCompact ? Spacing.xs : Spacing.sm }}>
            <Button onPress={() => openNew('store')} style={compactButtonStyle} textStyle={compactButtonTextStyle}>Add Item</Button>
            <Button onPress={() => { setBulkMode('store'); setBulkModalVisible(true); }} style={compactButtonStyle} textStyle={compactButtonTextStyle}>Upload CSV</Button>
          </View>
        </View>
        <View style={{ marginTop: Spacing.sm, borderRadius: BorderRadius.sm, overflow: 'hidden' }}>
          <View style={{ flexDirection: 'row', backgroundColor: theme.backgroundSecondary, padding: tablePadding }}>
            <View style={{ flex: 3 }}><ThemedText type="small" style={compactHeaderTextStyle}>{headerLabels.name}</ThemedText></View>
            <View style={{ flex: 2 }}><ThemedText type="small" style={compactHeaderTextStyle}>{headerLabels.barcode}</ThemedText></View>
            <View style={{ flex: 1 }}><ThemedText type="small" style={compactHeaderTextStyle}>{headerLabels.category}</ThemedText></View>
            <View style={{ flex: 1 }}><ThemedText type="small" style={compactHeaderTextStyle}>{headerLabels.stock}</ThemedText></View>
            <View style={{ flex: 1 }}><ThemedText type="small" style={compactHeaderTextStyle}>{headerLabels.min}</ThemedText></View>
            <View style={{ flex: 1 }}><ThemedText type="small" style={compactHeaderTextStyle}>{headerLabels.price}</ThemedText></View>
            <View style={{ flex: actionsFlex }}><ThemedText type="small" style={compactHeaderTextStyle}>{headerLabels.actions}</ThemedText></View>
          </View>
          {(() => {
            const filteredItems = filterItems(items.filter(it => it.type === 'store'));
            const grouped = groupByCategory(filteredItems);
            return Object.keys(grouped).sort().map(catName => 
              renderCategorySection(catName, grouped[catName], `store-${catName}`)
            );
          })()}
        </View>
      </View>

      <Modal visible={showModal} transparent animationType="slide" onRequestClose={()=>setShowModal(false)}>
        <View style={{ flex:1, backgroundColor:'rgba(0,0,0,0.5)', justifyContent:'center', padding: Spacing.lg }}>
          <View style={{ backgroundColor: theme.backgroundRoot, borderRadius: BorderRadius.lg, padding: Spacing.md, maxHeight: '90%' }}>
            <ScrollView>
              <ThemedText type="h3">{editing ? 'Edit Item' : 'New Inventory Item'}</ThemedText>
              
              {!editing && (
                <View style={{ marginTop: Spacing.md }}>
                  <ThemedText type="body" style={{ fontWeight: '600', marginBottom: Spacing.md }}>Select Item Type</ThemedText>
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm }}>
                    {['medicine', 'vaccine', 'deworming', 'procedure', 'store'].map((t) => (
                      <Pressable
                        key={t}
                        onPress={() => setType(t)}
                        style={{
                          paddingVertical: Spacing.sm,
                          paddingHorizontal: Spacing.md,
                          borderRadius: BorderRadius.md,
                          backgroundColor: type === t ? theme.primary : theme.backgroundSecondary,
                          borderWidth: type === t ? 0 : 1,
                          borderColor: theme.border,
                        }}
                      >
                        <ThemedText type="small" style={{ color: type === t ? theme.buttonText : theme.text, fontWeight: type === t ? '600' : '400', textTransform: 'capitalize' }}>
                          {t}
                        </ThemedText>
                      </Pressable>
                    ))}
                  </View>
                </View>
              )}
            
              <View style={{ marginTop: Spacing.md }}>
                <ThemedText type="body" style={{ fontWeight: '600', marginBottom: Spacing.xs }}>Name</ThemedText>
                <ThemedTextInput placeholder="Enter item name" value={name} onChangeText={setName} placeholderTextColor={theme.textSecondary} style={{ borderWidth:1, borderRadius: BorderRadius.md, padding: Spacing.md, borderColor: theme.border }} />
              </View>

              <View style={{ marginTop: Spacing.md }}>
                <ThemedText type="body" style={{ fontWeight: '600', marginBottom: Spacing.xs }}>Category</ThemedText>
                <ThemedTextInput placeholder="e.g., Antibiotics, Supplements" value={category} onChangeText={setCategory} placeholderTextColor={theme.textSecondary} style={{ borderWidth:1, borderRadius: BorderRadius.md, padding: Spacing.md, borderColor: theme.border }} />
              </View>

              <View style={{ marginTop: Spacing.md }}>
                <ThemedText type="body" style={{ fontWeight: '600', marginBottom: Spacing.xs }}>Barcode</ThemedText>
                <ThemedTextInput placeholder="Optional barcode" value={barcode} onChangeText={setBarcode} placeholderTextColor={theme.textSecondary} style={{ borderWidth:1, borderRadius: BorderRadius.md, padding: Spacing.md, borderColor: theme.border }} />
              </View>

              <View style={{ marginTop: Spacing.md, flexDirection: 'row', gap: Spacing.md }}>
                <View style={{ flex: 1 }}>
                  <ThemedText type="body" style={{ fontWeight: '600', marginBottom: Spacing.xs }}>Stock</ThemedText>
                  <ThemedTextInput placeholder="0" value={stock} onChangeText={setStock} keyboardType='numeric' placeholderTextColor={theme.textSecondary} style={{ borderWidth:1, borderRadius: BorderRadius.md, padding: Spacing.md, borderColor: theme.border }} />
                </View>
                <View style={{ flex: 1 }}>
                  <ThemedText type="body" style={{ fontWeight: '600', marginBottom: Spacing.xs }}>Min Stock</ThemedText>
                  <ThemedTextInput placeholder="0" value={minStock} onChangeText={setMinStock} keyboardType='numeric' placeholderTextColor={theme.textSecondary} style={{ borderWidth:1, borderRadius: BorderRadius.md, padding: Spacing.md, borderColor: theme.border }} />
                </View>
              </View>

              <View style={{ marginTop: Spacing.md }}>
                <ThemedText type="body" style={{ fontWeight: '600', marginBottom: Spacing.xs }}>Price (£)</ThemedText>
                <ThemedTextInput placeholder="0.00" value={price} onChangeText={setPrice} keyboardType='numeric' placeholderTextColor={theme.textSecondary} style={{ borderWidth:1, borderRadius: BorderRadius.md, padding: Spacing.md, borderColor: theme.border }} />
              </View>

              <View style={{ flexDirection:'row', marginTop: Spacing.lg, gap: Spacing.sm }}>
                <Button onPress={save} style={{ flex: 1 }}>{editing ? 'Save' : 'Add'}</Button>
                <Button onPress={()=>setShowModal(false)} style={{ flex: 1 }}>Cancel</Button>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>
      <Modal visible={bulkModalVisible} transparent animationType="slide" onRequestClose={()=>setBulkModalVisible(false)}>
        <View style={{ flex:1, backgroundColor:'rgba(0,0,0,0.5)', justifyContent:'center', padding: Spacing.lg }}>
          <View style={{ backgroundColor: theme.backgroundRoot, borderRadius: BorderRadius.lg, padding: Spacing.md, maxHeight: '80%' }}>
            <ThemedText type="h3">Bulk upload — {bulkMode === 'medicine' ? 'Medicines' : bulkMode === 'vaccine' ? 'Vaccines' : bulkMode === 'procedure' ? 'Procedures' : bulkMode === 'deworming' ? 'Deworming Items' : bulkMode === 'store' ? 'Store Items' : 'Items'}</ThemedText>
            <ThemedText type="small" style={{ color: theme.textSecondary, marginTop: Spacing.sm }}>Paste CSV here. First row should be headers (name, barcode, price, stock, expiry, manufacturer, category, id optional).</ThemedText>
            <ThemedTextInput value={csvText} onChangeText={setCsvText} placeholder="name,price,stock,expiry,manufacturer" placeholderTextColor={theme.textSecondary} multiline style={{ borderWidth:1, borderRadius: BorderRadius.md, padding: Spacing.md, marginTop: Spacing.sm, minHeight: 140 }} />

            <View style={{ flexDirection:'row', marginTop: Spacing.md }}>
              <Button onPress={handleParseCsv} style={{ marginRight: Spacing.sm }}>Preview</Button>
              <Button onPress={handleImportCsv}>Import</Button>
            </View>

            <ScrollView style={{ marginTop: Spacing.sm, maxHeight: 220 }}>
              {previewItems.map(it=> (
                <View key={it.id} style={{ padding: Spacing.sm, borderRadius: BorderRadius.md, backgroundColor: theme.backgroundSecondary, marginBottom: Spacing.xs }}>
                  <ThemedText type="body">{it.name}</ThemedText>
                  <ThemedText type="small" style={{ color: theme.textSecondary }}>{it.type} • {it.stock} • £ {formatCents(it.price || 0)}</ThemedText>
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
