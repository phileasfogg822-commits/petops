import React from "react";
import { View, StyleSheet, useWindowDimensions } from "react-native";
import { ThemedText } from "@/components/ThemedText";
import { formatCents } from "@/lib/money";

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

const KpiSection = ({ data, hideRevenue }: { data?: any; hideRevenue?: boolean }) => {
  const { width } = useWindowDimensions();
  const isDesktop = width >= 1024;
  const summaryData = data || {
    patients: 0,
    appointments: 0,
    revenue: 0,
    receivable: 0,
    completionRate: 0,
  };

  const containerStyle = isDesktop ? styles.containerDesktop : styles.containerMobile;

  return (
    <View style={containerStyle}>
      <KpiCard label="Patients" value={summaryData.patients.toString()} />
      <KpiCard label="Appointments" value={summaryData.appointments.toString()} />
      {hideRevenue ? null : (
        <KpiCard
          label="Revenue"
          value={`£ ${formatCents(summaryData.revenue)}`}
          subValue={`Receivable: £ ${formatCents(summaryData.receivable)}`}
        />
      )}
      <KpiCard label="Completion" value={`${summaryData.completionRate}%`} />
    </View>
  );
};

export default KpiSection;

const styles = StyleSheet.create({
  containerDesktop: {
    flexDirection: "row",
    flexWrap: "nowrap",
    gap: 12,
    marginBottom: 20,
  },
  containerMobile: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    marginBottom: 20,
  },
  card: {
    flex: 1,
    minWidth: "22%",
    padding: 14,
    borderRadius: 12,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
});
