import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import ReportsScreen from "@/screens/ReportsScreen";
import PetDetailScreen from "@/screens/PetDetailScreen";
import { useScreenOptions } from "@/hooks/useScreenOptions";

export type ReportsStackParamList = {
  ReportsView: undefined;
  PetDetail: { petId: string };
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
      <Stack.Screen
        name="PetDetail"
        component={PetDetailScreen}
        options={{
          headerTitle: "Patient Details",
        }}
      />
    </Stack.Navigator>
  );
}
