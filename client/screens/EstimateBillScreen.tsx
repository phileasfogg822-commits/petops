import React, { useEffect, useState } from 'react';
import { View, ActivityIndicator, SafeAreaView } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import * as Haptics from 'expo-haptics';

import { EstimateForm } from '@/components/EstimateForm';
import { useTheme } from '@/hooks/useTheme';
import { storage } from '@/lib/storage';
import sync from '@/lib/sync';
import { generateBillReference } from '@/lib/estimateBillUtils';
import { useAuth } from '@/contexts/AuthContext';
import type { Bill } from '@/types';

export default function EstimateBillScreen() {
  const { theme } = useTheme();
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { doctor } = useAuth();

  // Check if this is for Invoice (INV) or Estimate (EST) - default is EST
  const isInvoiceMode = route.params?.isInvoice || false;

  const [staff, setStaff] = useState<string[]>([]);
  const [generatedRef, setGeneratedRef] = useState('');
  const [isLoadingRef, setIsLoadingRef] = useState(true);

  useEffect(() => {
    loadStaff();
    generateReference();
  }, [isInvoiceMode]);

  const loadStaff = async () => {
    const s = await storage.getStaff();
    const names = Array.isArray(s) ? s.map((x: any) => typeof x === 'string' ? x : x.name) : [];
    setStaff(names.length ? names : ['Dr. Sarah Johnson', 'Dr. Michael Chen']);
  };

  const generateReference = async () => {
    try {
      setIsLoadingRef(true);
      const clinicName = doctor?.name || 'PetClinic';
      // Generate EST or INV reference based on mode
      const billType = isInvoiceMode ? 'INV' : 'EST';
      const ref = await generateBillReference(clinicName, billType);
      setGeneratedRef(ref);
    } catch (error) {
      console.error('Error generating reference:', error);
      setGeneratedRef(`${isInvoiceMode ? 'INV' : 'EST'}-${Date.now()}`);
    } finally {
      setIsLoadingRef(false);
    }
  };

  const handleSave = async (bill: Bill) => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    
    // Save to appropriate storage based on mode
    if (isInvoiceMode) {
      await storage.addBill(bill);
      try { await sync.enqueueCreate('bills', bill); } catch (e) { console.warn('enqueue bill failed', e); }
    } else {
      await storage.addEstimate(bill);
      try { await sync.enqueueCreate('estimates', bill); } catch (e) { console.warn('enqueue estimate failed', e); }
    }
    
    navigation.goBack();
  };

  const handleCancel = () => {
    navigation.goBack();
  };

  return (
    <View style={{ flex: 1, backgroundColor: theme.backgroundRoot }}>
      <SafeAreaView style={{ flex: 1 }}>
        {isLoadingRef ? (
          <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
            <ActivityIndicator size="large" color={theme.primary} />
          </View>
        ) : (
          <EstimateForm
            isEstimateMode={!isInvoiceMode}
            autoGenerateRef={true}
            generatedRef={generatedRef}
            staff={staff}
            onSave={handleSave}
            onCancel={handleCancel}
            showAddTodaysBillables={true}
          />
        )}
      </SafeAreaView>
    </View>
  );
}
