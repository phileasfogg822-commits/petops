import React, { useEffect, useState } from 'react';
import { View, ActivityIndicator, SafeAreaView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useHeaderHeight } from '@react-navigation/elements';
import { useNavigation, useRoute } from '@react-navigation/native';
import * as Haptics from 'expo-haptics';

import { EstimateForm } from '@/components/EstimateForm';
import { useTheme } from '@/hooks/useTheme';
import { Spacing } from '@/constants/theme';
import { storage } from '@/lib/storage';
import { api } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import { generateBillReference } from '@/lib/estimateBillUtils';
import type { Bill } from '@/types';

export default function EstimateBillScreen() {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { doctor, token } = useAuth();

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
    if (!token) {
      Alert.alert('Error', 'You are not authenticated. Please log in again.');
      return;
    }
    try {
      if (isInvoiceMode) {
        // Server insert
        await storage.addBill(bill);
      } else {
        // For estimates, if you have a separate endpoint, use it; else fallback to local
        // Example: const savedEstimate = await api.addEstimate(token, bill);
        await storage.addEstimate(bill); // fallback if no server endpoint
      }
      navigation.goBack();
    } catch (error: any) {
      console.error('Error saving bill/estimate:', error);
      Alert.alert('Error', error?.message || 'Failed to save bill/estimate. Please try again.');
    }
  };

  const handleCancel = () => {
    navigation.goBack();
  };

  return (
    <View style={{ flex: 1, backgroundColor: theme.backgroundRoot }}>
      <SafeAreaView
        style={{ flex: 1, paddingTop: Math.max(headerHeight, insets.top) + Spacing.xl }}
      >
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
