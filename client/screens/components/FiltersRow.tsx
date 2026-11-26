import React, { useMemo, useState } from "react";
import { View, StyleSheet, Pressable, Modal } from "react-native";
import { ThemedText } from "@/components/ThemedText";
import { DateInput } from "@/components/DateInput";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius } from "@/constants/theme";

type FiltersRowProps = {
  startDate: string;
  endDate: string;
  onApplyRange: (startDate: string, endDate: string) => void;
};

const FiltersRow = ({ startDate, endDate, onApplyRange }: FiltersRowProps) => {
  const { theme } = useTheme();
  const [showRangeModal, setShowRangeModal] = useState(false);
  const [draftStart, setDraftStart] = useState(startDate);
  const [draftEnd, setDraftEnd] = useState(endDate);

  const rangeLabel = useMemo(() => {
    if (!startDate && !endDate) return "Date Range";
    if (startDate && endDate) return `${startDate} to ${endDate}`;
    return startDate || endDate || "Date Range";
  }, [startDate, endDate]);

  const openModal = () => {
    setDraftStart(startDate);
    setDraftEnd(endDate);
    setShowRangeModal(true);
  };

  const applyRange = () => {
    onApplyRange(draftStart.trim(), draftEnd.trim());
    setShowRangeModal(false);
  };

  return (
    <View style={styles.container}>
      <Pressable style={styles.chip} onPress={openModal}>
        <ThemedText type="caption" style={{ color: "#111827" }}>
          {rangeLabel}
        </ThemedText>
      </Pressable>

      <Modal visible={showRangeModal} animationType="fade" transparent={true} onRequestClose={() => setShowRangeModal(false)}>
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalCard, { backgroundColor: theme.backgroundRoot, borderColor: theme.border }]}>
            <ThemedText type="h3" style={{ marginBottom: Spacing.md }}>
              Select date range
            </ThemedText>
            <ThemedText type="small" style={{ color: theme.textSecondary, marginBottom: Spacing.xs }}>
              Start date (YYYY-MM-DD)
            </ThemedText>
            <DateInput
              value={draftStart}
              onChangeText={setDraftStart}
              placeholder="YYYY-MM-DD"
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
            <ThemedText type="small" style={{ color: theme.textSecondary, marginBottom: Spacing.xs }}>
              End date (YYYY-MM-DD)
            </ThemedText>
            <DateInput
              value={draftEnd}
              onChangeText={setDraftEnd}
              placeholder="YYYY-MM-DD"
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

            <View style={styles.modalActions}>
              <Pressable
                onPress={() => setShowRangeModal(false)}
                style={[styles.modalButton, { backgroundColor: theme.backgroundSecondary }]}
              >
                <ThemedText type="body" style={{ color: theme.text, fontWeight: "600" }}>
                  Cancel
                </ThemedText>
              </Pressable>
              <Pressable
                onPress={applyRange}
                style={[styles.modalButton, { backgroundColor: theme.primary }]}
              >
                <ThemedText type="body" style={{ color: theme.buttonText, fontWeight: "600" }}>
                  Apply
                </ThemedText>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

export default FiltersRow;

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 20,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: "#F3F4F6",
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  modalCard: {
    width: "100%",
    maxWidth: 360,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
  },
  modalActions: {
    flexDirection: "row",
    gap: 12,
    marginTop: 16,
  },
  modalButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: "center",
  },

});
