import React from "react";
import { View, StyleSheet } from "react-native";
import { ThemedText } from "@/components/ThemedText";

const ReportHeader = () => {
  return (
    <View style={styles.container}>
     <ThemedText type="title" style={{ color: "#111827" }}>
  Reports
</ThemedText>

<ThemedText type="caption" style={{ color: "#6B7280" }}>
  Insights & performance overview
</ThemedText>
    </View>
  );
};

export default ReportHeader;

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
  },
});
