import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import InventoryScreen from "@/screens/InventoryScreen";
import PetDetailScreen from "@/screens/PetDetailScreen";
import { useScreenOptions } from "@/hooks/useScreenOptions";

export type InventoryStackParamList = {
  InventoryView: undefined;
  PetDetail: { petId: string };
};

const Stack = createNativeStackNavigator<InventoryStackParamList>();

export default function InventoryStackNavigator() {
  const screenOptions = useScreenOptions();

  return (
    <Stack.Navigator screenOptions={screenOptions}>
      <Stack.Screen
        name="InventoryView"
        component={InventoryScreen}
        options={{ headerTitle: "Inventory" }}
      />
      <Stack.Screen
        name="PetDetail"
        component={PetDetailScreen}
        options={{ headerTitle: "Patient Details" }}
      />
    </Stack.Navigator>
  );
}
