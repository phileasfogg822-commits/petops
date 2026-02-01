import React from "react";
import { View, StyleSheet } from "react-native";
import { ThemedText } from "@/components/ThemedText";

const FilterChip = ({ label }: { label: string }) => (
  <View style={styles.chip}>
    <ThemedText type="caption" style={{ color: "#374151" }}>
  {label}
</ThemedText>
  </View>
);

const FiltersRow = () => {
  return (
    <View style={styles.container}>
      <FilterChip label="Date Range" />
      <FilterChip label="Doctor" />
      <FilterChip label="Status" />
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

});
