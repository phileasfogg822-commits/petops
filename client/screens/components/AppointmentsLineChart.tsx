import React from "react";
import { View } from "react-native";
import { LineChart } from "react-native-gifted-charts";

const AppointmentsLineChart = ({ data }: { data?: any[] }) => {
  const chartData = data || [
    { value: 0, label: "No data" },
  ];

  return (
    <View>
      <LineChart
        data={chartData}
        height={180}
        thickness={3}
        hideDataPoints={false}
        spacing={40}
        color="#6A5ACD"
        yAxisTextStyle={{ color: "#999" }}
        xAxisLabelTextStyle={{ color: "#999" }}
      />
    </View>
  );
};

export default AppointmentsLineChart;
