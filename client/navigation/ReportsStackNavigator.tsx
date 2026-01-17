import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import ReportsScreen from "@/screens/ReportsScreen";
import { useScreenOptions } from "@/hooks/useScreenOptions";

export type ReportsStackParamList = {
  ReportsView: undefined;
};

const Stack = createNativeStackNavigator<ReportsStackParamList>();

export default function ReportsStackNavigator() {
  const screenOptions = useScreenOptions();

  return (
    <Stack.Navigator screenOptions={screenOptions}>
      <Stack.Screen
        name="ReportsView"
        component={ReportsScreen}
        options={{
          headerTitle: "Reports",
        }}
      />
    </Stack.Navigator>
  );
}
