import React, { useState, useEffect, useCallback } from 'react';
import { FlatList, StyleSheet, RefreshControl, View, Pressable, ScrollView, Alert } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useHeaderHeight } from '@react-navigation/elements';
import { useBottomTabBarHeight } from '@react-navigation/bottom-tabs';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';

import { PetCard } from '@/components/PetCard';
import { SearchInput } from '@/components/SearchInput';
import { EmptyState } from '@/components/EmptyState';
import { ThemedText } from '@/components/ThemedText';
import { useTheme } from '@/hooks/useTheme';
import { Spacing, BorderRadius } from '@/constants/theme';
import { storage } from '@/lib/storage';
import { api } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import { getEstimateByReference } from '@/lib/estimateBillUtils';
import type { Pet } from '@/types';

export default function PatientsScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const tabBarHeight = useBottomTabBarHeight();
  const { theme } = useTheme();
  const { authToken, doctor } = useAuth();
  const clinicId = doctor?.clinicId || doctor?.id;
  const navigation = useNavigation<any>();

  const [refreshing, setRefreshing] = useState(false);
  const [pets, setPets] = useState<Pet[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [estimateBillResult, setEstimateBillResult] = useState<any>(null);
  const [showEstimateCard, setShowEstimateCard] = useState(false);

  const loadPets = async () => {
    try {
      let petData: Pet[] = [];

      if (authToken) {
        // Load normalized pets via storage (API-backed)
        petData = await storage.getPets();
      } else {
        // Fallback to local storage if no auth token
        petData = await storage.getPets();
      }

      setPets(petData);
    } catch (error) {
      console.error('Error loading pets:', error);
      // Fallback to local storage on error
      const storedPets = await storage.getPets();
      setPets(storedPets);
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadPets();
    }, [authToken]),
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await loadPets();
    setRefreshing(false);
  };

  const handleSearchChange = async (text: string) => {
    setSearchQuery(text);
    setShowEstimateCard(false);
    setEstimateBillResult(null);

    // Check if the search query looks like an estimate reference (e.g., PETP-JAN-EST-001)
    const estimateRefPattern = /^[A-Z]{4}-[A-Z]{3}-EST-\d{3}$/i;
    if (estimateRefPattern.test(text.trim())) {
      try {
        const estimate = await getEstimateByReference(text.trim().toUpperCase());
        if (estimate) {
          setEstimateBillResult(estimate);
          setShowEstimateCard(true);
        }
      } catch (error) {
        console.error('Error fetching estimate:', error);
      }
    }
  };

  const filteredPets = pets.filter(
    (pet) =>
      pet.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      pet.owner.toLowerCase().includes(searchQuery.toLowerCase()) ||
      pet.number.toLowerCase().includes(searchQuery.toLowerCase()) ||
      pet.breed.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  const handlePetPress = (pet: Pet) => {
    navigation.navigate('PetDetail', { petId: pet.id });
  };

  const handleAddPet = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    navigation.navigate('AddPet');
  };

  const renderPet = ({ item }: { item: Pet }) => (
    <PetCard pet={item} onPress={() => handlePetPress(item)} />
  );

  const renderEstimateResult = () => {
    if (!showEstimateCard || !estimateBillResult) return null;

    const items = estimateBillResult.items || [];
    const total = estimateBillResult.total || 0;
    const date = estimateBillResult.date || '';
    const responsible = estimateBillResult.responsible || 'N/A';

    return (
      <View
        style={{
          marginBottom: Spacing.lg,
          padding: Spacing.lg,
          backgroundColor: theme.backgroundSecondary,
          borderRadius: BorderRadius.lg,
          borderLeftWidth: 4,
          borderLeftColor: theme.primary,
        }}
      >
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <View style={{ flex: 1 }}>
            <ThemedText type="h4">Estimate Bill Found</ThemedText>
            <ThemedText type="small" style={{ color: theme.textSecondary, marginTop: Spacing.xs }}>
              Reference: {estimateBillResult.ref}
            </ThemedText>
          </View>
          <Feather name="check-circle" size={24} color={theme.primary} />
        </View>

        <View style={{ marginTop: Spacing.md, paddingTop: Spacing.md, borderTopWidth: 1, borderTopColor: theme.border }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: Spacing.sm }}>
            <ThemedText type="small" style={{ color: theme.textSecondary }}>Date:</ThemedText>
            <ThemedText type="small">{date}</ThemedText>
          </View>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: Spacing.sm }}>
            <ThemedText type="small" style={{ color: theme.textSecondary }}>Staff:</ThemedText>
            <ThemedText type="small">{responsible}</ThemedText>
          </View>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: Spacing.sm }}>
            <ThemedText type="small" style={{ color: theme.textSecondary }}>Items:</ThemedText>
            <ThemedText type="small">{items.length}</ThemedText>
          </View>
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              marginTop: Spacing.md,
              paddingTop: Spacing.md,
              borderTopWidth: 1,
              borderTopColor: theme.border,
            }}
          >
            <ThemedText type="small" style={{ fontWeight: '600', color: theme.textSecondary }}>
              Total:
            </ThemedText>
            <ThemedText type="h4" style={{ color: theme.primary }}>
              Rs {total.toFixed(2)}
            </ThemedText>
          </View>
        </View>

        <Pressable
          style={{
            marginTop: Spacing.md,
            paddingVertical: Spacing.md,
            paddingHorizontal: Spacing.lg,
            backgroundColor: theme.primary,
            borderRadius: BorderRadius.md,
            alignItems: 'center',
          }}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            Alert.alert(
              'Estimate Bill Details',
              `Reference: ${estimateBillResult.ref}\n\nTotal Items: ${items.length}\nTotal Amount: Rs ${total.toFixed(2)}\n\nThis estimate can be converted to an invoice in the Billing Tab.`,
              [{ text: 'Close', onPress: () => {} }]
            );
          }}
        >
          <ThemedText type="small" style={{ color: '#FFFFFF', fontWeight: '600' }}>
            View Full Details
          </ThemedText>
        </Pressable>
      </View>
    );
  };

  if (loading) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: theme.backgroundRoot }]}>
        {[1, 2, 3, 4].map((i) => (
          <View
            key={i}
            style={[styles.skeleton, { backgroundColor: theme.backgroundDefault }]}
          />
        ))}
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: theme.backgroundRoot }}>
      <FlatList
        style={{ flex: 1 }}
        contentContainerStyle={{
          paddingTop: Math.max(headerHeight, insets.top) + Spacing.xl,
          paddingBottom: tabBarHeight + Spacing.xl,
          paddingHorizontal: Spacing.lg,
          flexGrow: 1,
        }}
        scrollIndicatorInsets={{ bottom: insets.bottom }}
        data={filteredPets}
        renderItem={renderPet}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={
          <>
            <SearchInput
              value={searchQuery}
              onChangeText={handleSearchChange}
              placeholder="Search patients or enter bill ref (e.g., PETP-JAN-EST-001)..."
            />
            {renderEstimateResult()}
          </>
        }
        ListEmptyComponent={
          <EmptyState
            image={require('../../assets/images/empty-patients.png')}
            title="No Patients Found"
            description={
              searchQuery
                ? 'No patients match your search criteria'
                : 'Start by adding your first patient'
            }
            buttonText={searchQuery && !showEstimateCard ? undefined : !searchQuery ? 'Add Patient' : undefined}
            onButtonPress={!searchQuery ? handleAddPet : undefined}
          />
        }
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        showsVerticalScrollIndicator={false}
      />
      <Pressable
        style={[styles.fab, { backgroundColor: theme.primary }]}
        onPress={handleAddPet}
      >
        <Feather name="plus" size={24} color="#FFFFFF" />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    paddingTop: 120,
    paddingHorizontal: Spacing.lg,
  },
  skeleton: {
    height: 80,
    borderRadius: BorderRadius.lg,
    marginBottom: Spacing.md,
  },
  fab: {
    position: 'absolute',
    right: Spacing.lg,
    bottom: 100,
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0 4px 8px rgba(0, 0, 0, 0.2)',
    elevation: 8,
  },
});
