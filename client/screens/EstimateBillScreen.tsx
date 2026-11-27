import React, { useEffect, useState, useCallback } from 'react';
import { View, ActivityIndicator, SafeAreaView, ScrollView, Pressable, Alert } from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import * as Haptics from 'expo-haptics';
import { EstimateForm } from '@/components/EstimateForm';
import { ThemedText } from '@/components/ThemedText';
import { ThemedTextInput } from '@/components/ThemedTextInput';
import { useTheme } from '@/hooks/useTheme';
import { Spacing, BorderRadius } from '@/constants/theme';
import { storage } from '@/lib/storage';
import { default as sync } from '@/lib/sync';
import { useAuth } from '@/contexts/AuthContext';
import { generateBillReference } from '@/lib/estimateBillUtils';
import { toCentsInt } from '@/lib/money';
import { setBillingScanContext } from '@/lib/billingScanContext';
import { subscribeScanEvents } from '@/lib/scanEvents';
import type { Bill, Pet, BillLineItem, InventoryItem } from '@/types';

export default function EstimateBillScreen() {
  const { theme } = useTheme();
  const navigation = useNavigation<any>();
  const { token } = useAuth();

  const [staff, setStaff] = useState<any[]>([]);
  const [generatedRef, setGeneratedRef] = useState('');
  const [isLoadingRef, setIsLoadingRef] = useState(true);
  const [pets, setPets] = useState<Pet[]>([]);
  const [petSearchQuery, setPetSearchQuery] = useState<string>('');
  const [selectedPetId, setSelectedPetId] = useState<string>('');
  const [clientName, setClientName] = useState<string>('');
  const [ownerName, setOwnerName] = useState<string>('');
  const [phoneNumber, setPhoneNumber] = useState<string>('');
  const [emailAddress, setEmailAddress] = useState<string>('');
  const [notes, setNotes] = useState<string>('');
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [scanEvent, setScanEvent] = useState<{ key: string; item: BillLineItem } | null>(null);

  // Set up barcode scan context when screen is focused
  useFocusEffect(
    useCallback(() => {
      setBillingScanContext({
        active: true,
        mode: 'estimate',
        petId: undefined,
      });
      return () => {
        setBillingScanContext({ active: false, mode: null, petId: undefined });
      };
    }, [])
  );

  useEffect(() => {
    const initData = async () => {
      await loadStaff();
      await loadPets();
      await generateRef();
    };
    initData();
  }, []);

  const loadStaff = async () => {
    const s = await storage.getStaff();
    const staffList = Array.isArray(s) ? s : [];
    setStaff(
      staffList.length
        ? staffList
        : [
            { id: 'default-1', name: 'Dr. Sarah Johnson' },
            { id: 'default-2', name: 'Dr. Michael Chen' },
          ]
    );
  };

  const loadPets = async () => {
    const list = await storage.getPets();
    setPets(Array.isArray(list) ? (list as Pet[]) : []);
  };

  const generateRef = async () => {
    try {
      const ref = await generateBillReference('EST', 'EST');
      setGeneratedRef(ref);
    } catch (error) {
      console.error('Error generating reference:', error);
      setGeneratedRef(`EST-${Date.now()}`);
    } finally {
      setIsLoadingRef(false);
    }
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

  // Load inventory on mount
  useEffect(() => {
    loadInventory();
  }, []);

  // Subscribe to barcode scan events
  useEffect(() => {
    const unsubscribe = subscribeScanEvents(async (event) => {
      if (event.target !== 'estimate') return;

      const match = await findItemByBarcode(event.code);
      if (!match) {
        Alert.alert(
          'Item not found',
          `No inventory item matches barcode ${event.code}. Would you like to add it to inventory?`,
          [
            {
              text: 'Cancel',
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

      setScanEvent({ key: `${event.code}-${Date.now()}`, item: buildLineItemFromInventory(match) });
    });

    return () => {
      unsubscribe();
    };
  }, [inventory]);

  const handleSave = async (bill: Bill) => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

    if (!token) {
      Alert.alert('Error', 'You are not authenticated. Please log in again.');
      return;
    }

    if (!clientName.trim()) {
      Alert.alert('Validation Error', 'Patient name is required.');
      return;
    }

    try {
      // Get staff first for estimate
      const staffList = await storage.getStaff();
      const firstStaff = Array.isArray(staffList) ? staffList[0] : null;
      const staffId = typeof firstStaff === 'string' ? 'staff-001' : (firstStaff?.id || 'staff-001');
      const staffName = typeof firstStaff === 'string' ? firstStaff : (firstStaff?.name || 'Staff');

      let patientId: string | undefined = selectedPetId;

      if (!patientId) {
        const tempId = `walkin-${Date.now()}`;
        const newPet: any = {
          id: tempId,
          number: tempId,
          name: clientName,
          species: 'other',
          breed: 'Unknown',
          age: 'Unknown',
          gender: 'unknown',
          owner: ownerName || clientName,
          ownerPhone: phoneNumber || 'N/A',
          ownerEmail: emailAddress || 'N/A',
          assignedVet: { id: staffId, name: staffName },
          status: 'active',
          isWalkIn: true, // Walk-in customer
        };

        await storage.addPet(newPet);

        // Fetch all pets and find the newly created one by name
        const pets = await storage.getPets();
        const createdPet = pets.find((p: any) => p.name === clientName && p.isWalkIn === true);

        if (createdPet) {
          patientId = createdPet.id;
          console.log('[EstimateBillScreen] Created patient ID:', patientId);
        } else {
          // Fallback to the temp ID if not found
          patientId = tempId;
          console.warn('[EstimateBillScreen] Patient not found in list, using temp ID');
        }
      }

      const estimateWithMeta = {
        ...bill,
        clientName: clientName.trim(),
        registeredPatientId: patientId,
        staffId: bill.staffId || staffId,
        notes: notes,
      };

      await storage.addWalkinEstimate(estimateWithMeta);

      try {
        await sync.enqueueCreate('walkinEstimates', estimateWithMeta);
      } catch (e) {
        console.warn('sync enqueue failed', e);
      }

      // Navigate back immediately, then show success
      navigation.goBack();
      setTimeout(() => {
        Alert.alert('Success', 'Estimate saved successfully!');
      }, 300);
    } catch (error: any) {
      console.error('Error saving estimate:', error);
      Alert.alert('Error', error?.message || 'Failed to save estimate.');
    }
  };

  const handleCancel = () => {
    navigation.goBack();
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.backgroundRoot }}>
      <ScrollView>
        {isLoadingRef ? (
          <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', height: 300 }}>
            <ActivityIndicator size="large" color={theme.primary} />
          </View>
        ) : (
          <View style={{ paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md, paddingTop: Spacing.xl * 3 }}>
            {/* Search and Patient Name in One Row */}
            <View style={{ flexDirection: 'row', gap: Spacing.md, marginBottom: Spacing.md }}>
              <View style={{ flex: 1 }}>
                <ThemedText type="small" style={{ color: theme.textSecondary, marginBottom: Spacing.sm, fontWeight: '600' }}>
                  Search Existing Patient
                </ThemedText>
                <ThemedTextInput
                  value={petSearchQuery}
                  onChangeText={setPetSearchQuery}
                  placeholder="Type 2+ letters..."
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
                <ThemedText type="small" style={{ color: theme.textSecondary, marginBottom: Spacing.sm, fontWeight: '600' }}>
                  Patient Name <ThemedText style={{ color: theme.warning, fontWeight: 'bold' }}>*</ThemedText>
                </ThemedText>
                <ThemedTextInput
                  value={clientName}
                  onChangeText={(v) => {
                    setClientName(v);
                    if (v.trim().length > 0) setSelectedPetId('');
                  }}
                  placeholder="Enter patient name"
                  placeholderTextColor={theme.textSecondary}
                  style={{
                    borderWidth: 1,
                    borderColor: clientName.trim() ? theme.border : theme.warning,
                    borderRadius: BorderRadius.md,
                    padding: Spacing.md,
                    color: theme.text,
                    backgroundColor: theme.backgroundDefault,
                  }}
                />
              </View>
            </View>

            {/* Search Results */}
            {petSearchQuery.trim().length >= 2 && (
              <View style={{ marginBottom: Spacing.lg, backgroundColor: theme.backgroundSecondary, borderRadius: BorderRadius.md, borderWidth: 1, borderColor: theme.border, maxHeight: 150 }}>
                <ScrollView nestedScrollEnabled>
                  {pets
                    .filter((p) => (p.name || '').toLowerCase().includes(petSearchQuery.toLowerCase()))
                    .slice(0, 10)
                    .map((p) => (
                      <Pressable
                        key={p.id}
                        onPress={() => {
                          setSelectedPetId(p.id);
                          setClientName(p.name || '');
                          setOwnerName(p.owner || '');
                          setPhoneNumber(p.ownerPhone || '');
                          setEmailAddress(p.ownerEmail || '');
                          setPetSearchQuery('');
                        }}
                        style={{ paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, borderBottomWidth: 1, borderBottomColor: theme.border, backgroundColor: selectedPetId === p.id ? theme.primary + '20' : 'transparent' }}
                      >
                        <ThemedText type="small" style={{ color: selectedPetId === p.id ? theme.primary : theme.text, fontWeight: selectedPetId === p.id ? '600' : 'normal' }}>
                          {p.name || 'Patient'}{p.owner ? ` (${p.owner})` : ''}
                        </ThemedText>
                      </Pressable>
                    ))}
                </ScrollView>
              </View>
            )}

            {/* Selected Patient */}
            {selectedPetId && (
              <View style={{ marginBottom: Spacing.lg, paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, backgroundColor: theme.primary + '20', borderRadius: BorderRadius.md, borderWidth: 1, borderColor: theme.primary }}>
                <ThemedText type="small" style={{ color: theme.primary, fontWeight: '600' }}>
                  ✓ Selected: {pets.find((p) => p.id === selectedPetId)?.name || 'Patient'}
                </ThemedText>
              </View>
            )}

            {/* Two Column Layout - Form on Left, Contact Info on Right */}
            <View style={{ flexDirection: 'row', gap: Spacing.lg }}>
              {/* Left Column - Form */}
              <View style={{ flex: 1 }}>
                <EstimateForm
                  isEstimateMode={true}
                  patientOverride={{ clientName }}
                  staff={staff}
                  onSave={handleSave}
                  onCancel={handleCancel}
                  showAddTodaysBillables={true}
                  autoGenerateRef={true}
                  generatedRef={generatedRef}
                  scanEvent={scanEvent}
                  titleOverride=""
                  saveLabelOverride="Save"
                  hideNotes={true}
                  hidePaymentDetails={true}
                />
              </View>

              {/* Right Column - Contact Information */}
              <View style={{ flex: 1 }}>
                {/* Owner Name */}
                <ThemedText type="small" style={{ color: theme.textSecondary, marginBottom: Spacing.xs, fontWeight: '600' }}>
                  Owner Name
                </ThemedText>
                <ThemedTextInput
                  value={ownerName}
                  onChangeText={setOwnerName}
                  placeholder="Optional"
                  placeholderTextColor={theme.textSecondary}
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

                {/* Phone Number */}
                <ThemedText type="small" style={{ color: theme.textSecondary, marginBottom: Spacing.xs, fontWeight: '600' }}>
                  Phone Number
                </ThemedText>
                <ThemedTextInput
                  value={phoneNumber}
                  onChangeText={setPhoneNumber}
                  placeholder="Optional"
                  placeholderTextColor={theme.textSecondary}
                  keyboardType="phone-pad"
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

                {/* Email Address */}
                <ThemedText type="small" style={{ color: theme.textSecondary, marginBottom: Spacing.xs, fontWeight: '600' }}>
                  Email Address
                </ThemedText>
                <ThemedTextInput
                  value={emailAddress}
                  onChangeText={setEmailAddress}
                  placeholder="Optional"
                  placeholderTextColor={theme.textSecondary}
                  keyboardType="email-address"
                  style={{
                    borderWidth: 1,
                    borderColor: theme.border,
                    borderRadius: BorderRadius.md,
                    padding: Spacing.md,
                    color: theme.text,
                    backgroundColor: theme.backgroundDefault,
                    marginBottom: Spacing.lg,
                  }}
                />

                {/* Notes */}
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
                    marginBottom: Spacing.lg,
                  }}
                />
              </View>
            </View>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>  );
}