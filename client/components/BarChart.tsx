import React from "react";
import { View, StyleSheet } from "react-native";

import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius } from "@/constants/theme";

interface BarChartData {
  label: string;
  value: number;
  color?: string;
}

interface BarChartProps {
  data: BarChartData[];
  title?: string;
}

export function BarChart({ data, title }: BarChartProps) {
  const { theme } = useTheme();
  const maxValue = Math.max(...data.map((d) => d.value));

  return (
    <View style={[styles.container, { backgroundColor: theme.backgroundDefault }]}>
      {title ? (
        <ThemedText type="body" style={styles.title}>
          {title}
        </ThemedText>
      ) : null}
      <View style={styles.chart}>
        {data.map((item, index) => (
          <View key={index} style={styles.barContainer}>
            <View style={styles.barWrapper}>
              <View
                style={[
                  styles.bar,
                  {
                    height: `${(item.value / maxValue) * 100}%`,
                    backgroundColor: item.color || theme.primary,
                  },
                ]}
              />
            </View>
            <ThemedText type="small" style={[styles.label, { color: theme.textSecondary }]}>
              {item.label}
            </ThemedText>
            <ThemedText type="small" style={styles.value}>
              {item.value}
            </ThemedText>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: Spacing.lg,
    borderRadius: BorderRadius.lg,
    marginBottom: Spacing.lg,
  },
  title: {
    fontWeight: "600",
    marginBottom: Spacing.lg,
  },
  chart: {
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "flex-end",
    height: 150,
  },
  barContainer: {
    alignItems: "center",
    flex: 1,
  },
  barWrapper: {
    height: 100,
    width: 32,
    justifyContent: "flex-end",
    marginBottom: Spacing.sm,
  },
  bar: {
    width: "100%",
    borderRadius: BorderRadius.xs,
    minHeight: 4,
  },
  label: {
    fontSize: 11,
    marginTop: Spacing.xs,
    textAlign: "center",
  },
  value: {
    fontWeight: "600",
    marginTop: 2,
  },
});
