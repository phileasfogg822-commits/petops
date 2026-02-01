import React from "react";
import { View, StyleSheet } from "react-native";
import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";

const DoctorRow = ({ 
  name, 
  appointments, 
  role, 
  email, 
  phone 
}: { 
  name: string; 
  appointments: number;
  role?: string;
  email?: string;
  phone?: string;
}) => {
  const { isDark } = useTheme();

  return (
    <View
      style={[
        styles.row,
        {
          backgroundColor: isDark ? "#1F2933" : "#FFFFFF",
          borderColor: isDark ? "#374151" : "#E5E7EB",
        },
      ]}
    >
      <View style={styles.header}>
        <ThemedText
          style={[
            styles.name,
            { color: isDark ? "#F9FAFB" : "#111827" },
          ]}
        >
          {name}
        </ThemedText>
        {role && (
          <ThemedText
            style={[
              styles.role,
              { color: isDark ? "#9CA3AF" : "#6B7280" },
            ]}
          >
            {role.charAt(0).toUpperCase() + role.slice(1)}
          </ThemedText>
        )}
      </View>

      <View style={styles.details}>
        <ThemedText
          style={[
            styles.meta,
            { color: isDark ? "#9CA3AF" : "#6B7280" },
          ]}
        >
          📋 Appointments: {appointments}
        </ThemedText>
        {email && (
          <ThemedText
            style={[
              styles.meta,
              { color: isDark ? "#9CA3AF" : "#6B7280" },
            ]}
          >
            📧 {email}
          </ThemedText>
        )}
        {phone && (
          <ThemedText
            style={[
              styles.meta,
              { color: isDark ? "#9CA3AF" : "#6B7280" },
            ]}
          >
            📱 {phone}
          </ThemedText>
        )}
      </View>
    </View>
  );
};

const DoctorBreakdown = ({ staffData }: { staffData?: any[] }) => {
  const { isDark } = useTheme();

  return (
    <View style={styles.container}>
      <ThemedText
        style={[
          styles.heading,
          { color: isDark ? "#F9FAFB" : "#111827" },
        ]}
      >
        Staff Breakdown
      </ThemedText>

      {staffData && staffData.length > 0 ? (
        staffData.map((staff, idx) => (
          <DoctorRow 
            key={idx} 
            name={staff.label} 
            appointments={staff.value}
            role={staff.role}
            email={staff.email}
            phone={staff.phone}
          />
        ))
      ) : (
        <View style={{ padding: 16 }}>
          <ThemedText style={{ color: isDark ? "#9CA3AF" : "#6B7280" }}>
            No staff data available
          </ThemedText>
        </View>
      )}
    </View>
  );
};

export default DoctorBreakdown;

const styles = StyleSheet.create({
  container: {
    marginBottom: 32,
  },
  heading: {
    marginBottom: 8,
    fontWeight: "600",
    fontSize: 16,
  },
  row: {
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    marginTop: 8,
  },
  header: {
    marginBottom: 8,
  },
  name: {
    fontWeight: "600",
    fontSize: 14,
  },
  role: {
    fontSize: 12,
    marginTop: 2,
  },
  details: {
    gap: 4,
  },
  meta: {
    marginTop: 2,
    fontSize: 13,
  },
});
