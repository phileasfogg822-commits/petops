import React, { useState, useEffect, useCallback } from "react";
import { FlatList, StyleSheet, RefreshControl, View, Pressable } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import { useNavigation, useFocusEffect } from "@react-navigation/native";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";

import { PetCard } from "@/components/PetCard";
import { SearchInput } from "@/components/SearchInput";
import { EmptyState } from "@/components/EmptyState";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius } from "@/constants/theme";
import { storage } from "@/lib/storage";
import { mockPets } from "@/lib/mockData";
import type { Pet } from "@/types";

export default function PatientsScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const tabBarHeight = useBottomTabBarHeight();
  const { theme } = useTheme();
  const navigation = useNavigation<any>();

  const [refreshing, setRefreshing] = useState(false);
  const [pets, setPets] = useState<Pet[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);

  const loadPets = async () => {
    const storedPets = await storage.getPets();
    if (storedPets.length === 0) {
      await storage.setPets(mockPets);
      setPets(mockPets);
    } else {
      setPets(storedPets);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadPets();
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadPets();
    }, [])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await loadPets();
    setRefreshing(false);
  };

  const filteredPets = pets.filter(
    (pet) =>
      pet.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      pet.owner.toLowerCase().includes(searchQuery.toLowerCase()) ||
      pet.number.toLowerCase().includes(searchQuery.toLowerCase()) ||
      pet.breed.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handlePetPress = (pet: Pet) => {
    navigation.navigate("PetDetail", { petId: pet.id });
  };

  const handleAddPet = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    navigation.navigate("AddPet");
  };

  const renderPet = ({ item }: { item: Pet }) => (
    <PetCard pet={item} onPress={() => handlePetPress(item)} />
  );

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
          paddingTop: headerHeight + Spacing.xl,
          paddingBottom: tabBarHeight + Spacing.xl,
          paddingHorizontal: Spacing.lg,
          flexGrow: 1,
        }}
        scrollIndicatorInsets={{ bottom: insets.bottom }}
        data={filteredPets}
        renderItem={renderPet}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={
          <SearchInput
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Search patients..."
          />
        }
        ListEmptyComponent={
          <EmptyState
            image={require("../../assets/images/empty-patients.png")}
            title="No Patients Found"
            description={
              searchQuery
                ? "No patients match your search criteria"
                : "Start by adding your first patient"
            }
            buttonText={searchQuery ? undefined : "Add Patient"}
            onButtonPress={searchQuery ? undefined : handleAddPet}
          />
        }
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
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
    position: "absolute",
    right: Spacing.lg,
    bottom: 100,
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 8,
  },
});
