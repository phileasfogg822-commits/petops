import React from "react";
import { View, Text } from "react-native";
import { BarChart } from "react-native-gifted-charts";

const DoctorBarChart = ({ data }: { data?: any[] }) => {
  const chartData = data || [];

  return (
    <View>
      {chartData.length > 0 ? (
        <BarChart
          data={chartData}
          barWidth={26}
          spacing={24}
          frontColor="#3F51B5"
          hideRules
          yAxisTextStyle={{ color: "#999" }}
          xAxisLabelTextStyle={{ color: "#999", width: 70 }}
        />
      ) : (
        <View style={{ padding: 20 }}>
          <Text>No doctor data available</Text>
        </View>
      )}
    </View>
  );
};

export default DoctorBarChart;
