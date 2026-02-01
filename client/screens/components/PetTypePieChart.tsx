import React from "react";
import { View, Text } from "react-native";
import { PieChart } from "react-native-gifted-charts";
import { useTheme } from "@/hooks/useTheme";

const PetTypePieChart = ({ data }: { data?: any[] }) => {
  const { isDark } = useTheme();
  const chartData = data || [];

  return (
    <View style={{ alignItems: "center" }}>
      {chartData.length > 0 ? (
        <PieChart
          data={chartData}
          donut
          radius={90}
          innerRadius={50}
          showText
          textColor={isDark ? "#F9FAFB" : "#111827"}
        />
      ) : (
        <View style={{ padding: 20 }}>
          <Text>No pet data available</Text>
        </View>
      )}
    </View>
  );
};

export default PetTypePieChart;
