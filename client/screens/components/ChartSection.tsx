import React from "react";
import { View, StyleSheet } from "react-native";
import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";

const ChartSection = ({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) => {
  const { isDark } = useTheme();

  return (
    <View style={styles.wrapper}>
      <ThemedText
        type="subtitle"
        style={{ color: isDark ? "#F9FAFB" : "#111827", marginBottom: 8 }}
      >
        {title}
      </ThemedText>

      <View
        style={[
          styles.card,
          {
            backgroundColor: isDark ? "#1F2933" : "#FFFFFF",
            borderColor: isDark ? "#374151" : "#E5E7EB",
          },
        ]}
      >
        {children}
      </View>
    </View>
  );
};

export default ChartSection;

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: 24,
  },
  card: {
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
  },
});
