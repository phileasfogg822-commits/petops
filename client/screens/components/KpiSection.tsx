import React from "react";
import { View, StyleSheet } from "react-native";
import { ThemedText } from "@/components/ThemedText";

const KpiCard = ({ label, value, subValue }: { label: string; value: string; subValue?: string }) => (
  <View style={styles.card}>
    <ThemedText type="caption" style={{ color: "#6B7280" }}>
  {label}
</ThemedText>
<ThemedText type="subtitle" style={{ color: "#111827" }}>
  {value}
</ThemedText>
{subValue ? (
  <ThemedText type="caption" style={{ color: "#6B7280", marginTop: 4 }}>
    {subValue}
  </ThemedText>
) : null}
  </View>
);

const KpiSection = ({ data }: { data?: any }) => {
  const summaryData = data || {
    patients: 0,
    appointments: 0,
    revenue: 0,
    receivable: 0,
    completionRate: 0,
  };

  return (
    <View style={styles.container}>
      <KpiCard label="Patients" value={summaryData.patients.toString()} />
      <KpiCard label="Appointments" value={summaryData.appointments.toString()} />
      <KpiCard
        label="Revenue"
        value={`PKR ${summaryData.revenue.toLocaleString()}`}
        subValue={`Receivable: PKR ${summaryData.receivable.toLocaleString()}`}
      />
      <KpiCard label="Completion" value={`${summaryData.completionRate}%`} />
    </View>
  );
};

export default KpiSection;

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    marginBottom: 20,
  },
  card: {
  width: "48%",
  padding: 14,
  borderRadius: 12,
  backgroundColor: "#FFFFFF", // explicit
  borderWidth: 1,
  borderColor: "#E5E7EB", // subtle separation
},

});
