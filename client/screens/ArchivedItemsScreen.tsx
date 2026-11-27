import React, { useEffect, useState } from "react";
import { View, StyleSheet, FlatList, Pressable, RefreshControl } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { Feather } from "@expo/vector-icons";

import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius } from "@/constants/theme";
import { storage } from "@/lib/storage";
import { formatCents } from "@/lib/money";
import type { Bill, Pet } from "@/types";

export default function ArchivedItemsScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const { theme } = useTheme();
  const [archivedPets, setArchivedPets] = useState<Pet[]>([]);
  const [archivedBills, setArchivedBills] = useState<Bill[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState<"pets" | "bills">("pets");

  const load = async () => {
    const [pets, bills] = await Promise.all([
      storage.getArchivedPets(),
      storage.getArchivedBills(),
    ]);
    setArchivedPets(pets);
    setArchivedBills(bills as Bill[]);
  };

  useEffect(() => {
    load();
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  const restore = async (pet: Pet) => {
    await storage.restoreArchivedPet(pet.id);
    await load();
  };

  const restoreBill = async (bill: Bill) => {
    await storage.restoreArchivedBill(bill.id);
    await load();
  };

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: theme.backgroundRoot,
          paddingTop: Math.max(headerHeight, insets.top) + Spacing.xl,
        },
      ]}
    >
      <View style={styles.tabs}>
        <Pressable
          onPress={() => setActiveTab("pets")}
          style={[
            styles.tab,
            {
              backgroundColor: activeTab === "pets" ? theme.primary : theme.backgroundDefault,
              borderColor: activeTab === "pets" ? theme.primary : theme.border,
            },
          ]}
        >
          <ThemedText type="small" style={{ color: activeTab === "pets" ? theme.buttonText : theme.textSecondary }}>
            Archived Pets
          </ThemedText>
        </Pressable>
        <Pressable
          onPress={() => setActiveTab("bills")}
          style={[
            styles.tab,
            {
              backgroundColor: activeTab === "bills" ? theme.primary : theme.backgroundDefault,
              borderColor: activeTab === "bills" ? theme.primary : theme.border,
            },
          ]}
        >
          <ThemedText type="small" style={{ color: activeTab === "bills" ? theme.buttonText : theme.textSecondary }}>
            Archived Bills
          </ThemedText>
        </Pressable>
      </View>

      <FlatList<Pet | Bill>
        data={(activeTab === "pets" ? archivedPets : archivedBills) as Array<Pet | Bill>}
        keyExtractor={(item) => item.id}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        contentContainerStyle={{ paddingBottom: insets.bottom + Spacing.xl }}
        renderItem={({ item }) => {
          if (activeTab === "pets") {
            const pet = item as Pet;
            return (
              <View style={[styles.card, { backgroundColor: theme.backgroundDefault }]}
              >
                <View style={styles.cardHeader}>
                  <ThemedText type="body" style={{ fontWeight: "600" }}>{pet.name}</ThemedText>
                  <ThemedText type="small" style={{ color: theme.textSecondary }}>{pet.species} • {pet.owner}</ThemedText>
                </View>
                <Pressable onPress={() => restore(pet)} style={[styles.restoreButton, { backgroundColor: theme.primary }]}
                >
                  <Feather name="rotate-ccw" size={14} color={theme.buttonText} />
                  <ThemedText type="small" style={{ color: theme.buttonText, marginLeft: 6 }}>Restore</ThemedText>
                </Pressable>
              </View>
            );
          }

          const bill = item as Bill;
          const total = bill.total ?? 0;
          const ref = bill.ref || "Archived Bill";
          const date = bill.date ? new Date(bill.date).toLocaleDateString() : "";
          return (
            <View style={[styles.card, { backgroundColor: theme.backgroundDefault }]}
            >
              <View style={styles.cardHeader}>
                <ThemedText type="body" style={{ fontWeight: "600" }}>{ref}</ThemedText>
                <ThemedText type="small" style={{ color: theme.textSecondary }}>
                  {date} • {bill.status || "archived"}
                </ThemedText>
              </View>
              <View style={styles.billRow}>
                <ThemedText type="small" style={{ color: theme.textSecondary }}>Total</ThemedText>
                <ThemedText type="body" style={{ fontWeight: "600" }}>£ {formatCents(total)}</ThemedText>
              </View>
              <Pressable onPress={() => restoreBill(bill)} style={[styles.restoreButton, { backgroundColor: theme.primary }]}
              >
                <Feather name="rotate-ccw" size={14} color={theme.buttonText} />
                <ThemedText type="small" style={{ color: theme.buttonText, marginLeft: 6 }}>Restore</ThemedText>
              </Pressable>
            </View>
          );
        }}
        ListEmptyComponent={
          <View style={[styles.emptyCard, { backgroundColor: theme.backgroundDefault }]}
          >
            <ThemedText type="body" style={{ color: theme.textSecondary }}>
              {activeTab === "pets" ? "No archived patients" : "No archived bills"}
            </ThemedText>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: Spacing.lg,
  },
  card: {
    padding: Spacing.lg,
    borderRadius: BorderRadius.lg,
    marginBottom: Spacing.md,
  },
  cardHeader: {
    marginBottom: Spacing.md,
  },
  billRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: Spacing.md,
  },
  restoreButton: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.md,
  },
  tabs: {
    flexDirection: "row",
    gap: Spacing.sm,
    marginBottom: Spacing.lg,
  },
  tab: {
    flex: 1,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.md,
    alignItems: "center",
    borderWidth: 1,
  },
  emptyCard: {
    padding: Spacing.lg,
    borderRadius: BorderRadius.md,
    alignItems: "center",
  },
});
